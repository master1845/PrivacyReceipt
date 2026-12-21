import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { createIndexedReceiptStorage } from "../../extension/core/receipt-indexeddb.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { finalizeObservation } from "../../extension/core/finalize-observation.mjs";

const id = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const observation = Object.freeze({
  state: "finalized", mode: "standalone", coverage: "limited", choice: null,
  scope: [{scheme: "https", host: "www.example.com"}, {scheme: "https", host: "cdn.other.com"}],
  origin: "https://www.example.com",
  attempts: [
    {phase: "observation", scheme: "https", host: "www.example.com"},
    {phase: "observation", scheme: "https", host: "cdn.other.com"},
  ],
});

function database() {
  const records = new Map();
  const writes = [];
  let pause = false;
  let abort;
  let connections = 0;
  const factory = {
    open(name, version) {
      equal(name, "privacyreceipt-local");
      equal(version, 1);
      const open = {};
      queueMicrotask(() => {
        open.result = {
          createObjectStore: () => {},
          close: () => {},
          transaction(_store, mode, options) {
            const tx = {objectStore: () => store};
            if (mode === "readwrite") equal(options.durability, "strict");
            const request = (read, write) => {
              const req = {};
              queueMicrotask(() => {
                const error = write && abort;
                if (error) {
                  abort = undefined;
                  req.error = {name: error};
                  tx.error = req.error;
                  req.onerror();
                  tx.onabort();
                  return;
                }
                req.result = read();
                req.onsuccess();
                const settle = () => { write?.(); tx.oncomplete(); };
                if (write && pause) writes.push(settle);
                else queueMicrotask(settle);
              });
              return req;
            };
            const store = {
              getAllKeys: (_query, limit) => request(() => [...records.keys()].slice(0, limit)),
              get: (key) => request(() => records.get(key)?.slice()),
              add: (value, key) => request(() => key, () => {
                equal(records.has(key), false);
                records.set(key, value.slice());
              }),
              delete: (key) => request(() => undefined, () => records.delete(key)),
            };
            return tx;
          },
        };
        if (!connections++) open.onupgradeneeded();
        open.onsuccess();
      });
      return open;
    },
  };
  let next = 0;
  return {
    writes, records, hold: () => { pause = true; }, fail: (code) => { abort = code; },
    repository: () => createReceiptRepository(createIndexedReceiptStorage(factory),
      {allocateId: () => (++next).toString(16).padStart(32, "0")}),
  };
}

function command(runtime, type, fields = {}) {
  return runtime.handle({type, ...fields}, id(1));
}

test("conversion reuses PSL, aggregation and canonical validation and excludes raw fields", () => {
  const result = finalizeObservation({...observation, tab: 88, pageUrl: "https://example.com/sensitive"}, id(1));
  equal(result.kind, "serialized");
  const json = new TextDecoder().decode(result.bytes);
  const receipt = JSON.parse(json);
  equal(receipt.site, "example.com");
  equal(receipt.scope.coverage, "limited");
  equal(receipt.total, 2);
  deepEqual(receipt.phases.observation.rows.map((row) => row.party), ["first", "third"]);
  equal(json.includes("sensitive"), false);
  equal(json.includes("https://"), false);
});

test("unavailable, controlled, invalid and out-of-scope observations cannot serialize", () => {
  for (const entry of [null, {...observation, state: "unavailable"}, {...observation, mode: "controlled"},
    {...observation, origin: "https://www.example.com/query?q=value"},
    {...observation, attempts: [{phase: "observation", scheme: "https", host: "outside.test"}]}]) {
    equal(finalizeObservation(entry, id(1)).kind, "rejected");
  }
});

test("Stop/current do not persist, Save binds one operation, and reopening sees committed data", async () => {
  const db = database();
  const app = createReceiptCommands(db.repository());
  equal(app.terminal(id(1), observation).kind, "receipt-ready");
  const view = command(app, "current-receipt", {session: id(1)});
  equal(db.records.size, 0);
  equal(command(app, "save", {session: id(2), operation: view.operation}).code, "STALE_COMMAND");
  const saved = await command(app, "save", {session: id(1), operation: view.operation});
  equal(saved.kind, "saved");
  equal(command(app, "save", {session: id(1), operation: view.operation}).code, "STALE_COMMAND");
  const next = command(app, "current-receipt", {session: id(1)});
  equal((await command(app, "save", {session: id(1), operation: next.operation})).kind, "duplicate");
  const reopened = createReceiptCommands(db.repository());
  equal(command(reopened, "current-receipt", {session: id(1)}).code, "RECEIPT_UNAVAILABLE");
  const read = await command(reopened, "read-saved", {id: saved.id});
  equal(read.json, view.json);
  equal(read.comparisonEligible, false);
});

test("Save waits for commit and an aborted transaction does not persist", async () => {
  const db = database();
  const repository = db.repository();
  const bytes = finalizeObservation(observation, id(1)).bytes;
  db.hold();
  let settled = false;
  const saving = repository.save(repository.prepareSave(bytes, false).command).then((result) => {
    settled = true;
    return result;
  });
  await new Promise((resolve) => setImmediate(resolve));
  equal(settled, false);
  equal(db.records.size, 0);
  db.writes.shift()();
  equal((await saving).kind, "saved");
  equal((await db.repository().list()).records.length, 1);
  const b = finalizeObservation(observation, id(2)).bytes;
  db.fail("AbortError");
  equal((await repository.save(repository.prepareSave(b, false).command)).code, "STORAGE_FAILURE");
  equal((await db.repository().list()).records.length, 1);
});

test("Delete is confirmed, waits for commit and revokes a previously issued save ticket", async () => {
  const db = database();
  const app = createReceiptCommands(db.repository());
  app.terminal(id(1), observation);
  const view = command(app, "current-receipt", {session: id(1)});
  const saved = await command(app, "save", {session: id(1), operation: view.operation});
  const stale = command(app, "current-receipt", {session: id(1)});
  await command(app, "read-saved", {id: saved.id});
  const review = await command(app, "prepare-delete", {id: saved.id});
  equal(command(app, "delete", review).code, "CONFIRMATION_REQUIRED");
  equal(command(app, "delete", {...review, id: "a".repeat(32), confirmed: true}).code, "STALE_COMMAND");
  db.hold();
  const deleted = command(app, "delete", {...review, confirmed: true});
  await new Promise((resolve) => setImmediate(resolve));
  equal(db.records.size, 1);
  db.writes.shift()();
  equal((await deleted).kind, "deleted");
  equal((await db.repository().list()).records.length, 0);
  equal(command(app, "save", {session: id(1), operation: stale.operation}).code, "STALE_COMMAND");
});

test("the native adapter retains repository quota and record limits", async () => {
  const db = database();
  const repository = db.repository();
  for (let index = 1; index <= 20; index++) {
    const bytes = finalizeObservation(observation, id(index)).bytes;
    equal((await repository.save(repository.prepareSave(bytes, false).command)).kind, "saved");
  }
  const bytes = finalizeObservation(observation, id(21)).bytes;
  equal((await repository.save(repository.prepareSave(bytes, false).command)).code, "CAPACITY");
  const fresh = database();
  const other = fresh.repository();
  fresh.fail("QuotaExceededError");
  equal((await other.save(other.prepareSave(bytes, false).command)).code, "QUOTA");
  equal(fresh.records.size, 0);
});

test("stored imported conditions remain reported and comparison eligibility stays false", async () => {
  const db = database();
  const repository = db.repository();
  const bytes = finalizeObservation(observation, id(1)).bytes;
  const saved = await repository.save(repository.prepareSave(bytes, true).command);
  const app = createReceiptCommands(db.repository());
  const read = await command(app, "read-saved", {id: saved.id});
  ok(read.imported);
  equal(read.comparisonEligible, false);
});
