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
  INVALID_RECEIPT: "Invalid receipt or site list. Choose fresh exports.",
  UNSUPPORTED_VERSION: "Unsupported version. Use version 2 receipts from controlled runs.",
  UNSUPPORTED_POLICY: "Unsupported capture rules. Choose compatible exports.",
  VERSION_MISMATCH: "Versions differ. Use version 2 for both receipts.",
  DUPLICATE_RUN: "These receipts are from the same run. Choose two different runs.",
  WRONG_MODE: "Choose two receipts from controlled runs.",
  INCOMPLETE: "At least one run is incomplete. Repeat it in a fresh profile.",
  CHOICE_MISSING: "A manual choice is missing. Repeat that run in a fresh profile.",
  SAME_CHOICE: "Select one Accept and one Reject run.",
  CONDITION_UNCONFIRMED: "Profile, version or setup details are unconfirmed. Repeat the run after checking each condition.",
  ENVIRONMENT_MISMATCH: "Versions or steps differ. Use the same Chrome and extension versions and follow the same steps.",
  MARKER_INVALID: "Ready or a manual choice couldn’t be verified. Repeat the run.",
  LATE_START: "Capture wasn’t confirmed before the page opened. Let PrivacyReceipt open the demo.",
  NAVIGATION_MISMATCH: "Couldn’t verify that the demo opened. Check the local demo and try again.",
  EARLY_STOP: "The run ended too soon. Wait at least 10 seconds after choosing before stopping.",
  TIMING_MISMATCH: "Timing is missing or outside the allowed range. Choose 10 seconds after Ready. Times from navigation to choice must match within one second.",
  BASELINE_MISMATCH: "Request attempts differed before the choice. Repeat the runs in fresh, matching profiles.",
  ORACLE_MISMATCH: "Request attempts differ from the expected demo results. Check the local demo and repeat the affected run.",
  CONFIRMATION_REQUIRED: "Confirm that both runs followed the demo instructions in separate profiles.",
});
export function renderComparison(doc, mount, result) {
  const node = (tag, text) => {
    const el = doc.createElement(tag); el.textContent = text; return el;
  };
  if (result.kind !== "comparison") {
    mount.replaceChildren(node("p", "Comparison unavailable · " + (explanations[result.code] ?? "Choose two compatible controlled receipts.")));
    return;
  }
  const out = [node("h3", "Request attempts in the synthetic demo"),
    node("p", "You confirmed the setup. Imported files report conditions but can’t prove the profiles were fresh or separate.")];
  for (const [name, phase] of Object.entries(result.phases)) {
    out.push(node("h3", name === "baseline" ? "Before choice" : "After choice"));
    out.push(node("p", "Accept: " + phase.totals.accept + " · Reject: " + phase.totals.reject));
    const list = doc.createElement("ul");
    for (const row of phase.rows) list.append(node("li", (row.domain ?? "Unknown") + " · " +
      ({ first: "First-party", third: "Third-party", unknown: "Unknown" }[row.party] ?? row.party) + " · " +
      (row.rule ?? "Unclassified") + " · Accept " + row.acceptCount + " · Reject " + row.rejectCount));
    out.push(list, node("p", "Only with Accept: " + (phase.presence.acceptOnly.join(", ") || "None")),
      node("p", "Only with Reject: " + (phase.presence.rejectOnly.join(", ") || "None")));
  }
  out.push(node("p", "These attempts and synthetic labels apply only to the demo. They don’t prove successful transfers or legal compliance."));
  mount.replaceChildren(...out);
}
