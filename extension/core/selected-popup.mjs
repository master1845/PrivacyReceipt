import { requestOrigin } from "./capture-core.mjs";
import { MAX_HOSTS } from "./receipt-parser.mjs";

// Accept origins only in the advanced controls. The selected page itself is
// reduced by the worker before it reaches the popup.
function exactOrigin(value) {
  if (typeof value !== "string" || value.length > 264) return null;
  const origin = requestOrigin(value);
  return origin && (value === origin || value === origin + "/") ? origin : null;
}

export function selectedScope(origin, additional = "", manual = "") {
  if (!exactOrigin(origin) || origin !== exactOrigin(origin) ||
      typeof additional !== "string" || additional.length > 4300 ||
      (manual && exactOrigin(manual.trim()) !== origin)) return null;
  const origins = new Set([origin]);
  for (const line of additional.split(/\r?\n/u).map(x => x.trim()).filter(Boolean)) {
    const value = exactOrigin(line);
    if (!value) return null;
    origins.add(value);
  }
  return origins.size <= MAX_HOSTS ? [...origins].map(value => value + "/*") : null;
}

export function createSelectedPopup(api) {
  let review = null, patterns = null, granted = false, denied = false, listenerReady = false, closed = false;
  let qualification = null, permissionUnavailable = false;
  let revision = 0, checkRevision = 0;
  function snapshot() {
    return { origin: review?.origin ?? null, detection: review?.detection ?? null,
      patterns: patterns ? [...patterns] : null, granted, denied, listenerReady, qualification, permissionUnavailable };
  }
  function configure(additional = "", manual = "") {
    revision++;
    granted = denied = permissionUnavailable = false;
    qualification = null;
    patterns = review?.origin ? selectedScope(review.origin, additional, manual) : null;
    return snapshot();
  }
  async function detect(manual = "") {
    const ticket = ++revision;
    review = null; patterns = null; granted = denied = listenerReady = permissionUnavailable = false; qualification = null;
    const expectedOrigin = manual ? exactOrigin(manual.trim()) : null;
    if (manual && !expectedOrigin) { review = { detection: "invalid" }; return snapshot(); }
    let result;
    try {
      result = await api.runtime.sendMessage(expectedOrigin
        ? { type: "detect", expectedOrigin } : { type: "detect" });
    } catch { result = null; }
    if (closed || ticket !== revision) return snapshot();
    if (result?.detection === "detected" && exactOrigin(result.origin) === result.origin) {
      review = { detection: "detected", origin: result.origin, token: result.review, epoch: result.epoch };
      configure();
    } else review = { detection: result?.detection ?? "unsupported" };
    await check();
    return snapshot();
  }
  async function check() {
    const ticket = revision, checkTicket = ++checkRevision, scope = patterns;
    let status, allowed, retained;
    try {
      [status, allowed, retained] = await Promise.all([
        api.runtime.sendMessage({ type: "status" }),
        scope ? api.permissions.contains({ origins: scope }) : false,
        scope ? api.permissions.getAll() : null,
      ]);
    } catch {
      if (!closed && ticket === revision && checkTicket === checkRevision) {
        granted = listenerReady = false;
        qualification = null;
        permissionUnavailable = true;
      }
      return snapshot();
    }
    if (!closed && ticket === revision && checkTicket === checkRevision) {
      permissionUnavailable = false;
      granted = allowed === true && Array.isArray(retained?.origins) &&
        scope.every(origin => retained.origins.includes(origin));
      listenerReady = status?.listenerReady === true && status.epoch === review?.epoch;
      if (!granted) qualification = null;
      if (granted && review?.token && qualification !== "qualified") {
        let result;
        try {
          result = await api.runtime.sendMessage({ type: "qualify-selected", epoch: review.epoch, review: review.token });
        } catch { result = null; }
        if (!closed && ticket === revision && checkTicket === checkRevision) {
          qualification = result?.qualification === "qualified" && result.epoch === review?.epoch
            ? "qualified" : "document-unqualified";
        }
      }
    }
    return snapshot();
  }
  async function grant() {
    if (closed || !patterns) return false;
    const ticket = revision, scope = [...patterns];
    // This call must occur in the click gesture.
    let allowed;
    try { allowed = await api.permissions.request({ origins: scope }); }
    catch {
      if (!closed && ticket === revision) {
        granted = listenerReady = false;
        qualification = null;
        permissionUnavailable = true;
      }
      return false;
    }
    if (closed || ticket !== revision) return false;
    denied = allowed !== true;
    await check();
    return allowed === true;
  }
  async function start() {
    if (closed || !review?.token || !patterns || !granted || !listenerReady || qualification !== "qualified") return null;
    const result = await api.runtime.sendMessage({ type: "start-selected", epoch: review.epoch,
      review: review.token, patterns: [...patterns] });
    if (result?.state === "active") { revision++; review = null; patterns = null; granted = false; }
    return result;
  }
  function close() { closed = true; revision++; review = null; patterns = null; }
  return { detect, configure, check, grant, start, snapshot, close };
}
