import test from "node:test";
import assert from "node:assert/strict";
import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { createSelectedPopup, selectedScope } from "../../extension/core/selected-popup.mjs";
import { activeSelected, setupSelected, mockBrowser, deferred, flush, ids, site, asset, selectedPage }
  from "./selected-browser.mjs";

test("detect reduces the selected URL and opening never starts or creates a tab", async () => {
  const h = await setupSelected();
  const s = await h.popup.detect();
  assert.equal(s.origin, site);
  assert.equal(s.granted, true);
  assert.equal((await h.status()).state, "idle");
  h.env.request();
  assert.equal(h.env.calls.some(c => ["create", "update", "permission-request"].includes(c.type)), false);
  assert.equal(h.env.wire.some(m => m.type === "start-selected"), false);
  const active = await h.popup.start();
  assert.equal(active.state, "active");
  assert.equal(h.env.calls.some(c => ["create", "update"].includes(c.type)), false);
  assert.equal((await h.command("stop")).state, "finalized");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 0);
});

for (const url of ["chrome://settings/", "file:///private", "about:blank", "https://user@site.test/",
  "https://site.test:8443/", undefined]) {
  test("unsupported or inaccessible selected page " + String(url), async () => {
    const h = await setupSelected();
    h.env.tabs.get(21).url = url;
    const s = await h.popup.detect();
    assert.equal(s.detection, url === undefined ? "tab-access" : "unsupported");
    assert.equal(await h.popup.start(), null);
    assert.equal((await h.status()).state, "idle");
  });
}
test("missing or mismatched root documents prevent qualification", async () => {
  const h = await setupSelected();
  h.env.frames.set(21, h.env.frame("https://other.test/"));
  assert.equal((await h.popup.detect()).qualification, "document-unqualified");
  h.env.frames.delete(21);
  assert.equal((await h.popup.detect()).qualification, "document-unqualified");
});
test("advanced scope accepts only exact origins and confirms the current site", () => {
  assert.deepEqual(selectedScope(site, asset + "\n" + site + "/", site), [site + "/*", asset + "/*"]);
  for (const value of [site + "/path", site + "?x", "https://user@site.test", "https://*.site.test",
    "https://site.test:8443", "file:///x"]) {
    assert.equal(selectedScope(site, value), null);
    assert.equal(selectedScope(site, "", value), null);
  }
  assert.equal(selectedScope(site, "", asset), null);
  assert.equal(selectedScope(site, Array.from({ length: 16 }, (_, i) => "https://s" + i + ".test").join("\n")), null);
});
test("manual fallback confirms the current origin without navigating", async () => {
  const h = await setupSelected();
  assert.equal((await h.popup.detect(asset)).detection, "mismatch");
  assert.equal(await h.popup.start(), null);
  assert.equal((await h.popup.detect(site + "/private")).detection, "invalid");
  assert.equal((await h.popup.detect(site + "/")).origin, site);
  assert.equal((await h.popup.start()).state, "active");
  assert.equal(h.env.calls.some(c => ["create", "update"].includes(c.type)), false);
  assert.equal(h.env.wire.some(m => JSON.stringify(m).includes("/private")), false);
});
for (const [label, origin] of [["local synthetic", "http://site.localhost"], ["public example", "https://example.com"]]) {
  test("automatic and manual detection before grants for " + label, async () => {
    const h = await setupSelected({ grants: [] });
    h.env.tabs.get(21).url = origin + "/";
    h.env.frames.set(21, h.env.frame(origin + "/"));
    assert.equal((await h.popup.detect()).origin, origin);
    assert.equal((await h.popup.detect(origin)).origin, origin);
    assert.equal(await h.popup.start(), null);
    assert.equal((await h.status()).state, "idle");
  });
}
test("grant is exact, explicit and never starts capture, including popup closure", async () => {
  const h = await setupSelected({ grants: [] });
  assert.equal((await h.popup.detect()).granted, false);
  assert.equal(await h.popup.start(), null);
  assert.equal(await h.popup.grant(), true);
  await flush();
  assert.deepEqual(h.env.calls.find(c => c.type === "permission-request").origins, [site + "/*"]);
  assert.equal((await h.status()).state, "idle");
  h.popup.close();
  const reopened = createSelectedPopup(h.env.popup);
  const s = await reopened.detect();
  assert.equal(s.granted, true);
  assert.equal((await h.status()).state, "idle");
  assert.equal((await reopened.start()).state, "active");
});
test("denial and additional origins never authorize a start", async () => {
  const h = await setupSelected({ grants: [site + "/*"], denied: true });
  await h.popup.detect(); h.popup.configure(asset); await h.popup.check();
  assert.equal(await h.popup.grant(), false);
  assert.equal(await h.popup.start(), null);
  assert.equal((await h.status()).state, "idle");
  const d = await h.env.message({ type: "detect" });
  await h.env.message({ type: "qualify-selected", epoch: d.epoch, review: d.review });
  const r = await h.env.message({ type: "start-selected", epoch: d.epoch, review: d.review,
    patterns: [site + "/*", asset + "/*"] });
  assert.equal(r.reason, "permission-unavailable");
});
test("temporary tab access cannot substitute for a retained host grant", async () => {
  const h = await setupSelected({ grants: [], contains: () => true });
  const s = await h.popup.detect();
  assert.equal(s.granted, false);
  assert.equal(await h.popup.start(), null);
  const d = await h.env.message({ type: "detect" });
  await h.env.message({ type: "qualify-selected", epoch: d.epoch, review: d.review });
  const result = await h.env.message({ type: "start-selected", epoch: d.epoch, review: d.review,
    patterns: [site + "/*"] });
  assert.notEqual(result.state, "active");
});
test("permission readiness failure clears a previously ready popup", async () => {
  const h = await setupSelected();
  await h.popup.detect();
  h.env.permissions.contains = async () => { throw Error(); };
  const result = await h.popup.check();
  assert.equal(result.permissionUnavailable, true);
  assert.equal(result.granted, false);
  assert.equal(result.qualification, null);
  assert.equal(await h.popup.start(), null);
});
test("popup destroyed while permission dialog is pending never starts", async () => {
  const h = await setupSelected({ grants: [] }), gate = deferred();
  h.env.permissions.request = async () => { await gate.promise; h.env.grants.push(site + "/*");
    h.env.permissions.onAdded.emit({ origins: [site + "/*"] }); return true; };
  await h.popup.detect();
  const granting = h.popup.grant(); h.popup.close(); gate.resolve();
  assert.equal(await granting, false);
  await flush();
  assert.equal((await h.status()).state, "idle");
  assert.equal(h.env.wire.some(m => m.type === "start-selected"), false);
  const reopened = createSelectedPopup(h.env.popup);
  assert.equal((await reopened.detect()).granted, true);
});
test("worker owns accepted Start after popup destruction and reopening", async () => {
  const h = await setupSelected(), gate = deferred();
  await h.popup.detect();
  h.popup.configure(asset); await h.popup.check();
  h.env.permissions.getAll = async () => { await gate.promise;
    return { permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...h.env.grants] }; };
  const starting = h.popup.start(); h.popup.close(); gate.resolve();
  assert.equal((await starting).state, "active");
  const reopened = createSelectedPopup(h.env.popup);
  assert.equal((await h.status()).state, "active");
  h.env.request();
  assert.equal((await h.command("stop")).state, "finalized");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 1);
  reopened.close();
});
for (const change of ["tab", "document", "origin", "closed", "replaced"]) {
  test("Start rejects changed selected " + change, async () => {
    const h = await setupSelected(); await h.popup.detect();
    if (change === "tab") h.env.select(22);
    if (change === "document") h.env.frames.set(21, h.env.frame(selectedPage, ids.other));
    if (change === "origin") h.env.tabs.get(21).url = "https://other.test/";
    if (change === "closed") h.env.tabsApi.onRemoved.emit(21);
    if (change === "replaced") h.env.tabsApi.onReplaced.emit(23, 21);
    assert.notEqual((await h.popup.start())?.state, "active");
    assert.equal((await h.status()).state, "idle");
  });
}
test("permission change during Start fences the old sample", async () => {
  const h = await setupSelected(), gate = deferred();
  await h.popup.detect();
  h.env.permissions.getAll = () => gate.promise;
  const starting = h.popup.start(); await flush();
  await h.env.permissions.remove({ origins: [site + "/*"] });
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [site + "/*", asset + "/*"] });
  assert.notEqual((await starting)?.state, "active");
  assert.equal((await h.status()).state, "idle");
});
test("focus changes after Start never transfer capture", async () => {
  const h = await activeSelected();
  h.env.select(22);
  h.env.request({ tabId: 22, requestId: "101" });
  h.env.request({ tabId: -1, requestId: "102" });
  h.env.request({ documentId: ids.other, requestId: "103" });
  h.env.request({ initiator: "https://other.test", requestId: "104" });
  h.env.request(); h.env.request();
  const result = await h.command("stop");
  assert.equal(result.state, "finalized");
  const first = await h.command("current-receipt");
  assert.equal(JSON.parse(first.json).total, 1);
  h.env.request({ requestId: "105" });
  h.env.navigate(21, "https://other.test/");
  await h.env.permissions.remove({ origins: [site + "/*"] });
  assert.deepEqual(await h.command("current-receipt"), first);
  assert.equal((await h.command("stop")).state, "finalized");
});
for (const kind of ["navigation", "removed", "replaced", "discarded", "frozen", "history", "fragment", "error", "permission"]) {
  test("active capture fails closed on " + kind, async () => {
    const h = await activeSelected(); h.env.request();
    if (kind === "navigation") h.env.navigate(21, site + "/next");
    if (kind === "removed") h.env.tabsApi.onRemoved.emit(21);
    if (kind === "replaced") h.env.tabsApi.onReplaced.emit(23, 21);
    if (kind === "discarded" || kind === "frozen") h.env.tabsApi.onUpdated.emit(21, { [kind]: true });
    if (kind === "history") h.env.nav.onHistoryStateUpdated.emit({ tabId: 21, frameId: 0 });
    if (kind === "fragment") h.env.nav.onReferenceFragmentUpdated.emit({ tabId: 21, frameId: 0 });
    if (kind === "error") h.env.nav.onErrorOccurred.emit({ tabId: 21, frameId: 0 });
    if (kind === "permission") await h.env.permissions.remove({ origins: [site + "/*"] });
    h.env.request({ requestId: "101" });
    assert.equal((await h.status()).state, "unavailable");
    assert.equal((await h.command("current-receipt")).json, undefined);
  });
}
test("Stop closes admission before asynchronous sealing and repeated Stop is immutable", async () => {
  const h = await activeSelected(), gate = deferred();
  h.env.request();
  h.env.permissions.getAll = () => gate.promise;
  const stopping = h.command("stop"); await flush();
  assert.equal((await h.status()).state, "sealing");
  const repeated = h.command("stop");
  h.env.request({ requestId: "101" });
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...h.env.grants] });
  assert.equal((await stopping).state, "finalized");
  assert.equal((await repeated).state, "finalized");
  const json = (await h.command("current-receipt")).json;
  assert.equal(JSON.parse(json).total, 1);
  assert.equal((await h.command("current-receipt")).json, json);
});
test("permission loss during sealing overrides a late successful sample", async () => {
  const h = await activeSelected(), gate = deferred();
  h.env.permissions.getAll = () => gate.promise;
  const stopping = h.command("stop"); await flush();
  await h.env.permissions.remove({ origins: [site + "/*"] });
  assert.equal((await stopping).state, "unavailable");
  gate.resolve({ permissions: ["webRequest", "webNavigation", "activeTab"], origins: [site + "/*", asset + "/*"] });
  await flush();
  assert.equal((await h.command("current-receipt")).json, undefined);
});
test("Stop rechecks document and permissions even if notices were missed", async () => {
  for (const change of ["document", "permission"]) {
    const h = await activeSelected();
    if (change === "document") h.env.frames.set(21, h.env.frame(site + "/", ids.other));
    else h.env.grants.pop();
    assert.equal((await h.command("stop")).state, "unavailable");
    assert.equal((await h.command("current-receipt")).json, undefined);
  }
});
test("worker replacement fences old commands and never resumes", async () => {
  const h = await activeSelected(), old = await h.status();
  h.env.restart();
  await createChromeCaptureAdapter(h.env.worker, h.env.timers, h.receipts).ready;
  const fresh = await h.status();
  assert.equal(fresh.state, "idle"); assert.notEqual(fresh.epoch, old.epoch);
  assert.equal((await h.env.message({ type: "stop", epoch: old.epoch, session: old.session })).reason, "stale-command");
  assert.equal((await h.command("current-receipt")).json, undefined);
  h.env.request();
  const popup = createSelectedPopup(h.env.popup); await popup.detect();
  assert.equal((await popup.start()).state, "active");
  await h.command("stop");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 0);
});
test("wire, receipt and storage contain no raw browsing data", async () => {
  const h = await activeSelected();
  h.env.request({ requestHeaders: [{ value: "cookie-marker" }], requestBody: { data: "body-marker" } });
  await h.command("stop");
  const current = await h.command("current-receipt");
  assert.equal((await h.command("save", { operation: current.operation })).kind, "saved");
  const sinks = JSON.stringify(h.env.wire) + current.json + [...h.env.records.values()].map(b => new TextDecoder().decode(b)).join("");
  for (const marker of ["private-path-marker", "request-path-marker", "query-marker", "fragment-marker",
    "cookie-marker", "body-marker", ids.root]) assert.equal(sinks.includes(marker), false, marker);
  assert.equal(JSON.parse(current.json).scope.coverage, "limited");
});
test("the local retest origin produces a limited receipt for three synthetic probes", async () => {
  const h = await setupSelected({ grants: ["http://site.localhost/*"] });
  h.env.tabs.get(21).url = "http://site.localhost/";
  h.env.frames.set(21, h.env.frame("http://site.localhost/"));
  await h.popup.detect();
  assert.equal((await h.popup.start()).state, "active");
  for (let i = 1; i <= 3; i++) h.env.request({ url: "http://site.localhost/probe/" + i,
    initiator: "http://site.localhost", requestId: String(i) });
  assert.equal((await h.command("stop")).state, "finalized");
  const receipt = JSON.parse((await h.command("current-receipt")).json);
  assert.equal(receipt.total, 3);
  assert.equal(receipt.scope.coverage, "limited");
});
test("malformed commands and untrusted senders cannot start or echo input", async () => {
  const h = await setupSelected(), d = await h.env.message({ type: "detect" });
  for (const m of [{ type: "start-selected", epoch: d.epoch, review: d.review, patterns: [site + "/path/*"] },
    { type: "start-selected", epoch: d.epoch, review: d.review, patterns: [site + "/*"], url: selectedPage },
    { type: "status", extra: "private-marker" }]) {
    const result = await h.env.message(m);
    assert.equal(result.reason, "invalid-command");
    assert.equal(JSON.stringify(result).includes("private-marker"), false);
  }
  assert.equal(await h.env.message({ type: "detect" }, { id: "abcdefgh", url: site, tab: { id: 21 } }), null);
  assert.equal((await h.status()).state, "idle");
});
