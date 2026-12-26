import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createControlledController } from "../../extension/core/controlled-controller.mjs";
import { fixtureHosts, fixturePatterns } from "../../extension/core/controlled-session.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";

const doc = "A123456789ABCDEF0123456789ABCDEF", blank = "B123456789ABCDEF0123456789ABCDEF";
const ext = "chrome-extension://abcdefgh", epoch = randomUUID();
const confirm = { freshNormalUnusedSignedOut: true, sameDeviceLocale: true, sameCookieCacheSettings: true,
  sameEnabledExtensions: true, sameNetwork: true, sameStartingPage: true, interaction: "default" };
function event() {
  const listeners = [];
  return { addListener: f => listeners.push(f), emit: (...args) => listeners.map(f => f(...args)) };
}
function setup(options = {}) {
  let clock = 0, allowed = options.allowed !== false, complete = true, frameDoc = blank, frameUrl = "about:blank";
  const calls = [], events = Object.fromEntries(["onBeforeNavigate", "onCommitted", "onErrorOccurred",
    "onHistoryStateUpdated", "onReferenceFragmentUpdated"].map(name => [name, event()]));
  const messages = event(), permissions = { onAdded: event(), onRemoved: event(),
    async contains() { return allowed && options.scripting !== false; } };
  const frame = () => ({ frameType: "outermost_frame", documentLifecycle: "active", parentFrameId: -1,
    errorOccurred: false, documentId: frameDoc, url: frameUrl });
  let frameReads = 0;
  const tab = () => ({ id: 7, incognito: false, discarded: false,
    ...(options.hideBlankUrl && frameUrl === "about:blank" ? {} : { url: frameUrl }) });
  const api = { runtime: { id: "abcdefgh", getURL: p => ext + "/" + p, onMessage: messages },
    permissions, tabs: { onRemoved: event(), onReplaced: event(), onUpdated: event(),
      async create() { calls.push("create"); return tab(); }, async get() { return tab(); },
      async update() { calls.push("navigate"); if (options.navigationError) throw Error("synthetic"); return tab(); }, async remove() { calls.push("remove"); } },
    webNavigation: { ...events, async getFrame() {
      if (frameReads++ < (options.initialFrameDelay ?? 0)) return undefined;
      return frame();
    } },
    scripting: { async executeScript({ target, files, world }) {
      calls.push({ target, files, world });
      return [{ frameId: 0, documentId: frameDoc, result: { kind: "sample",
        at: [clock, clock], complete } }];
    } } };
  const store = new Map();
  const repository = createReceiptRepository({
    async keys() { return [...store.keys()]; }, async read(id) { return store.get(id); },
    async create(id, bytes) { store.set(id, bytes); return "created"; }, async remove(id) { store.delete(id); },
  }, { allocateId: () => randomUUID().replaceAll("-", "") });
  const receipts = createReceiptCommands(repository);
  const timers = { performance: { now: () => clock },
    setTimeout: (fn, ms) => ms <= 5000 ? setTimeout(fn, ms) : 1,
    clearTimeout: id => clearTimeout(id) };
  const controller = createControlledController(api, timers, receipts, { epoch, available: () => options.available !== false,
    samplePermissions: async () => allowed ? (options.hosts ?? fixtureHosts) : [],
    getVersions: () => ({ chrome: "150.0.0.0", extension: "0.1.0", versionSource: "observed" }) });
  function message(msg, sender = { id: "abcdefgh", url: ext + "/controlled.html",
    tab: { id: 99, incognito: false, discarded: false }, frameId: 0 }) {
    return new Promise(resolve => {
      const results = messages.emit(msg, sender, resolve);
      if (!results.includes(true)) resolve(null);
    });
  }
  const status = () => message({ type: "c-status" });
  const command = async (type, fields = {}) => {
    const s = await status();
    return message(type === "c-start" ? { type, epoch, confirm, ...fields } :
      { type, epoch, run: s.run, ...fields });
  };
  function request(resource, id, extra = {}) {
    const urls = { document: "http://fixture.test/", baseline: "http://neutral.test/baseline-neutral.png",
      ack: "http://fixture.test/acknowledgement.png", neutral: "http://neutral.test/post-neutral.png",
      tracker: "http://tracker.test/post-tracker.png" };
    controller.request({ tabId: 7, frameId: 0, frameType: "outermost_frame", parentFrameId: -1,
      type: resource === "document" ? "main_frame" : "image", method: "GET", requestId: id, timeStamp: 100000 + clock,
      initiator: resource === "document" ? ext : "http://fixture.test",
      documentId: resource === "document" ? undefined : doc, documentLifecycle: "active", url: urls[resource], ...extra });
  }
  async function qualify() {
    events.onBeforeNavigate.emit({ tabId: 7, frameId: 0, url: "http://fixture.test/" });
    request("document", "100");
    frameDoc = doc; frameUrl = "http://fixture.test/";
    events.onCommitted.emit({ tabId: 7, frameId: 0, ...frame(), transitionType: "link", transitionQualifiers: [] });
    await new Promise(resolve => setImmediate(resolve));
  }
  const sender = { id: "abcdefgh", tab: tab(), frameId: 0, documentId: doc,
    documentLifecycle: "active", url: "http://fixture.test/" };
  const marker = (kind, extra = {}, from = sender) => message(kind === "ready" ?
    { type: "controlled-marker", kind, at: [100, 101], nav: [0, 0], ...extra } :
    { type: "controlled-marker", kind, choice: "accept", ready: [100, 101], nav: [0, 0],
      at: [10100, 10101], ...extra }, from);
  return { controller, api, events, calls, status, command, message, request, qualify, marker, sender,
    time: n => { clock = n; }, frame: (id, url) => { frameDoc = id; frameUrl = url; },
    complete: value => { complete = value; }, denySilent: () => { allowed = false; }, revoke: () => { allowed = false; permissions.onRemoved.emit({}); } };
}
test("controller requires explicit trusted initiation and exact permissions", async () => {
  const h = setup({ allowed: false });
  assert.equal((await h.status()).state, "idle");
  assert.equal((await h.command("c-start")).failure, "permission-unavailable");
  assert.deepEqual(h.calls, []);
  assert.equal((await h.command("c-discard")).state, "idle");
  assert.equal(await h.message({ type: "c-start", epoch, confirm }, { id: "other", url: ext + "/controlled.html" }), null);
  assert.equal(await h.message({ type: "c-start", epoch, confirm }, h.sender), null);
  const busy = setup({ available: false });
  assert.equal((await busy.command("c-start")).reason, "capture-busy");
});
test("controller survives absent popup and finalizes only the qualified dedicated document", async () => {
  const h = setup();
  assert.equal((await h.command("c-start")).state, "navigating");
  assert.deepEqual(h.calls, ["create", "navigate"]);
  await h.qualify();
  assert.equal((await h.status()).state, "active");
  assert.deepEqual(h.calls.find(x => x?.files), { target: { tabId: 7, documentIds: [doc] },
    files: ["core/controlled-bridge.js"], world: "ISOLATED" });
  h.request("baseline", "101");
  assert.equal((await h.marker("ready")).accepted, true);
  h.time(10101);
  assert.equal((await h.marker("choice")).accepted, true);
  h.request("ack", "102"); h.request("neutral", "103"); h.request("tracker", "104");
  h.time(20103);
  assert.equal((await h.status()).canStop, true);
  assert.equal((await h.command("c-stop")).state, "finalized");
  const reply = await h.command("c-receipt");
  const value = JSON.parse(reply.json);
  assert.equal(value.total, 5);
  assert.deepEqual([value.phases.baseline.total, value.phases.post.total], [2, 3]);
  assert.doesNotMatch(reply.json, /http:\/\/|private|documentId|requestId/u);
  assert.equal((await h.command("c-save", { operation: reply.operation })).kind, "saved");
  assert.equal((await h.command("c-discard")).state, "idle");
  assert.ok(h.calls.includes("remove"));
});
test("revocation, wrong sender, unconfirmed stop and document replacement block publication", async () => {
  const h = setup(); await h.command("c-start"); await h.qualify(); h.revoke();
  assert.equal((await h.status()).state, "unavailable");
  assert.equal((await h.command("c-stop")).state, "unavailable");
  const k = setup(); await k.command("c-start"); await k.qualify(); k.request("baseline", "101");
  assert.equal((await k.marker("ready", {}, { ...k.sender, documentId: blank })).accepted, false);
  assert.equal((await k.marker("ready")).accepted, true);
  assert.equal((await k.command("c-stop")).failure, "early-stop");
  const j = setup(); await j.command("c-start"); await j.qualify(); j.request("baseline", "101");
  await j.marker("ready"); j.time(10101); await j.marker("choice", { choice: "reject" });
  j.request("ack", "102"); j.request("neutral", "103"); j.time(20103);
  j.frame(blank, "https://other.test/");
  assert.equal((await j.command("c-stop")).state, "unavailable");
  await j.command("c-discard");
  assert.equal(j.calls.includes("remove"), false);
});
test("missing fixture completion or bridge injection failure cannot yield a receipt", async () => {
  const h = setup(); await h.command("c-start"); await h.qualify(); h.request("baseline", "101");
  await h.marker("ready"); h.time(10101); await h.marker("choice", { choice: "reject" });
  h.request("ack", "102"); h.request("neutral", "103"); h.time(20103); h.complete(false);
  assert.equal((await h.command("c-stop")).state, "unavailable");
  const k = setup(); k.api.scripting.executeScript = async () => { throw Error("synthetic"); };
  await k.command("c-start"); await k.qualify();
  assert.equal((await k.status()).state, "unavailable");
});
test("permission grant scope and worker epoch fences reject stale commands", async () => {
  assert.equal(fixturePatterns.length, 3);
  const h = setup();
  assert.equal((await h.message({ type: "c-start", epoch: randomUUID(), confirm })).reason, "stale-command");
  assert.equal((await h.message({ type: "c-start", epoch, confirm: { ...confirm, extra: true } })).state, "idle");
  assert.equal((await h.command("c-start")).state, "navigating");
  assert.equal((await h.command("c-cancel")).state, "unavailable");
  assert.equal((await h.command("c-discard")).state, "idle");
});

test("controlled starts reject extra, missing and denied scripting scope", async () => {
  for (const options of [{ hosts: fixtureHosts.slice(1) }, { hosts: [...fixtureHosts, fixtureHosts[0]] },
    { scripting: false }]) {
    const h = setup(options);
    assert.equal((await h.command("c-start")).failure, "permission-unavailable");
    assert.deepEqual(h.calls, []);
  }
});
test("Stop rechecks permissions even if a removal notification was missed", async () => {
  const h = setup(); await h.command("c-start"); await h.qualify(); h.request("baseline", "101");
  await h.marker("ready"); h.time(10101); await h.marker("choice", { choice: "reject" });
  h.request("ack", "102"); h.request("neutral", "103"); h.time(20103); h.denySilent();
  assert.equal((await h.command("c-stop")).state, "unavailable");
});
test("missing request timestamps and excessive initial clock uncertainty fail closed", async () => {
  const h = setup(); await h.command("c-start");
  h.events.onBeforeNavigate.emit({ tabId: 7, frameId: 0, url: "http://fixture.test/" });
  h.request("document", "100", { timeStamp: undefined });
  assert.equal((await h.status()).failure, "clock-uncertain");
  const k = setup(); await k.command("c-start"); k.time(1001); k.request("document", "100");
  assert.equal((await k.status()).failure, "clock-uncertain");
});

test("controlled preparation does not require a permission-sensitive tab URL", async () => {
  const h = setup({ hideBlankUrl: true });
  assert.equal((await h.command("c-start")).state, "navigating");
  assert.deepEqual(h.calls, ["create", "navigate"]);
});

test("controlled preparation waits for the initial committed document", async () => {
  const h = setup({ hideBlankUrl: true, initialFrameDelay: 2 });
  assert.equal((await h.command("c-start")).state, "navigating");
  assert.deepEqual(h.calls, ["create", "navigate"]);
});

test("navigation rejection reports its preparation stage and never opens admission", async () => {
  const h = setup({ hideBlankUrl: true, navigationError: true });
  const result = await h.command("c-start");
  assert.equal(result.state, "unavailable");
  assert.equal(result.preparationFailure, "navigation-initiation");
  assert.equal(result.canStop, false);
});

test("readiness is required within the preparation deadline", async () => {
  const h = setup();
  assert.equal((await h.command("c-start")).state, "navigating");
  await h.qualify();
  assert.equal((await h.status()).ready, false);
  h.request("baseline", "101");
  h.time(15001);
  assert.equal((await h.marker("ready")).accepted, false);
  const result = await h.status();
  assert.equal(result.state, "unavailable");
  assert.equal(result.preparationFailure, "ready-marker");
  assert.equal(result.canStop, false);
});
