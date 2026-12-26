// Checks ordered operator evidence. Source authenticity and native observations
// must be reviewed separately. No event payloads or URLs are accepted.
import { createLedger } from "./fixture-model.mjs";
const plans = Object.freeze({
  "AC01-boundary": [
    ["pre", "boundary-pre", "idle", 0], ["start", null, "active", 0],
    ["active", "boundary-active", "active", 1], ["held", "boundary-hold", "active", 2],
    ["stop", null, "finalized", 2], ["release", null, "finalized", 2],
    ["post", "boundary-post", "finalized", 2], ["repeat", null, "finalized", 2],
  ],
  "AC02-isolation": [
    ["start", null, "active", 0], ["other", "other-tab", "active", 0],
    ["selected", "selected-tab", "active", 1], ["frame", "frame-load", "active", 1],
    ["child", "frame-child", "active", 2], ["navigate", "navigation", "unavailable", 2],
  ],
  "AC05-revoke": [
    ["start", null, "active", 0], ["active", "boundary-active", "active", 1],
    ["remove", null, "unavailable", 1], ["revoked", "revoked", "unavailable", 1],
  ],
  "AC07-states": [
    ["complete", null, "complete", 1], ["empty", null, "empty", 0],
    ["interrupted", null, "incomplete", 0],
  ],
  "AC08-import": [
    ["valid", null, "imported", 1], ["malformed", null, "rejected", 1],
    ["unsupported", null, "rejected", 1], ["oversized", null, "rejected", 1],
    ["schema-invalid", null, "rejected", 1], ["unsafe-text", null, "rejected", 1],
  ],
  "AC09-rejections": [
    ["duplicate", null, "rejected", 0], ["same-choice", null, "rejected", 0],
    ["unconfirmed", null, "rejected", 0], ["timing", null, "rejected", 0],
    ["baseline", null, "rejected", 0], ["oracle", null, "rejected", 0],
    ["incomplete", null, "rejected", 0], ["scope", null, "rejected", 0],
  ],
  "AC10-delete": [
    ["saved", null, "saved", 2], ["mapped", null, "reviewed", 2],
    ["delete", null, "deleted", 1], ["reload", null, "listed", 1],
  ],
  "W03-restart": [
    ["save", null, "finalized", 0], ["start-before-exit", null, "active", 0],
    ["active-before-exit", "worker-initial", "active", 1], ["exit", null, "none", 0],
    ["reopen", null, "idle", 0], ["pre", "restart-pre", "idle", 0],
    ["start", null, "active", 0], ["post", "restart-post", "active", 1],
  ],
});
const exact = (x, fields) => x !== null && typeof x === "object" && !Array.isArray(x) &&
  Reflect.ownKeys(x).length === fields.length && fields.every(k => {
    const d = Object.getOwnPropertyDescriptor(x, k);
    return d?.enumerable && Object.hasOwn(d, "value");
  });
const unknown = Object.freeze({ verdict: "inconclusive" });
const fail = Object.freeze({ verdict: "fail" });
export const functionalKinds = Object.freeze(Object.keys(plans));
export function validateFunctionalEvidence(kind, input) {
  try {
    const flags = ["identity", "grants", "isolated", "calibrated", "bytesEqual", "ownedProcessExited",
      "targetMapped", "unrelatedPreserved", "noMutation", "reasonMatched", "statesVerified"];
    if (!Object.hasOwn(plans, kind) || !exact(input, [...flags, "events"])) return unknown;
    if (flags
      .some(k => typeof input[k] !== "boolean") || !Array.isArray(input.events)) return unknown;
    if (!input.identity || !input.grants || !input.isolated || !input.calibrated) return unknown;
    if (kind === "AC01-boundary" && !input.bytesEqual ||
        kind === "W03-restart" && (!input.bytesEqual || !input.ownedProcessExited)) return unknown;
    if (kind === "AC07-states" && !input.statesVerified ||
        kind === "AC08-import" && (!input.noMutation || !input.reasonMatched) ||
        kind === "AC09-rejections" && !input.reasonMatched ||
        kind === "AC10-delete" && (!input.targetMapped || !input.unrelatedPreserved || !input.bytesEqual)) return unknown;
    const plan = plans[kind];
    if (input.events.length !== plan.length) return unknown;
    for (let i = 0; i < plan.length; i++) {
      const [step, phase, state, count] = plan[i], e = input.events[i];
      if (!exact(e, ["step", "order", "state", "count", "fixture"]) ||
          e.step !== step || e.order !== i + 1 || !Number.isSafeInteger(e.count) ||
          e.count < 0 || e.count > 10000) return unknown;
      if (phase !== null) {
        if (!exact(e.fixture, ["phase", "rows", "unexpected", "overflow", "pending", "failures", "valid"]) ||
            e.fixture.phase !== phase || !Array.isArray(e.fixture.rows)) return unknown;
        const ledger = createLedger(); ledger.begin(phase);
        const expected = ledger.snapshot().rows;
        if (e.fixture.rows.length !== expected.length || e.fixture.unexpected !== 0 ||
            e.fixture.overflow !== false || e.fixture.failures !== 0 || e.fixture.valid !== true ||
            e.fixture.pending !== (phase === "boundary-hold")) return unknown;
        for (let j = 0; j < expected.length; j++) {
          const row = e.fixture.rows[j], target = expected[j];
          if (!exact(row, ["slot", "count", "missing", "duplicate"]) || row.slot !== target.slot ||
              row.count !== 1 || row.missing !== 0 || row.duplicate !== 0) return unknown;
        }
      } else if (e.fixture !== null) return unknown;
      if (e.state !== state || e.count !== count) return fail;
    }
    return Object.freeze({ verdict: "logic-pass" });
  } catch { return unknown; }
}
export function syntheticFunctionalEvidence(kind) {
  if (!Object.hasOwn(plans, kind)) return null;
  return { identity: true, grants: true, isolated: true, calibrated: true, bytesEqual: true,
    ownedProcessExited: true, targetMapped: true, unrelatedPreserved: true, noMutation: true,
    reasonMatched: true, statesVerified: true, events: plans[kind].map(([step, phase, state, count], i) => {
      let fixture = null;
      if (phase !== null) {
        const ledger = createLedger(); ledger.begin(phase);
        for (const row of ledger.snapshot().rows) ledger.record(row.slot);
        fixture = { ...ledger.snapshot(), pending: phase === "boundary-hold", failures: 0 };
      }
      return { step, order: i + 1, state, count, fixture };
    }) };
}
