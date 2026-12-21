import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";

const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const encoder = new TextEncoder();
const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => JSON.parse(json));

function candidate(index = 3) {
  return structuredClone(examples[index]);
}

function serialized(input) {
  const outcome = serializeReceipt(input);
  assert.equal(outcome.kind, "serialized", outcome.code);
  assert.equal(outcome.importEligible, false);
  assert.equal(outcome.comparisonEligible, false);
  assert.ok(outcome.bytes instanceof Uint8Array);
  return outcome.bytes;
}

function rejected(input, code = "INVALID_FIELDS") {
  assert.deepEqual(serializeReceipt(input), {
    kind: "rejected", importEligible: false, comparisonEligible: false, code,
  });
}

function revalidate(bytes) {
  const structural = inspectReceiptBytes(bytes);
  assert.equal(structural.kind, "domain-validation-required");
  assert.equal(structural.importEligible, false);
  const domain = inspectReceiptDomains(bytes);
  assert.equal(domain.kind, "domain-validated");
  assert.equal(domain.provenance, "reported");
  assert.equal(domain.importEligible, false);
  assert.equal(domain.comparisonEligible, false);
  assert.deepEqual(domain.candidate, structural.candidate);
  return domain.candidate;
}

function reverseObjectKeys(value) {
  if (Array.isArray(value)) return value.map(reverseObjectKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).reverse().map(([key, child]) => [key, reverseObjectKeys(child)]));
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

function row(domain, party = "third", count = 1, rule = null) {
  return { domain, party, rule, count };
}

function phase(rows) {
  return { total: rows.reduce((sum, item) => sum + item.count, 0), rows };
}

function longScopeHost(index, length) {
  const registrableLabel = String(index).padStart(2, "0") + "d".repeat(length - 198);
  return ["a".repeat(63), "b".repeat(63), "c".repeat(63), registrableLabel, "com"].join(".");
}

test("UNIT-004-V35 reproduces all five documented examples as exact canonical UTF-8", async (t) => {
  const names = ["controlled accept", "controlled reject", "standalone", "empty standalone", "incomplete controlled"];
  assert.equal(examples.length, names.length);
  for (const [index, name] of names.entries()) {
    await t.test(name, () => {
      const input = deepFreeze(candidate(index));
      const bytes = serialized(input);
      const text = decoder.decode(bytes);
      assert.equal(text, JSON.stringify(examples[index]));
      assert.deepEqual(encoder.encode(text), bytes);
      const parsed = revalidate(bytes);
      assert.deepEqual(parsed, input);
      assert.deepEqual(serialized(parsed), bytes);
      t.diagnostic(`${name}: ${bytes.length} bytes`);
    });
  }
});

test("UNIT-004-V36 serialization ignores object insertion order and creates new byte arrays", () => {
  const input = candidate(0);
  const bytes = serialized(input);
  const repeat = serialized(input);
  const reordered = reverseObjectKeys(input);
  const nullPrototype = Object.assign(Object.create(null), reordered);
  assert.notEqual(JSON.stringify(reordered), JSON.stringify(input));
  assert.notEqual(bytes.buffer, repeat.buffer);
  assert.deepEqual(repeat, bytes);
  assert.deepEqual(serialized(reordered), bytes);
  assert.deepEqual(serialized(nullPrototype), bytes);
  repeat.fill(0);
  assert.deepEqual(serialized(input), bytes);
});

test("UNIT-004-V37 orders scope by ASCII scheme/host and rows by domain with null first", () => {
  const input = candidate();
  input.scope.hosts = [
    { scheme: "https", host: "a.example.com" },
    { scheme: "http", host: "aa.com" },
    { scheme: "http", host: "localhost" },
    { scheme: "http", host: "a-a.com" },
    { scheme: "http", host: "a0.com" },
  ];
  input.phases.observation = phase([
    row("example.com"), row("aa.com"), row(null, "unknown"), row("a-a.com"), row("a0.com"),
  ]);
  input.total = 5;
  const before = structuredClone(input);
  const canonical = revalidate(serialized(deepFreeze(input)));
  assert.deepEqual(canonical.scope.hosts.map(({ scheme, host }) => [scheme, host]), [
    ["http", "a-a.com"], ["http", "a0.com"], ["http", "aa.com"], ["http", "localhost"],
    ["https", "a.example.com"],
  ]);
  assert.deepEqual(canonical.phases.observation.rows.map(({ domain }) => domain), [
    null, "a-a.com", "a0.com", "aa.com", "example.com",
  ]);
  assert.deepEqual(input, before);
});

test("UNIT-004-V38 orders rule splits within a domain and keeps timing endpoint order", () => {
  const input = candidate(0);
  input.scope.hosts.reverse();
  const post = input.phases.post;
  post.rows.reverse();
  post.rows.unshift(row("tracker.test"));
  post.total++;
  input.total++;
  const canonical = revalidate(serialized(input));
  assert.deepEqual(canonical.phases.post.rows, [
    row("fixture.test", "first"), row("neutral.test"), row("tracker.test"),
    row("tracker.test", "third", 1, "fixture-1-tracker"),
  ]);
  for (const key of ["readyToChoice", "navToChoice", "choiceToStop"]) {
    assert.deepEqual(canonical.control[key], input.control[key]);
  }
  input.control.readyToChoice.reverse();
  rejected(input, "INVALID_INVARIANT");
});

test("UNIT-004-V39 preserves an observed zero and a null phase in the same incomplete receipt", () => {
  const input = candidate(4);
  input.phases.baseline = { total: -0, rows: [] };
  input.total = -0;
  const canonical = revalidate(serialized(input));
  assert.equal(canonical.status, "incomplete");
  assert.equal(canonical.reason, "continuity");
  assert.equal(canonical.phases.post, null);
  assert.equal(canonical.control.choiceToStop, null);
  assert.deepEqual(canonical.phases.baseline, { total: 0, rows: [] });
  assert.equal(canonical.total, 0);
  assert.ok(Object.is(input.total, -0));
  input.status = "complete";
  input.reason = null;
  rejected(input, "INVALID_INVARIANT");
});

test("UNIT-004-V40 covers 15, 16 and 17 scope hosts and a valid dense, long-host receipt", (t) => {
  for (const length of [15, 16, 17]) {
    const input = candidate();
    input.scope.hosts = Array.from({ length }, (_, index) => ({ scheme: "https", host: longScopeHost(index, 253) }));
    input.phases.observation = phase(input.scope.hosts.map(({ host }, index) =>
      row(host.split(".").slice(-2).join("."), "third", index === 0 ? 10_001 - length : 1)));
    input.total = 10_000;
    if (length === 17) {
      rejected(input);
      continue;
    }
    const bytes = serialized(input);
    assert.deepEqual(revalidate(bytes), input);
    assert.equal(input.scope.hosts.every(({ host }) => host.length === 253), true);
    const tokens = decoder.decode(bytes).match(/"(?:[^"\\]|\\.)*"|[{}\[\]:,]|\d+|true|false|null/gu).length;
    t.diagnostic(`${length} hosts/rows, total 10000: ${bytes.length} bytes, ${tokens} lexical tokens`);
  }
});

test("UNIT-004-V41 enforces the decoded host-string boundary and preserves ASCII IDNA", () => {
  const input = candidate();
  for (const length of [252, 253, 254]) {
    input.scope.hosts[0].host = longScopeHost(0, length);
    assert.equal(input.scope.hosts[0].host.length, length);
    if (length === 254) rejected(input);
    else assert.deepEqual(revalidate(serialized(input)), input);
  }
  input.site = "xn--bcher-kva.de";
  input.scope.hosts[0].host = input.site;
  assert.deepEqual(revalidate(serialized(input)), input);
  input.scope.hosts[0].host = "bücher.de";
  rejected(input, "UNSAFE_INPUT");
  input.scope.hosts[0].host = "XN--BCHER-KVA.DE.";
  rejected(input, "UNSAFE_INPUT");
});

test("UNIT-004-V42 checks 127, 128 and 129 single-array and cumulative rows", () => {
  const rows = Array.from({ length: 129 }, (_, index) => row(`row-${String(index).padStart(3, "0")}.com`));
  for (const length of [127, 128, 129]) {
    const standalone = candidate();
    standalone.phases.observation = phase(rows.slice(0, length));
    standalone.total = length;

    const controlled = candidate(0);
    controlled.phases.baseline = phase(rows.slice(0, 64));
    controlled.phases.post = phase(rows.slice(64, length));
    controlled.total = length;
    for (const input of [standalone, controlled]) {
      if (length <= 128) {
        const structural = inspectReceiptBytes(encoder.encode(JSON.stringify(input)));
        assert.equal(structural.kind, "domain-validation-required");
        // At this size the rows cannot belong to the declared, domain-valid scope.
        rejected(input, "INVALID_INVARIANT");
      } else {
        rejected(input);
      }
    }
  }
});

test("UNIT-004-V43 checks the inclusive row, phase and combined receipt attempt limits", () => {
  for (const count of [9_999, 10_000, 10_001]) {
    const standalone = candidate(2);
    standalone.phases.observation = phase([row("example.test", "first", count)]);
    standalone.total = count;
    const controlled = candidate(0);
    controlled.phases.post = phase([row("fixture.test", "first", count - controlled.phases.baseline.total)]);
    controlled.total = count;
    for (const input of [standalone, controlled]) {
      if (count <= 10_000) assert.deepEqual(revalidate(serialized(input)), input);
      else rejected(input);
    }
  }
  const rowOverflow = candidate(2);
  rowOverflow.phases.observation.rows[0].count = 10_001;
  rejected(rowOverflow);
  rowOverflow.phases.observation.rows[0].count = 0;
  rejected(rowOverflow);
  const phaseOverflow = candidate(2);
  phaseOverflow.phases.observation.total = 10_001;
  rejected(phaseOverflow);
  const combinedOverflow = candidate(0);
  combinedOverflow.phases.post = phase([row("fixture.test", "first", 9_999)]);
  combinedOverflow.total = 10_000;
  rejected(combinedOverflow, "INVALID_INVARIANT");
});

test("UNIT-004-V44 rejects malformed records, extra data and forged eligibility", () => {
  for (const input of [null, undefined, 1, [], new Uint8Array(2), new Date(0), JSON.stringify(candidate())]) {
    rejected(input);
  }
  const missing = candidate();
  delete missing.reason;
  rejected(missing);
  for (const field of ["localId", "worker", "tabId", "documentId", "rawUrl", "cookie", "importEligible", "comparisonEligible"]) {
    const input = candidate();
    input[field] = "synthetic-excluded-field";
    rejected(input);
  }
  const valid = candidate();
  rejected({ kind: "domain-validated", importEligible: true, comparisonEligible: true, candidate: valid });
  rejected({ ...valid, importEligible: true, comparisonEligible: true });
  const bad = candidate(2);
  bad.phases.observation.rows[0].scope = { requestId: "synthetic-id" };
  rejected(bad);
});

test("UNIT-004-V45 rejects unsupported values, cycles, deep data and oversized collections", () => {
  for (const value of [NaN, Infinity, -Infinity, -1, 1.25, 2 ** 53, 0n, Symbol(), {}, [], () => 0, new Number(0)]) {
    const input = candidate();
    input.total = value;
    rejected(input);
  }
  const cyclic = candidate();
  cyclic.phases.observation.rows.push(cyclic);
  rejected(cyclic);
  const deep = candidate();
  let nested = null;
  for (let i = 0; i < 5_000; i++) nested = { child: nested };
  deep.site = nested;
  rejected(deep);
  const huge = candidate();
  huge.phases.observation.rows = new Array(2 ** 32 - 1);
  rejected(huge);
  const tooWide = candidate();
  for (let index = 0; index < 1_000; index++) tooWide[`extra${index}`] = nested;
  rejected(tooWide);
});

test("UNIT-004-V46 rejects accessors, unsafe names, sparse arrays and custom JSON hooks without calling them", () => {
  let called = 0;
  const runHook = () => { called++; throw new Error("synthetic-private-marker"); };
  const accessor = candidate();
  Object.defineProperty(accessor, "mode", { enumerable: true, get: runHook });
  rejected(accessor);
  const indexAccessor = candidate();
  Object.defineProperty(indexAccessor.scope.hosts, "0", { enumerable: true, get: runHook });
  rejected(indexAccessor);
  for (const name of ["__proto__", "constructor", "prototype", "toJSON", Symbol("extra")]) {
    const input = candidate();
    Object.defineProperty(input.scope, name, { get: runHook });
    rejected(input);
  }
  const arrayHook = candidate();
  arrayHook.scope.hosts.toJSON = runHook;
  rejected(arrayHook);
  const sparse = candidate();
  delete sparse.scope.hosts[0];
  sparse.scope.hosts.extra = sparse.scope;
  rejected(sparse);
  const inherited = Object.create({ toJSON: runHook });
  Object.assign(inherited, candidate());
  rejected(inherited);
  assert.equal(called, 0);
});

test("UNIT-004-V47 exact output requires structural and domain validation and never returns rejected data", () => {
  const wrongShape = candidate(2);
  wrongShape.total = 3;
  assert.equal(inspectReceiptBytes(encoder.encode(JSON.stringify(wrongShape))).kind, "rejected");
  rejected(wrongShape, "INVALID_INVARIANT");

  const wrongVersion = candidate();
  wrongVersion.v = 3;
  rejected(wrongVersion, "UNSUPPORTED_VERSION");
  const wrongFixture = candidate(0);
  wrongFixture.control.protocol = 2;
  rejected(wrongFixture, "UNSUPPORTED_VERSION");

  const wrongRevision = candidate();
  wrongRevision.domainRev = "psl-999";
  const wrongScope = candidate(2);
  wrongScope.scope.hosts[0].host = "another.com";
  const wrongScheme = candidate(0);
  for (const entry of wrongScheme.scope.hosts) entry.scheme = "https";
  const cases = [[wrongRevision, "UNSUPPORTED_VERSION"], [wrongScope, "INVALID_INVARIANT"], [wrongScheme, "INVALID_INVARIANT"]];
  for (const [input, code] of cases) {
    const comparableBytes = encoder.encode(JSON.stringify(input));
    assert.equal(inspectReceiptBytes(comparableBytes).kind, "domain-validation-required");
    assert.equal(inspectReceiptDomains(comparableBytes).code, code);
    rejected(input, code);
  }
});

test("UNIT-004 accepts equivalent external JSON and reserializes it to the exact v1 bytes", () => {
  const expected = candidate(0);
  const input = reverseObjectKeys(expected);
  input.phases.post.rows.reverse();
  const text = JSON.stringify(input, null, 2)
    .replace('"v": 1', '"\\u0076": 1.0e0')
    .replace('"total": 5', '"total": 50e-1');
  const bytes = encoder.encode(text + "\n");
  const before = bytes.slice();

  const checked = revalidate(bytes);
  assert.deepEqual(checked, input);
  assert.deepEqual(revalidate(bytes), checked);
  assert.deepEqual(bytes, before);
  assert.deepEqual(serialized(checked), encoder.encode(JSON.stringify(expected)));
});

test("FEAS-007 keeps prohibited fields and unsafe strings out of domain-validated outcomes", (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected fetch"));
  const log = t.mock.method(console, "log", () => assert.fail("unexpected log"));
  const error = t.mock.method(console, "error", () => assert.fail("unexpected error log"));
  const sentinel = "s030-synthetic";
  const original = encoder.encode(JSON.stringify(examples[0]));
  const accepted = inspectReceiptDomains(original);
  assert.equal(accepted.kind, "domain-validated");
  const cases = [
    ["INVALID_FIELDS", (receipt) => { receipt.url = "https://example.test/" + sentinel; }],
    ["INVALID_FIELDS", (receipt) => { receipt.scope.hosts[0].query = sentinel; }],
    ["INVALID_FIELDS", (receipt) => { receipt.control.confirm.profilePath = "/" + sentinel; }],
    ["INVALID_FIELDS", (receipt) => { receipt.phases.post.rows[0].requestHeaders = sentinel; }],
    ["INVALID_FIELDS", (receipt) => { receipt.phases.post.rows[0].cookieValue = sentinel; }],
    ["UNSAFE_INPUT", (receipt) => { receipt.control.chrome = "<script>" + sentinel + "</script>"; }],
    ["UNSAFE_INPUT", (receipt) => { receipt.scope.hosts[0].host = sentinel + "@fixture.test"; }],
    ["UNSUPPORTED_VERSION", (receipt) => { receipt.domainRev = sentinel; }],
  ];
  for (const [code, edit] of cases) {
    const input = candidate(0);
    edit(input);
    const bytes = encoder.encode(JSON.stringify(input));
    const before = bytes.slice();
    assert.deepEqual(inspectReceiptDomains(bytes), { kind: "rejected", importEligible: false, code });
    assert.deepEqual(bytes, before);
    rejected(input, code);
  }
  assert.deepEqual(inspectReceiptDomains(original), accepted);
  assert.deepEqual(accepted.candidate, examples[0]);
  for (const sink of [fetch, log, error]) assert.equal(sink.mock.callCount(), 0);
});
