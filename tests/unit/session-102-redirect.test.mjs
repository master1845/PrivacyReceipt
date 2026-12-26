import assert from "node:assert/strict";
import { test } from "node:test";
import { createCaptureCore } from "../../extension/core/capture-core.mjs";

const document = "00000000000040008000000000000002";
const hosts = ["fixture.test", "neutral.test"].map(host => ({ scheme: "http", host }));
function start() {
  const core = createCaptureCore({ selectedTab: true });
  core.dispatch({ type: "boot", hosts });
  const { handle } = core.dispatch({ type: "prepare", mode: "standalone", hosts, target: hosts[0] });
  const send = (type, fields = {}) => core.dispatch({ type, handle, ...fields });
  send("verify-permissions", { hosts });
  assert.equal(send("selected-start", { tab: 7, document, lifecycle: "active", origin: "http://fixture.test" }).state, "active");
  const base = { tabId: 7, frameId: 0, documentId: document, documentLifecycle: "active",
    initiator: "http://fixture.test", type: "image", method: "GET", requestId: "42" };
  const first = { ...base, url: "http://fixture.test/qual/redirect", timeStamp: 1 };
  const hop = { ...base, url: "http://neutral.test/qual/hop.png", timeStamp: 3 };
  const redirect = { ...first, redirectUrl: hop.url, timeStamp: 2 };
  const finish = () => {
    const seal = send("stop");
    return send("publish", { seal: seal.handle, hosts, tab: 7, frame: 0, document,
      lifecycle: "active", origin: "http://fixture.test" });
  };
  return { core, handle, first, hop, redirect, finish, send };
}

test("S102-R01 attributed redirect hops sharing an ID count once each", () => {
  const r = start();
  r.core.requestStart(r.handle, r.first);
  r.core.requestRedirect(r.handle, r.redirect);
  r.core.requestStart(r.handle, r.hop);
  r.core.requestStart(r.handle, r.hop);
  assert.deepEqual(r.finish().attempts.map(x => x.host), ["fixture.test", "neutral.test"]);
  r.core.requestStart(r.handle, { ...r.hop, timeStamp: 4 });
  assert.equal(r.send("stop").attempts.length, 2);
});

test("S102-R02 uncorrelated or out-of-scope redirect changes fail closed", () => {
  const r = start();
  r.core.requestStart(r.handle, r.first);
  assert.equal(r.core.requestStart(r.handle, r.hop).reason, "redirect-ambiguous");
  const s = start();
  s.core.requestStart(s.handle, s.first);
  assert.equal(s.core.requestRedirect(s.handle, { ...s.redirect, redirectUrl: "http://other.test/" }).reason,
    "redirect-ambiguous");
});
