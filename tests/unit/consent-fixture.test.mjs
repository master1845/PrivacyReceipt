import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";
import { classifyObservation } from "../../extension/core/psl-domain-policy.mjs";
import { aggregateReceiptAttempts } from "../../extension/core/receipt-aggregation.mjs";
import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { calculateSyntheticComparison } from "../../tools/comparison/synthetic-comparison.mjs";
import {
  consentFixture, createConsentFixture, fixtureResources, fixtureTiming,
} from "../../tools/fixture/consent-fixture.mjs";
import { fixtureResponse, renderFixturePage } from "../../tools/fixture/fixture-responses.mjs";

function event(run, type, atMs, fields = {}) {
  return run.dispatch({ type, atMs, ...fields });
}

function prepare(run) {
  const initial = event(run, "prepare-baseline", 10);
  const neutral = event(run, "resource-result", 20, { id: "document", ok: true });
  const ready = event(run, "resource-result", 100, { id: "baseline-neutral", ok: true });
  return { baseline: [...initial.intentions, ...neutral.intentions], initial, neutral, ready };
}

function choose(run, choice = "accept", atMs = 10_100) {
  return event(run, "manual-choice", atMs, { choice });
}

function acknowledge(run, cue, atMs = cue.atMs) {
  return event(run, "acknowledge-choice", atMs, { cue, accepted: true });
}

function settle(run, post, atMs = 10_101) {
  // Delivery can settle in a different order from the issued intentions.
  for (const { id } of [...post].reverse()) {
    const result = event(run, "resource-result", atMs, { id, ok: true });
    assert.equal(result.state.status, "post-choice");
    assert.deepEqual(result.intentions, []);
  }
}

function failed(result, code) {
  assert.equal(result.state.status, "failed");
  assert.equal(result.state.failure, code);
  assert.deepEqual(result.intentions, []);
  assert.equal(result.cue, null);
}

test("revision 1 identity and exact fixed HTTP resource inventory", () => {
  assert.equal(consentFixture.id, "consent-demo");
  assert.equal(consentFixture.revision, 1);
  assert.equal(consentFixture.protocol, 1);
  assert.equal(consentFixture.site, "fixture.test");
  assert.equal(consentFixture.trackerHost, "tracker.test");
  assert.deepEqual(consentFixture.hosts, ["fixture.test", "neutral.test", "tracker.test"]);
  assert.deepEqual(fixtureResources.map(({ id, phase, scheme, host, method, route }) =>
    [id, phase, scheme, host, method, route]), [
    ["document", "baseline", "http", "fixture.test", "GET", "/"],
    ["baseline-neutral", "baseline", "http", "neutral.test", "GET", "/baseline-neutral.png"],
    ["acknowledgement", "post", "http", "fixture.test", "GET", "/acknowledgement.png"],
    ["post-neutral", "post", "http", "neutral.test", "GET", "/post-neutral.png"],
    ["post-tracker", "post", "http", "tracker.test", "GET", "/post-tracker.png"],
  ]);
  assert.deepEqual(fixtureTiming, {
    readyToChoiceMinMs: 9000, readyToChoiceMaxMs: 11000, postChoiceMs: 10000,
  });
});

test("initial state prepares the document and waits for both baseline results", () => {
  const run = createConsentFixture();
  assert.deepEqual(run.snapshot(), {
    status: "initial", choice: null, failure: null, readyAtMs: null, postEndMs: null,
  });
  const { initial, neutral, ready } = prepare(run);
  assert.deepEqual(initial.intentions.map(({ id }) => id), ["document"]);
  assert.deepEqual(neutral.intentions.map(({ id }) => id), ["baseline-neutral"]);
  for (const step of [initial, neutral]) {
    assert.equal(step.state.status, "baseline");
    assert.equal(step.state.readyAtMs, null);
    assert.equal(step.cue, null);
  }
  assert.deepEqual(ready.cue, { kind: "ready", fixture: consentFixture, atMs: 100 });
  assert.equal(ready.state.status, "ready");
  assert.equal(ready.state.choice, null);
  assert.deepEqual(ready.intentions, []);
});

for (const choice of ["accept", "reject"]) {
  test(`manual ${choice} schedules the exact post-choice sequence once, then stops`, () => {
    const run = createConsentFixture();
    const { baseline } = prepare(run);
    assert.deepEqual(baseline.map(({ id }) => id), ["document", "baseline-neutral"]);
    const manual = choose(run, choice);
    assert.equal(manual.state.status, "awaiting-acknowledgement");
    assert.deepEqual(manual.cue, { kind: "choice", fixture: consentFixture, choice, atMs: 10100 });
    assert.deepEqual(manual.intentions, []);
    assert.equal(manual.state.postEndMs, 20100);
    const post = acknowledge(run, manual.cue);
    const expected = ["acknowledgement", "post-neutral"];
    if (choice === "accept") expected.push("post-tracker");
    assert.deepEqual(post.intentions.map(({ id }) => id), expected);
    assert.equal(post.cue, null);
    assert.equal(baseline.length, 2);
    assert.equal(baseline.length + post.intentions.length, choice === "accept" ? 5 : 4);
    settle(run, post.intentions);
    const stop = event(run, "stop", 20100);
    assert.equal(stop.state.status, "complete");
    for (const type of ["prepare-baseline", "manual-choice", "acknowledge-choice", "resource-result", "stop"]) {
      assert.deepEqual(event(run, type, 0), stop);
    }
  });
}

test("out-of-order and invalid choices produce fixed terminal failures", () => {
  const tooSoon = createConsentFixture();
  event(tooSoon, "prepare-baseline", 0);
  failed(choose(tooSoon), "CHOICE_BEFORE_READY");
  const invalid = createConsentFixture();
  prepare(invalid);
  failed(choose(invalid, "unexpected-value"), "INVALID_CHOICE");
  const noChoice = createConsentFixture();
  prepare(noChoice);
  failed(event(noChoice, "stop", 30000), "MISSING_CHOICE");
  const duplicateStart = createConsentFixture();
  event(duplicateStart, "prepare-baseline", 0);
  failed(event(duplicateStart, "prepare-baseline", 1), "INVALID_ORDER");
});

for (const secondChoice of ["accept", "reject"]) {
  test(`second choice (${secondChoice}) fails before or after the first acknowledgement`, () => {
    for (const withAck of [false, true]) {
      const run = createConsentFixture();
      prepare(run);
      const { cue } = choose(run);
      if (withAck) assert.equal(acknowledge(run, cue).intentions.length, 3);
      const failure = choose(run, secondChoice, 10101);
      failed(failure, "REPEATED_CHOICE");
      assert.deepEqual(acknowledge(run, cue, 10102), failure);
      assert.deepEqual(event(run, "stop", 20100), failure);
    }
  });
}

test("unexpected, missing, repeated and failed required resource results prevent success", () => {
  const unordered = createConsentFixture();
  event(unordered, "prepare-baseline", 1);
  failed(event(unordered, "resource-result", 2, { id: "baseline-neutral", ok: true }), "UNEXPECTED_RESOURCE_RESULT");
  const missing = createConsentFixture();
  event(missing, "prepare-baseline", 1);
  failed(event(missing, "stop", 30000), "MISSING_RESOURCE");
  const duplicate = createConsentFixture();
  prepare(duplicate);
  failed(event(duplicate, "resource-result", 101, { id: "baseline-neutral", ok: true }), "UNEXPECTED_RESOURCE_RESULT");

  for (const { id, phase } of fixtureResources) {
    const run = createConsentFixture();
    if (phase === "post") {
      prepare(run);
      acknowledge(run, choose(run).cue);
    } else {
      event(run, "prepare-baseline", 1);
      if (id === "baseline-neutral") event(run, "resource-result", 2, { id: "document", ok: true });
    }
    failed(event(run, "resource-result", 11000, { id, ok: false }), "REQUIRED_RESOURCE_FAILED");
  }
  const missingPost = createConsentFixture();
  prepare(missingPost);
  const post = acknowledge(missingPost, choose(missingPost).cue);
  settle(missingPost, post.intentions.slice(0, -1));
  failed(event(missingPost, "stop", 20100), "MISSING_RESOURCE");
});

for (const elapsed of [8999, 9000, 11000, 11001]) {
  test(`ready-to-choice elapsed ${elapsed} ms`, () => {
    const run = createConsentFixture();
    prepare(run);
    const result = choose(run, "reject", 100 + elapsed);
    if (elapsed === 8999 || elapsed === 11001) return failed(result, "CHOICE_TIMING");
    assert.equal(result.state.status, "awaiting-acknowledgement");
    assert.equal(result.state.postEndMs, 10100 + elapsed);
    assert.deepEqual(result.intentions, []);
  });
}

for (const elapsed of [9999, 10000, 10001]) {
  test(`Stop at ${elapsed} ms from the manual choice`, () => {
    const run = createConsentFixture();
    prepare(run);
    const { cue } = choose(run);
    const post = acknowledge(run, cue, 12100);
    settle(run, post.intentions, 12101);
    const stopped = event(run, "stop", 10100 + elapsed);
    if (elapsed < 10000) return failed(stopped, "EARLY_STOP");
    assert.equal(stopped.state.status, "complete");
    assert.equal(stopped.state.postEndMs, 20100);
  });
}

test("missing acknowledgement and an explicit abort never schedule post-choice resources", () => {
  for (const [type, code] of [["stop", "MISSING_ACKNOWLEDGEMENT"], ["abort", "ABORTED"]]) {
    const run = createConsentFixture();
    prepare(run);
    const { cue } = choose(run);
    const failure = event(run, type, 20100);
    failed(failure, code);
    assert.deepEqual(acknowledge(run, cue, 20101), failure);
  }
});

test("acknowledgements require the pending cue and an explicit positive verdict", () => {
  const other = createConsentFixture();
  prepare(other);
  const otherCue = choose(other).cue;
  for (const fields of [
    () => ({ cue: otherCue, accepted: true }),
    (cue) => ({ cue: { ...cue }, accepted: true }),
    (cue) => ({ cue, accepted: false }),
    (cue) => ({ cue, accepted: "true" }),
    () => ({ accepted: true }),
  ]) {
    const run = createConsentFixture();
    prepare(run);
    const { cue } = choose(run);
    failed(event(run, "acknowledge-choice", 10100, fields(cue)), "INVALID_ACKNOWLEDGEMENT");
  }
  failed(acknowledge(createConsentFixture(), otherCue), "INVALID_ACKNOWLEDGEMENT");
});

test("duplicate acknowledgement fails with no second schedule and no successful Stop", () => {
  const run = createConsentFixture();
  prepare(run);
  const { cue } = choose(run);
  assert.equal(acknowledge(run, cue).intentions.length, 3);
  const failure = acknowledge(run, cue);
  failed(failure, "INVALID_ACKNOWLEDGEMENT");
  assert.deepEqual(event(run, "stop", 21000), failure);
});

for (const atMs of [20099, 20100, 20101]) {
  test(`injected acknowledgement at ${atMs} ms compares against the original post deadline`, () => {
    const run = createConsentFixture();
    prepare(run);
    const { cue } = choose(run);
    const result = acknowledge(run, cue, atMs);
    if (atMs >= 20100) return failed(result, "LATE_ACKNOWLEDGEMENT");
    assert.equal(result.intentions.length, 3);
    assert.equal(result.state.postEndMs, 20100);
  });
}

test("malformed and stale inputs fail closed without echo, replay, or restart", () => {
  const cases = [
    [null, "INVALID_EVENT"],
    [{ type: "unknown sentinel", atMs: 100 }, "INVALID_EVENT"],
    [{ type: "abort", atMs: 99 }, "INVALID_TIME"],
    [{ type: "abort", atMs: 100.5 }, "INVALID_TIME"],
    [{ type: "abort", atMs: Infinity }, "INVALID_TIME"],
    [Object.create({ type: "abort", atMs: 300 }), "INVALID_TIME"],
  ];
  for (const [input, code] of cases) {
    const run = createConsentFixture();
    prepare(run);
    const failure = run.dispatch(input);
    failed(failure, code);
    assert.doesNotMatch(JSON.stringify(failure), /sentinel/u);
    assert.deepEqual(event(run, "prepare-baseline", 3000), failure);
    assert.deepEqual(choose(run), failure);
  }
  const overflow = createConsentFixture();
  const atMs = Number.MAX_SAFE_INTEGER - 10000;
  event(overflow, "prepare-baseline", atMs);
  event(overflow, "resource-result", atMs, { id: "document", ok: true });
  event(overflow, "resource-result", atMs, { id: "baseline-neutral", ok: true });
  failed(choose(overflow, "accept", atMs + 9000), "CHOICE_TIMING");
});

test("the last safe clock deadline preserves the full post-choice window", () => {
  const run = createConsentFixture();
  const deadline = Number.MAX_SAFE_INTEGER;
  const choiceAt = deadline - 10_000;
  const readyAt = choiceAt - 9_000;
  event(run, "prepare-baseline", readyAt);
  event(run, "resource-result", readyAt, { id: "document", ok: true });
  event(run, "resource-result", readyAt, { id: "baseline-neutral", ok: true });

  const manual = choose(run, "reject", choiceAt);
  assert.equal(manual.state.postEndMs, deadline);
  const post = acknowledge(run, manual.cue, deadline - 1);
  assert.deepEqual(post.intentions.map(({ id }) => id), ["acknowledgement", "post-neutral"]);
  settle(run, post.intentions, deadline);
  const stopped = event(run, "stop", deadline);
  assert.equal(stopped.state.status, "complete");
  assert.equal(stopped.state.postEndMs, deadline);
  assert.deepEqual(event(run, "stop", deadline + 1), stopped);
});

test("exact synthetic tracker classification and unclassified neutral use the existing policy", () => {
  const context = { fixture: "consent-demo", revision: 1, protocol: 1, mode: "controlled", fixtureScopeVerified: true };
  assert.deepEqual(classifyObservation("fixture.test", "neutral.test", context), {
    domain: "neutral.test", party: "third", rule: null,
  });
  assert.deepEqual(classifyObservation("fixture.test", "tracker.test", context), {
    domain: "tracker.test", party: "third", rule: "fixture-1-tracker",
  });
  for (const host of ["other.tracker.test", "tracker.test.example.test", "nottracker.test"]) {
    assert.equal(classifyObservation("fixture.test", host, context).rule, null);
  }
  assert.equal(classifyObservation("fixture.test", "tracker.test").rule, null);
});

test("intentions match canonical rows, synthetic aggregation and comparison arithmetic", () => {
  const schema = readFileSync(new URL("../../docs/02-plan/receipt-schema.md", import.meta.url), "utf8");
  const examples = Array.from(schema.matchAll(/```json\s+([\s\S]*?)```/gu), ([, json]) => json);
  for (const [index, choice] of ["accept", "reject"].entries()) {
    const canonical = JSON.parse(examples[index]);
    const run = createConsentFixture();
    const { baseline } = prepare(run);
    const post = acknowledge(run, choose(run, choice).cue).intentions;

    // Independent synthetic records come from the documented examples. The
    // fixture intentions remain separate from the aggregation's input records.
    const events = Object.entries(canonical.phases).flatMap(([phase, { rows }]) =>
      rows.flatMap(({ domain, count }) => Array.from({ length: count }, () =>
        ({ phase, scheme: "http", host: domain }))));
    const aggregated = aggregateReceiptAttempts({
      mode: canonical.mode, site: canonical.site, scope: canonical.scope,
      control: { fixture: canonical.control.fixture, revision: canonical.control.revision, protocol: canonical.control.protocol },
      availability: { baseline: true, post: true }, events,
    });
    assert.deepEqual(aggregated, { kind: "aggregated", total: canonical.total, phases: canonical.phases });
    const intendedTuples = [...baseline, ...post].map(({ phase, scheme, host }) => [phase, scheme, host].join("|"));
    assert.deepEqual(intendedTuples.sort(), events.map(({ phase, scheme, host }) => [phase, scheme, host].join("|")).sort());
  }
  const pair = examples.slice(0, 2).map((json) => new TextEncoder().encode(json));
  const verdict = evaluateReceiptPairConditions(...pair);
  assert.equal(verdict.kind, "offline-conditions-met");
  assert.equal(verdict.comparisonEligible, false);
  const comparison = calculateSyntheticComparison(...pair);
  assert.equal(comparison.kind, "synthetic-calculation");
  assert.equal(comparison.comparisonEligible, false);
  assert.deepEqual(comparison.totals, { accept: 5, reject: 4 });
  assert.deepEqual(comparison.phases.baseline.totals, { accept: 2, reject: 2 });
  assert.deepEqual(comparison.phases.post.presence.acceptOnly, ["tracker.test"]);
  assert.deepEqual(comparison.phases.post.presence.rejectOnly, []);
});

test("only the exact scheme, host, method and path combinations return fixed uncached responses", () => {
  const routes = ["/", "/baseline-neutral.png", "/acknowledgement.png", "/post-neutral.png", "/post-tracker.png"];
  for (const host of consentFixture.hosts) {
    for (const route of routes) {
      const allowed = fixtureResources.some((resource) => resource.host === host && resource.route === route);
      const response = fixtureResponse("http", host, "GET", route);
      assert.equal(response.status, allowed ? 200 : 404);
      assert.equal(response.headers["Cache-Control"], "no-store");
      assert.equal(response.headers.Location, undefined);
      assert.equal(response.headers["Set-Cookie"], undefined);
      if (allowed) assert.equal(response.headers["Content-Type"], route === "/" ? "text/html; charset=utf-8" : "image/png");
    }
  }
  const rejected = fixtureResponse("http", "fixture.test", "GET", "/missing");
  assert.equal(rejected.body, "Fixture resource unavailable.\n");
  for (const input of [
    ["https", "fixture.test", "GET", "/"], ["http", "fixture.test:80", "GET", "/"],
    ["http", "elsewhere.test", "GET", "/"], ["http", "fixture.test", "POST", "/"],
    ["http", "fixture.test", "HEAD", "/"], ["http", "fixture.test", "GET", "/?sentinel"],
    ["http", "fixture.test", "GET", "/favicon.ico"], ["http", "fixture.test", "GET", "/%2e/"],
  ]) assert.deepEqual(fixtureResponse(...input), rejected);
});

test("offline pages expose accessible controls and fixed status using only an inline icon", () => {
  const page = fixtureResponse("http", "fixture.test", "GET", "/");
  assert.equal(page.headers["Content-Security-Policy"],
    "default-src 'none'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  assert.match(page.body, /Preparing the fixture/u);
  assert.match(page.body, /role="status"/u);
  assert.match(page.body, /<button type="button" id="accept" disabled>Accept optional cookies<\/button>/u);
  assert.match(page.body, /<button type="button" id="reject" disabled>Reject optional cookies<\/button>/u);
  assert.equal((renderFixturePage({ status: "ready" }).match(/ disabled/gu) ?? []).length, 0);
  assert.match(renderFixturePage({ status: "ready" }), /Ready\. Wait 10 seconds/u);
  assert.match(renderFixturePage({ status: "awaiting-acknowledgement", choice: "reject" }), /Selected Reject/u);
  assert.match(renderFixturePage({ status: "<script>sentinel", choice: "sentinel" }), /Fixture run failed/u);
  assert.doesNotMatch(renderFixturePage({ status: "<script>sentinel", choice: "sentinel" }), /sentinel/u);
  assert.doesNotMatch(page.body, /https?:|<(script|img|iframe|style|form)\b|\b(?:action|src|srcset)=/iu);
  const refs = [...page.body.matchAll(/\bhref="([^"]+)"/gu)];
  assert.equal(refs.length, 1);
  assert.match(refs[0][1], /^data:image\/png;base64,[\w+/=]+$/u);
  const resource = fixtureResponse("http", "neutral.test", "GET", "/baseline-neutral.png");
  assert.deepEqual(resource.body, Buffer.from(refs[0][1].split(",")[1], "base64"));
  assert.equal(resource.body.toString("hex", 0, 8), "89504e470d0a1a0a");
  assert.equal(resource.body.toString("ascii", 37, 41), "IDAT");
  const imageDataLength = resource.body.readUInt32BE(33);
  assert.deepEqual(inflateSync(resource.body.subarray(41, 41 + imageDataLength)), Buffer.alloc(5));
  resource.body[0] = 0;
  assert.equal(fixtureResponse("http", "neutral.test", "GET", "/baseline-neutral.png").body[0], 137);
});

test("R022-01 returned snapshots, intentions, cues and response headers resist mutation", () => {
  const run = createConsentFixture();
  const initialState = run.snapshot();
  assert.throws(() => { initialState.status = "ready"; }, TypeError);
  assert.equal(run.snapshot().status, "initial");

  const { initial, neutral, ready } = prepare(run);
  assert.throws(() => { ready.state.readyAtMs = 0; }, TypeError);
  assert.throws(() => { ready.cue.atMs = 0; }, TypeError);
  const manual = choose(run);
  assert.throws(() => { manual.cue.choice = "reject"; }, TypeError);
  assert.throws(() => { manual.cue.fixture.hosts.pop(); }, TypeError);
  const post = acknowledge(run, manual.cue);
  assert.throws(() => { post.intentions = []; }, TypeError);
  for (const { intentions } of [initial, neutral, post]) {
    assert.throws(() => { intentions.pop(); }, TypeError);
    for (const intention of intentions) {
      assert.throws(() => { intention.host = "fixture.test"; }, TypeError);
    }
  }
  assert.equal(run.snapshot().readyAtMs, 100);
  assert.equal(run.snapshot().choice, "accept");
  assert.deepEqual(post.intentions.map(({ host }) => host), ["fixture.test", "neutral.test", "tracker.test"]);

  for (const [host, route] of [["fixture.test", "/"], ["neutral.test", "/baseline-neutral.png"], ["fixture.test", "/missing"]]) {
    const { headers } = fixtureResponse("http", host, "GET", route);
    assert.throws(() => { headers["Cache-Control"] = "public"; }, TypeError);
    assert.throws(() => { headers["Set-Cookie"] = "synthetic=1"; }, TypeError);
    const next = fixtureResponse("http", host, "GET", route);
    assert.equal(next.headers["Cache-Control"], "no-store");
    assert.equal(next.headers["Set-Cookie"], undefined);
  }
});

test("R022-02 a pending resource may settle after the fixed deadline before Stop", () => {
  const run = createConsentFixture();
  prepare(run);
  const { cue } = choose(run);
  const post = acknowledge(run, cue);
  assert.deepEqual(post.intentions.map(({ id }) => id), ["acknowledgement", "post-neutral", "post-tracker"]);
  assert.equal(post.state.postEndMs, 20100);
  settle(run, post.intentions.slice(0, -1));

  // A result settles a previously issued intention without creating an attempt.
  const late = event(run, "resource-result", 20101, { id: "post-tracker", ok: true });
  assert.equal(late.state.status, "post-choice");
  assert.equal(late.state.postEndMs, 20100);
  assert.deepEqual(late.intentions, []);
  assert.equal(late.cue, null);
  const stopped = event(run, "stop", 20102);
  assert.equal(stopped.state.status, "complete");
  assert.equal(stopped.state.postEndMs, 20100);
  assert.deepEqual(stopped.intentions, []);
  assert.equal(stopped.cue, null);
});

test("R022-03 an unsolicited post-choice result before acknowledgement fails the run", () => {
  const run = createConsentFixture();
  prepare(run);
  const manual = choose(run);
  assert.equal(manual.state.status, "awaiting-acknowledgement");
  assert.deepEqual(manual.intentions, []);

  const failure = event(run, "resource-result", 10101, { id: "acknowledgement", ok: true });
  failed(failure, "UNEXPECTED_RESOURCE_RESULT");
  assert.deepEqual(acknowledge(run, manual.cue, 10102), failure);
  assert.deepEqual(event(run, "stop", 20100), failure);
});

test("R022-04 an unsolicited tracker result during Reject fails the run", () => {
  const run = createConsentFixture();
  prepare(run);
  const post = acknowledge(run, choose(run, "reject").cue);
  assert.equal(post.state.status, "post-choice");
  assert.equal(post.state.choice, "reject");
  assert.deepEqual(post.intentions.map(({ id }) => id), ["acknowledgement", "post-neutral"]);

  const failure = event(run, "resource-result", 10101, { id: "post-tracker", ok: true });
  failed(failure, "UNEXPECTED_RESOURCE_RESULT");
  assert.deepEqual(event(run, "resource-result", 10102, { id: "acknowledgement", ok: true }), failure);
  assert.deepEqual(event(run, "stop", 20100), failure);
});
