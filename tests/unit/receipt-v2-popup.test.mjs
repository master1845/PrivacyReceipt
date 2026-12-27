import { setupSelected, flush } from "./selected-browser.mjs";
import { selectedScope } from "../../extension/core/selected-popup.mjs";
import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { finalizeObservation } from "../../extension/core/finalize-observation.mjs";
import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";
import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";
import { canonicalReceipt, readLocalReceipt, discardNeedsConfirmation, renderReceipt }
  from "../../extension/core/popup-receipt.mjs";

const id = "00000000-0000-4000-8000-000000000001";
const policy = "observational-start-v1";
const encoder = new TextEncoder();
const decode = (bytes) => new TextDecoder().decode(bytes);
const encode = (value) => encoder.encode(JSON.stringify(value));
const scope = [{ scheme: "https", host: "example.com" }, { scheme: "http", host: "assets.test" }];
const observation = {
  state: "finalized", mode: "standalone", coverage: "limited", choice: null,
  origin: "https://example.com", scope, attempts: [],
};
const finalized = () => finalizeObservation(observation, id);
const v2 = () => JSON.parse(decode(finalized().bytes));
const legacy = () => {
  const { policy: _, ...value } = v2();
  return { ...value, v: 1, status: "complete" };
};

function renderChecked(value) {
  const checked = canonicalReceipt(encode(value));
  equal(checked.kind, "receipt");
  const doc = { createElement(tag) { return {
    tag, textContent: "", children: [], append(...items) { this.children.push(...items); },
    set innerHTML(_) { throw Error("HTML sink"); },
  }; } };
  const mount = { replaceChildren(...items) { this.children = items; } };
  renderReceipt(doc, mount, checked.receipt, "imported");
  const flatten = n => [n.textContent, ...n.children.map(flatten)].filter(Boolean).join(" ");
  return mount.children.map(flatten).join(" ");
}
const controlled = () => JSON.parse(readFileSync(new URL("../fixtures/controlled-v2/accept.json", import.meta.url)));
const legacyControlled = () => {
  const { policy: _, ...value } = controlled();
  return { ...value, v: 1, status: "incomplete", reason: "continuity" };
};

test("receipt timing intervals use a readable range separator", () => {
  const output = renderChecked(controlled());
  ok(output.includes("Time from Ready to choice: 9999–10001 ms"));
  equal(output.includes("\uFFFD"), false);
});

test("incomplete legacy popup labels total and both available phase counts partial", () => {
  const output = renderChecked(legacyControlled());
  for (const text of ["Legacy v1 receipt · incomplete", "Reason · Capture may have gaps.", "Coverage: Synthetic demo",
    "Request attempts (partial): 5", "Before choice Attempts (partial): 2", "After choice Attempts (partial): 3",
    "Classification", "Partial count"]) {
    ok(output.includes(text), text);
  }
});

test("incomplete legacy popup distinguishes unavailable phase from partial zero", () => {
  const value = legacyControlled();
  value.phases = { baseline: { total: 0, rows: [] }, post: null };
  value.total = 0;
  const output = renderChecked(value);
  ok(output.includes("Request attempts (partial): 0"));
  ok(output.includes("Before choice Attempts (partial): 0 No eligible attempts recorded. This doesn’t rule out network activity or tracking."));
  ok(output.includes("After choice No data available for this phase."));
});

test("complete legacy popup has no partial warning", () => {
  const value = { ...legacyControlled(), status: "complete", reason: null };
  const output = renderChecked(value);
  ok(output.includes("Recorded request attempts: 5"));
  equal(/partial/i.test(output), false);
});

test("supported v2 popup retains finalized presentation without partial labels", () => {
  const output = renderChecked(controlled());
  for (const text of ["Finalized observation. Request attempts don’t prove successful transfers.", "Imported receipt. Reported conditions are unverified.", "Observed request attempts: 5",
    "Coverage: Synthetic demo", "Comparison requires a valid pair of version 2 receipts."]) ok(output.includes(text), text);
  equal(/partial/i.test(output), false);
});

test("pair validation guidance retains explicit fixture rejection", () => {
  const value = controlled();
  value.phases.post.rows[1].count++;
  value.phases.post.total++;
  value.total++;
  const output = renderChecked(value);
  ok(output.includes("Comparison requires a valid pair of version 2 receipts."));
  ok(output.includes("This receipt can’t be compared."));
});

test("fresh healthy empty receipt uses exact standalone v2 fields and scope", () => {
  const value = v2();
  deepEqual(Object.keys(value), ["v", "policy", "run", "mode", "status", "reason", "site", "domainRev",
    "scope", "control", "phases", "total"]);
  deepEqual([value.v, value.policy, value.mode, value.status, value.reason, value.control, value.scope.coverage],
    [2, policy, "standalone", "finalized", null, null, "limited"]);
  deepEqual(value.scope.hosts, [...scope].reverse());
  deepEqual(value.phases.observation, { total: 0, rows: [] });
  equal(finalizeObservation({ ...observation, state: "unavailable" }, id).kind, "rejected");
});

test("v2 parser and serializer reject invalid bindings and exact-field violations", () => {
  for (const change of [
    (r) => { delete r.policy; }, (r) => { delete r.reason; },
    (r) => { r.policy = "future-policy"; }, (r) => { r.other = true; },
    (r) => { r.status = "complete"; }, (r) => { r.status = "unavailable"; },
    (r) => { r.reason = "continuity"; }, (r) => { r.control = {}; },
    (r) => { r.scope.coverage = "fixture"; }, (r) => { r.mode = "controlled"; },
    (r) => { r.phases.observation = null; }, (r) => { r.scope.hosts.push(r.scope.hosts[0]); },
  ]) {
    const changed = v2();
    change(changed);
    equal(inspectReceiptBytes(encode(changed)).kind, "rejected");
    equal(serializeReceipt(changed).kind, "rejected");
  }
  equal(inspectReceiptBytes(encode({ ...v2(), policy: "future-policy" })).code, "UNSUPPORTED_POLICY");
  equal(inspectReceiptBytes(encode({ ...v2(), v: 3 })).code, "UNSUPPORTED_VERSION");
});

test("both versions re-export canonical bytes without migration; mixed versions cannot compare", () => {
  const old = serializeReceipt(legacy()).bytes;
  const modern = finalized().bytes;
  for (const input of [old, modern]) {
    const reversed = Object.fromEntries(Object.entries(JSON.parse(decode(input))).reverse());
    deepEqual(canonicalReceipt(encode(reversed)).bytes, input);
  }
  equal(evaluateReceiptPairConditions(old, modern).code, "VERSION_MISMATCH");
  equal(evaluateReceiptPairConditions(modern, old).comparisonEligible, false);
});

test("local file selection checks size before read, and rejects invalid encoding and duplicate keys", async () => {
  const load = (bytes) => readLocalReceipt({ size: bytes.length, arrayBuffer: async () => bytes.slice().buffer });
  equal((await readLocalReceipt({ size: 65537, arrayBuffer: () => { throw Error("oversize read"); } })).code, "FILE_SIZE");
  equal((await load(Uint8Array.of(255))).kind, "rejected");
  const duplicate = encoder.encode(decode(finalized().bytes).replace('"v":2', '"v":2,"v":2'));
  equal((await load(duplicate)).kind, "rejected");
  equal((await load(encoder.encode(" ".repeat(65537)))).kind, "rejected");
  equal((await load(finalized().bytes)).kind, "receipt");
});

test("selected scope accepts exact origins and rejects unsafe input", () => {
  deepEqual(selectedScope("https://example.com", "http://assets.test\nhttps://example.com/"),
    ["https://example.com/*", "http://assets.test/*"]);
  for (const page of ["https://example.com/?private=1", "https://example.com/#marker",
    "https://user:secret@example.com/", "https://example.com:8080/", "file:///disk",
    "https://*.example.com/", "https:/example.com", "https://example.com/path"]) {
    equal(selectedScope(page), null);
  }
  for (const extra of ["https://*.example.com", "https://example.com/path", "https://example.com/?",
    Array.from({ length: 16 }, (_, i) => "https://site" + i + ".test").join("\n")]) {
    equal(selectedScope("https://example.com", extra), null);
  }
});

test("receipt renderer writes text and unsaved capture requires confirmation", () => {
  const doc = { createElement(tag) {
    return {
      tag, children: [], textContent: "",
      set innerHTML(_value) { throw Error("HTML sink"); },
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
    };
  } };
  const mount = doc.createElement("div");
  const marker = '<img src="https://outside.test" onerror="sentinel">';
  renderReceipt(doc, mount, { ...v2(), site: marker }, "imported");
  equal(mount.children[0].textContent, marker);
  equal(mount.children[0].children.length, 0);
  equal(discardNeedsConfirmation({ source: "current", saved: false }), true);
  equal(discardNeedsConfirmation({ source: "current", saved: true }), false);
  equal(discardNeedsConfirmation({ source: "saved" }), false);
});

test("transfer preserves provenance and canonical bytes; Delete requires an exact read and one-use confirmation", async () => {
  const records = new Map();
  const storage = {
    keys: async () => [...records.keys()], read: async (key) => records.get(key),
    create: async (key, bytes) => { records.set(key, bytes); return "created"; },
    remove: async (key) => { records.delete(key); },
  };
  const key = "a".repeat(32);
  const repository = () => createReceiptRepository(storage, { allocateId: () => key });
  const app = createReceiptCommands(repository());
  const send = (type, other) => app.handle({ type, ...other });
  const imported = await readLocalReceipt({ size: finalized().bytes.length,
    arrayBuffer: async () => finalized().bytes.buffer });
  equal(records.size, 0);
  const { operation } = send("import-ticket");
  const saved = await send("save-import", { operation, json: imported.json });
  equal(saved.kind, "saved");
  equal(send("save-import", { operation, json: imported.json }).code, "STALE_COMMAND");
  equal(records.get(key)[1], 1);
  equal(decode(records.get(key).slice(2)), imported.json);
  const reopened = createReceiptCommands(repository());
  const read = await reopened.handle({ type: "read-saved", id: key });
  equal(read.imported, true);
  equal(read.comparisonEligible, false);
  equal(read.json, imported.json);
  equal(send("prepare-delete", { id: key }).code, "RECORD_REVIEW_REQUIRED");
  await send("read-saved", { id: key });
  const review = await send("prepare-delete", { id: key });
  equal(review.json, imported.json);
  equal(send("delete", { id: key, operation: review.operation }).code, "CONFIRMATION_REQUIRED");
  send("clear-selection");
  equal(send("delete", { id: key, operation: review.operation, confirmed: true }).code, "STALE_COMMAND");
  await send("read-saved", { id: key });
  const fresh = await send("prepare-delete", { id: key });
  equal((await send("delete", { id: key, operation: fresh.operation, confirmed: true })).kind, "deleted");
  equal(send("delete", { id: key, operation: fresh.operation, confirmed: true }).code, "STALE_COMMAND");
  equal(records.size, 0);
});

test("unsupported and private import fields cannot cross the explicit storage boundary", async () => {
  const app = createReceiptCommands(createReceiptRepository({
    keys: async () => [], create: async () => { throw Error("unexpected write"); },
  }, { allocateId: () => "a".repeat(32) }));
  for (const fields of [{ v: 3 }, { rawUrl: "https://example.com/private?q=sentinel" },
    { browserId: "sentinel" }, { method: "GET" }, { type: "image" }, { timestamp: 123 }]) {
    const ticket = app.handle({ type: "import-ticket" });
    const result = await app.handle({ type: "save-import", operation: ticket.operation,
      json: JSON.stringify({ ...v2(), ...fields }) });
    equal(result.kind, "rejected");
    equal(JSON.stringify(result).includes("sentinel"), false);
  }
});

test("the packaged popup requests exact authority on submit, starts explicitly and guards unsaved discard", async () => {
  const make = () => ({
    hidden: false, value: "", textContent: "", children: [], handlers: {},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    get childElementCount() { return this.children.length; },
    addEventListener(name, fn) { this.handlers[name] = fn; },
    setAttribute() {}, click() {}, remove() {},
  });
  const elems = new Map();
  const node = (id) => {
    if (!elems.has(id)) elems.set(id, make());
    return elems.get(id);
  };
  let confirmation = false;
  const calls = [];
  const harness = await setupSelected({grants:[]});
  harness.env.tabs.get(21).url = "https://example.com/private-path-marker";
  harness.env.frames.set(21, harness.env.frame("https://example.com/private-path-marker"));
  const browser = harness.env.popup;
  browser.runtime.sendMessage = async message => {
    calls.push([message.type,message]);
    return harness.env.message(message);
  };
  const request = browser.permissions.request;
  browser.permissions.request = async ({origins}) => {
    calls.push(["grant",origins]);return request({origins});
  };
  const previous = new Map();
  const replace = (key, value) => {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  };
  replace("document", { getElementById: node, createElement: make, createTextNode: (text) => text,
    body: { append() {} } });
  let exported;
  const createObjectURL = URL.createObjectURL, revokeObjectURL = URL.revokeObjectURL;
  URL.createObjectURL = blob => { exported = blob; return "blob:synthetic"; };
  URL.revokeObjectURL = () => {};
  let poll;
  replace("setInterval", fn => { poll = fn; return 0; });
  replace("confirm", () => confirmation);
  replace("chrome", browser);
  try {
    await import("../../extension/popup.mjs");
    await new Promise((resolve) => setImmediate(resolve));
    equal(calls.some(([name]) => name === "start" || name === "grant"), false);
    node("hosts").value = "http://assets.test";
    const event = { preventDefault() {} };
    node("hosts").handlers.input(event);
    await flush();
    await node("grant").handlers.click(event);
    await flush();
    await poll();
    deepEqual(calls.find(([name]) => name === "grant")[1], ["https://example.com/*", "http://assets.test/*"]);
    equal(harness.env.wire.some(m => m.type === "start-selected"), false);
    await node("start").handlers.click(event);
    await flush();
    await node("stop").handlers.click(event);
    equal(node("receipt").children[0].textContent, "example.com");
    await node("export").handlers.click(event);
    equal((await exported.text()).includes("/path"), false);
    equal(harness.env.records.size, 0);
    await node("discard").handlers.click(event);
    equal(calls.some(([name]) => name === "discard"), false);
    confirmation = true;
    await node("discard").handlers.click(event);
    equal(calls.some(([name]) => name === "discard"), true);
    equal(node("receipt").children.length, 0);
    const bytes = encode(legacyControlled());
    await node("file").handlers.change({ ...event, target: { value: "", files: [{ size: bytes.length,
      arrayBuffer: async () => bytes.buffer }] } });
    const flatten = n => [n.textContent, ...(n.children ?? []).map(flatten)].filter(Boolean).join(" ");
    ok(flatten(node("receipt")).includes("Request attempts (partial): 5"));
    ok(flatten(node("receipt")).includes("After choice Attempts (partial): 3"));
    equal((await harness.status()).state, "idle");
  } finally {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
