import { evaluateReceiptPairConditions } from "./receipt-conditions.mjs";
import { summarizeReceiptPair } from "./comparison-summary.mjs";

export function compareControlledReceipts(left, right, confirmed) {
  const checked = evaluateReceiptPairConditions(left, right);
  if (checked.kind !== "offline-conditions-met") return { kind: "rejected", code: checked.code, receipts: checked.receipts };
  if (checked.arms.accept.receipt.v !== 2) return { kind: "rejected", code: "UNSUPPORTED_VERSION" };
  if (confirmed !== true) return { kind: "rejected", code: "CONFIRMATION_REQUIRED" };
  const { accept, reject } = checked.arms;
  return { kind: "comparison", conditions: "operator-confirmed", ...summarizeReceiptPair(
    accept.receipt, reject.receipt, ["baseline", "post"]) };
}

const explanations = Object.freeze({
  INVALID_RECEIPT: "A receipt or its declared scope is invalid.",
  UNSUPPORTED_VERSION: "The receipt version is unsupported.",
  UNSUPPORTED_POLICY: "The measurement policy is unsupported.",
  VERSION_MISMATCH: "The receipt versions differ.",
  DUPLICATE_RUN: "Select two distinct runs.",
  WRONG_MODE: "Both receipts must be controlled runs.",
  INCOMPLETE: "Both controlled runs must be complete.",
  CHOICE_MISSING: "Both manual choices must be confirmed.",
  SAME_CHOICE: "Select one Accept and one Reject run.",
  CONDITION_UNCONFIRMED: "Required profile or environment conditions are unconfirmed.",
  ENVIRONMENT_MISMATCH: "The reported environments or interaction policies differ.",
  MARKER_INVALID: "The readiness or choice marker is invalid.",
  LATE_START: "Start was not confirmed before navigation.",
  NAVIGATION_MISMATCH: "The fixture navigation was not confirmed.",
  EARLY_STOP: "The full post-choice window was not observed.",
  TIMING_MISMATCH: "The timing intervals do not meet the protocol.",
  BASELINE_MISMATCH: "The baseline observations differ.",
  ORACLE_MISMATCH: "The observed counts differ from the fixture oracle.",
  CONFIRMATION_REQUIRED: "Confirm the independent-profile protocol before comparing.",
});
export function renderComparison(doc, mount, result) {
  const node = (tag, text) => {
    const el = doc.createElement(tag); el.textContent = text; return el;
  };
  if (result.kind !== "comparison") {
    mount.replaceChildren(node("p", "Comparison unavailable · " + (explanations[result.code] ?? "The selected receipts are incompatible.")));
    return;
  }
  const out = [node("h3", "Validated fixture comparison"),
    node("p", "Conditions are operator-confirmed. Imported conditions are reported and cannot prove profile freshness.")];
  for (const [name, phase] of Object.entries(result.phases)) {
    out.push(node("h3", name === "baseline" ? "Baseline" : "Post-choice"));
    out.push(node("p", "Accept: " + phase.totals.accept + " · Reject: " + phase.totals.reject));
    const list = doc.createElement("ul");
    for (const row of phase.rows) list.append(node("li", (row.domain ?? "Unknown") + " · " +
      row.party + " · " + (row.rule ?? "Unclassified") + " · Accept " + row.acceptCount + " · Reject " + row.rejectCount));
    out.push(list, node("p", "Accept-only: " + (phase.presence.acceptOnly.join(", ") || "None")),
      node("p", "Reject-only: " + (phase.presence.rejectOnly.join(", ") || "None")));
  }
  out.push(node("p", "Request attempts describe this fixture and do not establish delivery or legal compliance."));
  mount.replaceChildren(...out);
}
