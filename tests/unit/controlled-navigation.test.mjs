import test from "node:test";
import assert from "node:assert/strict";
import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { fixturePatterns } from "../../extension/core/controlled-session.mjs";
import { mockBrowser, ids, flush } from "./selected-browser.mjs";

const confirm = { freshNormalUnusedSignedOut: true, sameDeviceLocale: true, sameCookieCacheSettings: true,
  sameEnabledExtensions: true, sameNetwork: true, sameStartingPage: true, interaction: "default" };

async function setup({ pending = false, createError = false, updateError = false } = {}) {
  const env = mockBrowser({ grants: [...fixturePatterns] });
  const { worker, tabs, frames, tabsApi, nav } = env;
  const getAll = worker.permissions.getAll.bind(worker.permissions);
  worker.permissions.getAll = async () => {
    const snapshot = await getAll(); snapshot.permissions.push("scripting"); return snapshot;
  };
  const contains = worker.permissions.contains.bind(worker.permissions);
  worker.permissions.contains = async query => (!query.permissions || query.permissions.includes("scripting")) &&
    contains({ origins: query.origins ?? [] });
  worker.runtime.getManifest = () => ({ version: "0.1.0" });
  const calls = [];
  tabsApi.create = async options => {
    calls.push(["create", options.url]);
    if (createError) throw Error("synthetic");
    const tab = { id: 7, incognito: false, discarded: false, ...(pending ? { pendingUrl: "https://other.test/" } : {}) };
    tabs.set(7, tab); frames.set(7, env.frame("about:blank", ids.root));
    return { ...tab };
  };
  tabsApi.update = async (id, options) => {
    calls.push(["update", options.url]);
    if (updateError) throw Error("synthetic");
    return { ...tabs.get(id) };
  };
  const adapter = createChromeCaptureAdapter(worker, env.timers, {});
  await adapter.ready;
  const send = message => env.message(message, { id: "abcdefgh", url: "chrome-extension://abcdefgh/controlled.html",
    tab: { id: 99, incognito: false, discarded: false }, frameId: 0 });
  const status = await send({ type: "c-status" });
  const start = async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { userAgent: "Chrome/150.0.0.0" } });
    try { return await send({ type: "c-start", epoch: status.epoch, confirm }); }
    finally {
      if (descriptor) Object.defineProperty(globalThis, "navigator", descriptor);
      else delete globalThis.navigator;
    }
  };
  return { ...env, calls, send, start, status, nav };
}

test("worker coordinates hidden tab fields and automatic navigation", async () => {
  const h = await setup();
  assert.equal(h.status.canStart, true);
  assert.equal((await h.start()).state, "navigating");
  assert.deepEqual(h.calls, [["create", "about:blank"], ["update", "http://fixture.test/"]]);
  // A late initial commit cannot qualify the fixture or open admission.
  h.nav.onCommitted.emit({ tabId: 7, frameId: 0, ...h.frame("about:blank", ids.root) });
  await flush();
  const status = await h.send({ type: "c-status" });
  assert.equal(status.state, "navigating");
  assert.equal(status.canStop, false);
});

test("creation, pending navigation and update errors expose bounded stages", async () => {
  for (const [options, stage] of [[{ createError: true }, "tab-creation"],
    [{ pending: true }, "initial-document-qualification"], [{ updateError: true }, "navigation-initiation"]]) {
    const h = await setup(options);
    const status = await h.start();
    assert.equal(status.state, "unavailable");
    assert.equal(status.preparationFailure, stage);
    assert.equal(status.canStop, false);
    if (!options.updateError) assert.equal(h.calls.some(([op]) => op === "update"), false);
  }
});
