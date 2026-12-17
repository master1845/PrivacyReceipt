import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";

const encoder = new TextEncoder();
const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const fence = "\u0060".repeat(3);
const exampleJson = schema.split(fence + "json").slice(1).map((block) => block.split(fence)[0]);
const examples = exampleJson.map((text) => JSON.parse(text));

function inspect(value) {
  return inspectReceiptBytes(encoder.encode(JSON.stringify(value)));
}

function inspectText(text) {
  return inspectReceiptBytes(encoder.encode(text));
}

function rejection(result, code) {
  assert.deepEqual(result, { kind: "rejected", importEligible: false, code });
}

function candidate(result) {
  assert.equal(result.kind, "domain-validation-required");
  assert.equal(result.importEligible, false);
  assert.equal(Object.hasOwn(result, "receipt"), false);
  return result.candidate;
}

function changed(index, edit) {
  const input = structuredClone(examples[index]);
  edit(input);
  return input;
}

function standalone() {
  return {
    v: 1,
    run: "00000000-0000-4000-8000-000000000015",
    mode: "standalone",
    status: "complete",
    reason: null,
    site: "fixture.test",
    domainRev: "psl-1",
    scope: { hosts: [{ scheme: "http", host: "fixture.test" }], coverage: "limited" },
    control: null,
    phases: { observation: { total: 0, rows: [] } },
    total: 0,
  };
}

function row(domain = "neutral.test", count = 1) {
  return { domain, party: "third", rule: null, count };
}

function setRows(input, rows) {
  const total = rows.reduce((sum, item) => sum + item.count, 0);
  input.phases.observation = { total, rows };
  input.total = total;
  return input;
}

function padToBytes(text, size) {
  const bytes = encoder.encode(text);
  const padded = new Uint8Array(size).fill(32);
  padded.set(bytes);
  return padded;
}

function scopeHosts(count) {
  return Array.from({ length: count }, (_, index) => ({
    scheme: "http",
    host: "host-" + String(index).padStart(2, "0") + ".test",
  }));
}

function rowsOfLength(length) {
  return Array.from({ length }, (_, index) => row("row-" + index + ".test"));
}

test("UNIT-004-V01 uses the exact Uint8Array view and rejects unsupported input types", () => {
  const text = JSON.stringify(standalone());
  const backing = encoder.encode("!" + text + "!");
  assert.deepEqual(candidate(inspectReceiptBytes(backing.subarray(1, -1))), standalone());
  for (const bad of [text, backing.buffer, new DataView(backing.buffer), new Uint16Array(2),
    new Uint8ClampedArray(2), null, undefined, [123], { byteLength: 0 }]) {
    rejection(inspectReceiptBytes(bad), "MALFORMED");
  }
});

test("UNIT-004-V02 rejects empty or whitespace-only JSON", () => {
  for (const text of ["", " ", "\r\n\t", "\u00a0", "\u2028"]) {
    rejection(inspectText(text), "MALFORMED");
  }
});

test("UNIT-004-V03 rejects malformed UTF-8 and a BOM outside the JSON grammar", () => {
  for (const bytes of [
    [0xff], [0x80], [0xc0, 0xaf], [0xed, 0xa0, 0x80], [0xf0, 0x9f, 0x98],
    [0x22, 0xc3, 0x22], [0xff, 0xfe, 0x7b, 0x00],
  ]) {
    rejection(inspectReceiptBytes(Uint8Array.from(bytes)), "MALFORMED");
  }
  rejection(inspectText("\ufeff" + JSON.stringify(standalone())), "MALFORMED");
});

test("UNIT-004-V04 enforces the inclusive 64 KiB UTF-8 limit before decoding", () => {
  const ceiling = 65_536;
  for (const length of [ceiling - 1, ceiling]) {
    assert.deepEqual(candidate(inspectReceiptBytes(padToBytes(JSON.stringify(standalone()), length))),
      standalone());
    rejection(inspectReceiptBytes(padToBytes('{"v":1,"extra":"é😀"}', length)), "INVALID_FIELDS");
  }
  rejection(inspectReceiptBytes(padToBytes('{"v":1,"extra":"é😀"}', ceiling + 1)), "FILE_SIZE");
  const invalidOversize = new Uint8Array(ceiling + 1).fill(0xff);
  Object.defineProperty(invalidOversize, "byteLength", { get: () => 0 });
  rejection(inspectReceiptBytes(invalidOversize), "FILE_SIZE");

  const stable = encoder.encode(JSON.stringify(standalone()));
  const shared = new Uint8Array(new SharedArrayBuffer(stable.length, { maxByteLength: ceiling + 1 }));
  shared.set(stable);
  rejection(inspectReceiptBytes(shared), "MALFORMED");
  assert.deepEqual(candidate(inspectReceiptBytes(Uint8Array.from(shared))), standalone());
});

test("UNIT-004-V05 counts the root container as one level and scalars as no additional level", () => {
  for (const depth of [7, 8, 9]) {
    const text = '{"v":1,"extra":' + "[".repeat(depth - 1) + "0" + "]".repeat(depth - 1) + "}";
    rejection(inspectText(text), depth > 8 ? "MALFORMED" : "INVALID_FIELDS");
  }
  const nestedObjects = '{"v":1,"extra":' + '{"x":'.repeat(7) + "[]" + "}".repeat(8);
  rejection(inspectText(nestedObjects), "MALFORMED");
});

test("UNIT-004-V06 measures 4,095, 4,096 and 4,097 whole lexical tokens", () => {
  // The root and added property contribute 10 tokens, including both outer
  // array delimiters. Sixteen nonempty arrays contribute 15 separators and
  // 1 + 2*n tokens each. With 2,027 scalar items that totals 4,095.
  const groups = Array.from({ length: 16 }, (_, index) => Array(index === 15 ? 107 : 128).fill(0));
  const wrap = () => '{"v":1,"extra":' + JSON.stringify(groups) + "}";
  rejection(inspectText(wrap()), "INVALID_FIELDS");
  groups[0][0] = {};
  rejection(inspectText(wrap()), "INVALID_FIELDS"); // One more token than a scalar.
  groups[0][1] = {};
  rejection(inspectText(wrap()), "MALFORMED");
});

test("UNIT-004-V07 caps each array at 128 values, including nested arrays", () => {
  for (const length of [127, 128, 129]) {
    rejection(inspect({ v: 1, extra: [Array(length).fill(null)] }),
      length > 128 ? "MALFORMED" : "INVALID_FIELDS");
  }
});

test("UNIT-004-V08 limits decoded strings and member names to 253 characters", () => {
  for (const length of [252, 253, 254]) {
    const expected = length > 253 ? "MALFORMED" : "INVALID_FIELDS";
    rejection(inspect({ v: 1, extra: "😀".repeat(length) }), expected);
    rejection(inspect({ v: 1, ["a".repeat(length)]: null }), expected);
    rejection(inspectText('{"v":1,"extra":"' + "\\uD83D\\uDE00".repeat(length) + '"}'), expected);
  }
});

test("UNIT-004-V09 accepts JSON whitespace, escaped names and allowed values", () => {
  const wire = JSON.stringify(standalone())
    .replace('"v":1', '"\\u0076":10e-1')
    .replace('"standalone"', '"st\\u0061ndalone"')
    .replace('"total":0', '"total":-0.00E+0');
  assert.deepEqual(candidate(inspectText(" \r\n\t" + wire + "\r\n\t ")), standalone());
  rejection(inspectText('{"v":1,"extra":"\\"\\\\\\/\\b\\f\\n\\r\\t\\u00e9"}'), "INVALID_FIELDS");
});

test("UNIT-004-V10 rejects malformed punctuation, literals, numbers and trailing content", () => {
  for (const text of [
    "{", "[", "[0,]", '{"v":1,}', '{v:1}', '{"v" 1}', '{"v":}', '[,]',
    '{"v":truefalse}', '{"v":Null}', '{"v":tru}', '{"v":00}', '{"v":-01}',
    '{"v":+1}', '{"v":--1}', '{"v":-}', '{"v":.1}', '{"v":1.}', '{"v":1.e0}',
    '{"v":1e}', '{"v":1e+}', '{"v":1e-}', '{"v":1e+-2}', '{"v":0x1}',
    '{"v":NaN}', '{"v":Infinity}', '{}{}', '{"v":1}[]', '{"v":1}\u0000',
    '{"v":1}//comment', '{"v":1}\u00a0',
  ]) {
    rejection(inspectText(text), "MALFORMED");
  }
});

test("UNIT-004-V11 rejects malformed escapes and unescaped control characters", () => {
  for (const text of [
    '{"v":1,"x":"\\v"}', '{"v":1,"x":"\\u12"}', '{"v":1,"x":"\\u1X00"}',
    '{"v":1,"x":"\\U0061"}', '{"v":1,"x":"unterminated', '{"v":1,"x":"\\',
    '{"v":1,"x":"\n"}', '{"v":1,"x":"\u0000"}',
  ]) {
    rejection(inspectText(text), "MALFORMED");
  }
  for (const escape of ["\\ud800", "\\udfff", "\\u0000", "\\u2028", "\\ud83d\\ude00"]) {
    const wire = JSON.stringify(standalone()).replace('"psl-1"', '"psl' + escape + '"');
    rejection(inspectText(wire), "UNSAFE_INPUT");
  }
});

test("UNIT-004-V12 catches decoded duplicate names at every depth", () => {
  for (const text of [
    '{"v":1,"v":1}', '{"v":1,"\\u0076":1}', '{"v":1,"scope":{"host":1,"h\\u006fst":2}}',
    '{"v":1,"nested":[{"a/b":0,"a\\/b":1}]}', '{"v":1,"😀":0,"\\uD83D\\uDE00":1}',
    '{"v":1,"\\n":0,"\\u000a":1}', '{"v":1,"x":null,"x":true}',
  ]) {
    rejection(inspectText(text), "MALFORMED");
  }
  rejection(inspectText('{"v":1,"é":0,"e\\u0301":1}'), "INVALID_FIELDS");
});

test("UNIT-004-V13 rejects all forbidden keys, including escaped keys and nested arrays", () => {
  for (const key of ["__proto__", "constructor", "prototype",
    "\\u005f_proto__", "constr\\u0075ctor", "proto\\u0074ype"]) {
    const text = '{"v":1,"nested":[{"' + key + '":{"receiptPollutionProbe":true}}]}';
    rejection(inspectText(text), "UNSAFE_INPUT");
  }
  assert.equal(Object.hasOwn(Object.prototype, "receiptPollutionProbe"), false);
  assert.equal({}.receiptPollutionProbe, undefined);
});

test("UNIT-004-V14 requires mathematically exact safe integers before schema checks", () => {
  for (const number of [
    "9007199254740992", "1e309", "1e-324", "0.99999999999999999",
    "1.0000000000000000001", "9999.999999999999999999", "1001e-3",
  ]) {
    rejection(inspectText('{"v":' + number + "}"), "INVALID_FIELDS");
  }
  for (const number of ["1.00", "1.00E+0", "10000e-4", "0.010e2"]) {
    const wire = JSON.stringify(standalone()).replace('"v":1', '"v":' + number);
    assert.equal(candidate(inspectText(wire)).v, 1);
  }
});

test("UNIT-004-V15 recognizes only wire version 1 and only fixture and protocol revision 1", () => {
  for (const v of [0, 2, 9007199254740991]) {
    rejection(inspect({ ...standalone(), v }), "UNSUPPORTED_VERSION");
  }
  for (const v of ["1", null, true]) {
    rejection(inspect({ ...standalone(), v }), "INVALID_FIELDS");
  }
  for (const field of ["revision", "protocol"]) {
    for (const value of [2, 65_534, 65_535]) {
      rejection(inspect(changed(0, (receipt) => { receipt.control[field] = value; })),
        "UNSUPPORTED_VERSION");
    }
    for (const value of [0, 65_536, "1", null]) {
      rejection(inspect(changed(0, (receipt) => { receipt.control[field] = value; })),
        "INVALID_FIELDS");
    }
  }
  rejection(inspect(changed(0, (receipt) => { receipt.control.fixture = "other-fixture"; })),
    "UNSUPPORTED_VERSION");
});

test("UNIT-004-V16 rejects unknown fields at every receipt object boundary", () => {
  for (const add of [
    (value) => { value.extra = 0; },
    (value) => { value.scope.extra = 0; },
    (value) => { value.scope.hosts[0].extra = 0; },
    (value) => { value.control.extra = 0; },
    (value) => { value.control.confirm.extra = 0; },
    (value) => { value.phases.extra = 0; },
    (value) => { value.phases.post.extra = 0; },
    (value) => { value.phases.post.rows[0].extra = 0; },
  ]) {
    rejection(inspect(changed(0, add)), "INVALID_FIELDS");
  }
});

test("UNIT-004-V17 requires named fields even where the value is nullable", () => {
  for (const remove of [
    (value) => { delete value.v; },
    (value) => { delete value.reason; },
    (value) => { delete value.site; },
    (value) => { delete value.scope.coverage; },
    (value) => { delete value.scope.hosts[0].host; },
    (value) => { delete value.control.choiceToStop; },
    (value) => { delete value.control.confirm.sameNetwork; },
    (value) => { delete value.phases.post; },
    (value) => { delete value.phases.baseline.rows; },
    (value) => { delete value.phases.baseline.rows[0].rule; },
  ]) {
    rejection(inspect(changed(0, remove)), "INVALID_FIELDS");
  }
});

test("UNIT-004-V18 rejects incorrect types at nested boundaries", () => {
  for (const input of [true, null, 0, "receipt", [], {}]) {
    rejection(inspect(input), "INVALID_FIELDS");
  }
  for (const change of [
    (value) => { value.run = 1; },
    (value) => { value.status = false; },
    (value) => { value.scope = []; },
    (value) => { value.scope.hosts = {}; },
    (value) => { value.scope.hosts[0] = null; },
    (value) => { value.control.confirm.sameNetwork = 1; },
    (value) => { value.control.startBeforeNavigation = "true"; },
    (value) => { value.control.readyToChoice = [0, "1000"]; },
    (value) => { value.phases.post.rows = {}; },
    (value) => { value.phases.post.rows[0].count = "1"; },
    (value) => { value.total = false; },
  ]) {
    rejection(inspect(changed(0, change)), "INVALID_FIELDS");
  }
});

test("UNIT-004-V19 enforces the fixed mode, status, coverage and control enums", () => {
  for (const change of [
    (value) => { value.mode = "automatic"; },
    (value) => { value.status = "empty"; },
    (value) => { value.reason = "diagnostic"; },
    (value) => { value.scope.coverage = "unlimited"; },
    (value) => { value.scope.hosts[0].scheme = "file"; },
    (value) => { value.control.choice = "deny"; },
    (value) => { value.control.marker = "done"; },
    (value) => { value.control.readiness = null; },
    (value) => { value.control.versionSource = "imported"; },
    (value) => { value.control.confirm.interaction = "manual"; },
    (value) => { value.phases.post.rows[0].party = "tracker"; },
    (value) => { value.phases.post.rows[0].rule = "unreviewed"; },
  ]) {
    rejection(inspect(changed(0, change)), "INVALID_FIELDS");
  }
});

test("UNIT-004-V20 enforces allowed interruption reasons and status/phase combinations", () => {
  const allowed = [
    "continuity", "permission", "tab-ended", "navigation", "attribution",
    "early-stop", "missing-marker", "capacity", "finalization",
  ];
  for (const reason of allowed) {
    const input = changed(4, (value) => { value.reason = reason; });
    assert.equal(candidate(inspect(input)).reason, reason);
  }
  for (const change of [
    (value) => { value.reason = "continuity"; },
    (value) => { value.status = "incomplete"; },
    (value) => { value.phases.post = null; value.total = value.phases.baseline.total; },
    (value) => { value.status = "incomplete"; value.reason = "capacity";
      value.phases.baseline = null; value.phases.post = null; value.total = 0; },
    (value) => { value.scope.coverage = "limited"; },
  ]) {
    rejection(inspect(changed(0, change)), "INVALID_INVARIANT");
  }
  rejection(inspect({ ...standalone(), control: examples[0].control }), "INVALID_INVARIANT");
  rejection(inspect({ ...standalone(), phases: { baseline: null, post: null } }), "INVALID_FIELDS");
});

test("UNIT-004-V21 preserves an observed empty phase independently of an unavailable phase", () => {
  const input = changed(4, (value) => {
    value.phases.baseline = { total: 0, rows: [] };
    value.total = 0;
  });
  const partial = candidate(inspect(input));
  assert.equal(partial.status, "incomplete");
  assert.equal(partial.total, 0);
  assert.deepEqual(partial.phases.baseline, { total: 0, rows: [] });
  assert.equal(partial.phases.post, null);
  assert.equal(candidate(inspect(standalone())).status, "complete");
});

test("UNIT-004-V22 validates UUID spelling, revision identifiers and numeric version bounds", () => {
  for (const run of [
    "A0000000-0000-4000-8000-000000000015", "00000000-0000-5000-8000-000000000015",
    "00000000-0000-4000-7000-000000000015", "00000000-0000-4000-8000-00000000001",
  ]) {
    rejection(inspect({ ...standalone(), run }), "UNSAFE_INPUT");
  }
  for (const length of [1, 31, 32]) {
    assert.equal(candidate(inspect({ ...standalone(), domainRev: "A".repeat(length) })).domainRev.length,
      length);
  }
  for (const domainRev of ["", "A".repeat(33)]) {
    rejection(inspect({ ...standalone(), domainRev }), "INVALID_FIELDS");
  }
  for (const domainRev of ["_rev", "-rev", "é", "rev\n", "a b", "a/b", "https://fixture.test"]) {
    rejection(inspect({ ...standalone(), domainRev }), "UNSAFE_INPUT");
  }
  assert.equal(candidate(inspect({ ...standalone(), domainRev: "A0.b_c-1" })).domainRev, "A0.b_c-1");
  for (const length of [31, 32, 33]) {
    const input = changed(0, (value) => { value.control.chrome = "1".repeat(length); });
    if (length === 33) rejection(inspect(input), "INVALID_FIELDS");
    else assert.equal(candidate(inspect(input)).control.chrome.length, length);
  }
  for (const chrome of ["v1", "1.", "1.2.3.4.5", "1..2", "1\n"]) {
    rejection(inspect(changed(0, (value) => { value.control.chrome = chrome; })), "UNSAFE_INPUT");
  }
});

test("UNIT-004-V23 enforces scope size, uniqueness and ASCII scheme-then-host ordering", () => {
  for (const count of [0, 15, 16, 17]) {
    const input = standalone();
    input.scope.hosts = scopeHosts(count);
    if (count === 0 || count === 17) rejection(inspect(input), "INVALID_FIELDS");
    else assert.equal(candidate(inspect(input)).scope.hosts.length, count);
  }
  const input = standalone();
  input.scope.hosts = [
    { scheme: "http", host: "a.test" },
    { scheme: "http", host: "z.test" },
    { scheme: "https", host: "a.test" },
  ];
  assert.deepEqual(candidate(inspect(input)).scope.hosts, input.scope.hosts);
  [input.scope.hosts[1], input.scope.hosts[2]] = [input.scope.hosts[2], input.scope.hosts[1]];
  rejection(inspect(input), "INVALID_INVARIANT");
  input.scope.hosts = scopeHosts(3).reverse();
  rejection(inspect(input), "INVALID_INVARIANT");
  input.scope.hosts = [input.scope.hosts[0], input.scope.hosts[0]];
  rejection(inspect(input), "INVALID_INVARIANT");
});

test("UNIT-004-V24 enforces host and label bounds and excludes unsafe host forms", () => {
  const input = standalone();
  for (const last of [60, 61, 62]) {
    input.scope.hosts[0].host = ["a".repeat(63), "b".repeat(63), "c".repeat(63),
      "d".repeat(last)].join(".");
    if (last === 62) rejection(inspect(input), "MALFORMED");
    else assert.equal(candidate(inspect(input)).scope.hosts[0].host.length, 192 + last);
  }
  for (const size of [62, 63, 64]) {
    input.scope.hosts[0].host = "a".repeat(size) + ".test";
    if (size === 64) rejection(inspect(input), "UNSAFE_INPUT");
    else assert.equal(candidate(inspect(input)).scope.hosts[0].host.length, size + 5);
  }
  for (const host of ["UP.test", "fixture.test.", "a..test", "*.test", "-a.test", "a-.test",
    "a_b.test", "a.test\n", "é.test", "user@fixture.test", "fixture.test/path",
    "https://fixture.test", "fixture.test:80", "127.0.0.1", "0177.1", "0x7f000001",
    "2130706433", "[::1]"]) {
    input.scope.hosts[0].host = host;
    rejection(inspect(input), "UNSAFE_INPUT");
  }
});

test("UNIT-004-V25 checks known party relationships and accepts explicit uncertainty", () => {
  for (const [site, domain, party] of [
    ["fixture.test", "fixture.test", "first"], ["fixture.test", "neutral.test", "third"],
    [null, "neutral.test", "unknown"], ["fixture.test", null, "unknown"], [null, null, "unknown"],
  ]) {
    const input = setRows({ ...standalone(), site }, [{ ...row(domain), party }]);
    assert.equal(candidate(inspect(input)).phases.observation.rows[0].party, party);
  }
  for (const [domain, party] of [
    ["fixture.test", "third"], ["neutral.test", "first"], ["neutral.test", "unknown"],
    [null, "first"],
  ]) {
    rejection(inspect(setRows(standalone(), [{ ...row(domain), party }])), "INVALID_INVARIANT");
  }
  rejection(inspect({ ...standalone(), site: "localhost" }), "UNSAFE_INPUT");
});

test("UNIT-004-V26 checks fixture-rule compatibility and preserves label splits", () => {
  const fake = "fixture-1-tracker";
  const input = setRows(standalone(), [{ ...row("tracker.test"), rule: fake }]);
  rejection(inspect(input), "INVALID_INVARIANT");
  const wrongDomain = changed(0, (value) => {
    value.phases.post.rows.find((item) => item.rule === fake).domain = "lookalike.test";
  });
  rejection(inspect(wrongDomain), "INVALID_INVARIANT");
  const validSplit = changed(0, (value) => {
    value.phases.post.rows.push(row("tracker.test"));
    value.phases.post.total++;
    value.total++;
  });
  assert.equal(candidate(inspect(validSplit)).phases.post.rows.length, 4);
});

test("UNIT-004-V27 rejects duplicate tuples and checks phase and receipt sums", () => {
  rejection(inspect(setRows(standalone(), [row(), row()])), "INVALID_INVARIANT");
  const badPhase = setRows(standalone(), [row()]);
  badPhase.phases.observation.total = 0;
  rejection(inspect(badPhase), "INVALID_INVARIANT");
  badPhase.phases.observation.total = 2;
  rejection(inspect(badPhase), "INVALID_INVARIANT");
  rejection(inspect(changed(0, (value) => { value.total++; })), "INVALID_INVARIANT");
  rejection(inspect({ ...standalone(), total: -1 }), "INVALID_FIELDS");
});

test("UNIT-004-V28 enforces inclusive row, phase and receipt attempt counts", () => {
  for (const count of [1, 9999, 10_000]) {
    assert.equal(candidate(inspect(setRows(standalone(), [row("neutral.test", count)]))).total, count);
  }
  for (const count of [0, -1, 10_001]) {
    rejection(inspect(setRows(standalone(), [row("neutral.test", count)])), "INVALID_FIELDS");
  }
  const excess = changed(0, (value) => {
    value.phases.baseline = { total: 5000, rows: [row("neutral.test", 5000)] };
    value.phases.post = { total: 5001, rows: [row("neutral.test", 5001)] };
    value.total = 10_000;
  });
  rejection(inspect(excess), "INVALID_INVARIANT");
});

test("UNIT-004-V29 checks cumulative rows even when both phases are individually bounded", () => {
  for (const length of [127, 128, 129]) {
    const input = changed(0, (value) => {
      value.phases.baseline = { total: 64, rows: rowsOfLength(64) };
      value.phases.post = { total: length - 64, rows: rowsOfLength(length - 64) };
      value.total = length;
    });
    if (length === 129) rejection(inspect(input), "INVALID_FIELDS");
    else assert.equal(candidate(inspect(input)).total, length);
  }
});

test("UNIT-004-V30 checks timing intervals and choice markers without imposing pair eligibility", () => {
  for (const change of [
    (value) => { value.control.readyToChoice = [1, 0]; },
    (value) => { value.control.readyToChoice = [100, 120]; value.control.navToChoice = [98, 99]; },
    (value) => { value.control.marker = "ambiguous"; },
  ]) {
    rejection(inspect(changed(0, change)), "INVALID_INVARIANT");
  }
  for (const range of [[], [0], [0, 1, 2], [-1, 0], [0, 300_001], [0, 1.5]]) {
    rejection(inspect(changed(0, (value) => { value.control.choiceToStop = range; })),
      "INVALID_FIELDS");
  }
  const input = changed(0, (value) => {
    value.control.startBeforeNavigation = false;
    value.control.readyToChoice = [1, 20];
    value.control.navToChoice = [0, 1];
    value.control.choiceToStop = [0, 300_000];
    value.control.confirm.sameNetwork = null;
    value.control.chrome = null;
  });
  assert.deepEqual(candidate(inspect(input)), input);
  input.control.choiceToStop = [0, 299_999];
  assert.deepEqual(candidate(inspect(input)).control.choiceToStop, [0, 299_999]);
});

test("UNIT-004-V31 structurally accepts all five documented examples and preserves allowed data", () => {
  assert.equal(examples.length, 5);
  for (const [index, expected] of examples.entries()) {
    const first = candidate(inspectText(exampleJson[index]));
    assert.deepEqual(first, expected);
    assert.deepEqual(candidate(inspect(first)), first);
  }
});

test("UNIT-004-V32 handles a near-limit structural candidate with 16 hosts and 128 rows", () => {
  const longName = (index) => [String(index).padStart(3, "0").padEnd(63, "a"),
    "b".repeat(63), "c".repeat(63), "d".repeat(56), "test"].join(".");
  const rows = Array.from({ length: 128 }, (_, index) => row(longName(index), index === 0 ? 9873 : 1));
  const input = setRows(standalone(), rows);
  input.scope.hosts = Array.from({ length: 16 }, (_, index) => ({
    scheme: "http",
    host: longName(index),
  }));
  const compact = JSON.stringify(input);
  assert.ok(encoder.encode(compact).length > 40_000);
  const result = candidate(inspectReceiptBytes(padToBytes(compact, 65_535)));
  assert.deepEqual(result, input);
  assert.equal(result.total, 10_000);
});

test("UNIT-004-V33 returns fresh frozen candidates without mutating the input bytes", () => {
  const bytes = encoder.encode(JSON.stringify(examples[0]));
  const before = bytes.slice();
  const first = candidate(inspectReceiptBytes(bytes));
  const second = candidate(inspectReceiptBytes(bytes));
  assert.deepEqual(bytes, before);
  assert.notEqual(first, second);
  assert.notEqual(first.control.confirm, second.control.confirm);
  assert.notEqual(first.phases.post.rows[0], second.phases.post.rows[0]);
  const checkFrozen = (value) => {
    if (value === null || typeof value !== "object") return;
    assert.ok(Object.isFrozen(value));
    Object.values(value).forEach(checkFrozen);
  };
  checkFrozen(first);
  bytes.fill(0);
  assert.deepEqual(first, examples[0]);
});

test("UNIT-004-V34 is deterministic, returns only fixed errors and invokes no tested sinks", (t) => {
  const network = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected fetch"));
  const log = t.mock.method(console, "log", () => assert.fail("unexpected log"));
  const error = t.mock.method(console, "error", () => assert.fail("unexpected error log"));
  const sentinel = "synthetic-receipt-marker";
  const hostile = [
    [encoder.encode('{"v":1,"' + sentinel + '":true}'), "INVALID_FIELDS"],
    [encoder.encode('{"v":1,"__proto__":{"' + sentinel + '":1}}'), "UNSAFE_INPUT"],
    [encoder.encode('{"v":1,"' + sentinel + '":0,"' + sentinel + '":1}'), "MALFORMED"],
    [encoder.encode(JSON.stringify({ ...standalone(), site: "<script>" + sentinel + "</script>" })),
      "UNSAFE_INPUT"],
  ];
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const [bytes, code] of hostile) {
      const before = bytes.slice();
      const outcome = inspectReceiptBytes(bytes);
      rejection(outcome, code);
      assert.equal(JSON.stringify(outcome).includes(sentinel), false);
      assert.deepEqual(bytes, before);
    }
  }
  assert.equal(Object.hasOwn(Object.prototype, sentinel), false);
  for (const sink of [network, log, error]) assert.equal(sink.mock.callCount(), 0);
});
