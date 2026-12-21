import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { aggregateReceiptAttempts } from "../../extension/core/receipt-aggregation.mjs";
import { buildReceipt } from "../../extension/core/receipt-builder.mjs";
import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";

const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => JSON.parse(json));
const encoder = new TextEncoder();
const marker = "synthetic-rejection-sentinel";

function candidate(index = 3, run = 1) {
  const receipt = structuredClone(examples[index]);
  receipt.run = `ad000000-0000-4000-8000-${String(run).padStart(12, "0")}`;
  return receipt;
}

function encode(receipt) {
  return encoder.encode(JSON.stringify(receipt));
}

function receiptBytes(run = 1, index = 3) {
  return encode(candidate(index, run));
}

function rejected(code) {
  return { kind: "rejected", code };
}

function deferred() {
  return Promise.withResolvers();
}

function testStore() {
  const data = new Map();
  const calls = [];
  let sequence = 0;
  return {
    data, calls,
    allocateId: () => (++sequence).toString(16).padStart(32, "0"),
    async keys(limit) {
      calls.push(["keys", limit]);
      const ids = [];
      for (const id of data.keys()) {
        ids.push(id);
        if (ids.length === limit) break;
      }
      return ids;
    },
    async read(id) {
      calls.push(["read", id]);
      return data.get(id)?.slice();
    },
    async create(id, value) {
      calls.push(["create", id]);
      assert.equal(data.has(id), false);
      data.set(id, value.slice());
      return "created";
    },
    async remove(id) {
      calls.push(["remove", id]);
      data.delete(id);
    },
  };
}

function open(storage, options) {
  return createReceiptRepository(storage, { allocateId: storage.allocateId, ...options });
}

function prepared(outcome) {
  assert.equal(outcome.kind, "prepared", outcome.code);
  return outcome.command;
}

function save(repository, bytes = receiptBytes(), imported = false) {
  return repository.save(prepared(repository.prepareSave(bytes, imported)));
}

async function savedId(repository, bytes, imported) {
  const outcome = await save(repository, bytes, imported);
  assert.equal(outcome.kind, "saved", outcome.code);
  return outcome.id;
}

function confirmDelete(repository, id) {
  return prepared(repository.prepareDelete(id, true));
}

function mutations(storage) {
  return storage.calls.filter(([call]) => call === "create" || call === "remove");
}

function assertMutationSlotsAvailable(repository) {
  const first = prepared(repository.prepareSave(receiptBytes(), false));
  const second = prepared(repository.prepareSave(receiptBytes(2), false));
  assert.deepEqual(repository.prepareSave(receiptBytes(3), false), rejected("BUSY"));
  assert.deepEqual(repository.cancel(first), { kind: "cancelled" });
  assert.deepEqual(repository.cancel(second), { kind: "cancelled" });
}

test("UNIT-006-V01 explicit Save validates and isolates receipt bytes, with origin in the envelope", async () => {
  const storage = testStore();
  const repository = open(storage);
  const bytes = receiptBytes();
  const id = await savedId(repository, bytes, true);
  const record = await repository.read(id);
  assert.equal(record.kind, "record");
  assert.equal(record.imported, true);
  assert.equal(record.importEligible, false);
  assert.equal(record.comparisonEligible, false);
  assert.deepEqual(record.receipt, candidate());
  assert.equal(Object.isFrozen(record.receipt.scope.hosts[0]), true);
  assert.deepEqual(record.copyBytes(), bytes);
  assert.deepEqual(storage.data.get(id).slice(0, 2), Uint8Array.of(1, 1));
  assert.deepEqual(storage.data.get(id).slice(2), bytes);

  record.copyBytes().fill(0);
  assert.deepEqual(record.copyBytes(), bytes);
  assert.deepEqual((await repository.read(id)).copyBytes(), bytes);
  const summary = await repository.list();
  assert.deepEqual(summary.records, [{ id, imported: true, run: candidate().run, mode: "standalone", status: "complete" }]);
  assert.equal(Object.isFrozen(summary.records), true);
  assert.equal(Object.isFrozen(summary.records[0]), true);
});

test("UNIT-006-V02 validation, build, preparation and reads do not persist", async () => {
  const storage = testStore();
  const repository = open(storage);
  assert.equal(inspectReceiptDomains(receiptBytes()).importEligible, false);
  const built = buildReceipt(candidate());
  assert.equal(built.kind, "built");
  assert.equal(built.importEligible, false);
  assert.equal(built.comparisonEligible, false);
  const command = prepared(repository.prepareSave(built.copyBytes(), false));
  assert.deepEqual(storage.calls, []);
  assert.deepEqual(await repository.list(), { kind: "list", records: [] });
  assert.deepEqual(await repository.read("f".repeat(32)), rejected("NOT_FOUND"));
  assert.deepEqual(await repository.save(built), rejected("INVALID_COMMAND"));
  assert.deepEqual(repository.cancel(command), { kind: "cancelled" });
  assert.deepEqual(await repository.save(command), rejected("INVALID_COMMAND"));
  assert.deepEqual(mutations(storage), []);
});

test("UNIT-006-V03 invalid bytes are rejected without storage or payload echo", () => {
  const storage = testStore();
  const repository = open(storage);
  const invalidInputs = [
    [encoder.encode(marker), "MALFORMED"],
    [encode({ ...candidate(), v: 3 }), "UNSUPPORTED_VERSION"],
    [new Uint8Array(64 * 1024 + 1), "FILE_SIZE"],
    [encode({ ...candidate(), importEligible: true, unexpected: marker }), "INVALID_FIELDS"],
    [encode({ ...candidate(), total: 1 }), "INVALID_INVARIANT"],
    [encode({ ...candidate(), site: "sub.example.com" }), "UNSAFE_INPUT"],
    [encode({ ...candidate(), domainRev: "unknown-1" }), "UNSUPPORTED_VERSION"],
    [new Uint16Array(5), "INVALID_RECEIPT"],
    [new Uint8Array(new SharedArrayBuffer(32)), "INVALID_RECEIPT"],
    [{ bytes: receiptBytes(), comparisonEligible: true }, "INVALID_RECEIPT"],
  ];
  for (const [value, code] of invalidInputs) {
    assert.deepEqual(repository.prepareSave(value, false), rejected(code));
  }
  assert.deepEqual(repository.prepareSave(receiptBytes(), marker), rejected("INVALID_ORIGIN"));
  assert.deepEqual(storage.calls, []);
  assert.equal(repository.prepareSave(receiptBytes(), false).kind, "prepared");
});

test("UNIT-006-V04 mutating previously validated bytes before preparation cannot authorize a Save", () => {
  const storage = testStore();
  const repository = open(storage);
  const serialized = serializeReceipt(candidate());
  assert.equal(serialized.kind, "serialized");
  serialized.bytes[0] = 0;
  assert.deepEqual(repository.prepareSave(serialized.bytes, false), rejected("MALFORMED"));
  assert.deepEqual(storage.calls, []);
});

test("UNIT-006-V05 input mutation after preparation and during a delayed write cannot change saved bytes", async () => {
  const storage = testStore();
  const repository = open(storage);
  const started = deferred();
  const proceed = deferred();
  const create = storage.create;
  storage.create = async (id, value) => {
    started.resolve();
    await proceed.promise;
    return create(id, value);
  };
  const input = receiptBytes();
  const command = prepared(repository.prepareSave(input, false));
  input.fill(1);
  const saving = repository.save(command);
  await started.promise;
  input.fill(2);
  assert.equal(storage.data.size, 0);
  proceed.resolve();
  const { kind, id } = await saving;
  assert.equal(kind, "saved");
  assert.deepEqual((await repository.read(id)).copyBytes(), receiptBytes());
});

test("UNIT-006-V06 canonical duplicate returns the original ID and origin, and conflict cannot overwrite", async () => {
  const storage = testStore();
  const repository = open(storage);
  const bytes = receiptBytes();
  const id = await savedId(repository, bytes, false);
  const reordered = Object.fromEntries(Object.entries(candidate()).reverse());
  assert.deepEqual(await save(repository, encoder.encode(JSON.stringify(reordered, null, 2)), true), {
    kind: "duplicate", id,
  });
  assert.deepEqual(await save(repository, receiptBytes(1, 2)), rejected("RUN_CONFLICT"));
  assert.equal((await repository.read(id)).imported, false);
  assert.deepEqual((await repository.read(id)).copyBytes(), bytes);
  const otherId = await savedId(repository, receiptBytes(2));
  assert.match(otherId, /^[0-9a-f]{32}$/u);
  assert.notEqual(otherId, id);
  assert.notEqual(id, candidate().run);
  assert.deepEqual(mutations(storage), [["create", id], ["create", otherId]]);
});

test("UNIT-006-V07 full record count rejects new saves without eviction and still detects duplicates", async () => {
  const storage = testStore();
  const repository = open(storage);
  const ids = [];
  for (let run = 1; run <= 20; run += 1) {
    ids.push(await savedId(repository, receiptBytes(run)));
  }
  assert.deepEqual(await save(repository, receiptBytes(21)), rejected("CAPACITY"));
  assert.deepEqual(await save(repository), { kind: "duplicate", id: ids[0] });
  assert.deepEqual(await save(repository, receiptBytes(1, 2)), rejected("RUN_CONFLICT"));
  assert.deepEqual((await repository.list()).records.map(({ id }) => id), ids);
  assert.equal(mutations(storage).length, 20);
  assert.ok(storage.calls.filter(([operation]) => operation === "keys").every(([, limit]) => limit === 21));
});

test("UNIT-006-V08 byte budget includes 36 bytes per record on Save, read and refresh", async () => {
  const first = receiptBytes();
  const second = receiptBytes(2);
  const exact = first.length + second.length + 2 * 36;
  const store = testStore();
  const repository = open(store, { byteLimit: exact });
  const id = await savedId(repository, first);
  await savedId(repository, second);
  assert.deepEqual(await save(repository, first), { kind: "duplicate", id });
  assert.deepEqual(await save(repository, receiptBytes(3)), rejected("CAPACITY"));
  assert.equal(store.data.size, 2);
  assert.equal((await repository.list()).records.length, 2);
  assert.deepEqual(await repository.refresh(), { kind: "refreshed" });

  const overBudget = open(store, { byteLimit: exact - 1 });
  assert.deepEqual(await overBudget.read(id), rejected("CORRUPT_STORE"));
  assert.deepEqual(await overBudget.refresh(), rejected("CORRUPT_STORE"));
  assert.equal(store.data.size, 2);

  const tighter = testStore();
  const constrained = open(tighter, { byteLimit: exact - 1 });
  const survivor = await savedId(constrained, first);
  assert.deepEqual(await save(constrained, second), rejected("CAPACITY"));
  assert.equal(tighter.data.size, 1);
  assert.deepEqual((await constrained.read(survivor)).copyBytes(), first);
  assert.throws(() => open(tighter, { byteLimit: 1.5 * 1024 * 1024 + 1 }), { message: "INVALID_REPOSITORY_OPTIONS" });
});

test("UNIT-006-V09 Save and Delete share two prepared slots and cancellation releases one", () => {
  const storage = testStore();
  const repository = open(storage);
  const id = "f".repeat(32);
  const saving = prepared(repository.prepareSave(receiptBytes(), false));
  const deleting = confirmDelete(repository, id);
  assert.deepEqual(repository.prepareSave(receiptBytes(2), false), rejected("BUSY"));
  assert.deepEqual(repository.prepareDelete(id, true), rejected("BUSY"));
  assert.deepEqual(repository.cancel(saving), { kind: "cancelled" });
  const replacement = prepared(repository.prepareSave(receiptBytes(2), false));
  assert.deepEqual(repository.cancel(saving), rejected("INVALID_COMMAND"));
  assert.deepEqual(repository.prepareSave(receiptBytes(3), false), rejected("BUSY"));
  assert.deepEqual(repository.cancel(replacement), { kind: "cancelled" });
  assert.deepEqual(repository.cancel(deleting), { kind: "cancelled" });
  assertMutationSlotsAvailable(repository);
  assert.deepEqual(storage.calls, []);
  assert.equal(storage.data.size, 0);
});

test("UNIT-006-V10 unconfirmed, malformed, wrong-type and replayed commands cannot mutate storage", async () => {
  const storage = testStore();
  const repository = open(storage);
  const token = prepared(repository.prepareSave(receiptBytes(), false));
  assert.deepEqual(await repository.delete(token), rejected("INVALID_COMMAND"));
  const { id } = await repository.save(token);
  assert.deepEqual(await repository.save(token), rejected("INVALID_COMMAND"));
  assert.deepEqual(repository.prepareDelete(id), rejected("CONFIRMATION_REQUIRED"));
  assert.deepEqual(repository.prepareDelete(id, "true"), rejected("CONFIRMATION_REQUIRED"));
  assert.deepEqual(repository.prepareDelete(marker, true), rejected("INVALID_ID"));
  assert.deepEqual(await repository.delete(id), rejected("INVALID_COMMAND"));
  assert.deepEqual(await repository.delete(confirmDelete(repository, "f".repeat(32))), rejected("NOT_FOUND"));
  assert.deepEqual(mutations(storage), [["create", id]]);
});

test("UNIT-006-V11 confirmed Delete reads back absence and a replacement owner sees no deleted record", async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = await savedId(repository);
  const readBeforeDelete = await repository.read(id);
  const deleteCommand = confirmDelete(repository, id);
  const staleSave = prepared(repository.prepareSave(readBeforeDelete.copyBytes(), false));
  assert.deepEqual(await repository.delete(deleteCommand), { kind: "deleted", id });
  assert.deepEqual(storage.calls.slice(-2), [["remove", id], ["read", id]]);
  assert.deepEqual(await repository.delete(deleteCommand), rejected("INVALID_COMMAND"));
  assert.deepEqual(await repository.save(staleSave), rejected("INVALID_COMMAND"));

  const reopened = open(storage);
  assert.deepEqual(await reopened.read(id), rejected("NOT_FOUND"));
  assert.deepEqual(await reopened.list(), { kind: "list", records: [] });
  assert.deepEqual(await reopened.save(staleSave), rejected("INVALID_COMMAND"));
  const newId = await savedId(reopened, readBeforeDelete.copyBytes());
  assert.notEqual(newId, id);
});

test("UNIT-006-V12 a Save already writing completes before a confirmed Delete of another record", async () => {
  const storage = testStore();
  const repository = open(storage);
  const firstId = await savedId(repository);
  const started = deferred();
  const proceed = deferred();
  const create = storage.create;
  storage.create = async (id, value) => {
    started.resolve();
    await proceed.promise;
    return create(id, value);
  };
  const saving = save(repository, receiptBytes(2));
  await started.promise;
  const deleteCommand = confirmDelete(repository, firstId);
  assert.deepEqual(repository.prepareSave(receiptBytes(3), false), rejected("BUSY"));
  const deleting = repository.delete(deleteCommand);
  assert.deepEqual(repository.prepareDelete(firstId, true), rejected("BUSY"));
  assert.deepEqual(mutations(storage), [["create", firstId]]);
  proceed.resolve();
  const saved = await saving;
  assert.equal(saved.kind, "saved");
  assert.deepEqual(await deleting, { kind: "deleted", id: firstId });
  assert.deepEqual(mutations(storage), [["create", firstId], ["create", saved.id], ["remove", firstId]]);
  assert.equal((await repository.read(saved.id)).kind, "record");
  assertMutationSlotsAvailable(repository);
});

test("UNIT-006-V13 Delete awaits both delayed removal and absence read-back before a queued stale Save", async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = await savedId(repository);
  const removing = deferred();
  const finishRemoval = deferred();
  const readingBack = deferred();
  const finishReadBack = deferred();
  const listing = deferred();
  const finishList = deferred();
  const keys = storage.keys;
  const remove = storage.remove;
  const read = storage.read;
  storage.keys = async (limit) => {
    if (storage.data.size === 0) {
      listing.resolve();
      await finishList.promise;
    }
    return keys(limit);
  };
  storage.remove = async (key) => {
    removing.resolve();
    await finishRemoval.promise;
    return remove(key);
  };
  storage.read = async (key) => {
    if (!storage.data.has(key)) {
      readingBack.resolve();
      await finishReadBack.promise;
    }
    return read(key);
  };
  const stale = prepared(repository.prepareSave(receiptBytes(), false));
  let acknowledged = false;
  const deletion = repository.delete(confirmDelete(repository, id)).then((outcome) => {
    acknowledged = true;
    return outcome;
  });
  await removing.promise;
  const listed = repository.list();
  const queuedSave = repository.save(stale);
  assert.deepEqual(repository.prepareSave(receiptBytes(), false), rejected("BUSY"));
  assert.equal(storage.data.has(id), true);
  assert.equal(acknowledged, false);
  finishRemoval.resolve();
  await readingBack.promise;
  assert.equal(storage.data.has(id), false);
  assert.equal(acknowledged, false);
  finishReadBack.resolve();
  assert.deepEqual(await deletion, { kind: "deleted", id });
  await listing.promise;
  const first = prepared(repository.prepareSave(receiptBytes(), false));
  assert.deepEqual(repository.cancel(stale), rejected("INVALID_COMMAND"));
  assert.deepEqual(repository.prepareSave(receiptBytes(2), false), rejected("BUSY"));
  finishList.resolve();
  assert.deepEqual(await listed, { kind: "list", records: [] });
  assert.deepEqual(await queuedSave, rejected("STALE_COMMAND"));
  const second = prepared(repository.prepareSave(receiptBytes(2), false));
  assert.deepEqual(repository.cancel(first), { kind: "cancelled" });
  assert.deepEqual(repository.cancel(second), { kind: "cancelled" });
  assert.deepEqual(mutations(storage), [["create", id], ["remove", id]]);
  assert.equal(storage.data.size, 0);
  assert.notEqual(await savedId(repository), id);
});

for (const [variant, outcome, bytes] of [
  ["V14", "duplicate", receiptBytes()], ["V35", "conflict", receiptBytes(1, 2)],
]) {
  test(`UNIT-006-${variant} overlapping ${outcome} waits for the first create and releases its slot`, async () => {
    const storage = testStore();
    const repository = open(storage);
    const started = deferred();
    const proceed = deferred();
    const create = storage.create;
    storage.create = async (id, value) => {
      started.resolve();
      await proceed.promise;
      return create(id, value);
    };
    const first = save(repository);
    await started.promise;
    const second = save(repository, bytes);
    assert.deepEqual(repository.prepareSave(receiptBytes(2), false), rejected("BUSY"));
    proceed.resolve();
    const saved = await first;
    assert.equal(saved.kind, "saved");
    assert.deepEqual(await second, outcome === "duplicate" ? { kind: "duplicate", id: saved.id } : rejected("RUN_CONFLICT"));
    assert.deepEqual(mutations(storage), [["create", saved.id]]);
    assertMutationSlotsAvailable(repository);
  });
}

test("UNIT-006-V15 a definite adapter quota refusal leaves the repository usable", async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = await savedId(repository);
  storage.create = async () => "quota";
  assert.deepEqual(await save(repository, receiptBytes(2)), rejected("QUOTA"));
  assert.deepEqual((await repository.list()).records.map((record) => record.id), [id]);
  assert.deepEqual(await save(repository), { kind: "duplicate", id });
});

for (const [variant, applied] of [["V16", false], ["V17", true]]) {
  test(`UNIT-006-${variant} write exception ${applied ? "after" : "before"} mutation requires refresh`, async () => {
    const storage = testStore();
    const repository = open(storage);
    const create = storage.create;
    const started = deferred();
    const proceed = deferred();
    storage.create = async (id, value) => {
      started.resolve();
      await proceed.promise;
      if (applied) await create(id, value);
      throw new Error(marker);
    };
    const waiting = prepared(repository.prepareSave(receiptBytes(2), false));
    const writing = save(repository);
    await started.promise;
    const queued = repository.save(waiting);
    proceed.resolve();
    assert.deepEqual(await writing, rejected("STORAGE_FAILURE"));
    assert.deepEqual(await queued, rejected("STALE_COMMAND"));
    assert.deepEqual(await repository.list(), rejected("REFRESH_REQUIRED"));
    assert.deepEqual(repository.prepareSave(receiptBytes(), false), rejected("REFRESH_REQUIRED"));
    assert.deepEqual(await repository.refresh(), { kind: "refreshed" });
    assert.equal((await repository.list()).records.length, Number(applied));
    assert.deepEqual(await repository.save(waiting), rejected("INVALID_COMMAND"));
    assertMutationSlotsAvailable(repository);
  });
}

test("UNIT-006-V18 an acknowledged create with different bytes fails read-back and leaves corruption untouched", async () => {
  const storage = testStore();
  const repository = open(storage);
  const create = storage.create;
  storage.create = async (id, value) => {
    value[2] = 0;
    return create(id, value);
  };
  assert.deepEqual(await save(repository), rejected("STORAGE_FAILURE"));
  assert.deepEqual(await repository.refresh(), rejected("CORRUPT_STORE"));
  assert.equal(storage.data.size, 1);
  assert.equal(mutations(storage).length, 1);
});

for (const [variant, failure] of [
  ["V19", "remove throws"], ["V20", "remove returns without effect"],
  ["V21", "read-back throws"], ["V22", "remove throws after effect"],
]) {
  test(`UNIT-006-${variant} Delete fails closed when ${failure}`, async () => {
    const storage = testStore();
    const repository = open(storage);
    const id = await savedId(repository);
    const survivor = await savedId(repository, receiptBytes(2));
    const stale = prepared(repository.prepareSave(receiptBytes(), false));
    const read = storage.read;
    const remove = storage.remove;
    if (failure === "remove throws") {
      storage.remove = async () => { throw new Error(marker); };
    } else if (failure === "remove returns without effect") {
      storage.remove = async () => {};
    } else if (failure === "remove throws after effect") {
      storage.remove = async (key) => {
        await remove(key);
        throw new Error(marker);
      };
    } else {
      storage.read = async (key) => {
        if (!storage.data.has(key)) throw new Error(marker);
        return read(key);
      };
    }
    assert.deepEqual(await repository.delete(confirmDelete(repository, id)), rejected("STORAGE_FAILURE"));
    assert.deepEqual(await repository.read(survivor), rejected("REFRESH_REQUIRED"));
    assert.deepEqual(await repository.refresh(), { kind: "refreshed" });
    assert.deepEqual(await repository.save(stale), rejected("INVALID_COMMAND"));
    assertMutationSlotsAvailable(repository);
    assert.deepEqual(
      (await repository.list()).records.map((record) => record.id),
      failure === "read-back throws" || failure === "remove throws after effect" ? [survivor] : [id, survivor],
    );
  });
}

for (const [variant, corrupt] of [
  ["V23", "record version"], ["V24", "origin"], ["V25", "receipt"], ["V26", "noncanonical receipt"],
  ["V27", "duplicate run"], ["V28", "missing value"], ["V29", "key count"],
]) {
  test(`UNIT-006-${variant} read, list and mutation fail closed on corrupt ${corrupt}`, async () => {
    const storage = testStore();
    const repository = open(storage);
    const id = await savedId(repository);
    const stored = storage.data.get(id);
    if (corrupt === "record version") stored[0] = 2;
    if (corrupt === "origin") stored[1] = 2;
    if (corrupt === "receipt") stored[2] = 0;
    if (corrupt === "noncanonical receipt") storage.data.set(id, Uint8Array.of(...stored, 32));
    if (corrupt === "duplicate run") storage.data.set(storage.allocateId(), stored.slice());
    if (corrupt === "missing value") storage.data.set(id, undefined);
    if (corrupt === "key count") storage.keys = async () => Array(21).fill(id);
    const command = prepared(repository.prepareSave(receiptBytes(2), false));
    assert.deepEqual(await repository.read(id), rejected("CORRUPT_STORE"));
    assert.deepEqual(await repository.list(), rejected("REFRESH_REQUIRED"));
    assert.deepEqual(await repository.save(command), rejected("INVALID_COMMAND"));
    assert.deepEqual(repository.prepareDelete(id, true), rejected("REFRESH_REQUIRED"));
    assert.deepEqual(await repository.refresh(), rejected("CORRUPT_STORE"));
    assert.deepEqual(mutations(storage), [["create", id]]);
  });
}

test("UNIT-006-V30 saved comparison arms retain false offline eligibility and canonical v1 bytes", async () => {
  const storage = testStore();
  const repository = open(storage);
  const acceptId = await savedId(repository, receiptBytes(1, 0));
  const rejectId = await savedId(repository, receiptBytes(2, 1), true);
  const accept = await repository.read(acceptId);
  const rejectArm = await repository.read(rejectId);
  const comparison = evaluateReceiptPairConditions(accept.copyBytes(), rejectArm.copyBytes());
  assert.equal(comparison.kind, "offline-conditions-met");
  assert.equal(comparison.comparisonEligible, false);
  assert.equal(accept.importEligible, false);
  assert.equal(rejectArm.importEligible, false);
  assert.deepEqual(accept.copyBytes(), receiptBytes(1, 0));
  assert.deepEqual(rejectArm.copyBytes(), receiptBytes(2, 1));
});

test("a stored imported interruption and a reused stored run cannot produce a diff", async () => {
  const storage = testStore();
  const repository = open(storage);
  const interrupted = candidate(1, 2);
  interrupted.status = "incomplete";
  interrupted.reason = "continuity";
  interrupted.phases.post = null;
  interrupted.total = 2;
  const acceptId = await savedId(repository, receiptBytes(1, 0));
  const rejectId = await savedId(repository, encode(interrupted), true);
  const accept = await repository.read(acceptId);
  const rejectArm = await repository.read(rejectId);
  assert.equal(rejectArm.imported, true);
  assert.equal(rejectArm.comparisonEligible, false);

  const pair = evaluateReceiptPairConditions(accept.copyBytes(), rejectArm.copyBytes());
  assert.deepEqual(pair, {
    kind: "rejected", code: "INCOMPLETE", comparisonEligible: false,
    receipts: [
      { receipt: accept.receipt, provenance: "reported" },
      { receipt: interrupted, provenance: "reported" },
    ],
  });
  const duplicate = evaluateReceiptPairConditions(rejectArm.copyBytes(), rejectArm.copyBytes());
  assert.deepEqual(duplicate, {
    kind: "rejected", code: "DUPLICATE_RUN", comparisonEligible: false,
    receipts: [pair.receipts[1], pair.receipts[1]],
  });
  assert.deepEqual(mutations(storage), [["create", acceptId], ["create", rejectId]]);
});

test("UNIT-006-V31 a colliding opaque ID is rejected before reaching create", async () => {
  const storage = testStore();
  const repository = open(storage, { allocateId: () => "f".repeat(32) });
  const id = await savedId(repository);
  assert.deepEqual(await save(repository, receiptBytes(2)), rejected("ID_UNAVAILABLE"));
  assert.deepEqual(mutations(storage), [["create", id]]);
  assert.deepEqual((await repository.read(id)).copyBytes(), receiptBytes());
});

test("UNIT-006-V32 one receipt needs exactly 36 accounting bytes beyond its unchanged contents", async () => {
  const bytes = receiptBytes();
  const storage = testStore();
  const exact = open(storage, { byteLimit: bytes.length + 36 });
  const id = await savedId(exact, bytes, true);
  assert.match(id, /^[0-9a-f]{32}$/u);
  assert.deepEqual(storage.data.get(id), Uint8Array.of(1, 1, ...bytes));
  assert.deepEqual(await exact.refresh(), { kind: "refreshed" });
  assert.deepEqual((await exact.read(id)).copyBytes(), bytes);

  const shortStore = testStore();
  const short = open(shortStore, { byteLimit: bytes.length + 35 });
  assert.deepEqual(await save(short, bytes), rejected("CAPACITY"));
  assert.deepEqual(mutations(shortStore), []);
  assertMutationSlotsAvailable(short);
});

test("UNIT-006-V33 invalid, replayed and foreign handles cannot free occupied slots", async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = await savedId(repository);
  const other = open(testStore());
  const foreign = confirmDelete(other, id);
  let replayed;

  for (let iteration = 0; iteration < 3; iteration += 1) {
    const saving = prepared(repository.prepareSave(receiptBytes(), false));
    const deleting = confirmDelete(repository, id);
    assert.deepEqual(await repository.save(deleting), rejected("INVALID_COMMAND"));
    assert.deepEqual(await repository.save(replayed), rejected("INVALID_COMMAND"));
    assert.deepEqual(await repository.delete(foreign), rejected("INVALID_COMMAND"));
    assert.deepEqual(repository.cancel(foreign), rejected("INVALID_COMMAND"));
    assert.deepEqual(repository.prepareSave(receiptBytes(), false), rejected("BUSY"));
    assert.deepEqual(await repository.save(saving), { kind: "duplicate", id });
    assert.deepEqual(repository.cancel(deleting), { kind: "cancelled" });
    replayed = saving;
  }

  assert.deepEqual(other.cancel(foreign), { kind: "cancelled" });
  assert.deepEqual(mutations(storage), [["create", id]]);
  assertMutationSlotsAvailable(repository);
});

test("UNIT-006-V34 sharing the bounded FIFO releases a rejected dispatch slot and refresh invalidates preparations", async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = "f".repeat(32);
  const command = prepared(repository.prepareSave(receiptBytes(), false));
  const held = confirmDelete(repository, id);
  const started = deferred();
  const proceed = deferred();
  const keys = storage.keys;
  storage.keys = async (limit) => {
    started.resolve();
    await proceed.promise;
    return keys(limit);
  };
  const pending = [repository.list()];
  for (let index = 0; index < 6; index += 1) pending.push(repository.read(id));
  pending.push(repository.refresh());
  await started.promise;

  assert.deepEqual(await repository.list(), rejected("BUSY"));
  assert.deepEqual(await repository.read(id), rejected("BUSY"));
  assert.deepEqual(await repository.refresh(), rejected("BUSY"));
  assert.deepEqual(await repository.save(command), rejected("BUSY"));
  assert.deepEqual(await repository.save(command), rejected("INVALID_COMMAND"));
  const replacement = prepared(repository.prepareSave(receiptBytes(2), false));
  assert.deepEqual(repository.prepareSave(receiptBytes(3), false), rejected("BUSY"));

  proceed.resolve();
  const [list, ...outcomes] = await Promise.all(pending);
  assert.deepEqual(list, { kind: "list", records: [] });
  assert.deepEqual(outcomes.pop(), { kind: "refreshed" });
  assert.deepEqual(outcomes, Array.from({ length: 6 }, () => rejected("NOT_FOUND")));
  assert.deepEqual(await repository.delete(held), rejected("INVALID_COMMAND"));
  assert.deepEqual(await repository.save(replacement), rejected("INVALID_COMMAND"));
  assertMutationSlotsAvailable(repository);
  assert.deepEqual(mutations(storage), []);
});

test("UNIT-006-V36 Refresh ahead of dispatched Save and Delete invalidates both before storage access", {
  timeout: 5_000,
}, async () => {
  const storage = testStore();
  const repository = open(storage);
  const id = await savedId(repository);
  const saveCommand = prepared(repository.prepareSave(receiptBytes(2), false));
  const deleteCommand = confirmDelete(repository, id);
  storage.calls.length = 0;

  const started = deferred();
  const proceed = deferred();
  const keys = storage.keys;
  storage.keys = async (limit) => {
    started.resolve();
    await proceed.promise;
    return keys(limit);
  };
  const refreshing = repository.refresh();
  const saving = repository.save(saveCommand);
  const deleting = repository.delete(deleteCommand);
  try {
    await started.promise;
    assert.deepEqual(repository.prepareSave(receiptBytes(3), false), rejected("BUSY"));
    assert.deepEqual(storage.calls, []);
  } finally {
    proceed.resolve();
  }

  assert.deepEqual(await Promise.all([refreshing, saving, deleting]), [
    { kind: "refreshed" }, rejected("STALE_COMMAND"), rejected("STALE_COMMAND"),
  ]);
  assert.deepEqual(storage.calls, [["keys", 21], ["read", id]]);
  assert.deepEqual([...storage.data.keys()], [id]);
  assertMutationSlotsAvailable(repository);
});

test("UNIT-006-V37 Refresh rejects canonical-looking stored bytes whose rows contradict the declared scope", async () => {
  const storage = testStore();
  const repository = open(storage);
  const expected = candidate(0, 2);
  const id = await savedId(repository, encode(expected));
  const inconsistent = structuredClone(expected);
  // Keep the row syntactically valid and the party, order and counts consistent.
  // Use a real PSL suffix so the failure is specifically the missing scope entry.
  inconsistent.phases.post.rows[1].domain = "outside.net";
  const bytes = encode(inconsistent);
  assert.equal(inspectReceiptBytes(bytes).kind, "domain-validation-required");
  assert.equal(inspectReceiptDomains(bytes).code, "INVALID_INVARIANT");
  const envelope = Uint8Array.of(1, 0, ...bytes);
  storage.data.set(id, envelope.slice());

  assert.deepEqual(await repository.refresh(), rejected("CORRUPT_STORE"));
  assert.deepEqual(await repository.read(id), rejected("REFRESH_REQUIRED"));
  assert.deepEqual(storage.data.get(id), envelope);
  assert.deepEqual(mutations(storage), [["create", id]]);
});

test("aggregate-derived synthetic receipt carries canonical v1 bytes through explicit Save and Delete", async () => {
  const storage = testStore();
  const repository = open(storage);
  const expected = candidate(0);
  const { mode, site, scope, control: { fixture, revision, protocol } } = expected;
  const events = [
    ["post", "tracker.test"], ["post", "neutral.test"], ["baseline", "neutral.test"],
    ["post", "fixture.test"], ["baseline", "fixture.test"],
  ].map(([phase, host]) => ({ phase, scheme: "http", host }));
  const input = {
    mode, site, scope, control: { fixture, revision, protocol },
    availability: { baseline: true, post: true }, events,
  };
  const aggregate = aggregateReceiptAttempts(input);
  assert.equal(aggregate.kind, "aggregated", aggregate.code);
  assert.deepEqual(aggregate.phases, expected.phases);
  assert.equal(aggregate.total, expected.total);
  const reordered = aggregateReceiptAttempts({ ...input, events: [...events].reverse() });
  assert.deepEqual(reordered, aggregate);

  const snapshot = { ...expected, phases: aggregate.phases, total: aggregate.total };
  const built = buildReceipt(snapshot);
  assert.equal(built.kind, "built", built.code);
  assert.equal(built.provenance, "synthetic");
  const canonical = serializeReceipt(snapshot);
  assert.equal(canonical.kind, "serialized", canonical.code);
  const bytes = built.copyBytes();
  // The published example is the byte oracle, including every allowed field.
  assert.deepEqual(bytes, encode(expected));
  assert.deepEqual(canonical.bytes, bytes);
  const parsed = inspectReceiptDomains(bytes);
  assert.equal(parsed.kind, "domain-validated", parsed.code);
  assert.equal(parsed.provenance, "reported");
  assert.deepEqual(parsed.candidate, expected);

  const command = prepared(repository.prepareSave(bytes, false));
  assert.deepEqual(storage.calls, []);
  assert.equal(storage.data.size, 0);
  const saved = await repository.save(command);
  assert.equal(saved.kind, "saved", saved.code);
  const { id } = saved;
  assert.deepEqual(storage.calls, [["keys", 21], ["create", id], ["read", id]]);
  assert.deepEqual(storage.data.get(id), Uint8Array.of(1, 0, ...canonical.bytes));
  const record = await repository.read(id);
  assert.equal(record.kind, "record");
  assert.equal(record.imported, false);
  assert.equal(record.importEligible, false);
  assert.equal(record.comparisonEligible, false);
  assert.deepEqual(record.receipt, expected);
  assert.deepEqual(record.copyBytes(), canonical.bytes);

  assert.deepEqual(await repository.delete(confirmDelete(repository, id)), { kind: "deleted", id });
  assert.deepEqual(storage.calls.slice(-2), [["remove", id], ["read", id]]);
  assert.deepEqual(await repository.read(id), rejected("NOT_FOUND"));
  assert.deepEqual(mutations(storage), [["create", id], ["remove", id]]);
  assert.equal(storage.data.size, 0);
});
