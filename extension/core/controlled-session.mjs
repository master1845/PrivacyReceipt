import { consentFixture } from "./domain-policy.mjs";
import { fixtureResources } from "./fixture-resources.mjs";
import { CHOICE_WINDOW_MS, TIMING_TOLERANCE_MS } from "./receipt-parser.mjs";
import { isDocumentId } from "./capture-core.mjs";

export const fixtureHosts = Object.freeze([...consentFixture.hosts].sort().map(host =>
  Object.freeze({ scheme: consentFixture.scopeScheme, host })));
export const fixturePatterns = Object.freeze(fixtureHosts.map(({ scheme, host }) => scheme + "://" + host + "/*"));
const origin = "http://fixture.test";
const resourceAddress = resource => resource.scheme + "://" + resource.host + resource.route;

// Raw browser URLs are consumed synchronously and never retained by a session.
export function fixtureResourceId(raw) {
  return typeof raw === "string" ? fixtureResources.find(r => raw === resourceAddress(r))?.id ?? null : null;
}
export function navigateFixture(api, tab) {
  return api.tabs.update(tab, { url: resourceAddress(fixtureResources[0]) });
}
export function fixtureDocument(raw) { return fixtureResourceId(raw) === "document"; }
export function exactFixtureScope(hosts) {
  return Array.isArray(hosts) && hosts.length === fixtureHosts.length &&
    fixtureHosts.every(x => hosts.filter(y => x.scheme === y.scheme && x.host === y.host).length === 1);
}
const stamp = n => Number.isSafeInteger(n) && n >= 0 && n <= 300000;
const interval = a => Array.isArray(a) && a.length === 2 && a.every(stamp) && a[0] <= a[1];
const clockInterval = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite) &&
  a[0] >= 0 && a[0] <= a[1] && a[1] - a[0] <= TIMING_TOLERANCE_MS;
const delta = (a, b) => [Math.max(0, a[0] - b[1]), a[1] - b[0]];
const same = (a, b) => interval(a) && interval(b) && a[0] === b[0] && a[1] === b[1];

// All inputs are reduced browser facts or packaged-bridge markers. This session
// never accepts a URL, a user-provided choice, or an imported receipt.
export function createControlledSession({ now, tab, blankDocument, extensionOrigin, confirm, versions }) {
  let state = "navigating", failure = null, document = null, commit = null, initial = null;
  let began = false, ready = null, choice = null, chosen = null, deadline = null;
  let closed = false;
  const slots = new Map(), requests = new Set(), pending = [];
  const started = now();
  const events = [];
  function status() {
    return { state, failure, choice, canStop: state === "active" && deadline !== null &&
      now() >= deadline[1], ready: ready !== null };
  }
  function fail(reason) {
    if (state === "finalized" || state === "unavailable") return status();
    state = "unavailable"; failure = reason; closed = true;
    slots.clear(); requests.clear(); pending.length = 0; events.length = 0;
    return status();
  }
  function live() {
    if (now() - started >= 300000) fail("deadline");
    return state !== "unavailable" && state !== "finalized";
  }
  function activate() {
    if (initial && began && commit) {
      document = commit;
      if (document === blankDocument) return fail("document-unqualified");
      state = "active";
      slots.set("document", initial);
      requests.add(initial);
      events.push({ phase: "baseline", scheme: "http", host: "fixture.test" });
      for (const event of pending.splice(0)) {
        request(event);
        if (state === "unavailable") break;
      }
    }
    return status();
  }
  function navigation(e) {
    if (!live() || e.tab !== tab || e.frame !== 0) return status();
    if (e.kind === "begin" && state === "navigating" && !began && e.fixture === true) {
      began = true; return activate();
    }
    if (e.kind === "commit" && state === "navigating" && began && !commit &&
        e.fixture === true && e.active === true && e.outer === true && e.fresh === true &&
        isDocumentId(e.document) && e.document !== blankDocument) {
      commit = e.document; return activate();
    }
    return fail("navigation");
  }
  function request(e) {
    if (!live() || e.tab !== tab) return status();
    if (e.type === "main_frame") {
      if (state !== "navigating" || initial || e.frame !== 0 || e.outer !== true ||
          e.parent !== -1 || e.resource !== "document" || e.method !== "GET" ||
          e.initiator !== extensionOrigin || e.document !== undefined ||
          typeof e.id !== "string" || !/^\d{1,20}$/.test(e.id)) return fail("initial-request");
      initial = e.id; return activate();
    }
    if (state === "navigating") {
      if (pending.length >= 8) return fail("attribution");
      // Only reduced fields cross this boundary. Qualification is checked on drain.
      pending.push(Object.freeze({ ...e })); return status();
    }
    if (state !== "active") return fail("attribution");
    if (closed) return status();
    if (deadline) {
      // Map the browser request stamp into the worker clock with the
      // causally bracketed initial navigation. Reject uncertain overlap.
      if (!clockInterval(e.occurrence)) return fail("clock-uncertain");
      if (e.occurrence[0] >= deadline[1]) return status();
      if (e.occurrence[1] >= deadline[0]) return fail("clock-uncertain");
    }
    if (e.frame !== 0 || e.document !== document || e.active !== true ||
        e.initiator !== origin || e.type !== "image") return fail("attribution");
    const resource = fixtureResources.find(r => r.id === e.resource && r.id !== "document");
    if (!resource || e.method !== resource.method || slots.has(resource.id) ||
        typeof e.id !== "string" || !/^\d{1,20}$/.test(e.id) || requests.has(e.id)) return fail("fixture-slot");
    // A post slot must follow the independently confirmed manual marker.
    if (resource.phase === "post" && deadline && e.occurrence[0] < deadline[1] - CHOICE_WINDOW_MS) {
      return fail("clock-uncertain");
    }
    if ((resource.phase === "post" && !choice) ||
        (resource.phase === "baseline" && (ready || choice)) ||
        (resource.id === "post-tracker" && choice !== "accept")) return fail("fixture-phase");
    slots.set(resource.id, e.id); requests.add(e.id);
    events.push({ phase: resource.phase, scheme: resource.scheme, host: resource.host });
    return status();
  }
  function marker(e) {
    if (!live() || state !== "active" || e.tab !== tab || e.frame !== 0 ||
        e.document !== document || e.active !== true || e.fixture !== true) return fail("document-unqualified");
    if (e.kind === "ready") {
      if (ready || choice || !slots.has("baseline-neutral") || !interval(e.at) ||
          !same(e.nav, [0, 0])) return fail("marker");
      ready = [...e.at]; return status();
    }
    if (e.kind !== "choice" || !ready || choice || !["accept", "reject"].includes(e.choice) ||
        !same(e.ready, ready) || !interval(e.at) || !same(e.nav, [0, 0])) return fail("marker");
    const timing = delta(e.at, ready);
    if (timing[0] < CHOICE_WINDOW_MS - TIMING_TOLERANCE_MS ||
        timing[1] > CHOICE_WINDOW_MS + TIMING_TOLERANCE_MS) return fail("timing");
    if (!clockInterval(e.workerAt) || e.workerAt[0] > now() || e.workerAt[1] > now() ||
        now() >= e.workerAt[0] + CHOICE_WINDOW_MS) return fail("clock-uncertain");
    choice = e.choice; chosen = [...e.at];
    deadline = e.workerAt.map(value => value + CHOICE_WINDOW_MS);
    return status();
  }
  function stop(sample) {
    if (!live()) return status();
    if (state !== "active" || !choice || !deadline || now() < deadline[1] ||
        !interval(sample) || delta(sample, chosen)[0] < CHOICE_WINDOW_MS) return fail("early-stop");
    const expected = choice === "accept" ? 5 : 4;
    if (events.length !== expected || !slots.has("acknowledgement") || !slots.has("post-neutral") ||
        (choice === "accept") !== slots.has("post-tracker")) return fail("fixture-oracle");
    closed = true; state = "finalized";
    const control = {
      fixture: consentFixture.id, revision: consentFixture.revision, protocol: consentFixture.protocol,
      ...versions, choice, startBeforeNavigation: true, readiness: "observed", marker: "observed",
      readyToChoice: delta(chosen, ready), navToChoice: [...chosen], choiceToStop: delta(sample, chosen), confirm,
    };
    const observation = { state, mode: "controlled", coverage: "fixture", origin,
      scope: fixtureHosts, choice, control, attempts: Object.freeze(events.map(Object.freeze)) };
    return { ...status(), observation };
  }
  return Object.freeze({ status, fail, navigation, request, marker, stop,
    closeAdmission() { closed = true; },
    identity: () => ({ tab, document, state }), live });
}
