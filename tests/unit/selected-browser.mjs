import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { createSelectedPopup } from "../../extension/core/selected-popup.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";

export function event() {
  const listeners = new Set();
  return { addListener: f => listeners.add(f), removeListener: f => listeners.delete(f),
    hasListener: f => listeners.has(f), size: () => listeners.size, clear: () => listeners.clear(),
    emit: (...args) => [...listeners].map(f => f(...args)) };
}
export function deferred() {
  let resolve, reject;
  const promise = new Promise((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}
export const flush = () => new Promise(resolve => setImmediate(resolve));
export const ids = {
  root: "A123456789ABCDEF0123456789ABCDEF",
  other: "B123456789ABCDEF0123456789ABCDEF",
  child: "C123456789ABCDEF0123456789ABCDEF",
};
export const site = "https://www.site.test";
export const asset = "https://assets.test";
export const selectedPage = site + "/private-path-marker?query-marker#fragment-marker";

export function mockBrowser(options = {}) {
  const grants = [...(options.grants ?? [site + "/*", asset + "/*"])];
  const wire = [], calls = [], operations = [], records = new Map();
  const tabs = new Map([[21, { id: 21, incognito: false, discarded: false, active: true, url: selectedPage }],
    [22, { id: 22, incognito: false, discarded: false, active: false, url: "https://other.test/" }]]);
  const frame = (url = selectedPage, documentId = ids.root) => ({
    url, documentId, documentLifecycle: "active", frameType: "outermost_frame",
    parentFrameId: -1, errorOccurred: false,
  });
  const frames = new Map([[21, frame()], [22, frame("https://other.test/", ids.other)]]);
  let active = 21, clock = 0, serial = 0, samples = 0;
  const timers = new Map();
  const timerApi = {
    performance: { now: () => clock },
    setTimeout(fn, ms) { const id = ++serial; timers.set(id, { fn, at: clock + ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    elapse(ms) { clock += ms; },
    advance(ms) { clock += ms; for (const [id, t] of [...timers]) if (t.at <= clock) { timers.delete(id); t.fn(); } },
  };
  const nav = Object.fromEntries(["onBeforeNavigate", "onCommitted", "onErrorOccurred",
    "onHistoryStateUpdated", "onReferenceFragmentUpdated"].map(k => [k, event()]));
  const tabApi = { onRemoved: event(), onReplaced: event(), onUpdated: event(), onActivated: event(),
    async query(query) {
      calls.push({ type: "query", query });
      if (options.query) return options.query({ active, tabs, query });
      return tabs.has(active) ? [structuredClone(tabs.get(active))] : [];
    },
    async get(id) { return options.getTab ? options.getTab(id) : structuredClone(tabs.get(id)); },
    create() { calls.push({ type: "create" }); throw Error("Unexpected tab creation"); },
    update() { calls.push({ type: "update" }); throw Error("Unexpected tab update"); },
  };
  const permissions = { onAdded: event(), onRemoved: event(),
    async getAll() {
      const snapshot = { permissions: ["webRequest", "webNavigation", "activeTab"], origins: [...grants] };
      return options.getAll ? options.getAll({ snapshot, call: ++samples }) : snapshot;
    },
    async contains({ origins }) {
      const covered = origins.every(p => grants.includes(p));
      return options.contains ? options.contains({ covered }) : covered;
    },
    async request({ origins }) {
      calls.push({ type: "permission-request", origins: [...origins] });
      if (options.denied) return false;
      const added = origins.filter(p => !grants.includes(p));
      grants.push(...added);
      if (added.length) permissions.onAdded.emit({ origins: added });
      return true;
    },
    async remove({ origins }) {
      for (const p of origins) { const index = grants.indexOf(p); if (index >= 0) grants.splice(index, 1); }
      permissions.onRemoved.emit({ origins }); return true;
    },
  };
  function requestEvent(name) {
    const listeners = new Map();
    return {
      addListener(f, filter) {
        operations.push({ name, op: "add", filter }); options.listenerFault?.(operations.at(-1));
        listeners.set(f, [...grants].sort().join("|"));
      },
      removeListener(f) { operations.push({ name, op: "remove" }); options.listenerFault?.(operations.at(-1)); listeners.delete(f); },
      hasListener: f => listeners.has(f), size: () => listeners.size, clear: () => listeners.clear(),
      emit(details) {
        for (const [f, scope] of listeners) {
          if (options.suppressDelivery || (options.requireRebind && scope !== [...grants].sort().join("|"))) continue;
          f(details);
        }
      },
    };
  }
  const requests = { onBeforeRequest: requestEvent("before"), onBeforeRedirect: requestEvent("redirect") };
  const common = { tabs: tabApi, permissions, webRequest: requests,
    webNavigation: { ...nav, async getFrame({ tabId, frameId }) {
      return options.getFrame ? options.getFrame({ tabId, frameId, frames }) :
        structuredClone(frames.get(tabId));
    } } };
  const ext = "chrome-extension://abcdefgh/";
  const sender = { id: "abcdefgh", url: ext + "popup.html" };
  function message(m, from = sender) {
    wire.push(structuredClone(m));
    return new Promise(resolve => {
      const results = messages.emit(m, from, resolve);
      if (!results.includes(true)) resolve(null);
    });
  }
  const messages = event(), connects = event();
  const worker = { ...common, runtime: { id: "abcdefgh", getURL: p => ext + p,
    onMessage: messages, onConnect: connects } };
  const popup = { ...common, runtime: { id: "abcdefgh", sendMessage: m => message(m) } };
  function select(id) { active = id; tabApi.onActivated.emit({ tabId: id }); }
  function navigate(id, url, documentId = ids.other) {
    nav.onBeforeNavigate.emit({ tabId: id, frameId: 0, url });
    if (tabs.has(id)) tabs.get(id).url = url;
    frames.set(id, frame(url, documentId));
    nav.onCommitted.emit({ tabId: id, frameId: 0, ...frame(url, documentId) });
  }
  function request(overrides = {}) {
    requests.onBeforeRequest.emit({ tabId: 21, frameId: 0, type: "image", requestId: "100",
      initiator: site, url: asset + "/request-path-marker?query-marker#fragment-marker",
      method: "GET", timeStamp: 10, documentId: ids.root, documentLifecycle: "active", ...overrides });
  }
  function restart() {
    messages.clear(); connects.clear();
    for (const e of [...Object.values(nav), ...Object.values(tabApi), ...Object.values(permissions), ...Object.values(requests)])
      e.clear?.();
  }
  return { worker, popup, message, wire, calls, operations, grants, tabs, frames, frame, nav, tabsApi: tabApi,
    permissions, requests, timers: timerApi, select, navigate, request, restart, records };
}

export async function setupSelected(options) {
  const env = mockBrowser(options);
  const storage = { keys: async max => [...env.records.keys()].slice(0, max),
    read: async id => env.records.get(id), create: async (id, bytes) => { env.records.set(id, bytes); return "created"; },
    remove: async id => { env.records.delete(id); } };
  const receipts = createReceiptCommands(createReceiptRepository(storage, { allocateId: () => "a".repeat(32) }));
  const adapter = createChromeCaptureAdapter(env.worker, env.timers, receipts);
  await adapter.ready;
  const popup = createSelectedPopup(env.popup);
  const status = () => env.message({ type: "status" });
  const command = async (type, fields = {}) => {
    const s = await status();
    return env.message({ type, epoch: s.epoch, session: s.session, ...fields });
  };
  return { env, adapter, popup, receipts, status, command };
}
export async function activeSelected(options) {
  const h = await setupSelected(options);
  await h.popup.detect();
  h.popup.configure(asset);
  await h.popup.check();
  if ((await h.popup.start())?.state !== "active") throw Error("Start failed");
  return h;
}
