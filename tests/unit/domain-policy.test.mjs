import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  fixtureRuleForObservation, normalizeHostname, partyForDomains,
} from "../../extension/core/domain-policy.mjs";
import { classifyObservation, resolveRegistrableDomain } from "../../extension/core/psl-domain-policy.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";

test("normalizes DNS hostnames to lowercase with at most one terminal dot", () => {
  assert.equal(normalizeHostname("cdn.example.com"), "cdn.example.com");
  assert.equal(normalizeHostname("CDN.Example.COM."), "cdn.example.com");
  assert.equal(normalizeHostname("example.com.."), null);
  assert.equal(normalizeHostname("."), null);
});

test("normalizes Unicode and ASCII IDNA spellings to the same canonical host", () => {
  assert.equal(normalizeHostname("BÜCHER.DE"), "xn--bcher-kva.de");
  assert.equal(normalizeHostname("BU\u0308CHER.DE"), "xn--bcher-kva.de");
  assert.equal(normalizeHostname("XN--BCHER-KVA.DE."), "xn--bcher-kva.de");
  assert.equal(normalizeHostname("bücher。de。"), "xn--bcher-kva.de");
  assert.equal(normalizeHostname("xn--a.de"), null);
});

test("rejects invalid labels, URL components and ambiguous input", () => {
  for (const candidate of [
    null, 42, {}, "", ".example.com", "example..com", "-host.example.com",
    "host-.example.com", "a_b.example.com", "*.example.com",
    "http://example.com", "example.com:80", "a@example.com", "example.com/path",
    "example.com\\path", "example.com?query", "example.com#hash", "%65xample.com",
    "example.com／path", " example.com", "example.com\n", "exam\tple.com",
    "example.com\u00a0", "example.com\u0000", "1.2.3.4.5", "example.123",
  ]) {
    assert.equal(normalizeHostname(candidate), null, JSON.stringify(candidate));
  }
});

test("measures label and hostname bounds after ASCII conversion", () => {
  const maximumLabel = "a".repeat(63);
  const maximumHostname = [maximumLabel, maximumLabel, maximumLabel, "b".repeat(57), "com"].join(".");
  assert.equal(maximumHostname.length, 253);
  assert.equal(normalizeHostname(`${maximumHostname}.`), maximumHostname);
  assert.equal(normalizeHostname(`b${maximumHostname}`), null);
  assert.equal(normalizeHostname(`a${maximumLabel}.com`), null);
  const idnLabel = "é".repeat(57);
  assert.equal(normalizeHostname(`${idnLabel}.com`), `xn--9c${"a".repeat(57)}.com`);
  assert.equal(normalizeHostname(`${idnLabel}é.com`), null);
});

test("excludes IP spellings and keeps single labels as DNS syntax only", () => {
  for (const ip of ["127.0.0.1", "127.1", "0x7f.1", "0177.0.0.1", "2130706433",
    "１２７。０。０。１", "127.0.0.1.", "[::1]", "::1", "[fe80::1%25zone]"]) {
    assert.equal(normalizeHostname(ip), null, ip);
  }
  assert.equal(normalizeHostname("LOCALHOST."), "localhost");
  assert.equal(normalizeHostname("printer"), "printer");
});

test("compares resolved domains without converting uncertainty into third-party", () => {
  assert.equal(partyForDomains("example.com", "example.com"), "first");
  assert.equal(partyForDomains("example.com", "example.net"), "third");
  assert.equal(partyForDomains(null, "example.net"), "unknown");
  assert.equal(partyForDomains("example.com", null), "unknown");
  assert.equal(partyForDomains(null, null), "unknown");
});

const verifiedFixture = Object.freeze({
  mode: "controlled",
  fixtureScopeVerified: true,
  fixture: "consent-demo",
  revision: 1,
  protocol: 1,
});

test("labels only the exact intended canonical fixture host before aggregation", () => {
  assert.equal(fixtureRuleForObservation("tracker.test", "fixture.test", "tracker.test", verifiedFixture),
    "fixture-1-tracker");
  for (const host of ["sub.tracker.test", "tracker.test.example.com", "nottracker.test", "neutral.test"]) {
    assert.equal(fixtureRuleForObservation(host, "fixture.test", "tracker.test", verifiedFixture), null);
  }
  assert.equal(fixtureRuleForObservation("tracker.test", "fixture.test", "other.test", verifiedFixture), null);
  assert.equal(fixtureRuleForObservation("tracker.test", "other.test", "tracker.test", verifiedFixture), null);
});

test("requires verified controlled scope and the supported fixture identity and revisions", () => {
  for (const context of [null, { ...verifiedFixture, mode: "standalone" },
    { ...verifiedFixture, fixtureScopeVerified: false }, { ...verifiedFixture, fixture: "other" },
    { ...verifiedFixture, revision: 2 }, { ...verifiedFixture, protocol: 2 }]) {
    assert.equal(fixtureRuleForObservation("tracker.test", "fixture.test", "tracker.test", context), null);
  }
});

test("resolves registrable domains using public, multi-label and private PSL entries", () => {
  for (const [host, domain] of [
    ["CDN.Example.COM.", "example.com"], ["shop.example.co.uk", "example.co.uk"],
    ["bücher.de", "xn--bcher-kva.de"], ["www.alice.github.io", "alice.github.io"],
    ["asset.bucket.s3.amazonaws.com", "bucket.s3.amazonaws.com"],
  ]) {
    assert.equal(resolveRegistrableDomain(host), domain, host);
  }
});

test("honors PSL wildcard and exception rules", () => {
  assert.equal(resolveRegistrableDomain("tenant.ck"), null);
  assert.equal(resolveRegistrableDomain("a.tenant.ck"), "a.tenant.ck");
  assert.equal(resolveRegistrableDomain("www.ck"), "www.ck");
  assert.equal(resolveRegistrableDomain("a.www.ck"), "www.ck");
});

test("preserves unknown hosts and reserves only the named synthetic hosts", () => {
  for (const host of ["localhost", "sub.localhost", "printer", "co.uk", "com", "github.io",
    "tracker.test.other-test-tld", "example.other-test-tld", "127.0.0.1", "[::1]",
    "test", "unlisted.test", "sub.tracker.test", "nottracker.test"]) {
    assert.equal(resolveRegistrableDomain(host), null, host);
  }
  for (const host of ["fixture.test", "neutral.test", "tracker.test", "example.test"]) {
    assert.equal(resolveRegistrableDomain(host), host);
  }
});

test("classifies relative to the committed top site while preserving unknowns", () => {
  const cases = [
    ["www.example.co.uk", "assets.example.co.uk", "example.co.uk", "first"],
    ["alice.github.io", "cdn.alice.github.io", "alice.github.io", "first"],
    ["alice.github.io", "cdn.bob.github.io", "bob.github.io", "third"],
    ["example.com", "a.example.net", "example.net", "third"],
    ["example.com", "example.com.example.net", "example.net", "third"],
    ["localhost", "example.com", "example.com", "unknown"],
    ["example.com", "printer.local", null, "unknown"],
    [null, "[::1]", null, "unknown"],
  ];
  for (const [top, destination, domain, party] of cases) {
    assert.deepEqual(classifyObservation(top, destination), { domain, party, rule: null });
  }
});

test("derives the fixture rule from the canonical observed host and verified context", () => {
  assert.deepEqual(classifyObservation("fixture.test", "TRACKER.TEST.", verifiedFixture), {
    domain: "tracker.test", party: "third", rule: "fixture-1-tracker",
  });
  assert.deepEqual(classifyObservation("fixture.test", "neutral.test", verifiedFixture), {
    domain: "neutral.test", party: "third", rule: null,
  });
  for (const host of ["sub.tracker.test", "nottracker.test", "tracker.test.example.net"]) {
    assert.equal(classifyObservation("fixture.test", host, verifiedFixture).rule, null);
  }
  assert.equal(classifyObservation("fixture.test", "tracker.test", {
    ...verifiedFixture, mode: "standalone",
  }).rule, null);
});

const encoder = new TextEncoder();
const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const fence = "\u0060".repeat(3);
const examples = schema.split(fence + "json").slice(1).map((block) => JSON.parse(block.split(fence)[0]));

function encode(value) {
  return encoder.encode(JSON.stringify(value));
}

function changedExample(index, change) {
  const value = structuredClone(examples[index]);
  change(value);
  return encode(value);
}

function assertRejected(bytes, code) {
  assert.deepEqual(inspectReceiptDomains(bytes), { kind: "rejected", importEligible: false, code });
}

test("validates the five documented receipts and keeps exact allowed data reported", () => {
  assert.equal(examples.length, 5);
  for (const example of examples) {
    const bytes = encode(example);
    const result = inspectReceiptDomains(bytes);
    assert.deepEqual(result, {
      kind: "domain-validated", provenance: "reported", importEligible: false, comparisonEligible: false,
      candidate: example,
    });
    assert.notEqual(result.candidate, inspectReceiptDomains(bytes).candidate);
    assert.equal(Object.isFrozen(result), true);
    assert.equal(Object.isFrozen(result.candidate.scope.hosts[0]), true);
  }
});

test("semantic validation requires original bounded input and a supported domain revision", () => {
  const structural = inspectReceiptBytes(encode(examples[0]));
  assertRejected(structural.candidate, "MALFORMED");
  assertRejected(encoder.encode('{"v":1,"v":1}'), "MALFORMED");
  assertRejected(changedExample(0, (value) => { value.domainRev = "psl-2"; }), "UNSUPPORTED_VERSION");
});

test("rejects non-registrable or noncanonical asserted site and row domains", () => {
  for (const site of ["sub.example.com", "co.uk", "github.io", "example.other-test-tld", "EXAMPLE.COM"]) {
    assertRejected(changedExample(3, (value) => { value.site = site; }), "UNSAFE_INPUT");
  }
  for (const domain of ["www.example.com", "co.uk", "github.io", "unlisted.test"]) {
    assertRejected(changedExample(2, (value) => {
      value.phases.observation.rows[0].domain = domain;
      value.phases.observation.rows[0].party = "third";
    }), "UNSAFE_INPUT");
  }
});

test("checks row relationships and known scope coverage using registrable domains", () => {
  const bytes = changedExample(2, (value) => {
    value.site = "alice.github.io";
    value.scope.hosts[0].host = "cdn.bob.github.io";
    const [row] = value.phases.observation.rows;
    row.domain = "bob.github.io";
    row.party = "third";
  });
  const input = inspectReceiptDomains(bytes);
  assert.equal(input.kind, "domain-validated");
  assert.equal(input.candidate.scope.hosts[0].host, "cdn.bob.github.io");
  assert.deepEqual(input.candidate.phases.observation.rows, [
    { domain: "bob.github.io", party: "third", rule: null, count: 2 },
  ]);
  for (const [party, domain] of [["first", "bob.github.io"], ["third", "alice.github.io"],
    ["third", "example.net"], ["unknown", "bob.github.io"]]) {
    const value = structuredClone(input.candidate);
    Object.assign(value.phases.observation.rows[0], { domain, party });
    assertRejected(encode(value), "INVALID_INVARIANT");
  }
  const unresolved = structuredClone(input.candidate);
  unresolved.site = null;
  unresolved.phases.observation.rows[0].party = "unknown";
  assert.equal(inspectReceiptDomains(encode(unresolved)).kind, "domain-validated");
  unresolved.scope.hosts[0].host = "printer";
  unresolved.phases.observation.rows[0].domain = null;
  assert.equal(inspectReceiptDomains(encode(unresolved)).kind, "domain-validated");
});

test("keeps exact scope distinct from mixed private-suffix and unresolved aggregates", () => {
  const bytes = changedExample(3, (value) => {
    value.site = "alice.github.io";
    value.scope.hosts = [
      { scheme: "http", host: "cdn.alice.github.io" },
      { scheme: "https", host: "cdn.alice.github.io" },
      { scheme: "https", host: "cdn.bob.github.io" },
      { scheme: "https", host: "github.io" },
    ];
    value.phases.observation = {
      total: 4,
      rows: [
        { domain: null, party: "unknown", rule: null, count: 1 },
        { domain: "alice.github.io", party: "first", rule: null, count: 2 },
        { domain: "bob.github.io", party: "third", rule: null, count: 1 },
      ],
    };
    value.total = 4;
  });
  const result = inspectReceiptDomains(bytes);
  assert.equal(result.kind, "domain-validated");
  assert.equal(result.provenance, "reported");
  assert.deepEqual(result.candidate, JSON.parse(new TextDecoder().decode(bytes)));

  const value = structuredClone(result.candidate);
  // A parent-looking name does not provide coverage for a different tenant.
  value.scope.hosts.splice(2, 1);
  assertRejected(encode(value), "INVALID_INVARIANT");
  value.scope.hosts.splice(2, 1, { scheme: "https", host: "cdn.bob.github.io" });
  assertRejected(encode(value), "INVALID_INVARIANT");
});

test("rejects an unknown destination row when every declared scope host resolves", () => {
  for (const site of ["example.test", null]) {
    assertRejected(changedExample(2, (value) => {
      value.site = site;
      Object.assign(value.phases.observation.rows[0], { domain: null, party: "unknown" });
    }), "INVALID_INVARIANT");
  }
  assertRejected(changedExample(4, (value) => {
    Object.assign(value.phases.baseline.rows[0], { domain: null, party: "unknown" });
  }), "INVALID_INVARIANT");
});

test("preserves an unknown destination row when scope includes an unresolved host", () => {
  const unknown = { domain: null, party: "unknown", rule: null, count: 1 };
  const result = inspectReceiptDomains(changedExample(2, (value) => {
    value.scope.hosts.push({ scheme: "https", host: "printer" });
    value.phases.observation.rows[0].count = 1;
    value.phases.observation.rows.push(unknown);
  }));
  assert.equal(result.kind, "domain-validated");
  assert.deepEqual(result.candidate.phases.observation.rows, [
    { domain: "example.test", party: "first", rule: null, count: 1 }, unknown,
  ]);
});

test("requires the exact complete fixture scope and allows a bounded incomplete subset", () => {
  const complete = inspectReceiptDomains(encode(examples[1]));
  assert.equal(complete.kind, "domain-validated");
  assert.deepEqual(complete.candidate.scope.hosts, [
    { scheme: "http", host: "fixture.test" },
    { scheme: "http", host: "neutral.test" },
    { scheme: "http", host: "tracker.test" },
  ]);
  assertRejected(changedExample(0, (value) => { value.scope.hosts[0].host = "example.com/path"; }),
    "UNSAFE_INPUT");
  assertRejected(changedExample(1, (value) => { value.scope.hosts[2].host = "other.test"; }),
    "INVALID_INVARIANT");
  assertRejected(changedExample(1, (value) => { value.scope.hosts.pop(); }), "INVALID_INVARIANT");
  assert.equal(inspectReceiptDomains(changedExample(4, (value) => { value.scope.hosts.pop(); })).kind,
    "domain-validated");
});

test("rejects a changed scheme on an otherwise approved fixture host", () => {
  for (const index of [1, 4]) {
    assertRejected(changedExample(index, (value) => {
      value.scope.hosts[2].scheme = "https";
    }), "INVALID_INVARIANT");
  }
});

test("rejects additional scheme variants even when all required fixture tuples are present", () => {
  for (const index of [1, 4]) {
    assertRejected(changedExample(index, (value) => {
      value.scope.hosts.push({ scheme: "https", host: "fixture.test" });
    }), "INVALID_INVARIANT");
  }
});

test("confines reported rule claims to the supported fixture", () => {
  assertRejected(changedExample(1, (value) => { value.control.revision = 2; }), "UNSUPPORTED_VERSION");
  assertRejected(changedExample(0, (value) => {
    value.phases.post.rows[2].rule = "not-a-rule";
  }), "INVALID_FIELDS");
  assertRejected(changedExample(0, (value) => {
    value.phases.post.rows[2].domain = "neutral.test";
  }), "INVALID_INVARIANT");
  assertRejected(changedExample(2, (value) => {
    value.phases.observation.rows[0].rule = "fixture-1-tracker";
  }), "INVALID_INVARIANT");
});

test("a missing semantic policy cannot promote a structural candidate", async () => {
  const bytes = encode(examples[0]);
  assert.equal(inspectReceiptBytes(bytes).kind, "domain-validation-required");
  assert.equal(inspectReceiptBytes(bytes).importEligible, false);

  const entry = new URL("../../extension/core/receipt-domain-validator.mjs?missing-policy", import.meta.url);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL === entry.href && specifier === "./psl-domain-policy.mjs") {
        throw new Error("synthetic missing PSL policy");
      }
      return nextResolve(specifier, context);
    },
  });
  try {
    await assert.rejects(import(entry), { message: "synthetic missing PSL policy" });
  } finally {
    hooks.deregister();
  }
  assert.equal(inspectReceiptBytes(bytes).importEligible, false);
});
