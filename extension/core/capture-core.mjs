import { consentFixture, normalizeHostname } from "./domain-policy.mjs";
import { fixtureResources } from "./fixture-resources.mjs";
import { MAX_ATTEMPTS, MAX_HOSTS } from "./receipt-parser.mjs";

const [fixtureDocument] = fixtureResources;
const fixtureSlots = fixtureResources.slice(1);
const requestTypes = new Set(["image", "script", "stylesheet", "font", "media", "object", "xmlhttprequest"]);
const MAX_LINEAGE = 128;
const invalidators = new Set([
  "history-change", "fragment-change", "tab-removed", "tab-replaced", "tab-discarded",
  "document-lifecycle", "navigation-error", "redirect-ambiguous",
]);
const liveStates = new Set([
  "accepted-start", "inert-tab-created", "inert-document", "navigation-authorized",
  "document-qualification", "active", "sealing",
]);
const validStamp = (stamp) => Number.isFinite(stamp) && stamp >= 0;
const tabId = (id) => Number.isSafeInteger(id) && id >= 0;
// Chrome exposes extension document IDs as opaque 128-bit hexadecimal tokens.
export const isDocumentId = (id) => typeof id === "string" &&
  /^[a-f\d]{32}$/i.test(id) && !/^0{32}$/u.test(id);
const documentId = isDocumentId;
const requestId = (id) => typeof id === "string" && /^\d{1,20}$/.test(id);
const originOf = ({ scheme, host }) => scheme + "://" + host;
const resourceUrl = (resource) => originOf(resource) + resource.route;

function readScope(hosts) {
  if (!Array.isArray(hosts) || hosts.length > MAX_HOSTS) return null;
  const set = new Set();
  for (const entry of hosts) {
    if (!entry || !["http", "https"].includes(entry.scheme) || !entry.host ||
        entry.host.length > 253 || normalizeHostname(entry.host) !== entry.host) return null;
    const origin = originOf(entry);
    if (set.has(origin)) return null;
    set.add(origin);
  }
  return set;
}

function exactScope(left, right) {
  return right !== null && left.size === right.size && [...left].every((origin) => right.has(origin));
}

export function requestOrigin(raw) {
  if (typeof raw !== "string" || raw.length > 8192) return null;
  try {
    const url = new URL(raw);
    if (url.username || url.password || url.port || !["http:", "https:"].includes(url.protocol) ||
        normalizeHostname(url.hostname) !== url.hostname) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function scopeProjection(origins) {
  return Object.freeze([...origins].sort().map((origin) => {
    const [scheme, host] = origin.split("://");
    return Object.freeze({ scheme, host });
  }));
}

function frameMatches(candidate, frame, expectedId) {
  return candidate.lifecycle === "active" && candidate.frame === frame &&
    documentId(candidate.document) && candidate.document === expectedId;
}

function opaqueHandle() {
  return Object.freeze(Object.create(null));
}

/**
 * One volatile worker epoch. Only trusted, synchronous adapter code calls dispatch and requestStart.
 * Handles and returned navigation effects are worker-local capabilities, never extension messages.
 * Permission and frame samples carry exact observed facts from the guarded adapter, not UI assertions.
 */
export function createCaptureCore({ selectedTab = false } = {}) {
  let state = "idle";
  let bootScope = null;
  let renewalRequired = false;
  let run = null;
  let terminal = null;
  let sealing = null;

  function status() {
    return Object.freeze({ state });
  }

  function fail(reason) {
    state = "unavailable";
    terminal = Object.freeze({ state, reason });
    run = { handle: run.handle };
    sealing = null;
    return terminal;
  }

  function prepare(event) {
    if (state !== "idle" || bootScope === null) return status();
    if (renewalRequired) {
      state = "renewal-required";
      return status();
    }
    const origins = readScope(event.hosts);
    const target = readScope([event.target]);
    if (!origins?.size || !target || !["standalone", "controlled"].includes(event.mode)) return status();
    const [origin] = target;
    if (!origins.has(origin)) return status();
    const fixtureOrigin = originOf(fixtureDocument);
    const fixtureScope = new Set(consentFixture.hosts.map((host) => consentFixture.scopeScheme + "://" + host));
    if (event.mode === "controlled" && (origin !== fixtureOrigin || !exactScope(origins, fixtureScope))) {
      return status();
    }
    const handle = opaqueHandle();
    run = {
      handle, origins, origin, mode: event.mode, selected: selectedTab && event.mode === "standalone",
      tab: null, inert: null, opening: null,
      root: null, descendants: new Map(), admitted: new Map(), attempts: [],
      slots: new Set(), phase: event.mode === "controlled" ? "baseline" : "observation",
    };
    state = "permission-preparation";
    return Object.freeze({ state, handle });
  }

  function notice(change) {
    if (change === "unrelated") return status();
    // Unknown changes cannot exclude an addition. A snapshot in this epoch cannot clear this latch.
    if (!selectedTab && change !== "removed") renewalRequired = true;
    if (state === "permission-preparation" || state === "ready" || liveStates.has(state)) {
      return fail("permission-changed");
    }
    return status();
  }

  function dispatch(event) {
    if (event.type === "boot" && state === "idle" && bootScope === null) {
      // A null sample leaves the worker closed. An empty exact sample permits preparation only.
      bootScope = readScope(event.hosts);
      return status();
    }
    if (event.type === "prepare") return prepare(event);
    if (event.type === "permission-notice") return notice(event.change);
    if (!run || event.handle !== run.handle) return status();

    if (state === "unavailable" || state === "finalized") {
      if (event.type === "stop") return terminal;
      if (event.type === "discard") {
        run = terminal = null;
        state = renewalRequired ? "renewal-required" : "idle";
      }
      return status();
    }
    if (event.type === "cancel") return fail("cancelled");
    if (event.type === "interrupted") return fail("worker-interrupted");
    if (event.expectedState === state) {
      if (event.type === "expire") return fail("expired");
      if (event.type === "operation-failed") return fail("operation-failed");
    }
    if (invalidators.has(event.type) && run.tab !== null && event.tab === run.tab) {
      return fail(event.type);
    }

    switch (event.type) {
      case "verify-permissions": {
        if (state !== "permission-preparation") break;
        if (!exactScope(run.origins, readScope(event.hosts))) return fail("permission-unavailable");
        if (!run.selected && [...run.origins].some((origin) => !bootScope.has(origin))) {
          run = null;
          renewalRequired = true;
          state = "renewal-required";
          break;
        }
        state = "ready";
        break;
      }
      case "start":
        if (state === "ready" && !run.selected) state = "accepted-start";
        break;
      case "selected-start":
        if (state !== "ready" || !run.selected) break;
        if (!tabId(event.tab) || !documentId(event.document) || event.lifecycle !== "active" ||
            event.origin !== run.origin) return fail("root-unqualified");
        run.tab = event.tab;
        run.root = event.document;
        state = "active";
        break;
      case "tab-created":
        if (state !== "accepted-start") break;
        if (!tabId(event.tab) || event.fresh !== true || event.normal !== true || event.noOpener !== true) {
          return fail("tab-unqualified");
        }
        run.tab = event.tab;
        state = "inert-tab-created";
        break;
      case "inert-established":
        if (state !== "inert-tab-created" || event.tab !== run.tab) break;
        if (!frameMatches(event, 0, event.document) || event.packagedInert !== true) {
          return fail("inert-unqualified");
        }
        run.inert = event.document;
        state = "inert-document";
        break;
      case "authorize-navigation": {
        if (state !== "inert-document") break;
        const url = run.mode === "controlled"
          ? resourceUrl(fixtureDocument) + "#pr-initial-" + globalThis.crypto.randomUUID()
          : run.origin;
        run.opening = { url, began: false, initial: null, commit: null, verified: false };
        state = "navigation-authorized";
        // This legacy contract remains for offline comparisons. Selected-tab
        // standalone runs enter through selected-start and cannot navigate.
        return Object.freeze(run.mode === "controlled"
          ? { state, tab: run.tab, navigateTo: url } : { state, tab: run.tab });
      }
      case "navigation-issued":
        if (state === "navigation-authorized" && event.tab === run.tab) state = "document-qualification";
        break;
      case "navigation-start":
        if (run.tab !== null && event.tab === run.tab) return navigationStart(event);
        break;
      case "root-commit":
        if (run.tab !== null && event.tab === run.tab) return rootCommit(event);
        break;
      case "verify-root":
        if (state !== "document-qualification" || event.tab !== run.tab || !run.opening.commit) break;
        if (!frameMatches(event, 0, run.opening.commit) || event.url !== run.opening.url ||
            event.navigationAccepted !== true || (run.mode === "standalone" && event.popupQualified !== true)) {
          return fail("root-unqualified");
        }
        run.opening.verified = true;
        return openIfQualified();
      case "qualify-child":
        if (state === "active" && event.tab === run.tab) return qualifyChild(event);
        break;
      case "begin-post":
        if (state !== "active" || run.mode !== "controlled" || event.tab !== run.tab) break;
        if (run.phase !== "baseline" || event.qualifiedChoice !== true ||
            !frameMatches(event, 0, run.root) || !run.slots.has("baseline-neutral") ||
            !["accept", "reject"].includes(event.choice)) return fail("fixture-choice");
        run.choice = event.choice;
        run.phase = "post";
        break;
      case "close-post":
        if (state !== "active" || run.mode !== "controlled" || event.tab !== run.tab) break;
        if (run.phase !== "post" || event.windowElapsed !== true ||
            !frameMatches(event, 0, run.root)) return fail("fixture-window");
        run.phase = "post-closed";
        break;
      case "stop":
        if (state === "sealing") return sealing;
        if (!liveStates.has(state)) break;
        if (state !== "active") {
          return fail(run.mode === "controlled" && run.opening && !run.opening.initial
            ? "fixture-start-missing" : "document-unqualified");
        }
        // Close admission before the adapter can begin final permission/document sampling.
        state = "sealing";
        Object.freeze(run.attempts);
        if ([...run.admitted.values()].some((entry) => entry.redirect?.pending)) {
          return fail("redirect-ambiguous");
        }
        if (run.mode === "controlled") {
          const expected = run.choice === "accept" ? 5 : 4;
          if (run.phase !== "post-closed" || run.attempts.length !== expected) return fail("fixture-oracle");
        }
        sealing = Object.freeze({ state, handle: opaqueHandle() });
        break;
      case "publish":
        if (state !== "sealing" || event.seal !== sealing.handle) break;
        if (!exactScope(run.origins, readScope(event.hosts))) return fail("permission-unavailable");
        if (event.tab !== run.tab || !frameMatches(event, 0, run.root) ||
            event.origin !== run.origin) return fail("root-unqualified");
        state = "finalized";
        terminal = Object.freeze({
          state, mode: run.mode, scope: scopeProjection(run.origins),
          coverage: run.mode === "controlled" ? "fixture" : "limited",
          origin: run.origin, choice: run.choice ?? null, attempts: run.attempts,
        });
        run = { handle: run.handle };
        sealing = null;
        return terminal;
      default:
        break;
    }
    return event.type === "stop" && state === "sealing" ? sealing : status();
  }

  function navigationStart(event) {
    if (event.frame !== 0) {
      if ((state === "active" || state === "sealing") && run.descendants.has(event.frame)) {
        return fail("child-replaced");
      }
      return status();
    }
    if (state !== "document-qualification" || run.opening.began || event.url !== run.opening.url) {
      return fail("competing-navigation");
    }
    run.opening.began = true;
    return status();
  }

  function rootCommit(event) {
    if (state !== "document-qualification" || !run.opening.began || run.opening.commit ||
        !frameMatches(event, 0, event.document) || event.document === run.inert ||
        event.url !== run.opening.url || event.fresh !== true || event.redirected !== false) {
      return fail("root-unqualified");
    }
    run.opening.commit = event.document;
    return status();
  }

  function openIfQualified() {
    const { verified, initial, commit } = run.opening;
    if (!verified || (run.mode === "controlled" && !initial)) return status();
    run.root = commit;
    if (run.mode === "controlled") {
      admit(initial, originOf(fixtureDocument), "baseline", {});
      run.slots.add(fixtureDocument.id);
    }
    run.opening = null;
    state = "active";
    return status();
  }

  function qualifyChild(event) {
    if (run.mode !== "standalone" || event.frame <= 0 || !Number.isSafeInteger(event.frame)) return status();
    const parent = event.parentFrame === 0
      ? { document: run.root } : run.descendants.get(event.parentFrame);
    if (!parent) return status();
    if (parent.document !== event.parentDocument || run.descendants.has(event.frame) ||
        !frameMatches(event, event.frame, event.document) || event.fresh !== true ||
        event.document === run.inert || event.document === run.root ||
        [...run.descendants.values()].some((child) => child.document === event.document)) {
      return fail("child-unqualified");
    }
    if (!run.origins.has(event.origin)) return status();
    if (run.descendants.size >= MAX_LINEAGE - 1) return fail("lineage-capacity");
    run.descendants.set(event.frame, { document: event.document, origin: event.origin });
    return status();
  }

  function admit(id, origin, phase, entry) {
    if (run.attempts.length === MAX_ATTEMPTS) return fail("observation-capacity");
    const [scheme, host] = origin.split("://");
    run.admitted.set(id, entry);
    run.attempts.push(Object.freeze({ phase, scheme, host }));
    return status();
  }

  function requestStart(handle, details) {
    if ((state !== "active" && state !== "document-qualification") ||
        handle !== run.handle || details.tabId !== run.tab) return status();

    if (details.type === "main_frame") {
      if (run.mode !== "controlled") return status();
      if (state !== "document-qualification" || run.opening.initial ||
          details.frameId !== 0 || details.frameType !== "outermost_frame" || details.parentFrameId !== -1 ||
          details.url !== run.opening.url ||
          details.method !== fixtureDocument.method || !requestId(details.requestId) ||
          details.initiatorMatchesExtension !== true || details.documentId !== undefined) {
        return fail("fixture-start-ambiguous");
      }
      run.opening.initial = details.requestId;
      return openIfQualified();
    }
    if (state !== "active" || !requestTypes.has(details.type)) return status();
    const owner = details.frameId === 0
      ? { document: run.root, origin: run.origin } : run.descendants.get(details.frameId);
    if (!owner || details.documentId !== owner.document || details.initiator !== owner.origin) return status();
    if (details.documentLifecycle !== "active") return fail("document-lifecycle");

    const origin = requestOrigin(details.url);
    if (!run.origins.has(origin)) return run.admitted.has(details.requestId) ? fail("redirect-ambiguous") : status();
    if (!requestId(details.requestId)) return fail("request-identity");
    if (run.mode === "controlled") {
      if (run.phase === "post-closed") return status();
      const slot = fixtureSlots.find((resource) => resource.phase === run.phase &&
        resource.method === details.method && resourceUrl(resource) === details.url);
      if (!slot || details.type !== "image" || (slot.id === "post-tracker" && run.choice !== "accept") ||
          run.slots.has(slot.id) || run.admitted.has(details.requestId)) return fail("fixture-slot");
      run.slots.add(slot.id);
    }
    const ownerKey = [details.frameId, owner.document, details.type].join("|");
    const stamp = details.timeStamp;
    if (!validStamp(stamp)) return fail("request-identity");
    const entry = run.admitted.get(details.requestId);
    if (!entry) return admit(details.requestId, origin, run.phase, { ownerKey, origin, stamp, redirect: null });
    if (ownerKey !== entry.ownerKey) return fail("redirect-ambiguous");
    // The native event stamp distinguishes callbacks within one request stream.
    // It is never compared to Start, Stop, navigation events or a worker clock.
    if (stamp === entry.stamp && origin === entry.origin && !entry.redirect?.pending) return status();
    const redirect = entry.redirect;
    if (!redirect?.pending || redirect.target !== origin || stamp <= redirect.stamp) {
      return fail("redirect-ambiguous");
    }
    redirect.pending = false;
    return admit(details.requestId, origin, run.phase, { ownerKey, origin, stamp, redirect });
  }

  function requestRedirect(handle, details) {
    if ((state !== "active" && state !== "document-qualification") ||
        handle !== run.handle || details.tabId !== run.tab) return status();
    if (details.type === "main_frame") return fail("redirect-ambiguous");
    if (state !== "active") return status();
    const entry = run.admitted.get(details.requestId);
    if (!entry) return status();
    const owner = details.frameId === 0
      ? { document: run.root, origin: run.origin } : run.descendants.get(details.frameId);
    const ownerKey = [details.frameId, details.documentId, details.type].join("|");
    const stamp = details.timeStamp;
    if (run.mode === "controlled" || !owner || owner.document !== details.documentId ||
        owner.origin !== details.initiator || ownerKey !== entry.ownerKey ||
        details.documentLifecycle !== "active" || !validStamp(stamp)) return fail("redirect-ambiguous");
    const origin = requestOrigin(details.url);
    const target = requestOrigin(details.redirectUrl);
    const last = entry.redirect;
    if (last?.stamp === stamp && last.source === origin && last.target === target) return status();
    if (last?.pending || origin !== entry.origin || !run.origins.has(target) || stamp <= entry.stamp) {
      return fail("redirect-ambiguous");
    }
    entry.redirect = { source: origin, target, stamp, pending: true };
    return status();
  }

  return Object.freeze({ dispatch, requestStart, requestRedirect, status });
}
