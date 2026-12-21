import { inspectReceiptDomains } from "./receipt-domain-validator.mjs";
import { serializeReceipt } from "./receipt-wire.mjs";

const MAX_RECORDS = 20;
const LOCAL_BYTE_LIMIT = 1.5 * 1024 * 1024;
const MAX_RECEIPT_BYTES = 64 * 1024;
const MAX_OUTSTANDING_MUTATIONS = 2;
const MAX_PENDING_OPERATIONS = 8;
const RECORD_VERSION = 1;
const HEADER_BYTES = 2;
const ACCOUNTING_ALLOWANCE_BYTES = 2;
const idPattern = /^[0-9a-f]{32}$/u;

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const byteLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength").get;
const arrayTag = Object.getOwnPropertyDescriptor(typedArrayPrototype, Symbol.toStringTag).get;
const arrayBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer").get;
const ordinaryBufferLength = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength").get;

function result(kind, details) {
  return Object.freeze({ kind, ...details });
}

function reject(code) {
  return result("rejected", { code });
}

function validId(id) {
  return typeof id === "string" && id.length === 32 && idPattern.test(id);
}

function copyBounded(bytes, limit) {
  if (arrayTag.call(bytes) !== "Uint8Array") return reject("INVALID_RECEIPT");
  if (byteLength.call(bytes) > limit) return reject("FILE_SIZE");
  try {
    ordinaryBufferLength.call(arrayBuffer.call(bytes));
    return new Uint8Array(bytes);
  } catch {
    return reject("INVALID_RECEIPT");
  }
}

function equalBytes(left, right) {
  return left.length === right.length && left.every((byte, index) => byte === right[index]);
}

// Count the ASCII key, stored envelope and receipt, and a logical two-byte allowance.
function recordBytes(id, value) {
  return id.length + value.length + ACCOUNTING_ALLOWANCE_BYTES;
}

/**
 * One active repository per dedicated, trusted adapter. keys(limit) returns every
 * ID if fewer than limit exist, and exactly limit IDs otherwise. read(id) returns
 * bytes or undefined.
 * create(id, bytes) never replaces a key. It returns "created" or, only if no
 * change occurred, "quota". remove(id) resolves undefined or throws, touching only that key.
 * A settled operation has no pending effects. Exceptions can have applied the
 * requested mutation. No other writer may use the adapter while this owner is active.
 * allocateId supplies fresh 32-digit lowercase hex IDs, including across owners.
 * A lower byteLimit allows boundary tests with otherwise valid small receipts.
 */
export function createReceiptRepository(storage, { allocateId, byteLimit = LOCAL_BYTE_LIMIT } = {}) {
  if (typeof allocateId !== "function" || !Number.isSafeInteger(byteLimit) ||
      byteLimit < 1 || byteLimit > LOCAL_BYTE_LIMIT) {
    throw new TypeError("INVALID_REPOSITORY_OPTIONS");
  }

  const preparedCommands = new Map();
  let generation = Symbol();
  let tail = Promise.resolve();
  let pendingOperations = 0;
  let dispatchedMutations = 0;
  let blocked = false;

  function invalidateCommands() {
    generation = Symbol();
    preparedCommands.clear();
    // Invalidated dispatched mutations still occupy their slots until settlement.
  }

  function block(code) {
    blocked = true;
    invalidateCommands();
    return reject(code);
  }

  function enqueue(operation) {
    if (pendingOperations >= MAX_PENDING_OPERATIONS) return Promise.resolve(reject("BUSY"));
    pendingOperations += 1;
    const next = tail.then(async () => {
      try {
        return await operation();
      } catch {
        return block("STORAGE_FAILURE");
      } finally {
        pendingOperations -= 1;
      }
    });
    tail = next.then(() => {});
    return next;
  }

  // Rebuild a bounded view from storage on every operation. Never restore from a view.
  async function load() {
    const ids = await storage.keys(MAX_RECORDS + 1);
    if (!Array.isArray(ids) || ids.length > MAX_RECORDS) return null;
    const keys = Array.from({ length: ids.length }, (_, index) => ids[index]);

    const records = new Map();
    const runs = new Map();
    let usedBytes = 0;
    for (const id of keys) {
      if (!validId(id) || records.has(id)) return null;
      const value = copyBounded(await storage.read(id), MAX_RECEIPT_BYTES + HEADER_BYTES);
      if (value.kind === "rejected" || value[0] !== RECORD_VERSION ||
          (value[1] !== 0 && value[1] !== 1)) return null;
      usedBytes += recordBytes(id, value);
      if (usedBytes > byteLimit) return null;

      const bytes = value.subarray(HEADER_BYTES);
      const inspected = inspectReceiptDomains(bytes);
      if (inspected.kind !== "domain-validated") return null;
      const receipt = inspected.candidate;
      if (receipt.v === 2 && receipt.mode === "controlled" && value[1] !== 1) return null;
      const canonical = serializeReceipt(receipt);
      if (canonical.kind !== "serialized" || !equalBytes(bytes, canonical.bytes) || runs.has(receipt.run)) {
        return null;
      }
      const record = { id, imported: value[1] === 1, receipt, bytes };
      records.set(id, record);
      runs.set(receipt.run, record);
    }
    return { records, runs, usedBytes };
  }

  function withStore(operation) {
    return enqueue(async () => {
      if (blocked) return reject("REFRESH_REQUIRED");
      const store = await load();
      return store === null ? block("CORRUPT_STORE") : operation(store);
    });
  }

  function issue(type, payload) {
    const command = Symbol();
    preparedCommands.set(command, { type, payload });
    return result("prepared", { command });
  }

  function mutationCapacityReached() {
    return preparedCommands.size + dispatchedMutations >= MAX_OUTSTANDING_MUTATIONS;
  }

  function prepareSave(bytes, imported) {
    if (blocked) return reject("REFRESH_REQUIRED");
    if (mutationCapacityReached()) return reject("BUSY");
    if (typeof imported !== "boolean") return reject("INVALID_ORIGIN");
    const snapshot = copyBounded(bytes, MAX_RECEIPT_BYTES);
    if (snapshot.kind === "rejected") return snapshot;
    const inspected = inspectReceiptDomains(snapshot);
    if (inspected.kind !== "domain-validated") return reject(inspected.code);
    if (!imported && inspected.candidate.v === 2 && inspected.candidate.mode === "controlled") {
      return reject("CONTROLLED_LOCAL_UNAVAILABLE");
    }
    const canonical = serializeReceipt(inspected.candidate);
    if (canonical.kind !== "serialized") return reject(canonical.code);
    return issue("save", { run: inspected.candidate.run, bytes: canonical.bytes, imported });
  }

  function prepareDelete(id, confirmed) {
    if (blocked) return reject("REFRESH_REQUIRED");
    if (confirmed !== true) return reject("CONFIRMATION_REQUIRED");
    if (!validId(id)) return reject("INVALID_ID");
    if (mutationCapacityReached()) return reject("BUSY");
    return issue("delete", id);
  }

  function dispatch(command, type, operation) {
    const entry = preparedCommands.get(command);
    if (entry?.type !== type) return Promise.resolve(reject("INVALID_COMMAND"));
    preparedCommands.delete(command);
    dispatchedMutations += 1;
    const issuedGeneration = generation;
    return enqueue(async () => {
      if (issuedGeneration !== generation) return reject("STALE_COMMAND");
      const store = await load();
      return store === null ? block("CORRUPT_STORE") : operation(store, entry.payload);
    }).finally(() => {
      dispatchedMutations -= 1;
    });
  }

  async function save({ records, runs, usedBytes }, { run, bytes, imported }) {
    const existing = runs.get(run);
    if (existing) {
      return equalBytes(bytes, existing.bytes) ? result("duplicate", { id: existing.id }) : reject("RUN_CONFLICT");
    }
    if (records.size >= MAX_RECORDS) return reject("CAPACITY");

    const id = allocateId();
    if (!validId(id) || records.has(id)) return reject("ID_UNAVAILABLE");
    const value = new Uint8Array(HEADER_BYTES + bytes.length);
    value[0] = RECORD_VERSION;
    value[1] = Number(imported);
    value.set(bytes, HEADER_BYTES);
    if (usedBytes + recordBytes(id, value) > byteLimit) return reject("CAPACITY");

    const written = await storage.create(id, value.slice());
    if (written === "quota") return reject("QUOTA");
    if (written !== "created") return block("STORAGE_FAILURE");
    const stored = copyBounded(await storage.read(id), MAX_RECEIPT_BYTES + HEADER_BYTES);
    if (stored.kind === "rejected" || !equalBytes(stored, value)) return block("STORAGE_FAILURE");
    return result("saved", { id });
  }

  async function remove({ records }, id) {
    if (!records.has(id)) return reject("NOT_FOUND");
    if (await storage.remove(id) !== undefined) return block("STORAGE_FAILURE");
    if (await storage.read(id) !== undefined) return block("STORAGE_FAILURE");
    invalidateCommands();
    return result("deleted", { id });
  }

  return Object.freeze({
    prepareSave,
    prepareDelete,
    cancel(command) {
      return preparedCommands.delete(command) ? result("cancelled") : reject("INVALID_COMMAND");
    },
    save(command) {
      return dispatch(command, "save", save);
    },
    delete(command) {
      return dispatch(command, "delete", remove);
    },
    read(id) {
      if (!validId(id)) return Promise.resolve(reject("INVALID_ID"));
      return withStore(({ records }) => {
        const record = records.get(id);
        if (!record) return reject("NOT_FOUND");
        const { receipt, imported, bytes } = record;
        return result("record", {
          id, imported, receipt, importEligible: false, comparisonEligible: false,
          copyBytes: () => bytes.slice(),
        });
      });
    },
    list() {
      return withStore(({ records }) => result("list", {
        records: Object.freeze(Array.from(records.values(), ({ id, imported, receipt }) =>
          Object.freeze({ id, imported, run: receipt.run, mode: receipt.mode, status: receipt.status }))),
      }));
    },
    refresh() {
      return enqueue(async () => {
        invalidateCommands();
        if (await load() === null) return block("CORRUPT_STORE");
        blocked = false;
        return result("refreshed");
      });
    },
  });
}
