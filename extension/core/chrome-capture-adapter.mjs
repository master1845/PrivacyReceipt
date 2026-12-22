import { createCaptureCore, requestOrigin } from "./capture-core.mjs";
import { normalizeHostname } from "./domain-policy.mjs";
import { MAX_HOSTS } from "./receipt-parser.mjs";

const httpRequests = { urls: ["http://*/*", "https://*/*"] };
const tabNumber = (id) => Number.isSafeInteger(id) && id >= 0;
const positiveFrame = (id) => Number.isSafeInteger(id) && id > 0;
const uuid = (value) => typeof value === "string" && value.length === 36 &&
  /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value);
const normalTab = (value) => value?.incognito === false && value.openerTabId === undefined &&
  value.discarded === false && value.frozen !== true;
const mandatoryPermissions = new Set(["webRequest", "webNavigation"]);
const terminalStates = new Set(["unavailable", "finalized"]);
const PREPARE_MS = 15_000;
const OPEN_MS = 15_000;
const RUN_MS = 300_000;
const SEAL_MS = 5_000;
const CHILD_LIMIT = 127;
const BIND_ATTEMPTS = 2;
const BIND_MS = 5_000;
const BIND_CANCELLED = Symbol();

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
    value.documentLifecycle === "active" && uuid(value.documentId);
}

function frameProjection(value, frame) {
  return { frame, document: value.documentId, lifecycle: value.documentLifecycle };
}

function hasFreshTransition(event, transitions) {
  return event.documentLifecycle === "active" && uuid(event.documentId) &&
    transitions.includes(event.transitionType) &&
    Array.isArray(event.transitionQualifiers) && event.transitionQualifiers.length === 0;
}

const commandFields = {
  status: [], stop: [], renew: [],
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
  const core = createCaptureCore();
  const epoch = globalThis.crypto.randomUUID();
  const inertPage = api.runtime.getURL("capture-inert.html");
  const popup = api.runtime.getURL("popup.html");
  const extensionOrigin = api.runtime.getURL("").replace(/\/$/, "");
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
  const requestListener = event => request(event, false);
  const redirectListener = event => request(event, true);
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

  function boundScope(run, hosts) {
    if (currentBinding(run, hosts)) return true;
    if (binding && binding === run?.listenerBinding) invalidateBinding();
    return false;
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
        // Empty grants allow idle boot and the existing explicit renewal flow.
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

  function status(extra) {
    return Object.freeze({
      state: core.status().state, epoch, session: ctx?.id ?? null, scope: ctx?.patterns ?? [], ...extra,
    });
  }

  function send(run, type, data) {
    return core.dispatch({ ...data, type, handle: run.handle });
  }

  function now() {
    return (timers.performance ?? globalThis.performance).now();
  }

  function expireIfDue(run) {
    const state = core.status().state;
    if (ctx === run && run.deadline?.states.includes(state) && now() >= run.deadline.at) {
      send(run, "expire", { expectedState: state });
      progress(run);
    }
  }

  function live(run, states) {
    expireIfDue(run);
    return ctx === run && states.includes(core.status().state);
  }

  function releaseInert(run) {
    const candidate = run.candidate;
    run.candidate = null;
    run.bindWake?.();
    run.bindWake = null;
    run.confirm?.(false);
    run.confirm = null;
    run.inertUrl = null;
    candidate?.port.disconnect();
  }

  function clearTransient(run) {
    run.abort?.(null);
    run.abort = null;
    timers.clearTimeout(run.timer);
    run.timer = null;
    run.deadline = null;
    releaseInert(run);
    run.commit = null;
    run.tab = null;
    run.root = null;
    run.inertDocument = null;
    run.owner = null;
    run.revision++;
    run.children.clear();
  }

  function progress(run) {
    const state = core.status().state;
    if (state === "active" && !run.opened) {
      run.opened = true;
      run.commit = null;
      run.inertDocument = null;
      run.owner = null;
      arm(run, RUN_MS, "active");
    }
    if (run.resolvePreparation && state !== "permission-preparation") {
      const resolve = run.resolvePreparation;
      run.resolvePreparation = null;
      resolve(status());
    }
    if (terminalStates.has(state) || state === "renewal-required") {
      clearTransient(run);
      if (run.resolveSeal) {
        const resolve = run.resolveSeal;
        run.resolveSeal = null;
        resolve(stopProjection(run));
      }
    }
    return status();
  }

  function fail(run, stage) {
    if (ctx !== run) return status({ reason: "stale-command" });
    send(run, "operation-failed", { expectedState: core.status().state });
    return progress(run);
  }

  function arm(run, duration, states) {
    timers.clearTimeout(run.timer);
    const revision = ++run.deadlineRevision;
    run.deadline = { at: now() + duration, states: states.split(" ") };
    run.timer = timers.setTimeout(() => {
      const state = core.status().state;
      if (!live(run, states.split(" ")) || run.deadlineRevision !== revision) return;
      send(run, "expire", { expectedState: state });
      progress(run);
    }, duration);
  }

  async function permissionSample() {
    const revision = permissionRevision;
    try {
      const snapshot = await api.permissions.getAll();
      const permissions = snapshot?.permissions;
      if (!Array.isArray(permissions) || permissions.length !== mandatoryPermissions.size ||
          new Set(permissions).size !== mandatoryPermissions.size ||
          !permissions.every((permission) => mandatoryPermissions.has(permission))) return null;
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

  function noticed(change) {
    permissionRevision++;
    invalidateBinding();
    core.dispatch({ type: "permission-notice", change });
    if (ctx) {
      ctx.revision++;
      if (ctx.renewal) finishRenewal(ctx, ctx.renewal, "permission-changed");
      progress(ctx);
    }
    scheduleReconciliation();
  }

  // The inert port supplies a single candidate. Unrelated tab events allocate no ledger.
  function acceptInertPort(port) {
    const run = ctx;
    const sender = port.sender;
    if (!run || !live(run, ["accepted-start"]) || sender?.id !== api.runtime.id ||
        sender.url !== run.inertUrl || sender.frameId !== 0 || sender.documentLifecycle !== "active" ||
        !uuid(sender.documentId) || !normalTab(sender.tab) || !tabNumber(sender.tab.id)) {
      port.disconnect();
      return;
    }
    if (run.candidate) {
      port.disconnect();
      fail(run, "inert-continuity");
      return;
    }
    const candidate = run.candidate = { port, tab: sender.tab.id, document: sender.documentId };
    port.onDisconnect.addListener(() => {
      if (ctx === run && run.candidate === candidate) fail(run, "inert-continuity");
    });
    port.onMessage.addListener(message => {
      if (ctx !== run || run.candidate !== candidate || !run.confirm) return;
      if (message?.type !== "inert-confirmed" || Object.keys(message).length !== 1) {
        fail(run, "inert-port");
        return;
      }
      const confirm = run.confirm;
      run.confirm = null;
      confirm(true);
    });
    run.bindWake?.();
    run.bindWake = null;
    run.confirm?.(false);
    run.confirm = null;
  }

  function selected(details) {
    const run = ctx;
    if (run) expireIfDue(run);
    if (!run || terminalStates.has(core.status().state)) return null;
    return run.tab !== null && details.tabId === run.tab ? run : null;
  }

  function navigationStart(event) {
    const candidate = ctx?.candidate;
    if (candidate?.tab === event.tabId && ctx.tab === null) {
      ctx.revision++;
      if (event.frameId !== 0 || event.url !== ctx.inertUrl) fail(ctx, "inert-continuity");
      return;
    }
    const run = selected(event);
    if (!run) return;
    if (event.frameId === 0) {
      run.revision++;
      // Only the origin enters the core. The packaged popup checks the exact URL.
      send(run, "navigation-start", { tab: run.tab, frame: 0, url: requestOrigin(event.url) });
      progress(run);
      return;
    }
    if (!positiveFrame(event.frameId)) return fail(run);
    send(run, "navigation-start", { tab: run.tab, frame: event.frameId });
    if (!live(run, ["active"])) return progress(run);
    if (run.children.has(event.frameId) || run.children.size >= CHILD_LIMIT) return fail(run);
    run.children.set(event.frameId, { origin: requestOrigin(event.url), commit: null });
  }

  function navigationCommit(event) {
    const candidate = ctx?.candidate;
    if (candidate?.tab === event.tabId && ctx.tab === null) {
      ctx.revision++;
      if (event.frameId !== 0 || event.url !== ctx.inertUrl || event.documentId !== candidate.document) {
        fail(ctx, "inert-continuity");
      }
      return;
    }
    const run = selected(event);
    if (!run) return;
    if (event.frameId !== 0) {
      qualifyChild(run, event);
      return;
    }
    run.revision++;
    const fresh = event.frameType === "outermost_frame" && event.parentFrameId === -1 &&
      hasFreshTransition(event, ["link"]) && event.documentId !== run.inertDocument;
    if (!fresh) return fail(run, "commit-transition");
    send(run, "root-commit", {
      tab: run.tab, ...frameProjection(event, 0), url: requestOrigin(event.url), fresh,
      redirected: false,
    });
    if (live(run, ["document-qualification"])) run.commit = event.documentId;
    progress(run);
  }

  function qualifyChild(run, event) {
    if (!positiveFrame(event.frameId)) {
      fail(run);
      return;
    }
    const operation = run.children.get(event.frameId);
    if (!operation || !live(run, ["active"])) return;
    if (!operation.origin) {
      run.children.delete(event.frameId);
      return;
    }
    if (operation.commit || !hasFreshTransition(event, ["auto_subframe", "manual_subframe"]) ||
        event.frameType !== "sub_frame" || !tabNumber(event.parentFrameId) ||
        !uuid(event.parentDocumentId) || requestOrigin(event.url) !== operation.origin) {
      fail(run);
      return;
    }
    const document = event.documentId;
    const frame = event.frameId;
    const tab = run.tab;
    const parentFrame = event.parentFrameId;
    const parentDocument = event.parentDocumentId;
    operation.commit = document;
    Promise.resolve().then(() => live(run, ["active"]) && api.webNavigation.getFrame({ tabId: tab, frameId: frame }))
      .then((current) => {
        if (!live(run, ["active"]) || run.tab !== tab || run.children.get(frame) !== operation) return;
        run.children.delete(frame);
        if (!frameIsCurrent(current, "sub_frame") || current.documentId !== document ||
            current.parentFrameId !== parentFrame || current.parentDocumentId !== parentDocument ||
            requestOrigin(current.url) !== operation.origin) return fail(run);
        send(run, "qualify-child", {
          tab, frame, document, lifecycle: current.documentLifecycle, fresh: true, origin: operation.origin,
          parentFrame, parentDocument,
        });
        progress(run);
      }).catch(() => { if (live(run, ["active"])) fail(run); });
  }

  function invalidate(id, type) {
    if (ctx?.candidate?.tab === id && ctx.tab === null) return fail(ctx, "inert-continuity");
    const run = selected({ tabId: id });
    if (run) {
      run.revision++;
      send(run, type, { tab: id });
      progress(run);
    }
  }

  function request(details, redirect) {
    const run = selected(details);
    const state = core.status().state;
    if (!run || (state !== "active" && state !== "document-qualification")) return;
    if (!boundScope(run, run.listenerBinding?.hosts)) { fail(run); return; }
    // Hand off only on the same stack. The core gates IDs and reduces URL fields before mutating.
    const fields = {
      tabId: details.tabId, frameId: details.frameId, frameType: details.frameType,
      parentFrameId: details.parentFrameId, documentId: details.documentId,
      documentLifecycle: details.documentLifecycle, initiator: details.initiator, type: details.type,
      method: details.method, requestId: details.requestId, timeStamp: details.timeStamp,
      get url() { return details.url; },
      get redirectUrl() { return details.redirectUrl; },
      initiatorMatchesExtension: details.initiator === extensionOrigin,
    };
    if (redirect) core.requestRedirect(run.handle, fields);
    else core.requestStart(run.handle, fields);
    progress(run);
  }

  function prepare(message, owner) {
    // The production worker always supplies receipt commands. Its controlled
    // path stays unavailable pending native qualification and the reviewed bridge.
    if (message.mode !== "standalone") return status({ reason: "controlled-capture-unavailable" });
    const state = core.status().state;
    if (ctx || reconciliationScheduled || reconciliation || (state !== "idle" && state !== "renewal-required")) {
      return status({ reason: "invalid-state" });
    }
    const hosts = scopeFromPatterns(message.patterns);
    if (!hosts?.length) return status({ reason: "permission-unavailable" });
    const target = hosts.find(({ scheme, host }) => scheme + "://" + host === message.origin);
    if (!target) return status({ reason: "unsupported-target" });
    if (sampleFailure === "retry-available") {
      // One explicit Prepare can spend the recovery budget for this generation.
      // Status polling stays read-only, and no command is queued to create a run.
      sampleFailure = "retry-spent";
      void reconcile(bindingGeneration, true);
    }
    if (sampleFailure || !bootReady) return status({ reason: "invalid-state" });
    const result = core.dispatch({ type: "prepare", hosts, target, mode: message.mode });
    if (!result.handle && result.state !== "renewal-required") return status({ reason: result.reason ?? "unsupported-target" });
    const run = {
      id: globalThis.crypto.randomUUID(), handle: result.handle, patterns: [...message.patterns],
      tab: null, origin: message.origin, owner, listenerBinding: binding, candidate: null, revision: 0, children: new Map(), deadlineRevision: 0, timer: null,
    };
    run.aborted = new Promise(resolve => { run.abort = resolve; });
    ctx = run;
    if (result.state === "renewal-required") return status();
    arm(run, PREPARE_MS, "permission-preparation ready");
    const prepared = new Promise((resolve) => { run.resolvePreparation = resolve; });
    permissionSample().then((verified) => {
      if (!live(run, ["permission-preparation"])) return;
      const bound = boundScope(run, verified);
      send(run, "verify-permissions", { hosts: verified });
      if (core.status().state === "ready" && !bound) {
        fail(run, "permission-unavailable");
        return;
      }
      progress(run);
    }).catch(() => { if (live(run, ["permission-preparation"])) fail(run); });
    return prepared;
  }

  async function start(run) {
    if (!live(run, ["ready"]) || run.starting) return status({ reason: "invalid-state" });
    run.starting = true;
    try {
      const hosts = await Promise.race([permissionSample(), run.aborted]);
      if (!live(run, ["ready"])) return status({ reason: "stale-command" });
      const expected = scopeFromPatterns(run.patterns);
      if (!boundScope(run, hosts) || !sameScope(hosts, expected)) {
        return fail(run, "permission-unavailable");
      }
      send(run, "start");
      run.inertUrl = inertPage + "#" + run.id;
      arm(run, OPEN_MS, "accepted-start inert-tab-created inert-document navigation-authorized document-qualification");
      return status();
    } catch { return fail(run, "permission-unavailable"); }
    finally { run.starting = false; }
  }

  async function bindInert(run, document) {
    if (!live(run, ["accepted-start"]) || run.binding) return status({ reason: "invalid-state" });
    run.binding = true;
    try {
      if (!run.candidate) await new Promise(resolve => { run.bindWake = resolve; });
      if (!live(run, ["accepted-start"])) return status({ reason: "stale-command" });
      const candidate = run.candidate;
      if (!candidate || candidate.document !== document) return fail(run, "inert-continuity");
      const revision = run.revision, tab = candidate.tab;
      const samples = await Promise.race([Promise.all([
        api.tabs.get(tab), api.webNavigation.getFrame({ tabId: tab, frameId: 0 }),
      ]), run.aborted]);
      if (!samples) return status({ reason: "stale-command" });
      const [current, frame] = samples;
      if (!live(run, ["accepted-start"]) || run.candidate !== candidate || run.revision !== revision ||
          current?.id !== tab || !normalTab(current) || !frameIsCurrent(frame, "outermost_frame") ||
          frame.parentFrameId !== -1 || frame.documentId !== document || frame.url !== run.inertUrl) {
        return fail(run, "inert-continuity");
      }
      run.tab = tab;
      send(run, "tab-created", { tab, fresh: true, normal: true, noOpener: true });
      const confirmed = new Promise(resolve => { run.confirm = resolve; });
      candidate.port.postMessage({ type: "confirm-inert" });
      if (!await confirmed || !live(run, ["inert-tab-created"]) ||
          run.candidate !== candidate || run.revision !== revision) return fail(run, "inert-continuity");
      run.inertDocument = document;
      send(run, "inert-established", { tab, frame: 0, document, lifecycle: "active", packagedInert: true });
      releaseInert(run);
      return progress(run);
    } catch { return fail(run, "inert-continuity"); }
    finally { run.binding = false; run.confirm = null; }
  }

  async function armNavigation(run) {
    if (!live(run, ["inert-document"]) || run.arming) return status({ reason: "invalid-state" });
    run.arming = true;
    const revision = run.revision;
    try {
      const hosts = await Promise.race([permissionSample(), run.aborted]);
      const expected = scopeFromPatterns(run.patterns);
      if (!live(run, ["inert-document"]) || run.revision !== revision ||
          !boundScope(run, hosts) || !sameScope(hosts, expected)) {
        return fail(run, "permission-unavailable");
      }
      const effect = send(run, "authorize-navigation");
      if (effect.state !== "navigation-authorized" || effect.tab !== run.tab) return fail(run);
      send(run, "navigation-issued", { tab: run.tab });
      return progress(run);
    } catch { return fail(run); }
    finally { run.arming = false; }
  }

  // Reduce browser objects before returning to the handoff coordinator.
  async function qualificationSample(run, tab) {
    const [hosts, current, frame] = await Promise.all([
      permissionSample(), api.tabs.get(tab), api.webNavigation.getFrame({ tabId: tab, frameId: 0 }),
    ]);
    if (!live(run, ["document-qualification"])) return null;
    const expected = scopeFromPatterns(run.patterns);
    const valid = boundScope(run, hosts) && sameScope(hosts, expected) &&
      current?.id === tab && normalTab(current) && frameIsCurrent(frame, "outermost_frame") &&
      frame.parentFrameId === -1 && requestOrigin(frame.url) === run.origin;
    return valid ? frame.documentId : null;
  }

  async function qualify(run, document) {
    if (!live(run, ["document-qualification"]) || run.qualifying) return status({ reason: "invalid-state" });
    if (!run.commit || run.commit !== document) return fail(run, "root-unqualified");
    run.qualifying = true;
    const tab = run.tab, revision = run.revision;
    let activationTimer;
    try {
      const verified = await Promise.race([qualificationSample(run, tab), run.aborted]);
      if (verified !== document || !live(run, ["document-qualification"]) || run.tab !== tab ||
          run.revision !== revision || !currentBinding(run)) {
        return fail(run, "root-unqualified");
      }
      run.activating = true;
      const result = send(run, "verify-root", { tab, frame: 0, document, lifecycle: "active",
        url: run.origin, navigationAccepted: true, popupQualified: true });
      document = null;
      if (result.state !== "active") return fail(run, "root-unqualified");
      progress(run);
      const timeout = new Promise(resolve => { activationTimer = timers.setTimeout(() => resolve(null), SEAL_MS); });
      const activated = await Promise.race([api.tabs.update(tab, { active: true }), timeout, run.aborted]);
      if (!live(run, ["active"]) || !currentBinding(run) || activated?.id !== tab || !normalTab(activated)) {
        return fail(run, "tab-activation");
      }
      return status();
    } catch { return fail(run, "root-unqualified"); }
    finally {
      timers.clearTimeout(activationTimer);
      run.qualifying = false;
      run.activating = false;
    }
  }

  async function finalize(run, seal) {
    const tab = run.tab;
    try {
      const [hosts, frame, currentTab] = await Promise.all([
        permissionSample(), api.webNavigation.getFrame({ tabId: tab, frameId: 0 }), api.tabs.get(tab),
      ]);
      if (live(run, ["sealing"]) && run.tab === tab) {
        if (!boundScope(run, hosts) || !frameIsCurrent(frame, "outermost_frame") || frame.parentFrameId !== -1 ||
            currentTab?.id !== tab || !normalTab(currentTab)) fail(run);
        else send(run, "publish", {
          seal, hosts, tab, ...frameProjection(frame, 0), origin: requestOrigin(frame.url),
        });
      }
    } catch {
      if (live(run, ["sealing"])) fail(run);
    }
    if (ctx === run) progress(run);
  }

  function stopProjection(run) {
    const result = send(run, "stop");
    const receipt = result.attempts && receipts ? receipts.terminal(run.id, result) : undefined;
    return status({
      ...(result.reason && { reason: result.reason }),
      ...(receipt && { receipt }),
      ...(result.attempts && !receipts && { observation: result }),
    });
  }

  function stop(run) {
    if (run.activating) {
      send(run, "cancel");
      progress(run);
      return stopProjection(run);
    }
    const result = send(run, "stop");
    if (result.state !== "sealing") {
      progress(run);
      return stopProjection(run);
    }
    if (!run.sealing) {
      arm(run, SEAL_MS, "sealing");
      run.sealing = new Promise((resolve) => { run.resolveSeal = resolve; });
      void finalize(run, result.handle);
    }
    return run.sealing;
  }

  function finishRenewal(run, operation, reason) {
    if (run.renewal !== operation) return;
    timers.clearTimeout(operation.timer);
    if (reason) run.renewal = null;
    operation.resolve(status(reason && { reason }));
  }

  function renew(run) {
    if (!live(run, ["renewal-required"])) return status();
    if (run.renewal) return run.renewal.promise;
    const operation = {};
    operation.promise = new Promise((resolve) => { operation.resolve = resolve; });
    run.renewal = operation;
    operation.timer = timers.setTimeout(() => finishRenewal(run, operation, "expired"), SEAL_MS);
    permissionSample().then((hosts) => {
      if (!live(run, ["renewal-required"]) || run.renewal !== operation) return;
      const expected = new Set(run.patterns);
      if (hosts?.length !== expected.size ||
          !hosts.every(({ scheme, host }) => expected.has(scheme + "://" + host + "/*"))) {
        finishRenewal(run, operation, "permission-unavailable");
        return;
      }
      api.runtime.reload();
      finishRenewal(run, operation);
    }).catch(() => finishRenewal(run, operation, "permission-unavailable"));
    return operation.promise;
  }

  function command(message) {
    if (ctx) expireIfDue(ctx);
    if (!validCommand(message)) return status({ reason: "invalid-command" });
    if (message.type === "status") return status();
    if (message.epoch !== epoch) return status({ reason: "stale-command" });
    const run = ctx;
    const receiptReply = receipts?.handle(message, run?.id);
    if (receiptReply !== undefined) return receiptReply;
    if (!run || message.session !== run.id) return status({ reason: "stale-command" });
    if (message.type === "stop") return stop(run);
    if (message.type === "renew") return renew(run);
    if (message.type === "cancel" && !terminalStates.has(core.status().state) &&
        core.status().state !== "renewal-required") {
      send(run, "cancel");
      return progress(run);
    }
    if (message.type === "discard" && terminalStates.has(core.status().state)) {
      receipts?.discard();
      send(run, "discard");
      ctx = null;
      if (!binding) {
        invalidateBinding();
        scheduleReconciliation();
      }
      return status();
    }
    return status();
  }

  async function handoffCommand(port, message) {
    const shapes = { status: [], prepare: ["mode", "origin", "patterns"], start: [],
      "bind-inert": ["documentId"], "arm-navigation": [], qualify: ["documentId"], cancel: [] };
    if (!message || typeof message !== "object" || Array.isArray(message) ||
        typeof message.type !== "string" || !Object.hasOwn(shapes, message.type)) {
      return status({ reason: "invalid-command" });
    }
    if (message.type === "status") return exactKeys(message, ["type"]) ? status() : status({ reason: "invalid-command" });
    if (!exactKeys(message, ["type", "epoch", "session", ...shapes[message.type]]) ||
        !uuid(message.epoch) || (message.type === "prepare" ? message.session !== null : !uuid(message.session)) ||
        (["bind-inert", "qualify"].includes(message.type) && !uuid(message.documentId)) ||
        (message.type === "prepare" && (!["standalone", "controlled"].includes(message.mode) ||
          typeof message.origin !== "string" || message.origin.length > 261 || !scopeFromPatterns(message.patterns)?.length))) {
      return status({ reason: "invalid-command" });
    }
    if (message.epoch !== epoch) return status({ reason: "stale-command" });
    if (message.type === "prepare") {
      if (message.mode === "controlled") return status({ reason: "controlled-capture-unavailable" });
      if (message.session !== null || message.mode !== "standalone") return status({ reason: "invalid-command" });
      return prepare(message, port);
    }
    const run = ctx;
    if (!run || message.session !== run.id) return status({ reason: "stale-command" });
    if (message.type === "cancel") {
      if (!terminalStates.has(core.status().state) && core.status().state !== "renewal-required") {
        send(run, "cancel");
        return progress(run);
      }
      return status();
    }
    if (run.owner !== port) return status({ reason: "unauthorized" });
    if (["bind-inert", "qualify"].includes(message.type) && !uuid(message.documentId)) {
      return status({ reason: "invalid-command" });
    }
    if (message.type === "start") return start(run);
    if (message.type === "bind-inert") return bindInert(run, message.documentId);
    if (message.type === "arm-navigation") return armNavigation(run);
    if (message.type === "qualify") return qualify(run, message.documentId);
    return status({ reason: "invalid-command" });
  }

  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (!message || sender?.id !== api.runtime.id || sender.url !== popup ||
        sender.tab !== undefined || (sender.frameId !== undefined && sender.frameId !== 0) ||
        (sender.documentLifecycle !== undefined && sender.documentLifecycle !== "active")) return false;
    try {
      Promise.resolve(command(message)).then(respond, () => respond(status({ reason: "operation-failed" })));
    } catch {
      respond(status({ reason: "operation-failed" }));
    }
    return true;
  });
  api.runtime.onConnect.addListener(port => {
    if (port.name === "privacyreceipt-inert") return acceptInertPort(port);
    if (port.name !== "privacyreceipt-handoff") return port.disconnect();
    const sender = port.sender;
    if (sender?.id !== api.runtime.id || sender.url !== popup || sender.tab !== undefined ||
        (sender.frameId !== undefined && sender.frameId !== 0) ||
        (sender.documentLifecycle !== undefined && sender.documentLifecycle !== "active")) return port.disconnect();
    let closed = false, pending = false;
    port.onDisconnect.addListener(() => {
      closed = true;
      const run = ctx;
      if (run?.owner === port && !["active", "sealing", "finalized", "unavailable", "renewal-required"].includes(core.status().state)) {
        fail(run, "popup-closed");
      }
    });
    port.onMessage.addListener(message => {
      if (closed) return;
      if (pending) {
        if (ctx?.owner === port) fail(ctx, "duplicate-command");
        port.disconnect();
        return;
      }
      pending = true;
      Promise.resolve().then(() => closed ? null : handoffCommand(port, message)).then(result => {
        pending = false;
        if (!closed) port.postMessage(result);
      }).catch(() => {
        pending = false;
        if (ctx?.owner === port) fail(ctx);
        if (!closed) { try { port.postMessage(status({ reason: "operation-failed" })); } catch {} }
      });
    });
  });
  api.permissions.onAdded.addListener(() => noticed("added"));
  api.permissions.onRemoved.addListener(() => noticed("removed"));
  api.tabs.onRemoved.addListener((id) => invalidate(id, "tab-removed"));
  api.tabs.onReplaced.addListener((added, removed) => {
    invalidate(removed, "tab-replaced");
    invalidate(added, "tab-replaced");
  });
  api.tabs.onUpdated.addListener((id, change) => {
    if (change.discarded === true || change.frozen === true) invalidate(id, "tab-discarded");
  });
  api.webNavigation.onBeforeNavigate.addListener(navigationStart);
  api.webNavigation.onCommitted.addListener(navigationCommit);
  api.webNavigation.onErrorOccurred.addListener((event) => invalidate(event.tabId, "navigation-error"));
  api.webNavigation.onHistoryStateUpdated.addListener((event) => invalidate(event.tabId, "history-change"));
  api.webNavigation.onReferenceFragmentUpdated.addListener((event) => invalidate(event.tabId, "fragment-change"));
  // Register synchronously for MV3 wake, then establish the permission-bound
  // pair asynchronously. No capture can arm before the latter completes.
  registerPair(false);
  const ready = reconcile(bindingGeneration);
  return Object.freeze({ ready });
}
