import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";
import {
  calculateSyntheticComparison, calculateSyntheticObservationPhase,
} from "../../tools/comparison/synthetic-comparison.mjs";

const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => JSON.parse(json));
const encoder = new TextEncoder();

function example(index, change = () => {}) {
  const record = structuredClone(examples[index]);
  change(record);
  return record;
}

function encode(record) {
  return encoder.encode(JSON.stringify(record));
}

function canonicalBytes(record) {
  const result = serializeReceipt(record);
  assert.equal(result.kind, "serialized", result.code);
  return result.bytes;
}

// Oracle rehearsal only. The calculator itself receives oriented inputs and
// performs arithmetic. The rehearsal supplies a fixture field verdict first.
function rehearseOracle(left, right) {
  const result = evaluateReceiptPairConditions(left, right);
  if (result.kind === "rejected") return result;
  return calculateSyntheticComparison(canonicalBytes(result.arms.accept.receipt), canonicalBytes(result.arms.reject.receipt));
}

const shared = ["fixture.test", "neutral.test"];
const first = { domain: "fixture.test", party: "first", rule: null, acceptCount: 1, rejectCount: 1 };
const neutral = { domain: "neutral.test", party: "third", rule: null, acceptCount: 1, rejectCount: 1 };
const tracker = { domain: "tracker.test", party: "third", rule: "fixture-1-tracker", acceptCount: 1, rejectCount: 0 };

test("UNIT-005 approved synthetic oracle has exact phase totals, tuples and presence", () => {
  const accept = encode(example(0));
  const reject = encode(example(1));
  const result = rehearseOracle(accept, reject);
  assert.equal(result.kind, "synthetic-calculation");
  assert.equal(result.comparisonEligible, false);
  assert.deepEqual(result.totals, { accept: 5, reject: 4 });
  assert.deepEqual(result.phases.baseline, {
    totals: { accept: 2, reject: 2 },
    rows: [first, neutral],
    domains: [
      { domain: "fixture.test", acceptCount: 1, rejectCount: 1 },
      { domain: "neutral.test", acceptCount: 1, rejectCount: 1 },
    ],
    unknown: { accept: [], reject: [] },
    presence: { shared, acceptOnly: [], rejectOnly: [] },
    sharedCountDifferences: [],
  });
  assert.deepEqual(result.phases.post, {
    totals: { accept: 3, reject: 2 },
    rows: [first, neutral, tracker],
    domains: [...result.phases.baseline.domains, { domain: "tracker.test", acceptCount: 1, rejectCount: 0 }],
    unknown: { accept: [], reject: [] },
    presence: { shared, acceptOnly: ["tracker.test"], rejectOnly: [] },
    sharedCountDifferences: [],
  });
  assert.deepEqual(result.arms, {
    accept: { provenance: "reported", scope: examples[0].scope, status: "complete", reason: null },
    reject: { provenance: "reported", scope: examples[1].scope, status: "complete", reason: null },
  });
  assert.deepEqual(rehearseOracle(reject, accept), result);
});

test("UNIT-005 the oracle rehearsal returns only the safe rejection for non-oracle receipts", () => {
  const accept = encode(example(0));
  const wrongReject = encode(example(1, (r) => { r.phases.post.rows[1].domain = "tracker.test"; }));
  const result = rehearseOracle(accept, wrongReject);
  assert.deepEqual(result, evaluateReceiptPairConditions(accept, wrongReject));
  assert.equal(result.code, "ORACLE_MISMATCH");
  assert.deepEqual(Object.keys(result).sort(), ["code", "comparisonEligible", "kind", "receipts"]);
});

// The following cases are synthetic calculation inputs, outside the fixture
// oracle and pair evaluator. Choice labels in the calculation are slot names.
function nonOracleRecords() {
  const accept = example(0, (a) => {
    a.phases.post = {
      total: 7,
      rows: [
        { domain: "tracker.test", party: "third", rule: "fixture-1-tracker", count: 2 },
        { domain: "neutral.test", party: "third", rule: null, count: 1 },
        { domain: "tracker.test", party: "third", rule: null, count: 4 },
      ],
    };
    a.total = 9;
  });
  const reject = example(1, (r) => {
    r.phases.post = {
      total: 4,
      rows: [
        { domain: "tracker.test", party: "third", rule: null, count: 3 },
        { domain: "fixture.test", party: "first", rule: null, count: 1 },
      ],
    };
    r.total = 6;
  });
  return [accept, reject];
}

test("UNIT-005 synthetic arithmetic preserves tuple splits and aggregates each known domain once", () => {
  const [a, r] = nonOracleRecords().map(encode);
  const inputBytes = [a.slice(), r.slice()];
  const result = calculateSyntheticComparison(a, r);
  assert.equal(result.kind, "synthetic-calculation");
  assert.equal(result.comparisonEligible, false);
  assert.deepEqual(result.totals, { accept: 9, reject: 6 });
  assert.deepEqual(result.phases.post.totals, { accept: 7, reject: 4 });
  assert.deepEqual(result.phases.baseline.presence, { shared, acceptOnly: [], rejectOnly: [] });
  assert.deepEqual(result.phases.post.presence, {
    shared: ["tracker.test"], acceptOnly: ["neutral.test"], rejectOnly: ["fixture.test"],
  });
  assert.deepEqual(result.phases.post.rows, [
    { ...first, acceptCount: 0 },
    { ...neutral, rejectCount: 0 },
    { ...tracker, rule: null, acceptCount: 4, rejectCount: 3 },
    { ...tracker, acceptCount: 2 },
  ]);
  assert.deepEqual(result.phases.post.sharedCountDifferences, [
    { domain: "tracker.test", acceptCount: 6, rejectCount: 3 },
  ]);
  assert.deepEqual([a, r], inputBytes);
  assert.ok(Object.isFrozen(result.phases.post.sharedCountDifferences[0]));
  assert.throws(() => { result.phases.post.rows[0].acceptCount = 42; }, TypeError);
  assert.deepEqual(calculateSyntheticComparison(a, r), result);
});

test("UNIT-005 synthetic arithmetic ordering is stable under permitted row and scope permutations", () => {
  const [a, r] = nonOracleRecords();
  const expected = calculateSyntheticComparison(encode(a), encode(r));
  for (const record of [a, r]) {
    record.scope.hosts.reverse();
    record.phases.baseline.rows.reverse();
    record.phases.post.rows.reverse();
  }
  assert.deepEqual(calculateSyntheticComparison(canonicalBytes(a), canonicalBytes(r)), expected);
  a.scope.hosts.reverse();
  r.scope.hosts.reverse();
  assert.deepEqual(calculateSyntheticComparison(encode(a), encode(r)), expected);
});

test("UNIT-005 observed empty is zero, while unavailable suppresses presence and count differences", () => {
  const empty = encode(example(0, (a) => {
    a.phases.post = { total: 0, rows: [] };
    a.total = 2;
  }));
  const unavailable = encode(example(1, (r) => {
    r.status = "incomplete";
    r.reason = "continuity";
    r.phases.post = null;
    r.total = 2;
  }));
  const zeroResult = calculateSyntheticComparison(empty, encode(example(1)));
  assert.deepEqual(zeroResult.phases.post.totals, { accept: 0, reject: 2 });
  assert.deepEqual(zeroResult.phases.post.presence, { shared: [], acceptOnly: [], rejectOnly: shared });
  assert.deepEqual(calculateSyntheticComparison(empty, empty).phases.post, {
    totals: { accept: 0, reject: 0 }, rows: [], domains: [], unknown: { accept: [], reject: [] },
    presence: { shared: [], acceptOnly: [], rejectOnly: [] }, sharedCountDifferences: [],
  });
  const unavailableResult = calculateSyntheticComparison(encode(example(0)), unavailable);
  assert.deepEqual(unavailableResult.phases.post.totals, { accept: 3, reject: null });
  assert.equal(unavailableResult.phases.post.presence, null);
  assert.equal(unavailableResult.phases.post.sharedCountDifferences, null);
  assert.equal(unavailableResult.phases.post.unknown.reject, null);
  assert.deepEqual(unavailableResult.phases.post.rows, [first, neutral, tracker].map((row) => ({ ...row, rejectCount: null })));
  assert.deepEqual(unavailableResult.phases.baseline.presence, { shared, acceptOnly: [], rejectOnly: [] });
  assert.equal(unavailableResult.arms.reject.status, "incomplete");
  assert.equal(unavailableResult.arms.reject.reason, "continuity");
  const bothUnavailable = calculateSyntheticComparison(unavailable, unavailable);
  assert.deepEqual(bothUnavailable.phases.post, {
    totals: { accept: null, reject: null }, rows: [], domains: [], unknown: { accept: null, reject: null },
    presence: null, sharedCountDifferences: null,
  });
});

function syntheticObservation(hosts, rows) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return example(2, (receipt) => {
    receipt.site = null;
    receipt.scope.hosts = hosts.map((host) => ({ scheme: "https", host }));
    receipt.phases.observation = { total, rows };
    receipt.total = total;
  });
}

test("UNIT-005 unknown-domain buckets stay separate and visible under each arm's coverage", () => {
  const known = { domain: "example.com", party: "unknown", rule: null, count: 1 };
  const unknownA = { domain: null, party: "unknown", rule: null, count: 2 };
  const unknownR = { ...unknownA, count: 3 };
  const a = syntheticObservation(["example.com", "synthetic-a"], [known, unknownA]);
  const r = syntheticObservation(["example.com", "synthetic-r"], [unknownR, known]);
  const result = calculateSyntheticObservationPhase(encode(a), encode(r));
  assert.equal(result.kind, "synthetic-calculation");
  assert.equal(result.comparisonEligible, false);
  const phase = result.phases.observation;
  assert.deepEqual(phase.totals, { accept: 3, reject: 4 });
  assert.deepEqual(phase.unknown, { accept: [unknownA], reject: [unknownR] });
  assert.deepEqual(phase.rows, [{ domain: "example.com", party: "unknown", rule: null, acceptCount: 1, rejectCount: 1 }]);
  assert.deepEqual(phase.presence, { shared: ["example.com"], acceptOnly: [], rejectOnly: [] });
  assert.deepEqual(phase.sharedCountDifferences, []);
  assert.deepEqual(result.arms.accept.scope, a.scope);
  assert.deepEqual(result.arms.reject.scope, r.scope);
  assert.equal(result.arms.accept.provenance, "reported");
  assert.equal(result.arms.reject.provenance, "reported");
});

test("UNIT-005 synthetic output remains bounded at usable scope and attempt limits", () => {
  const hostsFor = (prefix) => Array.from({ length: 16 }, (_, i) => `${prefix}${String(i).padStart(2, "0")}.com`);
  const dense = (prefix) => {
    const hosts = hostsFor(prefix);
    return syntheticObservation(hosts, hosts.map((domain) => ({ domain, party: "unknown", rule: null, count: 625 })));
  };
  const accept = dense("examplea");
  const reject = dense("exampler");
  const a = encode(accept);
  const r = encode(reject);
  const result = calculateSyntheticObservationPhase(a, r);
  assert.equal(result.kind, "synthetic-calculation");
  assert.deepEqual(result.totals, { accept: 10_000, reject: 10_000 });
  assert.equal(result.phases.observation.rows.length, 32);
  assert.equal(result.phases.observation.domains.length, 32);
  assert.deepEqual(result.phases.observation.presence, { shared: [], acceptOnly: hostsFor("examplea"), rejectOnly: hostsFor("exampler") });
  assert.deepEqual(calculateSyntheticObservationPhase(a, r), result);
  accept.phases.observation.rows[0].count++;
  accept.phases.observation.total++;
  accept.total++;
  assert.deepEqual(calculateSyntheticObservationPhase(encode(accept), r), {
    kind: "rejected", code: "INVALID_SYNTHETIC_INPUT", comparisonEligible: false,
  });
});

test("UNIT-005 arithmetic rejects unsafe, over-limit and incorrect-mode inputs without partial results", () => {
  const accept = encode(example(0));
  const malformed = encoder.encode("SYNTHETIC-REJECTED-MARKER");
  const tooManyRows = encode(example(1, (r) => {
    r.phases.post.rows = Array.from({ length: 127 }, () => r.phases.baseline.rows[0]);
  }));
  const forged = encode({ ...example(1), comparisonEligible: true, imported: true });
  for (const right of [malformed, tooManyRows, forged, new Uint8Array(65_537), encode(example(2))]) {
    const result = calculateSyntheticComparison(accept, right);
    assert.deepEqual(result, { kind: "rejected", code: "INVALID_SYNTHETIC_INPUT", comparisonEligible: false });
    assert.doesNotMatch(JSON.stringify(result), /SYNTHETIC-REJECTED-MARKER/u);
  }
});
