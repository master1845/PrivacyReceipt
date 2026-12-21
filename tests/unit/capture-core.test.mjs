import { deepEqual, equal, notEqual, ok, throws } from "node:assert/strict";
import { test } from "node:test";
import { createCaptureCore } from "../../extension/core/capture-core.mjs";
import { consentFixture } from "../../extension/core/domain-policy.mjs";
import { fixtureResources } from "../../extension/core/fixture-resources.mjs";
import { aggregateReceiptAttempts } from "../../extension/core/receipt-aggregation.mjs";
import { MAX_ATTEMPTS } from "../../extension/core/receipt-parser.mjs";

const tab = 72;
const inert = "00000000-0000-4000-8000-000000000001";
const root = "00000000-0000-4000-8000-000000000002";
const child = "00000000-0000-4000-8000-000000000003";
const ordinaryScope = [{ scheme: "https", host: "site.test" }, { scheme: "https", host: "cdn.test" }];
const fixtureScope = consentFixture.hosts.map((host) => ({ scheme: consentFixture.scopeScheme, host }));

function preparing(mode = "standalone", bootHosts) {
  const core = createCaptureCore();
  const hosts = mode === "controlled" ? fixtureScope : ordinaryScope;
  core.dispatch({ type: "boot", hosts: bootHosts ?? hosts });
  const { handle } = core.dispatch({ type: "prepare", mode, hosts, target: hosts[0] });
  ok(handle);
  const send = (type, fields) => core.dispatch({ type, handle, ...fields });
  const state = () => core.status().state;
  const request = (fields) => core.requestStart(handle, {
    tabId: tab, type: "image", frameId: 0, documentId: root, documentLifecycle: "active",
    initiator: "https://site.test", timeStamp: 1, method: "GET", url: "https://cdn.test/res.png", requestId: "1", ...fields,
  });
  return { core, handle, hosts, state, send, request };
}

function opening(mode) {
  const run = preparing(mode);
  const { send, hosts } = run;
  equal(send("verify-permissions", { hosts }).state, "ready");
  equal(send("start").state, "accepted-start");
  equal(send("tab-created", { tab, fresh: true, noOpener: true, normal: true }).state, "inert-tab-created");
  equal(send("inert-established", {
    tab, frame: 0, document: inert, lifecycle: "active", packagedInert: true,
  }).state, "inert-document");
  const effect = send("authorize-navigation");
  if (mode !== "controlled") equal(effect.navigateTo, undefined);
  // Standalone core events carry the origin projection supplied by the adapter.
  const navigateTo = mode === "controlled" ? effect.navigateTo : "https://site.test";
  ok(navigateTo);
  equal(send("navigation-issued", { tab }).state, "document-qualification");
  return {
    ...run, navigateTo, begin: () => send("navigation-start", { tab, frame: 0, url: navigateTo }),
    commit: (overrides) => send("root-commit", {
      tab, frame: 0, lifecycle: "active", document: root, url: navigateTo,
      fresh: true, redirected: false, ...overrides,
    }),
    verify: (overrides) => send("verify-root", {
      tab, frame: 0, lifecycle: "active", document: root, url: navigateTo,
      navigationAccepted: true, popupQualified: true, ...overrides,
    }),
    initial: (overrides) => run.request({
      url: navigateTo, type: "main_frame", frameType: "outermost_frame", parentFrameId: -1, requestId: "9", documentId: undefined,
      initiatorMatchesExtension: true, ...overrides,
    }),
    publish: (seal, overrides) => send("publish", {
      seal, hosts, tab, frame: 0, lifecycle: "active", document: root,
      origin: new URL(navigateTo).origin, ...overrides,
    }),
  };
}

function active(mode) {
  const run = opening(mode);
  run.begin();
  if (mode === "controlled") run.initial();
  run.commit();
  equal(run.verify().state, "active");
  return run;
}

function stop(run) {
  const seal = run.send("stop");
  equal(seal.state, "sealing");
  return run.publish(seal.handle);
}

function fixtureImage(run, slot, id) {
  const { scheme, host, route } = fixtureResources.find(({ id }) => id === slot);
  return run.request({ initiator: "http://fixture.test", url: scheme + "://" + host + route, requestId: id });
}

for (const choice of ["accept", "reject"]) {
  for (const arrival of ["request-first", "commit-first"]) {
    test("observed fixture start preserves the " + choice + " oracle with " + arrival, () => {
      const run = opening("controlled");
      const markerUrl = new URL(run.navigateTo);
      equal(markerUrl.origin, "http://fixture.test");
      equal(markerUrl.pathname + markerUrl.search, "/");
      ok(markerUrl.hash.startsWith("#pr-initial-"));
      run.begin();
      if (arrival === "request-first") run.initial();
      run.commit();
      equal(run.verify().state, arrival === "request-first" ? "active" : "document-qualification");
      if (arrival === "commit-first") equal(run.initial().state, "active");
      fixtureImage(run, "baseline-neutral", "10");
      const cue = { tab, frame: 0, document: root, lifecycle: "active" };
      equal(run.send("begin-post", { ...cue, choice, qualifiedChoice: true }).state, "active");
      fixtureImage(run, "acknowledgement", "11");
      fixtureImage(run, "post-neutral", "12");
      if (choice === "accept") fixtureImage(run, "post-tracker", "13");
      run.send("close-post", { ...cue, windowElapsed: true });
      const result = stop(run);
      const aggregate = aggregateReceiptAttempts({
        mode: result.mode, site: "fixture.test", scope: { hosts: result.scope, coverage: result.coverage },
        control: { fixture: consentFixture.id, revision: consentFixture.revision, protocol: consentFixture.protocol },
        availability: { baseline: true, post: true }, events: result.attempts,
      });
      equal(aggregate.kind, "aggregated");
      equal(aggregate.phases.baseline.total, 2);
      equal(aggregate.phases.post.total, choice === "accept" ? 3 : 2);
      equal(aggregate.total, choice === "accept" ? 5 : 4);
      equal(JSON.stringify(result).includes(markerUrl.hash), false);
    });
  }
}

test("planned navigation, commit, frame lookup, Ready evidence and foreign callbacks cannot fill a missing slot", () => {
  const run = opening("controlled");
  run.begin();
  run.core.requestStart(run.handle, { tabId: tab + 1, get url() { throw Error("foreign URL accessed"); } });
  run.commit();
  equal(run.verify().state, "document-qualification");
  run.send("fixture-ready", { tab, document: root, ledger: true });
  equal(run.send("stop").reason, "fixture-start-missing");
  run.initial();
  equal(run.send("stop").reason, "fixture-start-missing");
});

for (const [title, input] of [
  ["wrong frame", { frameId: 2 }],
  ["different route", { url: "http://fixture.test/other" }],
  ["different destination", { url: "http://neutral.test/" }],
  ["same fixture URL without the marker", { url: "http://fixture.test/" }],
  ["unexpected initiator or replay", { initiatorMatchesExtension: false }],
  ["unqualified method", { method: "POST" }],
  ["ambiguous document ID", { documentId: inert }],
]) {
  test("fixture initial start fails closed for " + title, () => {
    const run = opening("controlled");
    run.begin();
    equal(run.initial(input).reason, "fixture-start-ambiguous");
    equal(run.commit().state, "unavailable");
  });
}

test("a marker from another run cannot start the fixture", () => {
  const old = opening("controlled");
  const run = opening("controlled");
  notEqual(old.navigateTo, run.navigateTo);
  run.begin();
  equal(run.initial({ url: old.navigateTo }).reason, "fixture-start-ambiguous");
});

test("repeated fixture initial witnesses invalidate before and after activation", () => {
  const openingRun = opening("controlled");
  openingRun.begin();
  openingRun.initial();
  equal(openingRun.initial().reason, "fixture-start-ambiguous");
  const activeRun = active("controlled");
  equal(activeRun.initial().reason, "fixture-start-ambiguous");
});

for (const [title, event] of [
  ["redirect", (run) => run.commit({ redirected: true })],
  ["reused inert identity", (run) => run.commit({ document: inert })],
  ["prerendered document", (run) => run.commit({ lifecycle: "prerender" })],
  ["different commit marker", (run) => run.commit({ url: "http://fixture.test/" })],
  ["second navigation to the same URL", (run) => run.begin()],
  ["worker loss", (run) => run.send("interrupted")],
  ["permission invalidation", (run) => run.core.dispatch({ type: "permission-notice", change: "removed" })],
]) {
  test("pending fixture witness is discarded on " + title, () => {
    const run = opening("controlled");
    run.begin();
    run.initial();
    equal(event(run).state, "unavailable");
    equal(run.verify().state, "unavailable");
    equal(run.send("stop").attempts, undefined);
  });
}

test("a fixture cannot start post-choice without both independently admitted baseline slots", () => {
  const run = active("controlled");
  equal(run.send("begin-post", {
    tab, frame: 0, document: root, lifecycle: "active", choice: "reject", qualifiedChoice: true,
  }).reason, "fixture-choice");
});

test("ordinary opening excludes main navigation, early callbacks and delayed old document starts", () => {
  const run = opening();
  run.begin();
  run.initial();
  run.request({ requestId: "2" });
  run.commit();
  run.verify();
  run.request({ documentId: inert, requestId: "3" });
  run.request({ url: "https://cdn.test/a?synthetic-query=1#synthetic-f", requestId: "4" });
  run.initial({ requestId: "5" });
  const result = stop(run);
  deepEqual(result.attempts, [{ phase: "observation", scheme: "https", host: "cdn.test" }]);
});

test("request admission needs frame and document identity plus supported initiator", () => {
  const run = active();
  run.request({ frameId: 1, documentId: child });
  run.send("qualify-child", {
    tab, frame: 1, parentFrame: 0, parentDocument: root,
    document: child, lifecycle: "active", fresh: true, origin: "https://cdn.test",
  });
  run.request({ frameId: 1, documentId: root });
  run.request({ frameId: 1, documentId: child, initiator: "https://cdn.test" });
  run.request({ frameId: 2, documentId: child, initiator: "https://cdn.test", requestId: "2" });
  run.request({ frameId: 1, documentId: child, initiator: "null", requestId: "3" });
  deepEqual(stop(run).attempts, [{ phase: "observation", scheme: "https", host: "cdn.test" }]);
});

test("qualification rejects incorrect current frame, reused identities and competing root commit", () => {
  const wrong = opening();
  wrong.begin();
  wrong.commit();
  equal(wrong.verify({ document: inert }).reason, "root-unqualified");
  const reused = opening();
  reused.begin();
  equal(reused.commit({ document: inert }).reason, "root-unqualified");
  const competing = active();
  equal(competing.commit().reason, "root-unqualified");
});

test("permission samples, boot readiness and renewal are enforced even across remove/regrant", () => {
  const denied = preparing();
  equal(denied.send("verify-permissions", { hosts: [] }).reason, "permission-unavailable");
  const stale = preparing();
  stale.core.dispatch({ type: "permission-notice", change: "added" });
  stale.core.dispatch({ type: "permission-notice", change: "removed" });
  equal(stale.send("verify-permissions", { hosts: stale.hosts }).state, "unavailable");
  equal(stale.send("discard").state, "renewal-required");
  const underBoot = preparing("standalone", []);
  equal(underBoot.send("verify-permissions", { hosts: underBoot.hosts }).state, "renewal-required");
  const live = active();
  live.core.dispatch({ type: "permission-notice", change: "removed" });
  live.core.dispatch({ type: "permission-notice", change: "added" });
  equal(live.send("stop").reason, "permission-changed");
});

test("old commands, duplicate effects and out-of-order replies cannot reopen admission", () => {
  const before = preparing();
  equal(before.send("start").state, "permission-preparation");
  equal(before.send("tab-created", { tab, fresh: true }).state, "permission-preparation");
  const run = active();
  equal(run.send("start").state, "active");
  equal(run.send("authorize-navigation").navigateTo, undefined);
  equal(run.core.dispatch({ type: "stop", handle: before.handle }).state, "active");
  const seal = run.send("stop");
  equal(run.publish(before.handle).state, "sealing");
  equal(run.publish(seal.handle).state, "finalized");
  run.send("discard");
  equal(run.send("stop").state, "idle");
});

test("snapshot reply after opening invalidation stays stale", () => {
  const run = opening();
  run.begin();
  run.commit();
  run.core.dispatch({ type: "permission-notice", change: "removed" });
  equal(run.verify().state, "unavailable");
  equal(run.send("stop").attempts, undefined);
});

for (const event of [
  "history-change", "fragment-change", "tab-removed", "tab-replaced", "tab-discarded",
  "document-lifecycle", "navigation-error", "redirect-ambiguous",
]) {
  test(event + " during sealing withholds terminal publication", () => {
    const run = active();
    run.request();
    const seal = run.send("stop");
    equal(run.send(event, { tab: tab + 1 }).state, "sealing");
    const unavailable = run.send(event, { tab });
    equal(unavailable.reason, event);
    run.publish(seal.handle);
    equal(run.send("stop"), unavailable);
  });
}

test("first Stop closes delivery synchronously, repeats share identity and publication is immutable", () => {
  const run = active();
  run.request();
  const seal = run.send("stop");
  equal(run.send("stop"), seal);
  run.core.requestStart(run.handle, { tabId: tab, get url() { throw Error("late URL accessed"); } });
  run.request({ requestId: "2" });
  const result = run.publish(seal.handle);
  equal(run.send("stop"), result);
  run.core.dispatch({ type: "permission-notice", change: "removed" });
  run.send("tab-removed", { tab });
  equal(run.send("stop"), result);
  equal(result.attempts.length, 1);
  throws(() => { result.attempts[0].host = "later.test"; }, TypeError);
  throws(() => result.attempts.push({}), TypeError);
});

test("permission removal and regrant during Stop cannot be repaired by a matching sample", () => {
  const run = active();
  const seal = run.send("stop");
  run.core.dispatch({ type: "permission-notice", change: "removed" });
  run.core.dispatch({ type: "permission-notice", change: "added" });
  equal(run.publish(seal.handle).state, "unavailable");
  equal(run.send("stop").reason, "permission-changed");
});

test("a replacement worker starts closed and cannot complete the old Stop", () => {
  const run = active();
  const seal = run.send("stop");
  const replacement = createCaptureCore();
  replacement.dispatch({ type: "boot", hosts: run.hosts });
  equal(replacement.dispatch({ type: "stop", handle: run.handle }).state, "idle");
  equal(replacement.dispatch({ type: "publish", handle: run.handle, seal: seal.handle }).state, "idle");
});

test("default capacity accepts the bound once, saturates on the next distinct start and suppresses output", () => {
  const full = active();
  for (let id = 1; id <= MAX_ATTEMPTS; id++) full.request({ requestId: String(id) });
  equal(full.request({ requestId: String(MAX_ATTEMPTS) }).state, "active");
  equal(stop(full).attempts.length, MAX_ATTEMPTS);
  const saturated = active();
  for (let id = 1; id <= MAX_ATTEMPTS; id++) saturated.request({ requestId: String(id) });
  equal(saturated.request({ requestId: String(MAX_ATTEMPTS + 1) }).reason, "observation-capacity");
  equal(saturated.send("stop").attempts, undefined);
});

test("only reduced fields persist in the terminal and unrelated or unsupported input is untouched", () => {
  const run = active();
  run.core.requestStart(run.handle, { tabId: -1, get url() { throw Error("foreign URL accessed"); } });
  run.core.requestStart(run.handle, { tabId: tab, type: "websocket", get url() { throw Error("URL accessed"); } });
  run.request({ url: "https://cdn.test:8443/excluded" });
  run.request({ url: "https://cdn.test.evil.test/excluded" });
  run.request({ url: "https://synthetic-user:synthetic-password@cdn.test/excluded" });
  run.request({ url: "https://cdn.test/synthetic-path?synthetic-query#synthetic-fragment",
    requestHeaders: [{ name: "Cookie", value: "synthetic-cookie" }], requestBody: "synthetic-body" });
  run.request({ url: "https://cdn.test/synthetic-path?synthetic-query#synthetic-fragment" });
  const result = stop(run);
  deepEqual(result.attempts, [{ phase: "observation", scheme: "https", host: "cdn.test" }]);
  equal(JSON.stringify(result).includes("synthetic-"), false);
  equal(JSON.stringify(result).includes(root), false);
});

test("reused request identity at another destination fails closed", () => {
  const run = active();
  run.request();
  equal(run.request({ url: "https://site.test/new" }).reason, "redirect-ambiguous");
});

test("a qualified child navigation invalidates its old attribution", () => {
  const run = active();
  run.send("qualify-child", {
    tab, frame: 1, parentFrame: 0, parentDocument: root,
    document: child, lifecycle: "active", fresh: true, origin: "https://cdn.test",
  });
  equal(run.send("navigation-start", { tab, frame: 1 }).reason, "child-replaced");
});

test("sampled permission or document mismatch at publication withholds even an empty result", () => {
  const permission = active();
  const p = permission.send("stop");
  equal(permission.publish(p.handle, { hosts: [] }).reason, "permission-unavailable");
  const document = active();
  const d = document.send("stop");
  equal(document.publish(d.handle, { document: inert }).reason, "root-unqualified");
});

test("expired operations and failure replies are bound to their expected stage", () => {
  const run = opening();
  equal(run.send("operation-failed", { expectedState: "accepted-start" }).state, "document-qualification");
  equal(run.send("expire", { expectedState: "permission-preparation" }).state, "document-qualification");
  equal(run.send("expire", { expectedState: "document-qualification" }).reason, "expired");
  equal(run.verify().state, "unavailable");
});

test("out-of-scope or sweeping grant snapshots cannot make preparation ready", () => {
  for (const extra of [{ scheme: "https", host: "*.test" }, { scheme: "http", host: "wrong.test" }]) {
    const run = preparing();
    equal(run.send("verify-permissions", { hosts: [...run.hosts, extra] }).reason, "permission-unavailable");
  }
});

test("a fixture with an allowed tab and start still fails when the current document is ambiguous", () => {
  const run = opening("controlled");
  run.begin();
  run.initial();
  run.commit();
  equal(run.verify({ document: child }).reason, "root-unqualified");
});

test("positive freshness evidence is required before the adapter receives a navigation effect", () => {
  const run = preparing();
  run.send("verify-permissions", { hosts: run.hosts });
  run.send("start");
  equal(run.send("authorize-navigation").navigateTo, undefined);
  equal(run.send("tab-created", { tab, fresh: true, noOpener: false, normal: true }).reason, "tab-unqualified");
  equal(run.send("authorize-navigation").navigateTo, undefined);
});

test("standalone qualification requires the trusted popup assertion", () => {
  const run = opening();
  run.begin();
  run.commit();
  equal(run.verify({ popupQualified: false }).reason, "root-unqualified");
  equal(run.send("stop").state, "unavailable");
});
