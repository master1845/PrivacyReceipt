import { consentFixture } from "../../extension/core/domain-policy.mjs";

export { consentFixture };

export const fixtureTiming = Object.freeze({
  readyToChoiceMinMs: 9_000,
  readyToChoiceMaxMs: 11_000,
  postChoiceMs: 10_000,
});

function resource(id, phase, host, route) {
  return Object.freeze({ id, phase, scheme: consentFixture.scopeScheme, host, method: "GET", route });
}

export const fixtureResources = Object.freeze([
  resource("document", "baseline", consentFixture.site, "/"),
  resource("baseline-neutral", "baseline", "neutral.test", "/baseline-neutral.png"),
  resource("acknowledgement", "post", consentFixture.site, "/acknowledgement.png"),
  resource("post-neutral", "post", "neutral.test", "/post-neutral.png"),
  resource("post-tracker", "post", consentFixture.trackerHost, "/post-tracker.png"),
]);

const [document, baselineNeutral, acknowledgement, postNeutral, postTracker] = fixtureResources;
const acceptPost = Object.freeze([acknowledgement, postNeutral, postTracker]);
const rejectPost = Object.freeze([acknowledgement, postNeutral]);
const none = Object.freeze([]);

function data(record, key) {
  return Object.getOwnPropertyDescriptor(record, key)?.value;
}

/**
 * Create one in-memory fixture run. Dispatch accepts same-realm command data
 * and explicit monotonic integer millisecond timestamps. Each result's
 * intentions and cue are delivered only by the transition that creates them.
 */
export function createConsentFixture() {
  let status = "initial";
  let choice = null;
  let failure = null;
  let lastAtMs = 0;
  let readyAtMs = null;
  let postEndMs = null;
  let pendingChoiceCue = null;
  const pending = new Set();

  function snapshot() {
    return Object.freeze({ status, choice, failure, readyAtMs, postEndMs });
  }

  function result(intentions = none, cue = null) {
    for (const { id } of intentions) pending.add(id);
    return Object.freeze({ state: snapshot(), intentions, cue });
  }

  function fail(code) {
    status = "failed";
    failure = code;
    pendingChoiceCue = null;
    pending.clear();
    return result();
  }

  function resourceResult(event, atMs) {
    const id = data(event, "id");
    if (!pending.delete(id)) return fail("UNEXPECTED_RESOURCE_RESULT");
    if (data(event, "ok") !== true) return fail("REQUIRED_RESOURCE_FAILED");
    if (id === document.id) return result(Object.freeze([baselineNeutral]));
    if (id === baselineNeutral.id) {
      status = "ready";
      readyAtMs = atMs;
      return result(none, Object.freeze({ kind: "ready", fixture: consentFixture, atMs }));
    }
    return result();
  }

  function manualChoice(event, atMs) {
    if (choice !== null) return fail("REPEATED_CHOICE");
    if (status !== "ready") return fail("CHOICE_BEFORE_READY");
    const selected = data(event, "choice");
    if (selected !== "accept" && selected !== "reject") return fail("INVALID_CHOICE");
    const elapsed = atMs - readyAtMs;
    if (elapsed < fixtureTiming.readyToChoiceMinMs || elapsed > fixtureTiming.readyToChoiceMaxMs ||
        !Number.isSafeInteger(atMs + fixtureTiming.postChoiceMs)) return fail("CHOICE_TIMING");

    choice = selected;
    postEndMs = atMs + fixtureTiming.postChoiceMs;
    status = "awaiting-acknowledgement";
    pendingChoiceCue = Object.freeze({ kind: "choice", fixture: consentFixture, choice, atMs });
    return result(none, pendingChoiceCue);
  }

  function acknowledge(event, atMs) {
    if (status !== "awaiting-acknowledgement" || data(event, "cue") !== pendingChoiceCue ||
        data(event, "accepted") !== true) return fail("INVALID_ACKNOWLEDGEMENT");
    // The injected verdict supplies the acknowledgement decision. This outer
    // cutoff only checks whether the approved post-choice window still exists.
    if (atMs >= postEndMs) return fail("LATE_ACKNOWLEDGEMENT");
    pendingChoiceCue = null;
    status = "post-choice";
    return result(choice === "accept" ? acceptPost : rejectPost);
  }

  function stop(atMs) {
    if (status === "awaiting-acknowledgement") return fail("MISSING_ACKNOWLEDGEMENT");
    if (status !== "post-choice") return fail(pending.size ? "MISSING_RESOURCE" : "MISSING_CHOICE");
    if (atMs < postEndMs) return fail("EARLY_STOP");
    if (pending.size) return fail("MISSING_RESOURCE");
    status = "complete";
    return result();
  }

  function dispatch(event) {
    if (status === "failed" || status === "complete") return result();
    if (event === null || typeof event !== "object") return fail("INVALID_EVENT");
    const atMs = data(event, "atMs");
    if (!Number.isSafeInteger(atMs) || atMs < lastAtMs) return fail("INVALID_TIME");
    lastAtMs = atMs;

    switch (data(event, "type")) {
      case "prepare-baseline":
        if (status !== "initial") return fail("INVALID_ORDER");
        status = "baseline";
        return result(Object.freeze([document]));
      case "resource-result": return resourceResult(event, atMs);
      case "manual-choice": return manualChoice(event, atMs);
      case "acknowledge-choice": return acknowledge(event, atMs);
      case "stop": return stop(atMs);
      case "abort": return fail("ABORTED");
      default: return fail("INVALID_EVENT");
    }
  }

  return Object.freeze({ snapshot, dispatch });
}
