import { consentFixture } from "./domain-policy.mjs";
import { inspectReceiptDomains } from "./receipt-domain-validator.mjs";
import { CHOICE_WINDOW_MS, TIMING_TOLERANCE_MS } from "./receipt-parser.mjs";
const baselineRows = [
  { domain: consentFixture.site, party: "first", rule: null, count: 1 },
  { domain: "neutral.test", party: "third", rule: null, count: 1 },
];
const acceptPostRows = [...baselineRows, {
  domain: consentFixture.trackerDomain, party: "third", rule: consentFixture.trackerRule, count: 1,
}];

/**
 * Evaluate reported fields of two bounded, non-shared Uint8Arrays.
 * A successful field check is reported evidence and confers no comparison
 * eligibility. A rejection retains each independently validated receipt in
 * input order. A success orients the immutable receipts by observed choice.
 */
export function evaluateReceiptPairConditions(leftBytes, rightBytes) {
  const inspected = [inspectReceiptDomains(leftBytes), inspectReceiptDomains(rightBytes)];
  const receipts = Object.freeze(inspected.map((result) => result.kind === "domain-validated"
    ? Object.freeze({ receipt: result.candidate, provenance: result.provenance })
    : null));
  const reject = (code) => Object.freeze({
    kind: "rejected", code, comparisonEligible: false, receipts,
  });

  // §9.10 guard 1. When both arms fail, use the listed code order.
  const unsupportedCodes = ["UNSUPPORTED_VERSION", "UNSUPPORTED_POLICY"];
  if (inspected.some((result) => result.kind !== "domain-validated" && !unsupportedCodes.includes(result.code))) {
    return reject("INVALID_RECEIPT");
  }
  for (const code of unsupportedCodes) {
    if (inspected.some((result) => result.code === code)) return reject(code);
  }

  const [left, right] = receipts.map(({ receipt }) => receipt);
  if (left.v !== right.v) return reject("VERSION_MISMATCH");
  // Guard 2. Every canonical duplicate includes the same run ID. Storage
  // record handles must be checked at selection, where they exist.
  if (left.run === right.run) return reject("DUPLICATE_RUN");

  // Guard 3. Known coverage and navigation failures encoded as incomplete
  // state stop here, before the later runtime guards.
  if (left.mode !== "controlled" || right.mode !== "controlled") return reject("WRONG_MODE");
  // The version-specific parser admits only the controlled policy for v2 mode.
  const requiredStatus = left.v === 2 ? "finalized" : "complete";
  if (left.status !== requiredStatus || right.status !== requiredStatus) return reject("INCOMPLETE");

  // Guard 4. Structural validation requires an observed marker for any choice.
  if (left.control.choice === null || right.control.choice === null) return reject("CHOICE_MISSING");
  if (left.control.choice === right.control.choice) return reject("SAME_CHOICE");

  // Guards 5–6. Guard 1 already enforced the supported fixture, protocol and
  // domain revisions and the exact three scheme/host tuples for complete
  // controlled receipts. Their scope is still a reported claim.

  // Guard 7.
  const controls = [left.control, right.control];
  if (controls.some(unconfirmed)) return reject("CONDITION_UNCONFIRMED");
  if (left.control.chrome !== right.control.chrome || left.control.extension !== right.control.extension ||
      controls.some(({ confirm }) => confirm.interaction !== "default")) {
    return reject("ENVIRONMENT_MISMATCH");
  }

  // Guard 8. Guard 1 already checks the representable timing consistency.
  if (controls.some(({ readiness }) => readiness !== "observed")) return reject("MARKER_INVALID");
  if (controls.some(({ startBeforeNavigation }) => startBeforeNavigation !== true)) return reject("LATE_START");
  if (left.site === null || right.site === null) return reject("NAVIGATION_MISMATCH");

  // Guard 9 requires runtime evidence of permissions, attribution and worker
  // continuity. A complete receipt cannot establish those facts offline.

  // Guard 10. Compare endpoints of the entire uncertainty intervals. The
  // validated endpoints are integers in [0, 300_000], so subtraction is safe.
  if (controls.some(({ choiceToStop }) => choiceToStop !== null && choiceToStop[0] < CHOICE_WINDOW_MS)) {
    return reject("EARLY_STOP");
  }
  if (controls.some(timingUnconfirmedOrOutsideWindow) ||
      worstCaseDifference(left.control.navToChoice, right.control.navToChoice) > TIMING_TOLERANCE_MS) {
    return reject("TIMING_MISMATCH");
  }

  // Guard 11. Compare exact tuples and counts, independently of row order.
  const [accept, rejectArm] = left.control.choice === "accept" ? receipts : [receipts[1], receipts[0]];
  const a = accept.receipt.phases;
  const r = rejectArm.receipt.phases;
  if (!sameRows(a.baseline.rows, r.baseline.rows)) return reject("BASELINE_MISMATCH");
  if (!matchesFixtureOracle(accept.receipt) || !matchesFixtureOracle(rejectArm.receipt)) {
    return reject("ORACLE_MISMATCH");
  }

  return Object.freeze({
    kind: "offline-conditions-met", comparisonEligible: false,
    arms: Object.freeze({ accept, reject: rejectArm }),
  });
}

// Call only with a validated receipt. This checks reported rows and confers no provenance.
export function matchesFixtureOracle({ control, phases }) {
  const { baseline, post } = phases;
  const choice = control?.choice;
  return (choice === "accept" || choice === "reject") && !!baseline && !!post &&
    sameRows(baseline.rows, baselineRows) &&
    sameRows(post.rows, choice === "accept" ? acceptPostRows : baselineRows);
}

function unconfirmed({ chrome, extension, confirm }) {
  const { interaction, ...affirmations } = confirm;
  return chrome === null || extension === null || interaction === "unconfirmed" ||
    Object.values(affirmations).some((value) => value !== true);
}

function timingUnconfirmedOrOutsideWindow({ readyToChoice, navToChoice, choiceToStop }) {
  return readyToChoice === null || navToChoice === null || choiceToStop === null ||
    readyToChoice[0] < CHOICE_WINDOW_MS - TIMING_TOLERANCE_MS ||
    readyToChoice[1] > CHOICE_WINDOW_MS + TIMING_TOLERANCE_MS;
}

function worstCaseDifference([aLow, aHigh], [bLow, bHigh]) {
  return Math.max(aHigh - bLow, bHigh - aLow);
}

function rowSignature({ domain, party, rule, count }) {
  return [domain, party, rule, count].join(":");
}

function sameRows(left, right) {
  if (left.length !== right.length) return false;
  const expected = new Set(right.map(rowSignature));
  return left.every((row) => expected.has(rowSignature(row)));
}
