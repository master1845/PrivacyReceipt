// Fixed categories only. No browser fields or exception text enter this trace.
const categories = new Set([
  "prepared", "start-requested", "start-accepted", "inert-port-accepted", "inert-port-rejected",
  "bind-requested", "bind-waiting", "bind-sampled", "inert-confirmed",
  "navigation-authorized", "navigation-started", "navigation-committed",
  "qualify-requested", "commit-waiting", "document-sampled", "activation-requested",
  "activation-confirmed", "admission-open", "permission-changed", "tab-removed",
  "tab-replaced", "tab-discarded", "navigation-error", "history-change", "fragment-change",
  "popup-disconnected", "popup-failure", "cancelled", "deadline", "failed",
]);

const popupFailures = new Set([
  "start-unconfirmed", "tab-unavailable", "inert-unavailable", "navigation-unconfirmed",
  "document-unqualified", "qualification-unconfirmed",
]);

export function isPopupFailure(value) {
  return popupFailures.has(value);
}

export function recordHandoffEvent(run, category) {
  if (!run || !categories.has(category)) return;
  const events = run.diagnosticEvents ??= [];
  if (events.at(-1) === category) return;
  events.push(category);
  if (events.length > 24) events.shift();
}

export function handoffEvents(run) {
  return Object.freeze((run?.diagnosticEvents ?? []).filter(value => categories.has(value)).slice(-24));
}

export function diagnosticText(events) {
  return Array.isArray(events) ? events.filter(value => categories.has(value)).slice(-24).join(" → ") : "";
}
