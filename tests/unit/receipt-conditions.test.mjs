import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";

const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => JSON.parse(json));
const encoder = new TextEncoder();

function bytes(index, change = () => {}) {
  const record = structuredClone(examples[index]);
  change(record);
  return encoder.encode(JSON.stringify(record));
}

function rejects(code, left, right, available = [true, true]) {
  const result = evaluateReceiptPairConditions(left, right);
  assert.deepEqual(Object.keys(result).sort(), ["code", "comparisonEligible", "kind", "receipts"]);
  assert.equal(result.kind, "rejected");
  assert.equal(result.code, code);
  assert.equal(result.comparisonEligible, false);
  assert.deepEqual(result.receipts.map(Boolean), available);
  assert.ok(Object.isFrozen(result.receipts));
  assert.deepEqual(evaluateReceiptPairConditions(left, right), result);
  assert.deepEqual(evaluateReceiptPairConditions(right, left), {
    ...result, receipts: [...result.receipts].reverse(),
  });
  return result;
}

function fieldsMatch(left = bytes(0), right = bytes(1)) {
  const result = evaluateReceiptPairConditions(left, right);
  assert.deepEqual(Object.keys(result).sort(), ["arms", "comparisonEligible", "kind"]);
  assert.equal(result.kind, "offline-conditions-met");
  assert.equal(result.comparisonEligible, false);
  assert.deepEqual(evaluateReceiptPairConditions(right, left), result);
  return result.arms;
}

test("UNIT-005 approved synthetic oracle satisfies offline conditions in either input order", () => {
  const a = bytes(0);
  const r = bytes(1);
  const originals = [a.slice(), r.slice()];
  const { accept, reject } = fieldsMatch(a, r);
  assert.deepEqual(accept.receipt, examples[0]);
  assert.deepEqual(reject.receipt, examples[1]);
  for (const arm of [accept, reject]) {
    assert.equal(arm.provenance, "reported");
    assert.ok(Object.isFrozen(arm));
    assert.ok(Object.isFrozen(arm.receipt));
    assert.ok(Object.isFrozen(arm.receipt.phases.post.rows[0]));
  }
  assert.deepEqual([a, r], originals);
});

test("UNIT-005 matching fixture scope stays canonical through the trusted record boundary", () => {
  const record = structuredClone(examples[0]);
  record.scope.hosts.reverse();
  record.phases.baseline.rows.reverse();
  record.phases.post.rows.reverse();
  const canonical = serializeReceipt(record);
  assert.equal(canonical.kind, "serialized");
  assert.deepEqual(fieldsMatch(canonical.bytes), fieldsMatch());
  // Scope permutations on raw bytes still receive the existing wire check.
  rejects("INVALID_RECEIPT", bytes(0, (a) => a.scope.hosts.reverse()), bytes(1), [false, true]);
  // Rows may arrive out of order on the wire. Baseline/oracle checks use tuples.
  fieldsMatch(bytes(0, (a) => a.phases.baseline.rows.reverse()));
});

const invalidReceipts = [
  ["unsupported wire version", "UNSUPPORTED_VERSION", (r) => { r.v = 2; }],
  ["unsupported fixture", "UNSUPPORTED_VERSION", (r) => { r.control.fixture = "consent-demo-2"; }],
  ["unsupported fixture revision", "UNSUPPORTED_VERSION", (r) => { r.control.revision = 2; }],
  ["unsupported protocol revision", "UNSUPPORTED_VERSION", (r) => { r.control.protocol = 2; }],
  ["unsupported domain revision", "UNSUPPORTED_VERSION", (r) => { r.domainRev = "psl-2"; }],
  ["missing scope", "INVALID_RECEIPT", (r) => { delete r.scope; }],
  ["unknown scope", "INVALID_RECEIPT", (r) => { r.scope = null; }],
  ["empty scope", "INVALID_RECEIPT", (r) => { r.scope.hosts = []; }],
  ["incompatible scope", "INVALID_RECEIPT", (r) => {
    for (const host of r.scope.hosts) host.scheme = "https";
  }],
  ["required host missing from complete controlled scope", "INVALID_RECEIPT", (r) => { r.scope.hosts.pop(); }],
  ["claimed choice with an ambiguous marker", "INVALID_RECEIPT", (r) => { r.control.marker = "ambiguous"; }],
  ["impossible readiness/navigation ordering", "INVALID_RECEIPT", (r) => { r.control.navToChoice = [9000, 9100]; }],
  ["incompatible committed site", "INVALID_RECEIPT", (r) => {
    r.site = "neutral.test";
    for (const phase of Object.values(r.phases)) {
      for (const row of phase.rows) row.party = row.domain === r.site ? "first" : "third";
    }
  }],
  ["contradictory complete and permission loss", "INVALID_RECEIPT", (r) => { r.reason = "permission"; }],
  ["contradictory complete and unavailable phase", "INVALID_RECEIPT", (r) => {
    r.phases.post = null;
    r.total = 2;
  }],
  ["duplicate row tuple even when totals match", "INVALID_RECEIPT", (r) => {
    r.phases.post.rows[1] = { ...r.phases.post.rows[0] };
  }],
  ["forged caller flags", "INVALID_RECEIPT", (r) => {
    r.comparisonEligible = true;
    r.provenance = "synthetic";
  }],
  ["unsafe unknown diagnostic field", "INVALID_RECEIPT", (r) => { r.diagnostic = "SYNTHETIC-REJECTED-MARKER"; }],
];

test("UNIT-005 malformed bytes are rejected without echo and preserve the other valid receipt", () => {
  for (const invalid of [encoder.encode("{\"SYNTHETIC-REJECTED-MARKER"), Uint8Array.of(255), new Uint8Array(65_537)]) {
    const result = rejects("INVALID_RECEIPT", invalid, bytes(1), [false, true]);
    assert.equal(result.receipts[1].provenance, "reported");
    assert.deepEqual(result.receipts[1].receipt, examples[1]);
    assert.doesNotMatch(JSON.stringify(result), /SYNTHETIC-REJECTED-MARKER/u);
  }
  let getterCalls = 0;
  const forged = { get candidate() { getterCalls++; return examples[0]; }, comparisonEligible: true };
  rejects("INVALID_RECEIPT", forged, bytes(1), [false, true]);
  assert.equal(getterCalls, 0);
});

for (const [name, code, change] of invalidReceipts) {
  test(`UNIT-005 guard 1 precedes pairing for ${name}`, () => {
    const result = rejects(code, bytes(0), bytes(1, change), [true, false]);
    assert.doesNotMatch(JSON.stringify(result), /SYNTHETIC-REJECTED-MARKER/u);
  });
}

test("UNIT-005 duplicate selection rejects same run, conflicting payload and canonical duplicate", () => {
  const a = bytes(0);
  rejects("DUPLICATE_RUN", a, a);
  rejects("DUPLICATE_RUN", a, bytes(1, (r) => { r.run = examples[0].run; }));
  const reordered = bytes(0, (record) => { record.phases.post.rows.reverse(); });
  assert.notDeepEqual(a, reordered);
  rejects("DUPLICATE_RUN", a, reordered);
  assert.deepEqual(serializeReceipt(JSON.parse(new TextDecoder().decode(a))).bytes,
    serializeReceipt(JSON.parse(new TextDecoder().decode(reordered))).bytes);
});

const conditionFailures = [
  ["missing choice", "CHOICE_MISSING", (r) => { r.control.choice = null; r.control.marker = "unavailable"; }],
  ["same choice", "SAME_CHOICE", (r) => { r.control.choice = "accept"; }],
  ["missing Chrome version", "CONDITION_UNCONFIRMED", (r) => { r.control.chrome = null; }],
  ["missing extension version", "CONDITION_UNCONFIRMED", (r) => { r.control.extension = null; }],
  ["different Chrome version", "ENVIRONMENT_MISMATCH", (r) => { r.control.chrome = "151.0.0.0"; }],
  ["different extension version", "ENVIRONMENT_MISMATCH", (r) => { r.control.extension = "0.1.1"; }],
  ["unconfirmed interaction", "CONDITION_UNCONFIRMED", (r) => { r.control.confirm.interaction = "unconfirmed"; }],
  ["unapproved interaction", "ENVIRONMENT_MISMATCH", (r) => { r.control.confirm.interaction = "fixture-script-1"; }],
  ["unavailable readiness", "MARKER_INVALID", (r) => { r.control.readiness = "unavailable"; }],
  ["ambiguous readiness", "MARKER_INVALID", (r) => { r.control.readiness = "ambiguous"; }],
  ["late Start", "LATE_START", (r) => { r.control.startBeforeNavigation = false; }],
  ["unknown Start order", "LATE_START", (r) => { r.control.startBeforeNavigation = null; }],
  ["unresolved committed site", "NAVIGATION_MISMATCH", (r) => {
    r.site = null;
    for (const phase of Object.values(r.phases)) for (const row of phase.rows) row.party = "unknown";
  }],
];

test("UNIT-005 standalone receipts fail mode guard", () => {
  rejects("WRONG_MODE", bytes(0), bytes(2));
});

test("UNIT-005 unavailable phases remain unavailable in individual incomplete receipts", () => {
  const result = rejects("INCOMPLETE", bytes(0), bytes(4));
  assert.equal(result.receipts[1].receipt.phases.post, null);
});

for (const reason of ["permission", "attribution", "continuity", "navigation", "tab-ended", "early-stop", "missing-marker"]) {
  test(`UNIT-005 declared ${reason} stops at the earlier completeness guard`, () => {
    const right = bytes(1, (r) => { r.status = "incomplete"; r.reason = reason; });
    const result = rejects("INCOMPLETE", bytes(0), right);
    assert.equal(result.receipts[1].receipt.reason, reason);
  });
}

test("UNIT-005 reported missing required host in an incomplete receipt fails completeness", () => {
  const right = bytes(1, (r) => { r.status = "incomplete"; r.reason = "permission"; r.scope.hosts.pop(); });
  rejects("INCOMPLETE", bytes(0), right);
});

for (const [name, code, change] of conditionFailures) {
  test(`UNIT-005 rejects ${name}`, () => rejects(code, bytes(0), bytes(1, change)));
}

test("UNIT-005 all six operator confirmations must be true", () => {
  const fields = Object.keys(examples[1].control.confirm).filter((key) => key !== "interaction");
  assert.equal(fields.length, 6);
  for (const key of fields) {
    for (const value of [null, false]) {
      rejects("CONDITION_UNCONFIRMED", bytes(0), bytes(1, (r) => { r.control.confirm[key] = value; }));
    }
  }
});

test("UNIT-005 matching versions preserve their different reported sources", () => {
  const { accept, reject } = fieldsMatch(bytes(0), bytes(1, (r) => { r.control.versionSource = "mixed"; }));
  assert.equal(accept.receipt.control.versionSource, "operator");
  assert.equal(reject.receipt.control.versionSource, "mixed");
  assert.equal(reject.provenance, "reported");
});

test("UNIT-005 exact lower Stop threshold admits 10000 ms and rejects 9999 ms", () => {
  rejects("EARLY_STOP", bytes(0), bytes(1, (r) => { r.control.choiceToStop = [9999, 10001]; }));
  fieldsMatch(bytes(0), bytes(1, (r) => { r.control.choiceToStop = [10000, 10002]; }));
  fieldsMatch(bytes(0), bytes(1, (r) => { r.control.choiceToStop = [299_999, 300_000]; }));
});

test("UNIT-005 readiness-to-choice tolerance admits exact endpoints and rejects overlap", () => {
  const accept = bytes(0, (a) => { a.control.navToChoice = [11500, 11500]; });
  const ready = (interval) => bytes(1, (r) => {
    r.control.readyToChoice = interval;
    r.control.navToChoice = [11500, 11500];
  });
  for (const interval of [[9000, 9000], [11000, 11000], [9000, 11000], [9500, 10500]]) {
    fieldsMatch(accept, ready(interval));
  }
  for (const interval of [[8999, 10000], [10000, 11001], [8999, 11001]]) {
    rejects("TIMING_MISMATCH", accept, ready(interval));
  }
});

test("UNIT-005 navigation-to-choice uses worst case at 1000 and 1001 ms and rejects wide bounds", () => {
  const nav = (index, interval) => bytes(index, (r) => { r.control.navToChoice = interval; });
  fieldsMatch(nav(0, [10500, 11000]), nav(1, [11000, 11500]));
  rejects("TIMING_MISMATCH", nav(0, [10500, 11000]), nav(1, [11000, 11501]));
  rejects("TIMING_MISMATCH", nav(0, [10001, 12001]), nav(1, [10001, 12001]));
});

for (const field of ["readyToChoice", "navToChoice", "choiceToStop"]) {
  test(`UNIT-005 unknown ${field} fails timing`, () => {
    rejects("TIMING_MISMATCH", bytes(0), bytes(1, (r) => { r.control[field] = null; }));
  });
}

function changeBaseline(record) {
  record.phases.baseline.rows.pop();
  record.phases.baseline.rows[0].count = 2;
}

test("UNIT-005 canonical baseline mismatches reject and equal incorrect baselines fail the oracle", () => {
  rejects("BASELINE_MISMATCH", bytes(0), bytes(1, changeBaseline));
  rejects("ORACLE_MISMATCH", bytes(0, changeBaseline), bytes(1, changeBaseline));
});

test("UNIT-005 wrong post-choice counts or tuples fail even with unchanged totals", () => {
  rejects("ORACLE_MISMATCH", bytes(0, (a) => {
    const [first, , tracker] = a.phases.post.rows;
    a.phases.post.rows = [first, { ...tracker, count: 2 }];
  }), bytes(1));
  rejects("ORACLE_MISMATCH", bytes(0, (a) => { a.phases.post.rows[2].rule = null; }), bytes(1));
  rejects("ORACLE_MISMATCH", bytes(0), bytes(1, (r) => {
    r.phases.post.rows[1].domain = "tracker.test";
  }));
  rejects("ORACLE_MISMATCH", bytes(0), bytes(1, (r) => {
    r.phases.post.rows.pop(); r.phases.post.total--; r.total--;
  }));
});

test("UNIT-005 combined faults return the first applicable ordered code in either input order", () => {
  rejects("INVALID_RECEIPT", Uint8Array.of(255), bytes(1, (r) => { r.v = 2; }), [false, false]);
  rejects("UNSUPPORTED_VERSION", bytes(0, (a) => { a.v = 2; }), bytes(0), [false, true]);
  rejects("DUPLICATE_RUN", bytes(0, (a) => { a.status = "incomplete"; a.reason = "permission"; }), bytes(0));
  rejects("WRONG_MODE", bytes(2), bytes(4));
  rejects("INCOMPLETE", bytes(0), bytes(1, (r) => {
    r.status = "incomplete"; r.reason = "missing-marker"; r.control.choice = null;
  }));
  rejects("SAME_CHOICE", bytes(0), bytes(1, (r) => {
    r.control.choice = "accept"; r.control.confirm.sameNetwork = false;
  }));
  rejects("CONDITION_UNCONFIRMED", bytes(0, (a) => { a.control.confirm.sameStartingPage = false; }), bytes(1, (r) => {
    r.control.chrome = "151"; r.control.readiness = "ambiguous";
  }));
  rejects("MARKER_INVALID", bytes(0, (a) => { a.control.startBeforeNavigation = false; }), bytes(1, (r) => {
    r.control.readiness = "ambiguous"; r.control.choiceToStop = [9, 10];
  }));
  rejects("EARLY_STOP", bytes(0, (a) => { a.control.choiceToStop = [9, 10]; }), bytes(1, (r) => {
    r.control.navToChoice = null; changeBaseline(r);
  }));
  rejects("TIMING_MISMATCH", bytes(0, (a) => { a.control.navToChoice = null; }), bytes(1, changeBaseline));
  rejects("BASELINE_MISMATCH", bytes(0, changeBaseline), bytes(1, (r) => { r.phases.post.rows[1].domain = "tracker.test"; }));
});
