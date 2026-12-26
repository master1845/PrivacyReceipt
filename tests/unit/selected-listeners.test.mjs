import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { recordHandoffEvent, handoffEvents, diagnosticText } from "../../extension/core/handoff-diagnostics.mjs";
import { mockBrowser, setupSelected, activeSelected, deferred, flush, ids, site, asset } from "./selected-browser.mjs";

test("manifest has only approved permissions and no mandatory host access", () => {
  const m = JSON.parse(readFileSync(new URL("../../extension/manifest.json", import.meta.url), "utf8"));
  assert.deepEqual(m.permissions, ["webRequest", "webNavigation", "activeTab"]);
  assert.deepEqual(m.optional_permissions, ["scripting"]);
  assert.deepEqual(m.optional_host_permissions, ["http://*/*", "https://*/*"]);
  assert.equal(m.host_permissions, undefined);
  assert.equal(m.incognito, "not_allowed");
  assert.match(m.content_security_policy.extension_pages, /connect-src 'none'/);
});
test("listeners register synchronously and rebind after an exact grant", async () => {
  const env = mockBrowser({ grants: [], requireRebind: true });
  const adapter = createChromeCaptureAdapter(env.worker, env.timers);
  assert.equal(env.requests.onBeforeRequest.size(), 1);
  assert.equal(env.requests.onBeforeRedirect.size(), 1);
  await adapter.ready;
  assert.equal((await env.message({ type: "status" })).listenerReady, false);
  await env.permissions.request({ origins: [site + "/*"] });
  await flush();
  assert.equal((await env.message({ type: "status" })).listenerReady, true);
  assert.deepEqual(env.operations.filter(x => x.op === "add").at(-1).filter,
    { urls: ["http://*/*", "https://*/*"] });
  assert.equal(env.requests.onBeforeRequest.size(), 1);
});
test("post-registration confirmation fences readiness", async () => {
  const gate = deferred(), env = mockBrowser({ getAll: ({ call, snapshot }) => call === 2 ? gate.promise : snapshot });
  const adapter = createChromeCaptureAdapter(env.worker, env.timers);
  await flush();
  assert.equal((await env.message({ type: "status" })).listenerReady, false);
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...env.grants] });
  await adapter.ready;
  assert.equal((await env.message({ type: "status" })).listenerReady, true);
});
test("permission notice supersedes a pending binding sample", async () => {
  const gate = deferred(), env = mockBrowser({ getAll: ({ call, snapshot }) => call === 2 ? gate.promise : snapshot });
  const adapter = createChromeCaptureAdapter(env.worker, env.timers);
  await flush();
  await env.permissions.remove({ origins: [asset + "/*"] });
  await adapter.ready; await flush();
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [site + "/*", asset + "/*"] });
  await flush();
  assert.equal((await env.message({ type: "status" })).listenerReady, true);
  const d = await env.message({ type: "detect" });
  await env.message({ type: "qualify-selected", epoch: d.epoch, review: d.review });
  const start = await env.message({ type: "start-selected", epoch: d.epoch, review: d.review,
    patterns: [site + "/*", asset + "/*"] });
  assert.equal(start.reason, "permission-unavailable");
});
for (const snapshot of [null, {}, { permissions: ["webRequest"], origins: [] },
  { permissions: ["webRequest", "webNavigation", "activeTab"], origins: ["https://*/*"] },
  { permissions: ["webRequest", "webNavigation", "activeTab"], origins: [site + "/*", site + "/*"] }]) {
  test("malformed permission snapshot remains unbound " + JSON.stringify(snapshot), async () => {
    const env = mockBrowser({ getAll: () => snapshot });
    await createChromeCaptureAdapter(env.worker, env.timers).ready;
    assert.equal((await env.message({ type: "status" })).listenerReady, false);
  });
}
test("explicit detection can recover one failed startup sample", async () => {
  const env = mockBrowser({ getAll: ({ call, snapshot }) => {
    if (call === 1) throw Error("synthetic failure");
    return snapshot;
  } });
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  assert.equal((await env.message({ type: "status" })).listenerReady, false);
  await env.message({ type: "detect" }); await flush();
  assert.equal((await env.message({ type: "status" })).listenerReady, true);
});
test("partial listener registration failure is permanent for this worker", async () => {
  let broken = true;
  const env = mockBrowser({ listenerFault: x => { if (broken && x.name === "redirect" && x.op === "add") throw Error(); } });
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  assert.equal(env.requests.onBeforeRequest.size(), 0);
  assert.equal(env.requests.onBeforeRedirect.size(), 0);
  broken = false;
  await env.permissions.request({ origins: ["https://other.test/*"] }); await flush();
  assert.equal((await env.message({ type: "status" })).listenerReady, false);
});
test("unresolved Start is bounded and cannot reopen after timeout", async () => {
  const h = await setupSelected(), gate = deferred();
  await h.popup.detect();
  h.env.permissions.getAll = () => gate.promise;
  const starting = h.popup.start(); await flush();
  h.env.timers.advance(5001);
  assert.notEqual((await starting)?.state, "active");
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...h.env.grants] });
  await flush();
  assert.equal((await h.status()).state, "idle");
});
test("deadline is enforced even before a delayed timer runs", async () => {
  const h = await activeSelected();
  h.env.timers.elapse(300001);
  h.env.request();
  assert.equal((await h.status()).state, "unavailable");
  assert.equal((await h.command("stop")).state, "unavailable");
  assert.equal((await h.command("current-receipt")).json, undefined);
});
test("a hanging seal fails closed and ignores late samples", async () => {
  const h = await activeSelected(), gate = deferred();
  h.env.permissions.getAll = () => gate.promise;
  const stopping = h.command("stop"); await flush();
  h.env.timers.advance(5001);
  assert.equal((await stopping).state, "unavailable");
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...h.env.grants] });
  await flush();
  assert.equal((await h.command("current-receipt")).json, undefined);
});
test("qualified child requests require matching document and parent lineage", async () => {
  const h = await activeSelected(), child = { url: asset + "/frame", documentId: ids.child,
    documentLifecycle: "active", frameType: "sub_frame", parentFrameId: 0, parentDocumentId: ids.root,
    errorOccurred: false };
  h.env.frames.set(1, child);
  h.env.worker.webNavigation.getFrame = async ({ frameId }) => frameId === 1 ? child : h.env.frames.get(21);
  h.env.nav.onBeforeNavigate.emit({ tabId: 21, frameId: 1, url: child.url });
  h.env.nav.onCommitted.emit({ ...child, tabId: 21, frameId: 1, transitionType: "auto_subframe", transitionQualifiers: [] });
  // Supply the child frame for the adapter's asynchronous sample.
  await flush();
  h.env.request({ frameId: 1, documentId: ids.child, initiator: asset, url: site + "/resource", requestId: "101" });
  h.env.request({ frameId: 1, documentId: ids.other, initiator: asset, url: site + "/resource", requestId: "102" });
  await h.command("stop");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 1);
});
test("redirect hops count once and ambiguous destinations prevent publication", async () => {
  const h = await activeSelected();
  h.env.request();
  h.env.requests.onBeforeRedirect.emit({ tabId: 21, frameId: 0, type: "image", requestId: "100",
    documentId: ids.root, documentLifecycle: "active", initiator: site, url: asset + "/a",
    redirectUrl: site + "/b", timeStamp: 11 });
  h.env.request({ url: site + "/b", timeStamp: 12 });
  h.env.request({ url: site + "/b", timeStamp: 12 });
  await h.command("stop");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 2);
  const bad = await activeSelected();
  bad.env.request();
  bad.env.requests.onBeforeRedirect.emit({ tabId: 21, frameId: 0, type: "image", requestId: "100",
    documentId: ids.root, documentLifecycle: "active", initiator: site, url: asset + "/a",
    redirectUrl: "https://ungranted.test/", timeStamp: 11 });
  assert.equal((await bad.status()).state, "unavailable");
});
test("diagnostic trace is bounded and rejects arbitrary browser data", () => {
  const run = {};
  for (let i = 0; i < 50; i++) recordHandoffEvent(run, i % 2 ? "failed" : "admission-open");
  recordHandoffEvent(run, "private-marker");
  assert.equal(handoffEvents(run).length, 24);
  assert.equal(diagnosticText(["private-marker", "__proto__", "failed"]), "failed");
});
