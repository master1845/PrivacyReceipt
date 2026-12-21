import { captureSelection } from "./popup-receipt.mjs";
const uuid = v => typeof v === "string" && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(v);
const normal = t => Number.isSafeInteger(t?.id) && t.id >= 0 && t.incognito === false &&
  t.discarded === false && t.frozen !== true && t.openerTabId === undefined;
const rootFrame = f => f?.frameType === "outermost_frame" && f.parentFrameId === -1 &&
  f.errorOccurred === false && f.documentLifecycle === "active" && uuid(f.documentId);

// A single outstanding request per port. No raw errors are exposed to the UI.
export function openHandoffPort(api, timers = globalThis, onClosed = () => {}) {
  const port = api.runtime.connect({name:"privacyreceipt-handoff"});
  let pending = null, closed = false;
  port.onMessage.addListener(m => {
    if (!pending) return;
    const {resolve, timer} = pending; pending = null; timers.clearTimeout(timer); resolve(m);
  });
  port.onDisconnect.addListener(() => {
    const unexpected = !closed;
    closed = true;
    if (pending) { const {reject, timer} = pending; pending = null; timers.clearTimeout(timer); reject(new Error("closed")); }
    if (unexpected) onClosed();
  });
  return {
    request(message) {
      if (closed || pending) return Promise.reject(new Error("closed"));
      return new Promise((resolve,reject) => {
        const timer = timers.setTimeout(() => {
          if (!pending) return;
          pending = null; closed = true; port.disconnect(); reject(new Error("closed")); onClosed();
        }, 20000);
        pending = {resolve,reject,timer};
        try { port.postMessage(message); } catch {
          timers.clearTimeout(timer); pending = null; reject(new Error("closed"));
        }
      });
    },
    close() { if (!closed) {
      closed = true;
      if (pending) { const {reject, timer} = pending; pending = null; timers.clearTimeout(timer); reject(new Error("closed")); }
      port.disconnect();
    } },
  };
}

export function createHandoffPopup(api, {clearInput = () => {}, timers = globalThis} = {}) {
  let target = null, channel = null, handle = null, closed = false, started = false, expiry = null;
  const permissionChanged = () => close();
  function unwatch() {
    timers.clearTimeout(expiry); expiry = null;
    api.permissions.onAdded.removeListener(permissionChanged);
    api.permissions.onRemoved.removeListener(permissionChanged);
  }
  let dispose = () => {}, interrupt = () => {};
  function clear() { target = null; clearInput(); }
  function close() {
    if (closed) return;
    closed = true; unwatch(); clear(); interrupt(); dispose(); channel?.close(); channel = null;
  }
  async function ask(type, fields = {}) {
    if (closed || !channel || !handle) throw new Error("closed");
    const result = await channel.request({type, epoch:handle.epoch, session:handle.session, ...fields});
    if (closed || result?.reason || result?.epoch !== handle.epoch || (type !== "prepare" && result?.session !== handle.session)) throw new Error("rejected");
    return result;
  }
  async function prepare(page, additional = "") {
    if (closed || channel) return {ok:false};
    try {
      let selection = captureSelection(page, additional);
      if (!selection) { clear(); return {ok:false}; }
      target = selection.pageUrl;
      const origin = selection.origin, patterns = selection.patterns;
      selection = null; page = ''; additional = '';
      clearInput();
      const granted = await api.permissions.request({origins:patterns});
      if (closed || !granted) throw new Error("permission");
      channel = openHandoffPort(api, timers, close);
      handle = await channel.request({type:"status"});
      const result = await ask("prepare", {mode:"standalone", origin, patterns});
      handle = result;
      if (result.state !== "ready" || !result.session) throw new Error("prepare");
      expiry = timers.setTimeout(close, 15000);
      api.permissions.onAdded.addListener(permissionChanged);
      api.permissions.onRemoved.addListener(permissionChanged);
      return {ok:true, state:result.state};
    } catch { close(); return {ok:false}; }
  }
  async function start() {
    if (closed || started || !target || !handle?.session) return {ok:false};
    started = true;
    try {
      const accepted = await ask("start");
      if (accepted.state !== "accepted-start") throw new Error("start");
      const inertUrl = api.runtime.getURL("capture-inert.html") + "#" + handle.session;
      const tab = await api.tabs.create({url:inertUrl, active:false});
      if (closed || !normal(tab)) throw new Error("tab");
      const initial = await api.webNavigation.getFrame({tabId:tab.id,frameId:0});
      if (closed || !rootFrame(initial) || initial.url !== inertUrl) throw new Error("inert");
      const bound = await ask("bind-inert", {documentId:initial.documentId});
      if (bound.state !== "inert-document") throw new Error("bind");
      const id = tab.id;
      let issued = false, began = false, commit = null, invalid = false, sequence = 0;
      let finish, abort;
      const aborted = new Promise(resolve => { abort = resolve; });
      const committed = new Promise(resolve => { finish = resolve; });
      const rejectEvidence = () => { invalid = true; sequence++; finish(false); abort(false); };
      interrupt = rejectEvidence;
      const before = e => {
        if (e.tabId !== id || e.frameId !== 0) return;
        sequence++;
        if (!issued || began || e.url !== target) return rejectEvidence();
        began = true;
      };
      const onCommit = e => {
        if (e.tabId !== id || e.frameId !== 0) return;
        sequence++;
        if (!issued || !began || commit || e.url !== target || !uuid(e.documentId) ||
            e.documentId === initial.documentId || e.documentLifecycle !== "active" ||
            e.frameType !== "outermost_frame" || e.parentFrameId !== -1 ||
            e.transitionType !== "link" || !Array.isArray(e.transitionQualifiers) ||
            e.transitionQualifiers.length !== 0) return rejectEvidence();
        commit = e.documentId;
        finish(true);
      };
      const error = e => { if (e.tabId === id && e.frameId === 0) rejectEvidence(); };
      const removed = tab => { if (tab === id) rejectEvidence(); };
      const replaced = (a,b) => { if (a === id || b === id) rejectEvidence(); };
      const changed = (tab,c) => { if (tab === id && (c.discarded || c.frozen)) rejectEvidence(); };
      const listeners = [
        [api.webNavigation.onBeforeNavigate,before], [api.webNavigation.onCommitted,onCommit],
        [api.webNavigation.onErrorOccurred,error], [api.webNavigation.onHistoryStateUpdated,error],
        [api.webNavigation.onReferenceFragmentUpdated,error], [api.tabs.onRemoved,removed],
        [api.tabs.onReplaced,replaced], [api.tabs.onUpdated,changed],
      ];
      for (const [event,fn] of listeners) event.addListener(fn);
      let timer;
      dispose = () => {
        for (const [event,fn] of listeners) event.removeListener(fn);
        timers.clearTimeout(timer);
      };
      const timeout = new Promise(resolve => { timer = timers.setTimeout(() => resolve(false),15000); });
      const armed = await ask("arm-navigation");
      if (armed.state !== "document-qualification" || invalid || closed) throw new Error("arm");
      issued = true;
      const update = await Promise.race([api.tabs.update(id, {url:target}), timeout, aborted]);
      if (!normal(update) || update.id !== id || !await Promise.race([committed,timeout]) || invalid || closed)
        throw new Error("navigation");
      const revision = sequence;
      const [current, currentTab] = await Promise.all([
        api.webNavigation.getFrame({tabId:id,frameId:0}), api.tabs.get(id),
      ]);
      if (closed || invalid || sequence !== revision || !normal(currentTab) || currentTab.id !== id ||
          !rootFrame(current) || current.documentId !== commit || current.url !== target)
        throw new Error("document");
      const result = await ask("qualify", {documentId:commit});
      if (result.state !== "active" || invalid || closed) throw new Error("qualify");
      unwatch(); clear(); dispose(); channel.close(); channel = null; interrupt = () => {};
      return {ok:true, state:"active"};
    } catch {
      // Cancellation is best effort. Disconnect independently invalidates an open handoff.
      if (!closed && channel && handle?.session) { try { await ask("cancel"); } catch {} }
      close(); return {ok:false};
    }
  }
  return {prepare,start,close, inspect:() => ({hasTarget:target !== null, closed, started})};
}
