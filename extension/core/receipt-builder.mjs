import { serializeReceipt } from "./receipt-wire.mjs";

/**
 * Build a receipt from a terminal synthetic snapshot supplied by trusted in-process
 * code. The snapshot has the exact record shape for its supported version. The serializer constructs a
 * fresh allowlisted candidate, orders it, and validates its exact bytes. Snapshot
 * conditions and rule labels remain synthetic claims. External receipt bytes use
 * the bounded parser. No caller flag establishes provenance or eligibility.
 */
export function buildReceipt(snapshot) {
  const result = serializeReceipt(snapshot);
  if (result.kind !== "serialized") return result;

  // Keep the validated byte array private. Each caller receives an independent
  // copy of those exact bytes. Validation covers each copy at the point of return.
  const validatedBytes = result.bytes;
  return Object.freeze({
    kind: "built",
    provenance: "synthetic",
    importEligible: false,
    comparisonEligible: false,
    copyBytes() {
      return validatedBytes.slice();
    },
  });
}
