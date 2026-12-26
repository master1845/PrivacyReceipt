import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { validateWorkerEvidence, syntheticWorkerEvidence } from "./worker-evidence.mjs";
import { negativeCorpus, comparisonCases } from "./negative-corpus.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { compareControlledReceipts } from "../../extension/core/comparison-view.mjs";
import { createLedger, classifyRoute } from "./fixture-model.mjs";
import { functionalKinds, validateFunctionalEvidence, syntheticFunctionalEvidence } from "./functional-evidence.mjs";
import { inspectStoredRecords } from "./storage-probe.mjs";

const observer = readFileSync(new URL("./privacy-observer.js", import.meta.url), "utf8");
const calibration = readFileSync(new URL("../../evidence/session-104-b-review/p01-calibration/privacy-observer.js", import.meta.url), "utf8");
function realm(source) {
  const context = createContext({ TextDecoder, TextEncoder });
  runInContext(source, context);
  return code => runInContext(code, context);
}
const vocab = realm(observer)("JSON.stringify(__pr104.vocabulary)");
const { sinks, categories } = JSON.parse(vocab);
for (const sink of sinks) {
  test("P01 socket-free observer controls " + sink, () => {
    const run = realm(observer);
    for (const category of categories) {
      run(`__pr104.tap(${JSON.stringify(sink)}, "PR104_${category.toUpperCase()}_MARKER"); void 0`);
    }
    run(`__pr104.tap(${JSON.stringify(sink)}, { state: "idle", count: 1 }); void 0`);
    const summary = run("JSON.stringify(__pr104.summary())");
    const row = JSON.parse(summary).rows.find(r => r.sink === sink);
    assert.equal(row.count, categories.length + 1);
    for (const c of categories) assert.equal(row.hits[c], 1);
    assert.equal(summary.includes("PR104_"), false);
    run(`__pr104.tap(${JSON.stringify(sink)}, "x".repeat(65537)); void 0`);
    assert.equal(JSON.parse(run("JSON.stringify(__pr104.summary())")).rows.find(r => r.sink === sink).incomplete, 1);
    run('__pr104.tap("unknown", null); __pr104.dispose();');
    const end = JSON.parse(run("JSON.stringify(__pr104.summary())"));
    assert.equal(end.invalid, true);
    assert.equal(end.disposed, true);
    assert.equal(end.rows.every(r => !r.count && Object.values(r.hits).every(n => n === 0)), true);
  });
  test("P01 calibration hook " + sink, () => {
    const run = realm(calibration);
    run(`__pr104.tap(${JSON.stringify(sink)}, { state: "idle" }); void 0`);
    const rows = JSON.parse(run("JSON.stringify(__pr104.calibrationSummary())"));
    assert.deepEqual(rows, [{ sink, positive: true, negative: true, bounded: true, rejectsUnknown: true }]);
    run("__pr104.dispose()");
    assert.equal(run("__pr104.calibrationSummary().length"), 0);
  });
}
test("observer saturates without retaining values", () => {
  const run = realm(observer);
  run('for (let i = 0; i < 65537; i++) __pr104.tap("worker-message-in", 1);');
  const value = JSON.parse(run("JSON.stringify(__pr104.summary())"));
  assert.equal(value.invalid, true);
  assert.equal(value.rows.find(r => r.sink === "worker-message-in").count, 65535);
});
test("send preserves receiver, promise and thrown errors", () => {
  const run = realm(observer);
  assert.equal(run(`(() => { const p = Promise.resolve(1); const r = { sendMessage() {
    if (this !== r) throw Error(); return p; } }; return __pr104.send("popup-message-out", r, {}) === p; })()`), true);
  assert.equal(run(`(() => { const e = Error(); try { __pr104.send("popup-message-out",
    { sendMessage() { throw e; } }, {}); } catch (caught) { return caught === e; } })()`), true);
});
test("read-only storage probe validates bounded envelopes without returning bytes", () => {
  const value = new Uint8Array(corpusForProbe().length + 2);
  value[0] = 1; value.set(corpusForProbe(), 2);
  let observations = 0;
  assert.deepEqual(inspectStoredRecords([value], () => observations++), { valid: true, count: 1, invalid: 0 });
  assert.equal(observations, 1);
  assert.deepEqual(inspectStoredRecords([new Uint8Array([0])]), { valid: false, count: 1, invalid: 1 });
  assert.deepEqual(inspectStoredRecords(Array(21).fill(value)), { valid: false, count: 0, invalid: 0 });
});
function corpusForProbe() {
  return readFileSync(new URL("../../evidence/session-100-review/artifacts/A-accept.json", import.meta.url));
}
for (const kind of ["W01", "W02"]) {
  test(kind + " ordered lifecycle and adverse controls", () => {
    const make = () => syntheticWorkerEvidence(kind);
    const verdict = e => validateWorkerEvidence(kind, e).verdict;
    assert.equal(verdict(make()), "logic-pass");
    for (const edit of [
      e => e.events.splice(3, 1), e => e.events.reverse(), e => { e.events[1].generation = 2; },
      e => { e.events.find(x => x.step === "status").generation = 0; },
      e => { e.observerInterference = true; }, e => { e.noPolling = false; },
      e => { e.calibration = false; }, e => { e.noReload = false; },
      e => { e.events.find(x => x.step === (kind === "W01" ? "inactive" : "stopped")).state = "none"; },
    ]) { const e = make(); edit(e); assert.equal(verdict(e), "inconclusive"); }
    for (const edit of [
      e => { e.silentResume = true; }, e => { e.duplicates = true; },
      e => { e.completeAcrossGap = true; },
      e => { e.events.find(x => x.step === "stop-check").state = "finalized"; },
    ]) { const e = make(); edit(e); assert.equal(verdict(e), "fail"); }
  });
}
for (const kind of functionalKinds) {
  test(kind + " ordered fixture evidence", () => {
    const make = () => syntheticFunctionalEvidence(kind);
    const verdict = e => validateFunctionalEvidence(kind, e).verdict;
    assert.equal(verdict(make()), "logic-pass");
    let e = make(); e.events.reverse(); assert.equal(verdict(e), "inconclusive");
    if (e.events.some(x => x.fixture)) {
      e = make(); e.events.find(x => x.fixture).fixture.unexpected++; assert.equal(verdict(e), "inconclusive");
      e = make(); e.events.find(x => x.fixture).fixture.rows[0].duplicate++; assert.equal(verdict(e), "inconclusive");
    }
    e = make(); e.events[0].count++; assert.equal(verdict(e), "fail");
  });
}
test("AC02 excludes frame navigation and counts the eligible child once", () => {
  const make = () => syntheticFunctionalEvidence("AC02-isolation");
  const verdict = e => validateFunctionalEvidence("AC02-isolation", e).verdict;
  const evidence = make();
  assert.deepEqual(evidence.events.map(e => [e.step, e.count]), [
    ["start", 0], ["other", 0], ["selected", 1], ["frame", 1], ["child", 2], ["navigate", 2],
  ]);
  assert.equal(verdict(evidence), "logic-pass");
  for (const [index, count] of [[1, 1], [2, 0], [3, 2], [4, 3], [5, 3]]) {
    const changed = make();
    changed.events[index].count = count;
    assert.equal(verdict(changed), "fail");
  }
  const old = make();
  [0, 0, 1, 2, 3, 3].forEach((count, i) => { old.events[i].count = count; });
  assert.equal(verdict(old), "fail");
});
const base = new URL("../../evidence/session-100-review/artifacts/", import.meta.url);
const corpus = negativeCorpus(...["A-accept.json", "B-reject.json"].map(n => readFileSync(new URL(n, base))));
for (const [name, a, b, code] of comparisonCases) {
  test("comparison " + name, () => {
    const left = corpus[a + ".json"], right = corpus[b + ".json"];
    if (!["scope", "policy"].includes(name)) {
      for (const bytes of [left, right]) assert.equal(inspectReceiptDomains(bytes).kind, "domain-validated");
    }
    assert.equal(compareControlledReceipts(left, right, true).code, code);
  });
}
test("reused positive pair retains oracle and input orientation", () => {
  for (const [a, b] of [["accept", "reject"], ["reject", "accept"]]) {
    const result = compareControlledReceipts(corpus[a + ".json"], corpus[b + ".json"], true);
    assert.equal(result.kind, "comparison");
    assert.deepEqual(result.phases.post.presence.acceptOnly, ["tracker.test"]);
    assert.deepEqual(result.phases.post.presence.rejectOnly, []);
  }
});
test("revocation is a distinct expected arrival, never an arbitrary arrival", () => {
  const ledger = createLedger(); ledger.begin("revoked");
  ledger.record(classifyRoute("fixture.test", "GET", "/qual/revoked.png").slot);
  assert.equal(ledger.snapshot().valid, true);
  ledger.record("revoked"); assert.equal(ledger.snapshot().valid, false);
  ledger.begin("revoked"); ledger.record("post"); assert.equal(ledger.snapshot().valid, false);
});
