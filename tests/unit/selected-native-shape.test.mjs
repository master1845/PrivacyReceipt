import test from "node:test";
import assert from "node:assert/strict";
import { setupSelected, site, flush } from "./selected-browser.mjs";

// Chromium exposes its document token as 32 hexadecimal characters.
const document = "A123456789ABCDEF0123456789ABCDEF";
function nativeFrame(h, url = site + "/") {
  h.env.frames.set(21, h.env.frame(url, document));
}

test("detects a Chrome document before any retained host grant", async () => {
  const h = await setupSelected({ grants: [] });
  nativeFrame(h);
  const result = await h.popup.detect();
  assert.equal(result.origin, site);
  assert.equal(result.granted, false);
  assert.equal(await h.popup.start(), null);
  assert.equal((await h.status()).state, "idle");
});

test("qualifies a Chrome document after an exact grant and explicit Start", async () => {
  const h = await setupSelected({ grants: [] });
  nativeFrame(h);
  await h.popup.detect();
  assert.equal(await h.popup.grant(), true);
  await flush();
  await h.popup.check();
  assert.equal((await h.status()).state, "idle");
  assert.equal((await h.popup.start())?.state, "active");
  h.env.request({ documentId: document, url: site + "/probe" });
  assert.equal((await h.command("stop")).state, "finalized");
  assert.equal(JSON.parse((await h.command("current-receipt")).json).total, 1);
});

test("website detection survives an unavailable document while Start stays closed", async () => {
  const h = await setupSelected({ grants: [site + "/*"] });
  h.env.frames.delete(21);
  const result = await h.popup.detect();
  assert.equal(result.origin, site);
  assert.equal(result.qualification, "document-unqualified");
  assert.equal(await h.popup.start(), null);
  assert.equal((await h.status()).state, "idle");
});

test("missing tab URL and unsupported URL have distinct fixed categories", async () => {
  const h = await setupSelected();
  delete h.env.tabs.get(21).url;
  assert.equal((await h.popup.detect()).detection, "tab-access");
  h.env.tabs.get(21).url = "chrome://settings/";
  assert.equal((await h.popup.detect()).detection, "unsupported");
});

test("no document lookup or capture admission is needed for initial detection", async () => {
  let lookups = 0;
  const h = await setupSelected({ grants: [], getFrame: () => { lookups++; return null; } });
  const detected = await h.env.message({ type: "detect" });
  assert.equal(detected.detection, "detected");
  assert.equal(lookups, 0);
  const premature = await h.env.message({ type: "start-selected", epoch: detected.epoch,
    review: detected.review, patterns: [site + "/*"] });
  assert.equal(premature.reason, "review-required");
  assert.equal(premature.state, "idle");
});

test("qualified document must still match at Start", async () => {
  const h = await setupSelected();
  await h.popup.detect();
  h.env.frames.set(21, h.env.frame(site + "/", "D123456789ABCDEF0123456789ABCDEF"));
  assert.notEqual((await h.popup.start())?.state, "active");
  assert.equal((await h.status()).state, "idle");
});
