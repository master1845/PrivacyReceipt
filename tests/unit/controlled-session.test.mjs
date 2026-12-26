import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createControlledSession, exactFixtureScope, fixtureHosts, fixturePatterns, fixtureResourceId,
  fixtureDocument } from "../../extension/core/controlled-session.mjs";
import { finalizeObservation } from "../../extension/core/finalize-observation.mjs";
import { compareControlledReceipts, renderComparison } from "../../extension/core/comparison-view.mjs";

const root = "A123456789ABCDEF0123456789ABCDEF";
const blank = "B123456789ABCDEF0123456789ABCDEF";
const ext = "chrome-extension://abcdefgh";
const confirm = { freshNormalUnusedSignedOut: true, sameDeviceLocale: true, sameCookieCacheSettings: true,
  sameEnabledExtensions: true, sameNetwork: true, sameStartingPage: true, interaction: "default" };
const versions = { chrome: "150.0.0.0", extension: "0.1.0", versionSource: "observed" };
function setup() {
  let clock = 0;
  const session = createControlledSession({ now: () => clock, tab: 7, blankDocument: blank,
    extensionOrigin: ext, confirm, versions });
  const begin = () => session.navigation({ kind: "begin", tab: 7, frame: 0, fixture: true });
  const commit = () => session.navigation({ kind: "commit", tab: 7, frame: 0, fixture: true,
    active: true, outer: true, fresh: true, document: root });
  const initial = (extra = {}) => session.request({ tab: 7, frame: 0, outer: true, parent: -1,
    type: "main_frame", method: "GET", id: "100", resource: "document", initiator: ext, ...extra });
  const image = (resource, id, extra = {}) => session.request({ tab: 7, frame: 0, document: root,
    active: true, type: "image", method: "GET", id, resource, occurrence: [clock, clock], initiator: "http://fixture.test", ...extra });
  const ready = (extra = {}) => session.marker({ kind: "ready", tab: 7, frame: 0, document: root,
    active: true, fixture: true, at: [100, 101], nav: [0, 0], ...extra });
  const choice = (value, extra = {}) => session.marker({ kind: "choice", choice: value, tab: 7, frame: 0,
    document: root, active: true, fixture: true, ready: [100, 101], at: [10100, 10101], nav: [0, 0], workerAt: [clock, clock], ...extra });
  function active() { begin(); initial(); commit(); return session; }
  function baseline() { active(); image("baseline-neutral", "101"); ready(); }
  function complete(value) {
    baseline(); clock = 10101; choice(value);
    image("acknowledgement", "102"); image("post-neutral", "103");
    if (value === "accept") image("post-tracker", "104");
    clock = 20102;
    return session.stop([20103, 20104]);
  }
  return { session, begin, commit, initial, image, ready, choice, active, baseline, complete,
    time: value => { clock = value; } };
}
function receipt(choice) {
  const { observation } = setup().complete(choice);
  assert.ok(observation);
  const built = finalizeObservation(observation, randomUUID());
  assert.equal(built.kind, "serialized");
  return built.bytes;
}
test("exact fixture scope and synchronous URL projection", () => {
  assert.equal(exactFixtureScope(fixtureHosts), true);
  assert.equal(exactFixtureScope([...fixtureHosts, fixtureHosts[0]]), false);
  assert.equal(exactFixtureScope(fixtureHosts.slice(1)), false);
  assert.equal(fixturePatterns.length, 3);
  assert.equal(fixtureResourceId("http://fixture.test/"), "document");
  for (const raw of ["http://fixture.test/?secret", "http://fixture.test/#secret", "http://fixture.test/private",
    "http://fixture.test.evil.test/", "http://user@fixture.test/"]) {
    assert.equal(fixtureDocument(raw), false);
    assert.equal(fixtureResourceId(raw), null);
  }
});
test("independent navigation signals can arrive in either order", () => {
  for (const order of [["begin", "initial", "commit"], ["initial", "begin", "commit"], ["begin", "commit", "initial"]]) {
    const h = setup();
    for (const name of order) h[name]();
    assert.equal(h.session.status().state, "active");
  }
});
test("reduced subresource can wait for independent root qualification", () => {
  const h = setup(); h.begin(); h.initial(); h.image("baseline-neutral", "101"); h.commit();
  assert.equal(h.ready().state, "active");
});
test("fixture accept and reject produce exact serialized oracle and a confirmed comparison", () => {
  const a = receipt("accept"), r = receipt("reject");
  const av = JSON.parse(new TextDecoder().decode(a)), rv = JSON.parse(new TextDecoder().decode(r));
  assert.deepEqual([av.phases.baseline.total, av.phases.post.total, rv.phases.baseline.total, rv.phases.post.total], [2, 3, 2, 2]);
  assert.equal(av.phases.post.rows.find(row => row.domain === "tracker.test").rule, "fixture-1-tracker");
  assert.equal(rv.phases.post.rows.some(row => row.domain === "tracker.test"), false);
  assert.equal(compareControlledReceipts(a, r, false).code, "CONFIRMATION_REQUIRED");
  const result = compareControlledReceipts(r, a, true);
  assert.equal(result.kind, "comparison");
  assert.deepEqual(result.phases.post.presence.acceptOnly, ["tracker.test"]);
  assert.deepEqual(result.phases.post.presence.rejectOnly, []);
  assert.deepEqual(result.phases.post.presence.shared, ["fixture.test", "neutral.test"]);
  assert.equal(compareControlledReceipts(a, a, true).code, "DUPLICATE_RUN");
});
test("bad initial navigation, competing documents and redirects fail closed", () => {
  for (const extra of [{ initiator: null }, { resource: null }, { document: root }, { parent: 0 },
    { id: "bad" }, { method: "POST" }, { outer: false }]) {
    const h = setup(); h.begin(); assert.equal(h.initial(extra).state, "unavailable");
  }
  const h = setup(); h.active(); assert.equal(h.begin().state, "unavailable");
  const k = setup(); k.begin();
  assert.equal(k.session.navigation({ kind: "commit", tab: 7, frame: 0, fixture: true, active: true,
    outer: true, fresh: true, document: blank }).state, "unavailable");
});
test("foreign tabs never contribute and unqualified documents cannot mark choice", () => {
  const h = setup(); h.active();
  assert.equal(h.image("baseline-neutral", "101", { tab: 9 }).state, "active");
  assert.equal(h.ready().state, "unavailable");
  for (const extra of [{ document: blank }, { active: false }, { fixture: false }, { tab: 8 }]) {
    const k = setup(); k.baseline();
    assert.equal(k.choice("accept", extra).state, "unavailable");
  }
});
test("manual choice requires observed readiness and fixed marker evidence", () => {
  const h = setup(); h.active(); assert.equal(h.choice("accept").state, "unavailable");
  for (const extra of [{ choice: "auto" }, { ready: [99, 100] }, { nav: [1, 1] },
    { at: [10100, 10000] }, { at: null }]) {
    const k = setup(); k.baseline(); assert.equal(k.choice("accept", extra).state, "unavailable");
  }
  const k = setup(); k.baseline(); k.choice("accept");
  assert.equal(k.choice("reject").state, "unavailable");
});
test("readiness timing includes both boundaries and rejects uncertain overlap", () => {
  for (const [at, expected] of [[[9101, 9101], "active"], [[11100, 11100], "active"],
    [[9099, 9100], "unavailable"], [[11100, 11102], "unavailable"]]) {
    const h = setup(); h.baseline(); assert.equal(h.choice("accept", { at }).state, expected);
  }
});
test("full post-choice window, explicit stop and exact slots are required", () => {
  const h = setup(); h.baseline(); h.time(10101); h.choice("reject");
  h.image("acknowledgement", "102"); h.image("post-neutral", "103");
  h.time(20101); assert.equal(h.session.stop([20102, 20103]).state, "finalized");
  const k = setup(); k.baseline(); k.time(10101); k.choice("reject");
  k.image("acknowledgement", "102"); k.image("post-neutral", "103"); k.time(20100);
  assert.equal(k.session.stop([20100, 20101]).failure, "early-stop");
  const missing = setup(); missing.baseline(); missing.time(10101); missing.choice("accept"); missing.time(20102);
  assert.equal(missing.session.stop([20103, 20104]).failure, "fixture-oracle");
});
test("duplicates, unexpected slots and post-before-choice cannot yield a receipt", () => {
  for (const [resource, id, extra] of [["baseline-neutral", "101", {}], ["post-tracker", "102", {}],
    ["post-neutral", "102", {}], ["baseline-neutral", "102", { document: blank }],
    [null, "102", {}]]) {
    const h = setup(); h.baseline();
    assert.equal(h.image(resource, id, extra).state, "unavailable");
  }
  const h = setup(); h.baseline(); h.time(10101); h.choice("reject");
  assert.equal(h.image("post-tracker", "102").state, "unavailable");
});
test("closing admission and worker timeout cannot create extra observations", () => {
  const h = setup(); h.baseline(); h.time(10101); h.choice("reject");
  h.image("acknowledgement", "102"); h.image("post-neutral", "103");
  h.time(20102); h.session.closeAdmission(); h.image("post-tracker", "104");
  assert.equal(h.session.stop([20103, 20104]).observation.attempts.length, 4);
  const k = setup(); k.active(); k.time(300000);
  assert.equal(k.image("baseline-neutral", "101").failure, "deadline");
});
test("pair checks reject mismatched timing, baseline, scope, conditions and same choices", () => {
  const a = receipt("accept"), r = receipt("reject");
  const mutate = fn => { const x = JSON.parse(new TextDecoder().decode(r)); fn(x);
    return new TextEncoder().encode(JSON.stringify(x)); };
  for (const [fn, code] of [
    [x => { x.control.choice = "accept"; }, "SAME_CHOICE"],
    [x => { x.control.confirm.sameNetwork = null; }, "CONDITION_UNCONFIRMED"],
    [x => { x.control.chrome = "151.0"; }, "ENVIRONMENT_MISMATCH"],
    [x => { x.control.navToChoice = [12000, 12001]; }, "TIMING_MISMATCH"],
    [x => { x.scope.hosts.pop(); }, "INVALID_RECEIPT"],
    [x => { x.phases.baseline.rows[0].count++; x.phases.baseline.total++; x.total++; }, "BASELINE_MISMATCH"],
    [x => { x.phases.post.rows[0].count++; x.phases.post.total++; x.total++; }, "ORACLE_MISMATCH"],
  ]) assert.equal(compareControlledReceipts(a, mutate(fn), true).code, code);
});
test("comparison renderer uses inert text and preserves reasons", () => {
  const doc = { createElement(tag) { return { tag, textContent: "", children: [],
    append(...children) { this.children.push(...children); }, set innerHTML(_) { throw Error("unsafe"); } }; } };
  const mount = { replaceChildren(...children) { this.children = children; } };
  renderComparison(doc, mount, compareControlledReceipts(receipt("accept"), receipt("reject"), true));
  assert.ok(JSON.stringify(mount.children).includes("tracker.test"));
  renderComparison(doc, mount, { kind: "rejected", code: "SAME_CHOICE" });
  assert.match(mount.children[0].textContent, /Accept and one Reject/);
});

test("request occurrence bounds reject uncertain cutoffs and exclude proven late requests", () => {
  const h = setup(); h.baseline(); h.time(10101); h.choice("accept");
  assert.equal(h.image("acknowledgement", "102", { occurrence: [20100, 20102] }).failure, "clock-uncertain");
  const k = setup(); k.baseline(); k.time(10101); k.choice("reject");
  assert.equal(k.image("post-neutral", "103", { occurrence: [20101, 20102] }).state, "active");
  k.time(20102);
  assert.equal(k.session.stop([20103, 20104]).failure, "fixture-oracle");
  const j = setup(); j.baseline(); j.time(10101); j.choice("accept");
  assert.equal(j.image("acknowledgement", "102", { occurrence: [10099, 10100] }).failure, "clock-uncertain");
});

test("pair navigation skew uses the worst-case interval endpoints", () => {
  const a = receipt("accept"), original = JSON.parse(new TextDecoder().decode(receipt("reject")));
  const changed = interval => {
    const r = structuredClone(original); r.control.navToChoice = interval;
    return new TextEncoder().encode(JSON.stringify(r));
  };
  assert.equal(compareControlledReceipts(a, changed([11100, 11100]), true).kind, "comparison");
  assert.equal(compareControlledReceipts(a, changed([11101, 11102]), true).code, "TIMING_MISMATCH");
});
