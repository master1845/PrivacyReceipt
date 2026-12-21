import { evaluateReceiptPairConditions } from "../../extension/core/receipt-conditions.mjs";
import { summarizeReceiptPair } from "./synthetic-comparison.mjs";

const label = "Reported fixture comparison";
const importLabel = "Imported · conditions reported";
const confirmation = "I confirm both observations followed the reviewed independent-profile fixture protocol.";

/**
 * Offline review of two imported byte arrays. The trusted caller supplies a
 * separate operator confirmation. This module is outside the extension and
 * neither it nor its result can authorize product or runtime comparison.
 */
export async function reviewReportedFixtureComparison(leftBytes, rightBytes, confirmProtocol) {
  const checked = evaluateReceiptPairConditions(leftBytes, rightBytes);
  if (checked.kind !== "offline-conditions-met") return checked;

  const { accept, reject } = checked.arms;
  const arms = Object.freeze({
    accept: Object.freeze({ ...accept, label: importLabel }),
    reject: Object.freeze({ ...reject, label: importLabel }),
  });
  const refuse = (code) => Object.freeze({
    kind: "rejected", code, comparisonEligible: false, runtimeQualified: false, arms,
  });
  if (accept.receipt.v !== 2) return refuse("UNSUPPORTED_VERSION");
  if (typeof confirmProtocol !== "function") return refuse("CONFIRMATION_REQUIRED");

  try {
    const confirmed = await confirmProtocol(Object.freeze({ label, confirmation, arms }));
    if (confirmed !== true) return refuse("CONFIRMATION_REQUIRED");
  } catch {
    return refuse("CONFIRMATION_FAILED");
  }

  // The confirmation and arithmetic both use the same frozen, validated arms.
  return Object.freeze({
    kind: "reported-fixture-review", label, arms,
    comparisonEligible: false, runtimeQualified: false, reviewOnly: true,
    ...summarizeReceiptPair(accept.receipt, reject.receipt, ["baseline", "post"]),
  });
}
