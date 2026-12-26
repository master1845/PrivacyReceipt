// Deterministic, isolated copies. Never writes to extension/ or historical evidence.
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createHash } from "node:crypto";
const root = new URL("../../", import.meta.url);
const out = new URL("../../evidence/session-104-b-review/", import.meta.url);
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
async function tree(dir, prefix = "") {
  const result = new Map();
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const name = prefix + ent.name, path = new URL(ent.name, dir);
    if (ent.isDirectory()) for (const [k, v] of await tree(new URL(ent.name + "/", dir), name + "/")) result.set(k, v);
    else if (ent.isFile()) result.set(name, await readFile(path));
    else throw Error("Unexpected candidate entry.");
  }
  return result;
}
const source = await tree(new URL("../../extension/", import.meta.url));
function replace(files, path, before, after, expected = 1) {
  const text = files.get(path).toString("utf8").replaceAll("\r\n", "\n");
  if (text.split(before).length - 1 !== expected) throw Error("Source anchor mismatch: " + path);
  files.set(path, Buffer.from(text.replaceAll(before, after)));
}
const p = new Map(source);
const tap = (sink, expr) => 'globalThis.__pr104.tap("' + sink + '", ' + expr + ')';
const send = (sink, receiver) => 'globalThis.__pr104.send("' + sink + '", ' + receiver + ', ';
// Static imports evaluate the observer before the worker dependency graph.
p.set("capture-worker.mjs", Buffer.concat([Buffer.from('import "./privacy-observer.js";\n'), p.get("capture-worker.mjs")]));
p.set("privacy-observer.js", await readFile(new URL("./privacy-observer.js", import.meta.url)));
for (const page of ["popup", "controlled"]) {
  replace(p, page + ".html", '<script type="module" src="' + page + '.mjs"></script>',
    '<script src="privacy-observer.js"></script>\n<script type="module" src="' + page + '.mjs"></script>');
}
for (const [path, sink] of [["core/chrome-capture-adapter.mjs", "worker"],
  ["core/controlled-controller.mjs", "worker"]]) {
  replace(p, path, "api.runtime.onMessage.addListener((message, sender, respond) => {",
    "api.runtime.onMessage.addListener((message, sender, respond) => {\n    " +
    tap(sink + "-message-in", "message") + ";");
  replace(p, path, ".then(respond, () => respond(status({ reason: \"operation-failed\" })))",
    ".then(value => respond(" + tap(sink + "-message-out", "value") + "), () => respond(" +
    tap(sink + "-message-out", 'status({ reason: "operation-failed" })') + "))");
  replace(p, path, 'catch { respond(status({ reason: "operation-failed" })); }',
    'catch { respond(' + tap(sink + "-message-out", 'status({ reason: "operation-failed" })') + '); }');
}
replace(p, "core/controlled-controller.mjs", "respond(marker(message, sender));",
  "respond(" + tap("worker-message-out", "marker(message, sender)") + ");");
for (const [path, receiver, sink, count] of [
  ["popup.mjs", "chrome.runtime", "popup-message-out", 2],
  ["core/selected-popup.mjs", "api.runtime", "popup-message-out", 4],
  ["controlled.mjs", "chrome.runtime", "controller-message-out", 1],
  ["core/controlled-bridge.js", "chrome.runtime", "bridge-message-out", 2],
]) replace(p, path, receiver + ".sendMessage(", send(sink, receiver), count);
// Incoming values are observed where the application already consumes them.
replace(p, "popup.mjs", "function updateStatus(status) {",
  "function updateStatus(status) {\n  " + tap("popup-message-in", "status") + ";");
replace(p, "controlled.mjs", "function update(next) {",
  "function update(next) {\n  " + tap("controller-message-in", "next") + ";");
for (const [page, sink] of [["popup", "popup"], ["controlled", "controller"]]) {
  const path = page + ".mjs";
  const text = p.get(path).toString("utf8");
  const next = text.replace(/await send\(([^()\n]*)\)/gu,
    (_, args) => tap(sink + "-message-in", "await send(" + args + ")"));
  if (next === text) throw Error("Missing response handoffs.");
  p.set(path, Buffer.from(next));
}
replace(p, "core/selected-popup.mjs", "if (closed || ticket !== revision) return snapshot();\n    if (result?.detection",
  tap("popup-message-in", "result") + ";\n    if (closed || ticket !== revision) return snapshot();\n    if (result?.detection");
replace(p, "core/selected-popup.mjs", "if (!closed && ticket === revision && checkTicket === checkRevision) {\n      permissionUnavailable",
  tap("popup-message-in", "status") + ";\n    if (!closed && ticket === revision && checkTicket === checkRevision) {\n      permissionUnavailable");
replace(p, "core/selected-popup.mjs", "if (!closed && ticket === revision && checkTicket === checkRevision) {\n          qualification",
  tap("popup-message-in", "result") + ";\n        if (!closed && ticket === revision && checkTicket === checkRevision) {\n          qualification");
replace(p, "core/selected-popup.mjs", 'if (result?.state === "active")',
  tap("popup-message-in", "result") + ';\n    if (result?.state === "active")');
replace(p, "core/controlled-bridge.js", ".then(reply => {",
  ".then(reply => {\n          " + tap("bridge-message-in", "reply") + ";");
replace(p, "core/controlled-bridge.js", 'document.dispatchEvent(new Event("privacyreceipt-choice-ack"));',
  tap("bridge-dom", '"privacyreceipt-choice-ack"') + ';\n            document.dispatchEvent(new Event("privacyreceipt-choice-ack"));');
replace(p, "core/controlled-bridge.js", "return sample();",
  "return " + tap("bridge-message-out", "sample()") + ";");
replace(p, "core/controlled-bridge.js", "return globalThis.__privacyReceiptBridge.sample();",
  "return " + tap("bridge-message-out", "globalThis.__privacyReceiptBridge.sample()") + ";");
const observer = p.get("privacy-observer.js");
p.set("core/controlled-bridge.js", Buffer.concat([observer, Buffer.from("\n"), p.get("core/controlled-bridge.js")]));
const probe = (await readFile(new URL("./storage-probe.mjs", import.meta.url), "utf8"))
  .replace("../../extension/core/receipt-domain-validator.mjs", "./core/receipt-domain-validator.mjs");
p.set("storage-probe.mjs", Buffer.from(probe));
p.set("storage-probe.html", Buffer.from('<!doctype html><html lang="en"><meta charset="utf-8">' +
  '<title>Read-only storage probe</title><button id="read">Read app records once</button>' +
  '<p id="result" role="status">Unread</p><script src="privacy-observer.js"></script>' +
  '<script type="module" src="storage-probe.mjs"></script></html>'));
replace(p, "core/receipt-indexeddb.mjs", "value = request.result;",
  'value = ' + tap("storage-read", "request.result") + ";");
replace(p, "core/receipt-indexeddb.mjs", "store.add(bytes, id)",
  'store.add(' + tap("storage-write", "bytes") + ", id)");
replace(p, "core/receipt-indexeddb.mjs", "store.delete(id)",
  'store.delete(' + tap("storage-delete", "id") + ")");
replace(p, "core/receipt-wire.mjs", "const bytes = new TextEncoder().encode(JSON.stringify(wire));",
  "const bytes = " + tap("receipt-bytes", "new TextEncoder().encode(JSON.stringify(wire))") + ";");
replace(p, "core/capture-core.mjs", "return url.origin;",
  "return " + tap("origin-projection", "url.origin") + ";");
replace(p, "core/handoff-diagnostics.mjs", "events.push(category);",
  "events.push(" + tap("worker-log", "category") + ");");
replace(p, "core/controlled-controller.mjs", "owner.documentOffset = clockOffset(before, now(), result[0].result.at);",
  tap("worker-script-result", "result[0].result") + ";\n      owner.documentOffset = clockOffset(before, now(), result[0].result.at);");
replace(p, "core/controlled-controller.mjs", "const sample = results?.[0];",
  "const sample = results?.[0];\n    " + tap("worker-script-result", "sample?.result") + ";");
for (const [page, sink] of [["popup", "popup"], ["controlled", "controller"]]) {
  replace(p, page + ".mjs", '.textContent = text; };',
    '.textContent = ' + tap(sink + "-render", "text") + "; };");
}
replace(p, "popup.mjs", "renderReceipt(document, byId(\"receipt\"), next.receipt,",
  "renderReceipt(document, byId(\"receipt\"), " + tap("popup-render", "next.receipt") + ",");
replace(p, "controlled.mjs", 'renderReceipt(document, el("receipt"), current.receipt,',
  'renderReceipt(document, el("receipt"), ' + tap("controller-render", "current.receipt") + ",");
replace(p, "controlled.mjs", 'renderReceipt(document, el("individual-" + index), value.receipt,',
  'renderReceipt(document, el("individual-" + index), ' + tap("controller-render", "value.receipt") + ",");
replace(p, "controlled.mjs", 'renderComparison(document, el("comparison"), result);',
  'renderComparison(document, el("comparison"), ' + tap("controller-render", "result") + ");");
replace(p, "popup.mjs", "new Blob([view.bytes],", "new Blob([" + tap("popup-export", "view.bytes") + "],");
replace(p, "controlled.mjs", "new Blob([current.bytes],", "new Blob([" + tap("controller-export", "current.bytes") + "],");
replace(p, "core/popup-receipt.mjs", "export async function readLocalReceipt(file)",
  "export async function readLocalReceipt(file, sink)");
replace(p, "core/popup-receipt.mjs", "canonicalReceipt(new Uint8Array(await file.arrayBuffer()))",
  "canonicalReceipt(globalThis.__pr104.tap(sink, new Uint8Array(await file.arrayBuffer())))");
for (const [page, sink] of [["popup", "popup"], ["controlled", "controller"]]) {
  replace(p, page + ".mjs", "readLocalReceipt(file)", 'readLocalReceipt(file, "' + sink + '-file-read")');
}

// Worker timing candidate contains only a manual, one-shot status view.
const w = new Map(source);
replace(w, "core/chrome-capture-adapter.mjs",
  "api.runtime.onMessage.addListener((message, sender, respond) => {",
  `api.runtime.onMessage.addListener((message, sender, respond) => {
    // Qualification page can request only the reduced, one-shot status.
    if (sender?.id === api.runtime.id && sender.url === api.runtime.getURL("qualification-state.html") &&
        (sender.frameId === undefined || sender.frameId === 0) &&
        (sender.documentLifecycle === undefined || sender.documentLifecycle === "active") &&
        message && Object.keys(message).length === 1 && message.type === "status") {
      const current = status();
      respond({ state: current.state, epoch: current.epoch });
      return false;
    }`);
w.set("qualification-state.html", Buffer.from('<!doctype html><html lang="en"><meta charset="utf-8">' +
  '<title>Qualification state</title><button id="read">Read once</button><p id="state" role="status">Unread</p>' +
  '<script type="module" src="qualification-state.mjs"></script></html>'));
w.set("qualification-state.mjs", Buffer.from(`document.getElementById("read").addEventListener("click", async () => {
  const output = document.getElementById("state");
  try {
    const s = await chrome.runtime.sendMessage({ type: "status" });
    if (!/^[0-9a-f-]{36}$/u.test(s.epoch) ||
        !["idle", "active", "sealing", "finalized", "unavailable", "ready", "permission-preparation"].includes(s.state)) throw Error();
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.epoch));
    const hex = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, "0")).join("");
    output.textContent = s.state + " · generation digest " + hex;
  } catch { output.textContent = "Unavailable"; }
});\n`));

// A distinct disposable copy exercises controls only when a real hook is reached.
// It never sends, persists or exports the synthetic control values.
const calibration = new Map(p);
const calObserver = observer.toString("utf8").replace(
  "let invalid = false, disposed = false;",
  `let invalid = false, disposed = false;
  const controls = new Map();
  function calibrate(sink) {
    if (controls.has(sink)) return;
    const positive = categories.every(c => {
      const result = scan("PR104_" + c.toUpperCase() + "_MARKER");
      return result.complete && result.hits.length === 1 && result.hits[0] === categories.indexOf(c);
    });
    const negative = scan({ state: "idle", count: 1 });
    const bounded = !scan("x".repeat(charsLimit + 1)).complete;
    const acceptsCategory = c => categories.includes(c);
    controls.set(sink, Object.freeze({ positive, negative: negative.complete && !negative.hits.length,
      bounded, rejectsUnknown: !acceptsCategory("unknown") && !acceptsCategory(null) }));
  }`).
  replace("const result = scan(value);", "calibrate(sink);\n    const result = scan(value);").
  replace("function dispose() {", `function calibrationSummary() {
    return Object.freeze([...controls].map(([sink, flags]) => Object.freeze({ sink, ...flags })));
  }
  function dispose() {`).
  replace("disposed = true;", "controls.clear();\n    disposed = true;").
  replace("tap, send, summary, dispose,", "tap, send, summary, dispose, calibrationSummary,");
if (calObserver === observer.toString("utf8") || !calObserver.includes("calibrationSummary"))
  throw Error("Calibration observer anchor mismatch.");
calibration.set("privacy-observer.js", Buffer.from(calObserver));
calibration.set("core/controlled-bridge.js", Buffer.from(
  calibration.get("core/controlled-bridge.js").toString("utf8").replace(observer.toString("utf8"), calObserver)));

const inventoryFile = new URL("CANDIDATE-INVENTORY.json", out);
let previous;
try { previous = JSON.parse(await readFile(inventoryFile, "utf8")); }
catch (error) { if (error.code !== "ENOENT") throw error; }
const labels = { "production-snapshot": "production", "p01-candidate": "privacy",
  "worker-candidate": "worker", "p01-calibration": "calibration" };
for (const [name, key] of Object.entries(labels)) {
  if (!previous || !previous[key]) continue;
  const actual = await tree(new URL(name + "/", out));
  const rows = previous[key].files;
  if (actual.size !== rows.length || rows.some(r => !actual.has(r.path) || hash(actual.get(r.path)) !== r.sha256))
    throw Error("Existing candidate has unrecorded changes: " + name);
}
async function publish(name, files) {
  const folder = new URL(name + "/", out);
  await mkdir(folder, { recursive: true });
  for (const [path, bytes] of files) {
    const target = new URL(path, folder);
    await mkdir(dirname(target.pathname.replace(/^\/(\w:)/u, "$1")), { recursive: true });
    try {
      const existing = await readFile(target);
      if (!existing.equals(bytes)) {
        if (!previous) throw Error("Existing candidate differs: " + path);
        await writeFile(target, bytes);
      }
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await writeFile(target, bytes, { flag: "wx" });
    }
  }
  const inventory = [...files].sort(([a], [b]) => a.localeCompare(b, "en"))
    .map(([path, bytes]) => ({ path, sha256: hash(bytes) }));
  return { files: inventory, treeSha256: hash(JSON.stringify(inventory)) };
}
const inventory = { production: await publish("production-snapshot", source),
  privacy: await publish("p01-candidate", p), worker: await publish("worker-candidate", w),
  calibration: await publish("p01-calibration", calibration) };
const data = JSON.stringify(inventory, null, 2) + "\n";
await writeFile(inventoryFile, data, { flag: previous ? "w" : "wx" });
process.stdout.write("Candidate inventories verified.\n");
