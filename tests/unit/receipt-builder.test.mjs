import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { aggregateReceiptAttempts } from "../../extension/core/receipt-aggregation.mjs";
import { buildReceipt } from "../../extension/core/receipt-builder.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { inspectReceiptBytes } from "../../extension/core/receipt-parser.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";

const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => JSON.parse(json));

function example(index = 3) {
  return structuredClone(examples[index]);
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

function built(snapshot) {
  const result = buildReceipt(snapshot);
  assert.equal(result.kind, "built", result.code);
  assert.equal(result.provenance, "synthetic");
  assert.equal(result.importEligible, false);
  assert.equal(result.comparisonEligible, false);
  assert.ok(Object.isFrozen(result));
  return result;
}

function validated(bytes) {
  assert.ok(bytes instanceof Uint8Array);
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

function rejected(snapshot, code = "INVALID_FIELDS") {
  assert.deepEqual(buildReceipt(snapshot), {
    kind: "rejected", code, importEligible: false, comparisonEligible: false,
  });
}

test("builds all five documented examples from exact synthetic snapshots", async (t) => {
  const names = ["controlled accept", "controlled reject", "standalone", "empty standalone", "incomplete controlled"];
  assert.equal(examples.length, names.length);
  for (const [index, name] of names.entries()) {
    await t.test(name, () => {
      const input = deepFreeze(example(index));
      const bytes = built(input).copyBytes();
      const canonical = serializeReceipt(input);
      assert.equal(canonical.kind, "serialized", canonical.code);
      assert.deepEqual(bytes, canonical.bytes);
      assert.equal(new TextDecoder().decode(bytes), JSON.stringify(examples[index]));
      assert.deepEqual(validated(bytes), input);
      assert.deepEqual(input, examples[index]);
    });
  }
});

test("each byte handoff copies the exact validated bytes, independently of source and caller mutation", () => {
  const snapshot = example(0);
  const result = built(snapshot);
  const first = result.copyBytes();
  const second = result.copyBytes();
  assert.notEqual(first.buffer, second.buffer);
  assert.deepEqual(first, second);
  snapshot.scope.hosts[0].host = "altered.example.com";
  snapshot.control.choiceToStop[0] = 0;
  snapshot.phases.post.rows[0].count = 37;
  first.fill(0);
  assert.equal(inspectReceiptBytes(first).kind, "rejected");
  const third = result.copyBytes();
  assert.notEqual(second.buffer, third.buffer);
  assert.deepEqual(third, second);
  assert.deepEqual(validated(third), example(0));
  rejected(third);
});

test("preserves incomplete status, capacity reason, observed zero and unavailable fields", () => {
  const snapshot = example(4);
  snapshot.reason = "capacity";
  snapshot.phases.baseline = { total: 0, rows: [] };
  snapshot.total = 0;
  const output = validated(built(snapshot).copyBytes());
  assert.equal(output.status, "incomplete");
  assert.equal(output.reason, "capacity");
  assert.equal(output.total, 0);
  assert.deepEqual(output.phases.baseline, { total: 0, rows: [] });
  assert.equal(output.phases.post, null);
  assert.equal(output.control.choiceToStop, null);
  assert.equal(output.control.versionSource, snapshot.control.versionSource);

  rejected({ ...snapshot, status: "complete" }, "INVALID_INVARIANT");
  rejected({ ...snapshot, status: "complete", reason: null }, "INVALID_INVARIANT");
  rejected({ ...snapshot, reason: "other" });
  rejected({ ...snapshot, reason: null }, "INVALID_INVARIANT");
  rejected({ ...snapshot, phases: { baseline: null, post: null } }, "INVALID_INVARIANT");
});

function fixtureEvents(choice) {
  const attempts = [
    ["baseline", "fixture.test"], ["baseline", "neutral.test"],
    ["post", "fixture.test"], ["post", "neutral.test"],
  ];
  if (choice === "accept") attempts.push(["post", "tracker.test"]);
  return attempts.map(([phase, host]) => ({ phase, scheme: "http", host }));
}

test("offline synthetic accept and reject counts use the frozen oracle and serialize deterministically", () => {
  for (const index of [0, 1]) {
    const snapshot = deepFreeze(example(index));
    const { fixture, revision, protocol, choice } = snapshot.control;
    const events = deepFreeze(fixtureEvents(choice));
    const originalEvents = structuredClone(events);
    const input = deepFreeze({
      mode: snapshot.mode, site: snapshot.site, scope: snapshot.scope, control: { fixture, revision, protocol },
      availability: { baseline: true, post: true }, events,
    });
    const aggregate = aggregateReceiptAttempts(input);
    assert.equal(aggregate.kind, "aggregated", aggregate.code);
    assert.deepEqual(aggregate.phases, snapshot.phases);
    assert.equal(aggregate.total, snapshot.total);

    // Only counts come from events. All status, timing and condition fields are
    // supplied separately by the synthetic sealed snapshot.
    const sealed = deepFreeze({ ...snapshot, phases: aggregate.phases, total: aggregate.total });
    const bytes = built(sealed).copyBytes();
    assert.deepEqual(validated(bytes), snapshot);
    assert.deepEqual(bytes, serializeReceipt(snapshot).bytes);
    const permuted = aggregateReceiptAttempts({ ...input, events: [...events].reverse() });
    assert.deepEqual(bytes, built({ ...sealed, phases: permuted.phases, total: permuted.total }).copyBytes());
    assert.deepEqual(events, originalEvents);
    assert.deepEqual(snapshot, example(index));
  }
});

test("offline incomplete aggregate retains an unavailable phase, and overflow yields no snapshot data", () => {
  const snapshot = deepFreeze(example(4));
  const { fixture, revision, protocol } = snapshot.control;
  const input = {
    mode: "controlled", site: snapshot.site, scope: snapshot.scope, control: { fixture, revision, protocol },
    availability: { baseline: true, post: false }, events: fixtureEvents("reject").slice(0, 2),
  };
  const result = aggregateReceiptAttempts(input);
  assert.equal(result.kind, "aggregated");
  const bytes = built({ ...snapshot, phases: result.phases, total: result.total }).copyBytes();
  assert.deepEqual(validated(bytes), snapshot);

  const overflow = aggregateReceiptAttempts({ ...input, events: Array(10_001).fill(input.events[0]) });
  assert.deepEqual(overflow, { kind: "rejected", code: "INVALID_FIELDS" });
  rejected(overflow);
  rejected({ ...snapshot, total: 10_001 });
});

test("structural and domain checks reject contradictory, unsupported or unapproved snapshot values", () => {
  const snapshot = example(0);
  for (const total of [NaN, Infinity, -Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1, -1, "5"]) {
    rejected({ ...snapshot, total });
  }
  rejected({ ...snapshot, v: 2 }, "UNSUPPORTED_VERSION");
  rejected({ ...snapshot, domainRev: "psl-2" }, "UNSUPPORTED_VERSION");
  rejected({ ...snapshot, control: { ...snapshot.control, revision: 2 } }, "UNSUPPORTED_VERSION");
  rejected({ ...snapshot, control: { ...snapshot.control, protocol: 2 } }, "UNSUPPORTED_VERSION");
  rejected({ ...snapshot, control: { ...snapshot.control, choiceToStop: [10_001, 10_000] } }, "INVALID_INVARIANT");
  rejected({ ...snapshot, control: { ...snapshot.control, choiceToStop: undefined } });
  rejected({ ...snapshot, control: { ...snapshot.control, marker: "unavailable" } }, "INVALID_INVARIANT");
  rejected({ ...snapshot, total: 6 }, "INVALID_INVARIANT");
  rejected({ ...snapshot, scope: { ...snapshot.scope, hosts: snapshot.scope.hosts.slice(0, 2) } }, "INVALID_INVARIANT");

  const unapproved = example(0);
  unapproved.phases.post.rows[2].rule = "other-rule";
  rejected(unapproved);
  const incompatible = example(0);
  incompatible.phases.post.rows[1].rule = "fixture-1-tracker";
  rejected(incompatible, "INVALID_INVARIANT");
  const wrongParty = example(2);
  wrongParty.phases.observation.rows[0].party = "third";
  rejected(wrongParty, "INVALID_INVARIANT");
  const outOfScope = example(2);
  outOfScope.phases.observation.rows[0].domain = "other.net";
  outOfScope.phases.observation.rows[0].party = "third";
  assert.equal(inspectReceiptBytes(new TextEncoder().encode(JSON.stringify(outOfScope))).kind, "domain-validation-required");
  rejected(outOfScope, "INVALID_INVARIANT");
  const duplicate = example(2);
  duplicate.phases.observation.rows.push({ ...duplicate.phases.observation.rows[0] });
  duplicate.phases.observation.total = duplicate.total = 4;
  rejected(duplicate, "INVALID_INVARIANT");
});

test("scope and cumulative rows apply their bounds before domain acceptance", () => {
  for (const count of [15, 16, 17]) {
    const input = example();
    input.scope.hosts = Array.from({ length: count }, (_, index) => ({ scheme: "https", host: `a${index}.com` }));
    if (count === 17) rejected(input);
    else assert.equal(validated(built(input).copyBytes()).scope.hosts.length, count);
  }

  for (const count of [127, 128, 129]) {
    const input = example();
    const rows = Array.from({ length: count }, (_, index) => ({
      domain: `a${index}.com`, party: "third", rule: null, count: 1,
    }));
    input.total = count;
    input.phases.observation = { rows, total: count };
    // The first two pass the row budget and fail scope compatibility. No
    // supported standalone scope can represent this many distinct domains.
    rejected(input, count > 128 ? "INVALID_FIELDS" : "INVALID_INVARIANT");
  }
  const controlled = example(0);
  for (const name of ["baseline", "post"]) {
    const count = name === "baseline" ? 64 : 65;
    controlled.phases[name] = { total: count, rows: Array.from({ length: count }, (_, index) => ({
      domain: `a${index}.com`, party: "third", rule: null, count: 1,
    })) };
  }
  controlled.total = 129;
  rejected(controlled);
});

test("rejects extra browser/local metadata, forbidden properties, hooks and forged flags without invoking them", () => {
  const input = example(0);
  for (const key of ["localId", "tabId", "requestId", "rawUrl", "cookie", "authToken",
    "importEligible", "comparisonEligible", "fixtureScopeVerified", "synthetic", "provenance"]) {
    rejected({ ...input, [key]: "synthetic-sensitive-marker" });
  }
  let calls = 0;
  const hook = () => { calls++; throw new Error("unexpected invocation"); };
  const nested = example(0);
  Object.defineProperty(nested.control, "marker", { enumerable: true, get: hook });
  rejected(nested);
  rejected({ ...input, toJSON: hook });
  rejected({ ...input, [Symbol("extra")]: true });
  for (const key of ["__proto__", "constructor", "prototype"]) {
    rejected(Object.defineProperty(example(0), key, { enumerable: true, get: hook }));
    const unsafe = example(0);
    Object.defineProperty(unsafe.scope.hosts[0], key, { enumerable: true, get: hook });
    rejected(unsafe);
  }
  const malformedArray = example(0);
  Object.defineProperty(malformedArray.phases.post.rows, "0", { enumerable: true, get: hook });
  rejected(malformedArray);
  rejected({ ...input, scope: { ...input.scope, hosts: new Array(17) } });
  assert.equal(calls, 0);
});
