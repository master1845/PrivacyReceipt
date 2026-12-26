import { createControlledSession, exactFixtureScope, fixtureDocument, fixturePatterns,
  fixtureResourceId, navigateFixture } from "./controlled-session.mjs";
import { isDocumentId } from "./capture-core.mjs";

const uuid = value => typeof value === "string" && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/iu.test(value);
const tabId = n => Number.isSafeInteger(n) && n >= 0;
const exact = (obj, keys) => obj && typeof obj === "object" && !Array.isArray(obj) &&
  Object.keys(obj).length === keys.length && keys.every(key => Object.hasOwn(obj, key));
const finite = n => Number.isFinite(n) && n >= 0;
const bounds = a => Array.isArray(a) && a.length === 2 && a.every(finite) && a[0] <= a[1];
function intersect(a, b) {
  if (!a || !b) return null;
  const low = Math.max(a[0], b[0]), high = Math.min(a[1], b[1]);
  return low <= high ? [low, high] : null;
}
function clockOffset(before, after, sample) {
  if (!bounds(sample) || !finite(before) || !finite(after) || after < before) return null;
  const result = [before - sample[1] - 1, after - sample[0] + 1];
  return result[1] - result[0] <= 1000 ? result : null;
}
const confirmationKeys = ["freshNormalUnusedSignedOut", "sameDeviceLocale", "sameCookieCacheSettings",
  "sameEnabledExtensions", "sameNetwork", "sameStartingPage", "interaction"];
function confirmation(value) {
  return exact(value, confirmationKeys) && confirmationKeys.slice(0, -1).every(key =>
    value[key] === true || value[key] === false || value[key] === null) &&
    ["default", "unconfirmed"].includes(value.interaction);
}
const normal = tab => tab?.incognito === false && tab.discarded === false && tab.frozen !== true;
const currentFrame = frame => frame?.frameType === "outermost_frame" && frame.errorOccurred === false &&
  frame.documentLifecycle === "active" && frame.parentFrameId === -1 && isDocumentId(frame.documentId);
const extensionVersion = value => typeof value === "string" && /^\d+(?:\.\d+){0,3}$/u.test(value) ? value : null;
const PREPARATION_MS = 15000;
const stages = ["permission-readiness", "tab-creation", "initial-document-qualification",
  "navigation-initiation", "navigation-confirmation", "fixture-document-qualification", "bridge-installation"];
const failureStage = (code, fallback) => ({
  "permission-unavailable": "permission-readiness", "version-unavailable": "permission-readiness",
  "navigation-initiation": "navigation-initiation",
  "tab-unqualified": fallback, "navigation": "navigation-confirmation", "initial-request": "navigation-confirmation",
  "document-unqualified": "fixture-document-qualification", "bridge-unavailable": "bridge-installation",
})[code] ?? fallback;

export function createControlledController(api, timers, receipts, { epoch, available, samplePermissions, getVersions }) {
  const controllerUrl = api.runtime.getURL("controlled.html");
  const extensionOrigin = api.runtime.getURL("").replace(/\/$/u, "");
  const now = () => (timers.performance ?? globalThis.performance).now();
  let run = null;
  const busy = () => Boolean(run);
  const status = (extra = {}) => {
    const value = run?.state === "unavailable" ? { state: "unavailable", failure: run.failure, canStop: false } :
      run?.session?.status() ?? { state: run?.state ?? "idle", failure: run?.failure ?? null, canStop: false };
    const stage = run?.failureStage ?? (value.state === "unavailable" && !run?.prepared ?
      failureStage(value.failure, run?.stage) : null);
    if (value.state === "unavailable") timers.clearTimeout(run?.preparationTimer);
    return { epoch, run: run?.id ?? null, ...value,
      ...(run?.session && { ready: Boolean(value.ready && run.prepared), canStop: Boolean(value.canStop && run.prepared) }),
      ...(value.state === "unavailable" && stage && { preparationFailure: stage }), ...extra };
  };
  function advance(owner, stage) {
    if (stages.indexOf(stage) > stages.indexOf(owner.stage)) owner.stage = stage;
  }
  function fail(owner, code) {
    if (run !== owner) return status();
    if (owner.state === "unavailable") return status();
    if (owner.session?.status().state === "finalized" && code !== "receipt-unavailable") return status();
    if (owner.session?.status().state === "unavailable") code = owner.session.status().failure;
    owner.failure = code;
    owner.failureStage = owner.prepared ? null : code === "preparation-timeout" && owner.bridgeInstalled && !owner.readyAccepted
      ? "ready-marker" : failureStage(code, owner.stage);
    owner.state = "unavailable";
    owner.session?.fail(code);
    timers.clearTimeout(owner.timer);
    timers.clearTimeout(owner.preparationTimer);
    return status();
  }
  function withinPreparation(owner) {
    if (run !== owner || owner.state === "unavailable") return false;
    if (!owner.prepared && now() >= owner.preparationDeadline) {
      fail(owner, "preparation-timeout"); return false;
    }
    return true;
  }
  function completePreparation(owner) {
    if (owner.bridgeInstalled && owner.readyAccepted && withinPreparation(owner)) {
      owner.prepared = true;
      timers.clearTimeout(owner.preparationTimer);
    }
  }
  async function bounded(promise) {
    let timer;
    const deadline = now() + 5000;
    try {
      const value = await Promise.race([promise, new Promise(resolve => {
        timer = timers.setTimeout(() => resolve(null), 5000);
      })]);
      return now() < deadline ? value : null;
    } catch { return null; }
    finally { timers.clearTimeout(timer); }
  }
  async function permissionOK() {
    try {
      const [hosts, scripting] = await Promise.all([
        samplePermissions(), api.permissions.contains({ permissions: ["scripting"], origins: [...fixturePatterns] }),
      ]);
      return exactFixtureScope(hosts) && scripting === true;
    } catch { return false; }
  }
  function versions() {
    if (getVersions) return getVersions();
    const match = /(?:Chrome|Chromium)\/(\d+(?:\.\d+){0,3})/u.exec(globalThis.navigator?.userAgent ?? "");
    return { chrome: extensionVersion(match?.[1]), extension: extensionVersion(api.runtime.getManifest().version),
      versionSource: "observed" };
  }
  async function idleReadiness() {
    const possible = !run && available();
    const permitted = possible && await bounded(permissionOK());
    return status({ canStart: Boolean(permitted && !run && available()) });
  }
  // Tab URL fields are permission-sensitive. The committed frame is the source
  // of document identity, and may be unavailable immediately after create().
  async function initialDocument(owner) {
    const deadline = now() + 5000;
    while (run === owner && owner.state === "preparing" && now() < deadline) {
      const [frame, tab] = await bounded(Promise.all([
        api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 }), api.tabs.get(owner.tab),
      ])) ?? [];
      if (run !== owner || owner.state !== "preparing" || !normal(tab) || tab.id !== owner.tab ||
          (tab.pendingUrl && tab.pendingUrl !== "about:blank")) return null;
      if (currentFrame(frame) && frame.url === "about:blank") return frame.documentId;
      await new Promise(resolve => timers.setTimeout(resolve, 50));
    }
    return null;
  }
  async function start(confirm) {
    if (run || !available()) return status({ reason: "capture-busy" });
    const owner = run = { id: globalThis.crypto.randomUUID(), state: "preparing", stage: "permission-readiness",
      preparationDeadline: now() + PREPARATION_MS, tab: null, injecting: false };
    owner.preparationTimer = timers.setTimeout(() => {
      if (!owner.prepared) fail(owner, "preparation-timeout");
    }, PREPARATION_MS);
    const allowed = await bounded(permissionOK());
    if (!withinPreparation(owner) || owner.state !== "preparing") return status();
    if (!allowed) return fail(owner, "permission-unavailable");
    const environment = versions();
    if (!environment.chrome || !environment.extension) return fail(owner, "version-unavailable");
    advance(owner, "tab-creation");
    const created = await bounded(Promise.resolve().then(() => api.tabs.create({ url: "about:blank", active: true })));
    if (!created || !tabId(created.id) || !normal(created) || created.openerTabId !== undefined) {
      return fail(owner, "tab-unqualified");
    }
    if (!withinPreparation(owner) || owner.state !== "preparing") {
      const frame = await bounded(api.webNavigation.getFrame({ tabId: created.id, frameId: 0 }));
      if (currentFrame(frame) && frame.url === "about:blank") await bounded(api.tabs.remove(created.id));
      return status();
    }
    owner.tab = created.id;
    advance(owner, "initial-document-qualification");
    const blankDocument = await bounded(initialDocument(owner));
    if (!withinPreparation(owner) || owner.state !== "preparing") return status();
    if (!blankDocument) return fail(owner, "tab-unqualified");
    owner.blankDocument = blankDocument;
    advance(owner, "permission-readiness");
    if (!(await bounded(permissionOK())) || !available()) return fail(owner, "permission-unavailable");
    const [blank, tab] = await bounded(Promise.resolve().then(() => Promise.all([
      api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 }), api.tabs.get(owner.tab),
    ]))) ?? [];
    if (!withinPreparation(owner) || owner.state !== "preparing") return status();
    if (!currentFrame(blank) || blank.url !== "about:blank" || blank.documentId !== blankDocument ||
        !normal(tab) || tab.id !== owner.tab || (tab.pendingUrl && tab.pendingUrl !== "about:blank")) {
      return fail(owner, "tab-unqualified");
    }
    owner.session = createControlledSession({ now, tab: owner.tab, blankDocument,
      extensionOrigin, confirm: Object.freeze({ ...confirm }), versions: environment });
    owner.state = "navigating";
    owner.timer = timers.setTimeout(() => fail(owner, "deadline"), 300000);
    // The session gate is open before the fixed browser navigation is issued.
    owner.issued = now();
    advance(owner, "navigation-initiation");
    const updated = await bounded(Promise.resolve().then(() => navigateFixture(api, owner.tab)));
    if (run !== owner || !updated || updated.id !== owner.tab) return fail(owner, "navigation-initiation");
    advance(owner, "navigation-confirmation");
    return status();
  }
  function maybeInject(owner) {
    const identity = owner.session?.identity();
    if (run !== owner || identity?.state !== "active" || owner.injecting || !identity.document) return;
    owner.injecting = true;
    void (async () => {
      advance(owner, "fixture-document-qualification");
      const frame = await bounded(api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 }));
      if (!withinPreparation(owner) || owner.session.identity().state !== "active") return;
      if (!currentFrame(frame) || frame.documentId !== identity.document || !fixtureDocument(frame.url)) {
        return fail(owner, "document-unqualified");
      }
      if (!(await bounded(permissionOK())) || !available()) return fail(owner, "permission-unavailable");
      if (!withinPreparation(owner) || owner.session.identity().state !== "active") return;
      advance(owner, "bridge-installation");
      const before = now();
      const result = await bounded(api.scripting.executeScript({
        target: { tabId: owner.tab, documentIds: [identity.document] },
        files: ["core/controlled-bridge.js"], world: "ISOLATED",
      }));
      if (run !== owner || owner.session.identity().state !== "active") return;
      if (!Array.isArray(result) || result.length !== 1 || result[0].frameId !== 0 ||
          result[0].documentId !== identity.document || result[0].result?.kind !== "sample") {
        fail(owner, "bridge-unavailable"); return;
      }
      owner.documentOffset = clockOffset(before, now(), result[0].result.at);
      if (!owner.documentOffset) fail(owner, "clock-uncertain");
      else { owner.bridgeInstalled = true; completePreparation(owner); }
    })().catch(() => fail(owner, "bridge-unavailable"));
  }
  function request(details, redirect = false) {
    const owner = run;
    if (!owner?.session || details.tabId !== owner.tab ||
        !["navigating", "active"].includes(owner.session.status().state)) return;
    if (redirect) { fail(owner, "redirect-ambiguous"); return; }
    const stamp = details.timeStamp;
    if (!Number.isFinite(stamp) || !finite(owner.issued)) { fail(owner, "clock-uncertain"); return; }
    if (details.type === "main_frame" && !owner.requestOffset) {
      const observed = now();
      const offset = [owner.issued - stamp - 1, observed - stamp + 1];
      if (offset[1] - offset[0] > 1000 || observed < owner.issued) {
        fail(owner, "clock-uncertain"); return;
      }
      owner.requestOffset = offset;
    }
    const resource = fixtureResourceId(details.url);
    // The packaged fixture emits post-choice assets only after the worker
    // acknowledges the manual marker. Intersect that causal bound with the
    // independently mapped browser timestamp.
    const post = ["acknowledgement", "post-neutral", "post-tracker"].includes(resource);
    const lower = post && owner.choiceAccepted !== undefined ? Math.max(owner.issued, owner.choiceAccepted) : owner.issued;
    const occurrence = owner.requestOffset ? [Math.max(lower, stamp + owner.requestOffset[0]),
      Math.min(now(), stamp + owner.requestOffset[1])] : null;
    if (!bounds(occurrence)) { fail(owner, "clock-uncertain"); return; }
    const initiator = details.initiator === extensionOrigin ? extensionOrigin :
      details.initiator === "http://fixture.test" ? "http://fixture.test" : null;
    owner.session.request({ tab: details.tabId, frame: details.frameId, outer: details.frameType === "outermost_frame",
      parent: details.parentFrameId, document: details.documentId, active: details.documentLifecycle === "active",
      type: details.type, method: details.method, id: details.requestId, resource, initiator, occurrence });
    maybeInject(owner);
  }
  function before(event) {
    const owner = run;
    if (owner?.state === "preparing" && event.tabId === owner.tab && event.frameId === 0) {
      if (event.url !== "about:blank") fail(owner, "tab-unqualified");
      return;
    }
    if (!owner?.session || event.tabId !== owner.tab || event.frameId !== 0) return;
    owner.session.navigation({ kind: "begin", tab: event.tabId, frame: 0, fixture: fixtureDocument(event.url) });
    maybeInject(owner);
  }
  function committed(event) {
    const owner = run;
    if (owner?.state === "preparing" && event.tabId === owner.tab && event.frameId === 0) {
      if (event.url !== "about:blank") fail(owner, "tab-unqualified");
      return;
    }
    if (!owner?.session || event.tabId !== owner.tab || event.frameId !== 0) return;
    // A queued commit for the already sampled initial document can arrive late.
    if (owner.session.identity().state === "navigating" && event.url === "about:blank" &&
        event.documentId === owner.blankDocument && event.documentLifecycle === "active" &&
        event.frameType === "outermost_frame") return;
    advance(owner, "fixture-document-qualification");
    const identity = event.documentId;
    const facts = event.documentLifecycle === "active" && event.frameType === "outermost_frame" &&
      ["link", "typed"].includes(event.transitionType) && Array.isArray(event.transitionQualifiers) &&
      event.transitionQualifiers.length === 0 && fixtureDocument(event.url);
    if (!facts || !isDocumentId(identity)) { fail(owner, "document-unqualified"); return; }
    void bounded(api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 })).then(frame => {
      if (run !== owner || !owner.session) return;
      if (!currentFrame(frame) || frame.documentId !== identity || !fixtureDocument(frame.url)) {
        fail(owner, "document-unqualified"); return;
      }
      owner.session.navigation({ kind: "commit", tab: owner.tab, frame: 0, fixture: true,
        active: true, outer: true, fresh: true, document: identity });
      maybeInject(owner);
    });
  }
  function marker(message, sender) {
    const owner = run, identity = owner?.session?.identity();
    if (!owner || !identity || sender.tab?.id !== owner.tab || sender.frameId !== 0 ||
        sender.documentId !== identity.document || sender.documentLifecycle !== "active" ||
        !fixtureDocument(sender.url)) return { accepted: false };
    if (!owner.prepared && !withinPreparation(owner)) return { accepted: false };
    if (message.kind === "choice" && !owner.prepared) {
      fail(owner, "bridge-unavailable"); return { accepted: false };
    }
    const keys = message.kind === "ready" ? ["type", "kind", "at", "nav"] :
      ["type", "kind", "choice", "ready", "nav", "at"];
    if (!exact(message, keys)) { fail(owner, "marker"); return { accepted: false }; }
    let workerAt;
    if (message.kind === "choice") {
      if (!bounds(message.at) || !owner.documentOffset) { fail(owner, "clock-uncertain"); return { accepted: false }; }
      workerAt = [message.at[0] + owner.documentOffset[0], Math.min(now(), message.at[1] + owner.documentOffset[1])];
      if (!bounds(workerAt)) { fail(owner, "clock-uncertain"); return { accepted: false }; }
    }
    const result = owner.session.marker({ kind: message.kind, choice: message.choice, at: message.at, workerAt,
      ready: message.ready, nav: message.nav, tab: owner.tab, frame: 0, document: sender.documentId,
      active: true, fixture: true });
    if (message.kind === "ready" && result.ready && result.state === "active") {
      owner.readyAccepted = true;
      completePreparation(owner);
    }
    if (message.kind === "choice" && result.state === "active") owner.choiceAccepted = now();
    return { accepted: result.state === "active" };
  }
  async function stop(owner) {
    if (owner.sealing) return status();
    if (!owner.session?.status().canStop) return fail(owner, "early-stop");
    owner.sealing = true;
    // Freeze admission before asynchronous permission and document checks.
    owner.session.closeAdmission();
    const identity = owner.session.identity();
    const before = now();
    const checks = await bounded(Promise.all([permissionOK(), api.tabs.get(owner.tab),
      api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 }),
      api.scripting.executeScript({ target: { tabId: owner.tab, documentIds: [identity.document] },
        files: ["core/controlled-bridge.js"], world: "ISOLATED" })]));
    if (run !== owner || !owner.sealing) return status();
    const [permission, tab, frame, results] = checks ?? [];
    const sample = results?.[0];
    if (!permission || !normal(tab) || !currentFrame(frame) || !fixtureDocument(frame.url) ||
        frame.documentId !== identity.document || results?.length !== 1 || sample?.frameId !== 0 ||
        sample.documentId !== identity.document || sample.result?.kind !== "sample" || sample.result.complete !== true) {
      return fail(owner, "document-unqualified");
    }
    const resampledOffset = clockOffset(before, now(), sample.result.at);
    if (!intersect(owner.documentOffset, resampledOffset)) return fail(owner, "clock-uncertain");
    const result = owner.session.stop(sample.result.at);
    timers.clearTimeout(owner.timer);
    if (result.observation) {
      const receipt = receipts.terminal(owner.id, result.observation);
      if (receipt.kind !== "receipt-ready") return fail(owner, "receipt-unavailable");
    }
    return status();
  }
  async function discard(owner) {
    if (!["finalized", "unavailable"].includes(status().state)) return status({ reason: "capture-busy" });
    timers.clearTimeout(owner.timer);
    timers.clearTimeout(owner.preparationTimer);
    // Close only the still-qualified owned document, never a repurposed tab.
    if (tabId(owner.tab)) {
      const frame = await bounded(api.webNavigation.getFrame({ tabId: owner.tab, frameId: 0 }));
      if (run !== owner) return status();
      const doc = owner.session?.identity().document ?? owner.blankDocument;
      if (currentFrame(frame) && frame.documentId === doc &&
          (fixtureDocument(frame.url) || frame.url === "about:blank")) {
        await bounded(api.tabs.remove(owner.tab));
      }
    }
    if (run !== owner) return status();
    receipts.discard();
    run = null;
    return status();
  }
  function command(message) {
    if (exact(message, ["type"]) && message.type === "c-status") return idleReadiness();
    if (message?.epoch !== epoch) return status({ reason: "stale-command" });
    if (message.type === "c-start" && exact(message, ["type", "epoch", "confirm"]) && confirmation(message.confirm)) {
      return start(message.confirm);
    }
    if (!run || message.run !== run.id || !exact(message, message.type === "c-save" ?
      ["type", "epoch", "run", "operation"] : ["type", "epoch", "run"])) return status({ reason: "invalid-command" });
    if (message.type === "c-stop") return stop(run);
    if (message.type === "c-cancel") return fail(run, "cancelled");
    if (message.type === "c-discard") return discard(run);
    if (message.type === "c-receipt" && status().state === "finalized") {
      return receipts.handle({ type: "current-receipt", session: run.id }, run.id);
    }
    if (message.type === "c-save" && uuid(message.operation) && status().state === "finalized") {
      return receipts.handle({ type: "save", session: run.id, operation: message.operation }, run.id);
    }
    return status({ reason: "invalid-command" });
  }
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (!message || sender?.id !== api.runtime.id) return false;
    if (message.type === "controlled-marker") {
      respond(marker(message, sender)); return false;
    }
    if (sender.url !== controllerUrl || (sender.tab !== undefined && !normal(sender.tab)) ||
        (sender.frameId !== undefined && sender.frameId !== 0) ||
        (sender.documentLifecycle !== undefined && sender.documentLifecycle !== "active")) return false;
    try { Promise.resolve(command(message)).then(respond, () => respond(status({ reason: "operation-failed" }))); }
    catch { respond(status({ reason: "operation-failed" })); }
    return true;
  });
  api.webNavigation.onBeforeNavigate.addListener(before);
  api.webNavigation.onCommitted.addListener(committed);
  for (const event of [api.webNavigation.onErrorOccurred, api.webNavigation.onHistoryStateUpdated,
    api.webNavigation.onReferenceFragmentUpdated]) event.addListener(e => {
    if (run && e.tabId === run.tab && e.frameId === 0) fail(run, "navigation");
  });
  api.tabs.onRemoved.addListener(id => { if (run && id === run.tab) fail(run, "tab-ended"); });
  api.tabs.onReplaced.addListener((added, removed) => {
    if (run && (removed === run.tab || added === run.tab)) fail(run, "tab-ended");
  });
  api.tabs.onUpdated.addListener((id, change) => {
    if (run && id === run.tab && (change.discarded === true || change.frozen === true)) fail(run, "tab-ended");
  });
  for (const event of [api.permissions.onAdded, api.permissions.onRemoved]) {
    event.addListener(() => { if (run) fail(run, "permission-unavailable"); });
  }
  return Object.freeze({ busy, request });
}
