import assert from "node:assert/strict";
import test from "node:test";

import { aggregateReceiptAttempts } from "../../extension/core/receipt-aggregation.mjs";

function event(host = "assets.example.com", phase = "observation", scheme = "https") {
  return { phase, scheme, host };
}

function standalone(events = [], hosts = [{ scheme: "https", host: "assets.example.com" }]) {
  return {
    mode: "standalone", site: "example.com", scope: { hosts, coverage: "limited" },
    control: null, availability: { observation: true }, events,
  };
}

function controlled(events = []) {
  return {
    mode: "controlled", site: "fixture.test",
    scope: {
      hosts: ["fixture.test", "neutral.test", "tracker.test"].map((host) => ({ scheme: "http", host })),
      coverage: "fixture",
    },
    control: { fixture: "consent-demo", revision: 1, protocol: 1 },
    availability: { baseline: true, post: true }, events,
  };
}

function row(domain, party, count = 1, rule = null) {
  return { domain, party, rule, count };
}

function rejected(input, code = "INVALID_FIELDS") {
  assert.deepEqual(aggregateReceiptAttempts(input), { kind: "rejected", code });
}

test("available empty, single and repeated admitted events count as zero, one and two starts", () => {
  const attempt = Object.freeze(event());
  for (const events of [[], [attempt], [attempt, attempt]]) {
    const total = events.length;
    const rows = total === 0 ? [] : [row("example.com", "first", total)];
    assert.deepEqual(aggregateReceiptAttempts(standalone(events)), {
      kind: "aggregated", phases: { observation: { total, rows } }, total,
    });
  }
});

test("groups domain equivalents across scoped hosts and schemes and orders distinct rows deterministically", () => {
  const events = [
    event("api.other.net"), event("b.example.com"), event("a.example.com"),
    event("a.example.com", "observation", "http"), event("localhost"), event("unknown.test"),
  ];
  const hosts = events.map(({ scheme, host }) => ({ scheme, host }));
  const input = standalone(events, hosts);
  const before = structuredClone(input);
  for (const item of [...events, ...hosts]) Object.freeze(item);
  Object.freeze(events);
  Object.freeze(hosts);
  Object.freeze(input.scope);
  Object.freeze(input.availability);
  Object.freeze(input);

  const result = aggregateReceiptAttempts(input);
  assert.deepEqual(result, {
    kind: "aggregated", total: 6, phases: { observation: { total: 6, rows: [
      row(null, "unknown", 2), row("example.com", "first", 3), row("other.net", "third"),
    ] } },
  });
  assert.deepEqual(aggregateReceiptAttempts(standalone([...events].reverse(), [...hosts].reverse())), result);
  assert.deepEqual(input, before);
  for (const value of [result, result.phases, result.phases.observation,
    result.phases.observation.rows, ...result.phases.observation.rows]) {
    assert.ok(Object.isFrozen(value));
  }
});

test("uses the pinned multi-label and private suffixes and preserves unknown top-site relationships", () => {
  const events = [event("api.shop.co.uk"), event("b.github.io"), event("cdn.a.github.io")];
  const hosts = events.map(({ scheme, host }) => ({ scheme, host }));
  const input = standalone(events, hosts);
  input.site = "a.github.io";
  assert.deepEqual(aggregateReceiptAttempts(input).phases.observation.rows, [
    row("a.github.io", "first"), row("b.github.io", "third"), row("shop.co.uk", "third"),
  ]);
  input.site = null;
  assert.deepEqual(aggregateReceiptAttempts(input).phases.observation.rows, [
    row("a.github.io", "unknown"), row("b.github.io", "unknown"), row("shop.co.uk", "unknown"),
  ]);
});

test("controlled phases stay separate and only the exact fixture context derives an authored rule", () => {
  const input = controlled([
    event("fixture.test", "baseline", "http"), event("neutral.test", "baseline", "http"),
    event("fixture.test", "post", "http"), event("neutral.test", "post", "http"),
    event("tracker.test", "post", "http"),
  ]);
  const baseline = { total: 2, rows: [row("fixture.test", "first"), row("neutral.test", "third")] };
  assert.deepEqual(aggregateReceiptAttempts(input), {
    kind: "aggregated", phases: {
      baseline,
      post: { total: 3, rows: [...baseline.rows, row("tracker.test", "third", 1, "fixture-1-tracker")] },
    }, total: 5,
  });

  const tracker = event("tracker.test", "post", "http");
  const partial = controlled([tracker]);
  partial.scope.hosts.shift();
  assert.deepEqual(aggregateReceiptAttempts(partial).phases.post.rows, [row("tracker.test", "third")]);
  partial.site = null;
  assert.deepEqual(aggregateReceiptAttempts(partial).phases.post.rows, [row("tracker.test", "unknown")]);

  const lookalikes = [event("tracker.test"), event("sub.tracker.test"), event("tracker.test.example.com")];
  const ordinary = standalone(lookalikes, lookalikes.map(({ scheme, host }) => ({ scheme, host })));
  assert.deepEqual(aggregateReceiptAttempts(ordinary).phases.observation.rows, [
    row(null, "unknown"), row("example.com", "first"), row("tracker.test", "third"),
  ]);
});

test("available empty and unavailable are explicit, and inconsistent phase input is rejected", () => {
  const input = controlled();
  input.availability.post = false;
  assert.deepEqual(aggregateReceiptAttempts(input), {
    kind: "aggregated", total: 0, phases: { baseline: { total: 0, rows: [] }, post: null },
  });
  input.events.push(event("tracker.test", "post", "http"));
  rejected(input, "INVALID_INVARIANT");
  input.events.length = 0;
  input.availability.baseline = false;
  rejected(input, "INVALID_INVARIANT");
  delete input.availability.baseline;
  rejected(input);
  rejected(standalone([event("assets.example.com", "baseline")]), "INVALID_INVARIANT");
});

test("accepts 15 and 16 exact scope tuples and safely rejects 17", () => {
  for (const count of [15, 16, 17]) {
    const events = Array.from({ length: count }, (_, index) => event(`a${index}.com`));
    const input = standalone(events, events.map(({ scheme, host }) => ({ scheme, host })));
    if (count === 17) {
      rejected(input);
    } else {
      const result = aggregateReceiptAttempts(input);
      assert.equal(result.kind, "aggregated");
      assert.equal(result.phases.observation.rows.length, count);
      assert.equal(result.total, count);
    }
  }
});

test("9,999 and 10,000 attempts are exact, with no aggregate for 10,001 or a huge sparse array", () => {
  for (const count of [9_999, 10_000, 10_001]) {
    const input = standalone(Array(count).fill(event()));
    if (count > 10_000) {
      rejected(input);
    } else {
      const result = aggregateReceiptAttempts(input);
      assert.equal(result.kind, "aggregated");
      assert.equal(result.total, count);
      assert.deepEqual(result.phases.observation, { total: count, rows: [row("example.com", "first", count)] });
      assert.ok(Number.isSafeInteger(result.total));
    }
  }
  rejected(standalone(new Array(0xffff_ffff)));
});

test("the 10,000 attempt cap applies across controlled phases", () => {
  const baseline = event("fixture.test", "baseline", "http");
  const post = event("neutral.test", "post", "http");
  const input = controlled([...Array(4_999).fill(baseline), ...Array(5_001).fill(post)]);
  const result = aggregateReceiptAttempts(input);
  assert.equal(result.total, 10_000);
  assert.equal(result.phases.baseline.total, 4_999);
  assert.equal(result.phases.post.total, 5_001);
  input.events.push(post);
  rejected(input);
});

test("accepts canonical host length 253 and rejects 254 and a 64-character label", () => {
  const host = (length) => ["a".repeat(63), "b".repeat(63), "c".repeat(63), "d".repeat(length - 196), "com"].join(".");
  for (const length of [252, 253, 254]) {
    const attempt = event(host(length));
    assert.equal(attempt.host.length, length);
    const input = standalone([attempt], [{ scheme: attempt.scheme, host: attempt.host }]);
    if (length > 253) rejected(input, "UNSAFE_INPUT");
    else assert.equal(aggregateReceiptAttempts(input).total, 1);
  }
  rejected(standalone([], [{ scheme: "https", host: `${"a".repeat(64)}.com` }]), "UNSAFE_INPUT");
});

test("rejects inconsistent scope, invalid sites and unsupported fixture identity or revisions", () => {
  rejected(standalone([event("outside.net")]), "INVALID_INVARIANT");
  rejected(standalone([event("assets.example.com", "observation", "http")]), "INVALID_INVARIANT");
  rejected(standalone([], []));
  const duplicate = standalone();
  duplicate.scope.hosts.push(duplicate.scope.hosts[0]);
  rejected(duplicate, "INVALID_INVARIANT");
  rejected({ ...standalone(), site: "a.example.com" }, "UNSAFE_INPUT");
  rejected({ ...standalone(), site: "http://example.com/private" }, "UNSAFE_INPUT");
  rejected({ ...standalone(), site: "EXAMPLE.COM" }, "UNSAFE_INPUT");
  const input = controlled();
  rejected({ ...input, control: { ...input.control, protocol: 2 } }, "UNSUPPORTED_VERSION");
  rejected({ ...input, control: { ...input.control, fixture: "other" } }, "UNSUPPORTED_VERSION");
  rejected({ ...input, site: "example.com" }, "INVALID_INVARIANT");
  input.scope.hosts[2].host = "sub.tracker.test";
  rejected(input, "INVALID_INVARIANT");
});

test("malformed trusted-record inputs return fixed codes without invoking accessors or hooks", () => {
  let calls = 0;
  const trap = () => { calls++; throw new Error("unexpected invocation"); };
  const withAccessor = Object.defineProperty(event(), "host", { enumerable: true, get: trap });
  const withArrayAccessor = Object.defineProperty([null], "0", { enumerable: true, get: trap });
  for (const events of [
    null, {}, new Array(1), [null], [{ ...event(), count: 1 }], [{ ...event(), toJSON: trap }],
    [withAccessor], withArrayAccessor, [{ ...event(), [Symbol("extra")]: 1 }],
    [Object.assign(Object.create({ host: "assets.example.com" }), event())],
    [Object.defineProperty(event(), "__proto__", { value: null })],
    [{ ...event(), phase: 1 }], [{ ...event(), phase: "a".repeat(100_000) }],
  ]) rejected(standalone(events));
  rejected({ ...standalone(), importEligible: true });
  rejected({ ...standalone(), control: { fixtureScopeVerified: true } }, "INVALID_INVARIANT");
  const input = controlled();
  rejected({ ...input, control: { ...input.control, fixtureScopeVerified: true } });
  rejected(standalone([{ ...event(), requestId: "synthetic-private" }]));
  rejected(standalone([event("assets.example.com/private?token=synthetic")]), "UNSAFE_INPUT");
  rejected(standalone([event(null)]), "UNSAFE_INPUT");
  assert.equal(calls, 0);
});
