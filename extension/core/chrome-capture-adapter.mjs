import { createCaptureCore, isDocumentId, requestOrigin } from "./capture-core.mjs";
import { normalizeHostname } from "./domain-policy.mjs";
import { MAX_HOSTS } from "./receipt-parser.mjs";
import { handoffEvents, recordHandoffEvent } from "./handoff-diagnostics.mjs";
import { createControlledController } from "./controlled-controller.mjs";

const httpRequests = { urls: ["http://*/*", "https://*/*"] };
const tabNumber = (id) => Number.isSafeInteger(id) && id >= 0;
const positiveFrame = (id) => Number.isSafeInteger(id) && id > 0;
const uuid = (value) => typeof value === "string" && value.length === 36 &&
  /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value);
const normalTab = (value) => value?.incognito === false &&
  value.discarded === false && value.frozen !== true;
const mandatoryPermissions = new Set(["webRequest", "webNavigation", "activeTab"]);
const terminalStates = new Set(["unavailable", "finalized"]);
const RUN_MS = 300_000;
const SEAL_MS = 5_000;
const CHILD_LIMIT = 127;
const BIND_ATTEMPTS = 2;
const BIND_MS = 5_000;
const BIND_CANCELLED = Symbol();
const failureStages = new Set([
  "inert-continuity", "inert-port", "commit-transition", "permission-unavailable",
  "root-unqualified", "tab-activation", "popup-closed", "duplicate-command",
  "navigation-unconfirmed", "document-unqualified", "deadline", "cancelled",
  "tab-removed", "tab-replaced", "tab-discarded", "navigation-error", "history-change", "fragment-change",
]);

function sameScope(left, right) {
  return Array.isArray(left) && Array.isArray(right) && left.length === right.length &&
    left.every(x => right.some(y => x.scheme === y.scheme && x.host === y.host));
}

function scopeFromPatterns(patterns) {
  if (!Array.isArray(patterns) || patterns.length > MAX_HOSTS) return null;
  const hosts = [];
  const seen = new Set();
  for (const pattern of patterns) {
    if (typeof pattern !== "string" || pattern.length > 264 || seen.has(pattern)) return null;
    const parts = /^(https?):\/\/([^/]+)\/\*$/.exec(pattern);
    if (!parts || normalizeHostname(parts[2]) !== parts[2] || pattern !== parts[0]) return null;
    hosts.push({ scheme: parts[1], host: parts[2] });
    seen.add(pattern);
  }
  return hosts;
}

function frameIsCurrent(value, frameType) {
  return value?.frameType === frameType && value.errorOccurred === false &&
    value.documentLifecycle === "active" && isDocumentId(value.documentId);
}

function frameProjection(value, frame) {
  return { frame, document: value.documentId, lifecycle: value.documentLifecycle };
}

function hasFreshTransition(event, transitions) {
  return event.documentLifecycle === "active" && isDocumentId(event.documentId) &&
    transitions.includes(event.transitionType) &&
    Array.isArray(event.transitionQualifiers) && event.transitionQualifiers.length === 0;
}

const commandFields = {
  status: [], stop: [],
  "import-ticket": [], "save-import": ["operation", "json"], "clear-selection": [],
  cancel: [], discard: [], "current-receipt": [], save: ["operation"], "list-saved": [],
  "refresh-saved": [], "read-saved": ["id"], "prepare-delete": ["id"],
  "cancel-delete": ["id", "operation"], delete: ["id", "operation", "confirmed"],
};
const recordId = value => typeof value === "string" && value.length === 32 && /^[0-9a-f]{32}$/u.test(value);
const sessionHandle = value => value === null || uuid(value);
const exactKeys = (message, keys) => Object.keys(message).length === keys.length &&
  keys.every(key => Object.hasOwn(message, key));
function validCommand(message) {
  if (!message || typeof message !== "object" || Array.isArray(message) ||
      typeof message.type !== "string" || !Object.hasOwn(commandFields, message.type)) return false;
  if (message.type === "status") return exactKeys(message, ["type"]);
  if (!exactKeys(message, ["type", "epoch", "session", ...commandFields[message.type]]) ||
      !uuid(message.epoch) || !sessionHandle(message.session)) return false;
  return (!commandFields[message.type].includes("id") || recordId(message.id)) &&
    (!commandFields[message.type].includes("operation") || uuid(message.operation)) &&
    (!commandFields[message.type].includes("json") ||
      (typeof message.json === "string" && message.json.length <= 65536)) &&
    (!commandFields[message.type].includes("confirmed") || typeof message.confirmed === "boolean");
}

export function createChromeCaptureAdapter(api, timers = globalThis, receipts) {
  const core = createCaptureCore({ selectedTab: true });
  const epoch = globalThis.crypto.randomUUID();
  const popup = api.runtime.getURL("popup.html");
  let permissionRevision = 0;
  let bindingGeneration = 0;
  let binding = null;
  let registrationFailed = false;
  let startedGeneration = -1;
  let sampleFailure = null;
  let reconciliationScheduled = false;
  let reconciliation = null;
  let bootReady = false;
  let ctx = null;

  // The pair has one owner for the lifetime of this worker. Membership checks
  // establish structural consistency only. Native delivery still needs testing.
  const requestListener = event => { controlled.request(event, false); request(event, false); };
  const redirectListener = event => { controlled.request(event, true); request(event, true); };
  const listeners = [
    [api.webRequest.onBeforeRequest, requestListener],
    [api.webRequest.onBeforeRedirect, redirectListener],
  ];

  function invalidateBinding() {
    binding = null;
    bindingGeneration++;
    sampleFailure = null;
    reconciliation?.cancel();
  }

  function clearListeners() {
    for (const [event, callback] of listeners) {
      try { event.removeListener(callback); } catch {}
    }
  }

  function registerPair(replace) {
    if (registrationFailed) return false;
    try {
      if (replace) {
        for (const [event, callback] of listeners) event.removeListener(callback);
        if (listeners.some(([event, callback]) => event.hasListener(callback))) throw new Error();
      }
      for (const [event, callback] of listeners) event.addListener(callback, httpRequests);
      if (!listeners.every(([event, callback]) => event.hasListener(callback))) throw new Error();
      return true;
    } catch {
      // A partial swap has uncertain ownership. Never attempt another swap in
      // this worker, even if best-effort cleanup appears to succeed.
      registrationFailed = true;
      invalidateBinding();
      clearListeners();
      return false;
    }
  }

  function currentBinding(run, hosts = run?.listenerBinding?.hosts) {
    return Boolean(binding && run?.listenerBinding === binding && binding.epoch === epoch &&
      binding.revision === permissionRevision && binding.generation === bindingGeneration &&
      sameScope(binding.hosts, hosts) && !registrationFailed);
  }

  function canReconcile(generation) {
    return generation === bindingGeneration && !registrationFailed && !ctx && core.status().state === "idle";
  }

  async function reconcile(generation, recovery = false) {
    if (!canReconcile(generation) || (!recovery && startedGeneration === generation)) return;
    startedGeneration = generation;
    const deadline = now() + BIND_MS;
    let cancel;
    const cancelled = new Promise(resolve => { cancel = () => resolve(BIND_CANCELLED); });
    const operation = reconciliation = { cancel };
    const timer = timers.setTimeout(cancel, BIND_MS);
    const sample = () => Promise.race([permissionSample(), cancelled]);
    const acceptSample = (hosts, revision) => {
      if (!canReconcile(generation) || revision !== permissionRevision) return false;
      // The timer also releases hung operations. The monotonic clock governs
      // acceptance when a sample resumes before a delayed timer task runs.
      if (hosts && hosts !== BIND_CANCELLED && now() < deadline) return true;
      sampleFailure = recovery ? "retry-spent" : "retry-available";
      return false;
    };
    try {
      for (let attempt = 0; attempt < BIND_ATTEMPTS; attempt++) {
        const revision = permissionRevision;
        const hosts = await sample();
        if (!acceptSample(hosts, revision)) return;
        // Empty grants allow idle boot without opening admission.
        // A swap is synchronous and only occurs with no capture context.
        if (hosts.length && !registerPair(true)) return;
        const confirmed = await sample();
        if (!acceptSample(confirmed, revision)) return;
        if (!sameScope(hosts, confirmed)) continue;
        if (!bootReady) {
          core.dispatch({ type: "boot", hosts });
          bootReady = true;
        }
        if (hosts.length) {
          binding = Object.freeze({ epoch, revision, generation,
            hosts: Object.freeze(hosts.map(host => Object.freeze({ ...host }))) });
        }
        sampleFailure = null;
        return;
      }
      if (canReconcile(generation)) sampleFailure = recovery ? "retry-spent" : "retry-available";
    } catch {
      // Unexpected errors leave admission closed. No error text crosses the adapter boundary.
    } finally {
      timers.clearTimeout(timer);
      if (reconciliation === operation) reconciliation = null;
    }
  }

  function scheduleReconciliation() {
    if (reconciliationScheduled || registrationFailed || ctx || core.status().state !== "idle") return;
    reconciliationScheduled = true;
    queueMicrotask(() => {
      reconciliationScheduled = false;
      void reconcile(bindingGeneration);
    });
  }

  async function permissionSample() {
    const revision = permissionRevision;
    try {
      const snapshot = await api.permissions.getAll();
      const permissions = snapshot?.permissions;
      if (!Array.isArray(permissions) || new Set(permissions).size !== permissions.length ||
          ![...mandatoryPermissions].every(permission => permissions.includes(permission)) ||
          !permissions.every(permission => mandatoryPermissions.has(permission) || permission === "scripting")) return null;
      // Chrome's Permissions shape makes origins optional. Its absence grants
      // no host access and can only establish an idle, unbound boot.
      const origins = snapshot && !Object.hasOwn(snapshot, "origins") ? [] : snapshot?.origins;
      const hosts = scopeFromPatterns(origins);
      if (hosts === null) return null;
      const covered = hosts.length === 0 || await api.permissions.contains({ origins: [...origins] });
      return revision === permissionRevision && covered === true ? hosts : null;
    } catch {
      return null;
    }
  }

  let review = null;
  let reviewRevision = 0;
  let starting = false;

  function status(extra = {}) {
    const state = core.status().state;
    return Object.freeze({
      state, epoch, session: ctx?.id ?? null, scope: ctx?.patterns ?? [],
      listenerReady: Boolean(binding && !registrationFailed),
      ...(state === "unavailable" && { failureStage: ctx?.failureStage ?? "capture-interrupted" }),
      ...(state === "unavailable" && { diagnostic: handoffEvents(ctx) }),
      ...extra,
    });
  }

  function send(run, type, fields = {}) {
    return core.dispatch({ ...fields, type, handle: run.handle });
  }
  function now() { return (timers.performance ?? globalThis.performance).now(); }
  function live(run, states) {
    if (ctx === run && run.deadline && now() >= run.deadline &&
        states.includes(core.status().state)) fail(run, "deadline");
    return ctx === run && states.includes(core.status().state);
  }
  function arm(run, duration) {
    timers.clearTimeout(run.timer);
    run.deadline = now() + duration;
    const revision = ++run.timerRevision;
    run.timer = timers.setTimeout(() => {
      if (ctx === run && revision === run.timerRevision &&
          ["permission-preparation", "ready", "active", "sealing"].includes(core.status().state)) {
        fail(run, "deadline");
      }
    }, duration);
  }
  function clear(run) {
    timers.clearTimeout(run.timer);
    run.timerRevision++;
    run.deadline = null;
    run.children.clear();
    run.tab = null;
    run.document = null;
  }
  function progress(run) {
    const state = core.status().state;
    if (state === "unavailable" && !run.failureStage) {
      run.failureStage = "capture-interrupted";
      recordHandoffEvent(run, "failed");
    }
    if (terminalStates.has(state)) {
      clear(run);
      if (run.resolveSeal) {
        const resolve = run.resolveSeal;
        run.resolveSeal = null;
        resolve(stopProjection(run));
      }
    }
    return status();
  }
  function fail(run, stage = "capture-interrupted") {
    if (ctx !== run || terminalStates.has(core.status().state)) return status();
    run.failureStage = failureStages.has(stage) ? stage : "capture-interrupted";
    recordHandoffEvent(run, run.failureStage);
    recordHandoffEvent(run, "failed");
    send(run, "interrupted");
    return progress(run);
  }
  function bound(run, hosts) {
    if (currentBinding(run, hosts)) return true;
    if (binding && binding === run.listenerBinding) invalidateBinding();
    return false;
  }
  function scopeSubset(patterns, hosts) {
    const wanted = scopeFromPatterns(patterns);
    return wanted && hosts && wanted.every(x => hosts.some(y => x.scheme === y.scheme && x.host === y.host))
      ? wanted : null;
  }
  // Detection needs only the action-visible tab origin. Document qualification
  // is a separate prerequisite for Start. Browser IDs stay in the worker.
  async function selectedTab() {
    try {
      const tabs = await api.tabs.query({ active: true, lastFocusedWindow: true });
      if (!Array.isArray(tabs) || tabs.length !== 1) return { detection: "tab-access" };
      const tab = tabs[0];
      if (!tabNumber(tab?.id) || !normalTab(tab) || typeof tab.url !== "string" || !tab.url) {
        return { detection: "tab-access" };
      }
      const origin = requestOrigin(tab.url);
      return origin ? { tab: tab.id, origin } : { detection: "unsupported" };
    } catch { return { detection: "tab-access" }; }
  }

  // Browser objects are reduced here. No page URL or document identifier is
  // returned to the popup or retained in a receipt.
  async function sampleSelected() {
    try {
      const tab = await selectedTab();
      if (!tab.origin) return null;
      const document = await api.webNavigation.getFrame({ tabId: tab.tab, frameId: 0 }).then(frame =>
        frameIsCurrent(frame, "outermost_frame") && frame.parentFrameId === -1 &&
        requestOrigin(frame.url) === tab.origin ? frame.documentId : null);
      const again = await selectedTab();
      if (!document || again.tab !== tab.tab || again.origin !== tab.origin) return null;
      const confirmed = await api.webNavigation.getFrame({ tabId: tab.tab, frameId: 0 }).then(frame =>
        frameIsCurrent(frame, "outermost_frame") && frame.parentFrameId === -1 &&
        requestOrigin(frame.url) === tab.origin && frame.documentId === document);
      return confirmed ? { tab: tab.tab, origin: tab.origin, document } : null;
    } catch { return null; }
  }
  async function bounded(operation) {
    let timer;
    const deadline = now() + BIND_MS;
    try {
      const result = await Promise.race([operation, new Promise(resolve => {
        timer = timers.setTimeout(() => resolve(null), BIND_MS);
      })]);
      return now() < deadline ? result : null;
    } catch { return null; }
    finally { timers.clearTimeout(timer); }
  }
  async function detect(expectedOrigin) {
    if (ctx || starting) return status();
    if (sampleFailure === "retry-available" && !reconciliation && !registrationFailed) {
      sampleFailure = "retry-spent";
      void reconcile(bindingGeneration, true);
    }
    const revision = ++reviewRevision;
    review = null;
    const selected = await bounded(selectedTab());
    if (revision !== reviewRevision || ctx || starting) return status({ reason: "stale-command" });
    if (!selected?.origin) return status({ detection: selected?.detection ?? "tab-access" });
    if (expectedOrigin && selected.origin !== expectedOrigin) return status({ detection: "mismatch" });
    review = { ...selected, token: globalThis.crypto.randomUUID(), expires: now() + RUN_MS };
    return status({ detection: "detected", origin: selected.origin, review: review.token });
  }
  async function qualifySelected(token) {
    const approved = review, revision = reviewRevision;
    if (!approved || approved.token !== token || ctx || starting || now() >= approved.expires) {
      return status({ qualification: "document-unqualified" });
    }
    const selected = await bounded(sampleSelected());
    if (review !== approved || revision !== reviewRevision || ctx || starting || now() >= approved.expires ||
        !selected || selected.tab !== approved.tab || selected.origin !== approved.origin ||
        (approved.document && approved.document !== selected.document)) {
      return status({ qualification: "document-unqualified" });
    }
    approved.document = selected.document;
    return status({ qualification: "qualified" });
  }
  async function startSelected(message) {
    if (controlled.busy() || ctx || starting || !review || !isDocumentId(review.document) || review.token !== message.review || now() >= review.expires ||
        reconciliation || reconciliationScheduled || !binding || registrationFailed) {
      return status({ reason: "review-required" });
    }
    const approved = review;
    const wanted = scopeFromPatterns(message.patterns);
    if (!wanted?.length || !wanted.some(x => x.scheme + "://" + x.host === approved.origin)) {
      return status({ reason: "unsupported-target" });
    }
    starting = true;
    const revision = reviewRevision, permissions = permissionRevision, generation = bindingGeneration;
    const ownedBinding = binding;
    try {
      const samples = await bounded((async () => {
        const hosts = await permissionSample();
        if (!starting || review !== approved || revision !== reviewRevision ||
            permissions !== permissionRevision || binding !== ownedBinding) return null;
        return [await sampleSelected(), hosts];
      })());
      if (!samples || review !== approved || revision !== reviewRevision || permissions !== permissionRevision ||
          generation !== bindingGeneration || binding !== ownedBinding || now() >= approved.expires) {
        return status({ reason: "review-required" });
      }
      const [selected, hosts] = samples;
      if (!selected || selected.tab !== approved.tab || selected.document !== approved.document ||
          selected.origin !== approved.origin) return status({ reason: "review-required" });
      const scope = scopeSubset(message.patterns, hosts);
      if (!scope || !sameScope(hosts, ownedBinding.hosts)) {
        if (binding === ownedBinding) invalidateBinding();
        scheduleReconciliation();
        return status({ reason: "permission-unavailable" });
      }
      const target = scope.find(x => x.scheme + "://" + x.host === approved.origin);
      const prepared = core.dispatch({ type: "prepare", mode: "standalone", hosts: scope, target });
      if (!prepared.handle) return status({ reason: "invalid-state" });
      const run = ctx = {
        id: globalThis.crypto.randomUUID(), handle: prepared.handle, patterns: [...message.patterns],
        origin: approved.origin, tab: approved.tab, document: approved.document,
        listenerBinding: ownedBinding, children: new Map(), timerRevision: 0,
      };
      recordHandoffEvent(run, "prepared");
      recordHandoffEvent(run, "start-requested");
      review = null;
      reviewRevision++;
      send(run, "verify-permissions", { hosts: scope });
      if (core.status().state !== "ready") return fail(run, "permission-unavailable");
      // No asynchronous gap between the final fenced sample and admission.
      send(run, "selected-start", { tab: selected.tab, document: selected.document,
        lifecycle: "active", origin: selected.origin });
      if (core.status().state !== "active") return fail(run, "root-unqualified");
      recordHandoffEvent(run, "start-accepted");
      recordHandoffEvent(run, "admission-open");
      arm(run, RUN_MS);
      return status();
    } finally { starting = false; }
  }
  function noticed(change) {
    permissionRevision++;
    invalidateBinding();
    if (ctx && !terminalStates.has(core.status().state)) fail(ctx, "permission-unavailable");
    scheduleReconciliation();
  }
  function selected(details) {
    const run = ctx;
    return run && run.tab !== null && details.tabId === run.tab &&
      live(run, ["active", "sealing"]) ? run : null;
  }
  function invalidateReview(tab) {
    if (!review || review.tab === tab) { review = null; reviewRevision++; }
  }
  function invalidate(tab, stage) {
    invalidateReview(tab);
    const run = selected({ tabId: tab });
    if (run) fail(run, stage);
  }
  function navigationStart(event) {
    if (event.frameId === 0) {
      invalidate(event.tabId, "navigation-unconfirmed");
      return;
    }
    const run = selected(event);
    if (!run || !live(run, ["active"])) return;
    if (!positiveFrame(event.frameId) || run.children.has(event.frameId) || run.children.size >= CHILD_LIMIT) {
      fail(run); return;
    }
    send(run, "navigation-start", { tab: run.tab, frame: event.frameId });
    if (!live(run, ["active"])) { progress(run); return; }
    run.children.set(event.frameId, { origin: requestOrigin(event.url), commit: null });
  }
  function navigationCommit(event) {
    if (event.frameId === 0) { invalidate(event.tabId, "root-unqualified"); return; }
    const run = selected(event);
    if (!run || !live(run, ["active"])) return;
    const operation = run.children.get(event.frameId);
    if (!operation) return;
    if (!operation.origin) { run.children.delete(event.frameId); return; }
    if (operation.commit || !hasFreshTransition(event, ["auto_subframe", "manual_subframe"]) ||
        event.frameType !== "sub_frame" || !tabNumber(event.parentFrameId) ||
        !isDocumentId(event.parentDocumentId) || requestOrigin(event.url) !== operation.origin) {
      fail(run); return;
    }
    const document = event.documentId, frame = event.frameId, tab = run.tab;
    const parentFrame = event.parentFrameId, parentDocument = event.parentDocumentId;
    operation.commit = document;
    void bounded(api.webNavigation.getFrame({ tabId: tab, frameId: frame })).then(current => {
      if (!live(run, ["active"]) || run.children.get(frame) !== operation) return;
      run.children.delete(frame);
      if (!frameIsCurrent(current, "sub_frame") || current.documentId !== document ||
          current.parentFrameId !== parentFrame || current.parentDocumentId !== parentDocument ||
          requestOrigin(current.url) !== operation.origin) { fail(run); return; }
      send(run, "qualify-child", { tab, frame, document, lifecycle: current.documentLifecycle,
        fresh: true, origin: operation.origin, parentFrame, parentDocument });
      progress(run);
    });
  }
  function request(details, redirect) {
    const run = selected(details);
    if (!run || !live(run, ["active"])) return;
    if (!currentBinding(run)) { fail(run, "permission-unavailable"); return; }
    // The core reduces URLs immediately and checks tab, document, initiator and scope.
    const fields = {
      tabId: details.tabId, frameId: details.frameId, frameType: details.frameType,
      parentFrameId: details.parentFrameId, documentId: details.documentId,
      documentLifecycle: details.documentLifecycle, initiator: details.initiator, type: details.type,
      method: details.method, requestId: details.requestId, timeStamp: details.timeStamp,
      get url() { return details.url; }, get redirectUrl() { return details.redirectUrl; },
    };
    if (redirect) core.requestRedirect(run.handle, fields);
    else core.requestStart(run.handle, fields);
    progress(run);
  }
  function stopProjection(run) {
    const result = send(run, "stop");
    const receipt = result.attempts && receipts ? receipts.terminal(run.id, result) : undefined;
    return status({ ...(result.reason && { reason: result.reason }), ...(receipt && { receipt }),
      ...(result.attempts && !receipts && { observation: result }) });
  }
  async function finalize(run, seal) {
    const tab = run.tab;
    const samples = await bounded(Promise.all([
      permissionSample(), api.tabs.get(tab), api.webNavigation.getFrame({ tabId: tab, frameId: 0 }),
    ]));
    if (!live(run, ["sealing"])) return;
    const [hosts, current, frame] = samples ?? [];
    if (!bound(run, hosts) || current?.id !== tab || !normalTab(current) ||
        !frameIsCurrent(frame, "outermost_frame") || frame.parentFrameId !== -1 ||
        requestOrigin(frame.url) !== run.origin) { fail(run, "root-unqualified"); return; }
    const scope = scopeSubset(run.patterns, hosts);
    send(run, "publish", { seal, hosts: scope, tab, ...frameProjection(frame, 0), origin: requestOrigin(frame.url) });
    progress(run);
  }
  function stop(run) {
    const result = send(run, "stop");
    if (result.state !== "sealing") { progress(run); return stopProjection(run); }
    if (!run.sealing) {
      arm(run, SEAL_MS);
      run.sealing = new Promise(resolve => { run.resolveSeal = resolve; });
      void finalize(run, result.handle).catch(() => fail(run));
    }
    return run.sealing;
  }
  function command(message) {
    if (ctx?.deadline && now() >= ctx.deadline &&
        ["permission-preparation", "ready", "active", "sealing"].includes(core.status().state)) {
      fail(ctx, "deadline");
    }
    if (message?.type === "detect") {
      if (exactKeys(message, ["type"])) return detect();
      if (exactKeys(message, ["type", "expectedOrigin"]) && typeof message.expectedOrigin === "string" &&
          requestOrigin(message.expectedOrigin) === message.expectedOrigin) return detect(message.expectedOrigin);
      return status({ reason: "invalid-command" });
    }
    if (message?.type === "qualify-selected") {
      if (!exactKeys(message, ["type", "epoch", "review"]) || !uuid(message.epoch) || !uuid(message.review)) {
        return status({ reason: "invalid-command" });
      }
      return message.epoch === epoch ? qualifySelected(message.review) : status({ reason: "stale-command" });
    }
    if (message?.type === "start-selected") {
      if (!exactKeys(message, ["type", "epoch", "review", "patterns"]) || !uuid(message.epoch) ||
          !uuid(message.review) || !scopeFromPatterns(message.patterns)?.length) {
        return status({ reason: "invalid-command" });
      }
      return message.epoch === epoch ? startSelected(message) : status({ reason: "stale-command" });
    }
    if (!validCommand(message)) return status({ reason: "invalid-command" });
    if (message.type === "status") return status();
    if (message.epoch !== epoch) return status({ reason: "stale-command" });
    const run = ctx;
    const reply = receipts?.handle(message, run?.id);
    if (reply !== undefined) return reply;
    if (!run || message.session !== run.id) return status({ reason: "stale-command" });
    if (message.type === "stop") return stop(run);
    if (message.type === "cancel" && !terminalStates.has(core.status().state)) {
      send(run, "cancel"); run.failureStage = "cancelled"; return progress(run);
    }
    if (message.type === "discard" && terminalStates.has(core.status().state)) {
      receipts?.discard(); send(run, "discard"); ctx = null; review = null; reviewRevision++;
      if (!binding) { invalidateBinding(); scheduleReconciliation(); }
      return status();
    }
    return status();
  }
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (!message || sender?.id !== api.runtime.id || sender.url !== popup ||
        sender.tab !== undefined || (sender.frameId !== undefined && sender.frameId !== 0) ||
        (sender.documentLifecycle !== undefined && sender.documentLifecycle !== "active")) return false;
    try { Promise.resolve(command(message)).then(respond, () => respond(status({ reason: "operation-failed" }))); }
    catch { respond(status({ reason: "operation-failed" })); }
    return true;
  });
  // The old controlled handoff stays gated until the separate controller is qualified.
  api.runtime.onConnect.addListener(port => port.disconnect());
  api.permissions.onAdded.addListener(() => noticed("added"));
  api.permissions.onRemoved.addListener(() => noticed("removed"));
  api.tabs.onRemoved.addListener(id => invalidate(id, "tab-removed"));
  api.tabs.onReplaced.addListener((added, removed) => {
    invalidate(removed, "tab-replaced"); invalidate(added, "tab-replaced");
  });
  api.tabs.onUpdated.addListener((id, change) => {
    if (change.discarded === true || change.frozen === true) invalidate(id, "tab-discarded");
  });
  api.tabs.onActivated.addListener(info => {
    if (review && review.tab !== info.tabId) { review = null; reviewRevision++; }
  });
  api.webNavigation.onBeforeNavigate.addListener(navigationStart);
  api.webNavigation.onCommitted.addListener(navigationCommit);
  api.webNavigation.onErrorOccurred.addListener(e => { if (e.frameId === 0) invalidate(e.tabId, "navigation-error"); });
  api.webNavigation.onHistoryStateUpdated.addListener(e => { if (e.frameId === 0) invalidate(e.tabId, "history-change"); });
  api.webNavigation.onReferenceFragmentUpdated.addListener(e => { if (e.frameId === 0) invalidate(e.tabId, "fragment-change"); });
  const controlled = createControlledController(api, timers, receipts, { epoch,
    available: () => !ctx && !starting && Boolean(binding) && !registrationFailed,
    samplePermissions: permissionSample });
  registerPair(false);
  const ready = reconcile(bindingGeneration);
  return Object.freeze({ ready });
}
