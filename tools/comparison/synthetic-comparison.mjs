import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";

/**
 * Build-only arithmetic. Supply bounded v1 controlled receipt bytes in
 * Accept/Reject slot order. The slot labels are calculation inputs. No pair
 * eligibility, choice authorization or origin is established by this module.
 */
export function calculateSyntheticComparison(acceptBytes, rejectBytes) {
  return calculate(acceptBytes, rejectBytes, "controlled", ["baseline", "post"]);
}

/** Exercise one phase on synthetic standalone data, including unknown buckets. */
export function calculateSyntheticObservationPhase(acceptBytes, rejectBytes) {
  return calculate(acceptBytes, rejectBytes, "standalone", ["observation"]);
}

function calculate(acceptBytes, rejectBytes, mode, phaseNames) {
  const accept = inspectReceiptDomains(acceptBytes);
  const reject = inspectReceiptDomains(rejectBytes);
  if (accept.kind !== "domain-validated" || reject.kind !== "domain-validated" ||
      accept.candidate.mode !== mode || reject.candidate.mode !== mode ||
      accept.candidate.v !== reject.candidate.v || (mode === "controlled" && accept.candidate.v !== 1)) {
    return Object.freeze({
      kind: "rejected", code: "INVALID_SYNTHETIC_INPUT", comparisonEligible: false,
    });
  }

  return Object.freeze({
    kind: "synthetic-calculation",
    comparisonEligible: false,
    arms: Object.freeze({ accept: describeArm(accept), reject: describeArm(reject) }),
    ...summarizeReceiptPair(accept.candidate, reject.candidate, phaseNames),
  });
}

/** Build-only arithmetic over previously validated, oriented receipt snapshots. */
export function summarizeReceiptPair(accept, reject, phaseNames) {
  const phases = Object.fromEntries(phaseNames.map((name) => [name, summarizePhase(accept.phases[name], reject.phases[name])]));
  return {
    // v1 receipt totals sum only available phases.
    totals: Object.freeze({ accept: accept.total, reject: reject.total }),
    phases: Object.freeze(phases),
  };
}

function describeArm({ candidate: { scope, status, reason }, provenance }) {
  return Object.freeze({ scope, status, reason, provenance });
}

function summarizePhase(accept, reject) {
  const startingCounts = { acceptCount: accept === null ? null : 0, rejectCount: reject === null ? null : 0 };
  const tuples = new Map();
  const knownDomains = new Map();
  const acceptUnknown = addRows(accept, "acceptCount", startingCounts, tuples, knownDomains);
  const rejectUnknown = addRows(reject, "rejectCount", startingCounts, tuples, knownDomains);
  const rows = [...tuples.values()].sort(compareRows).map(Object.freeze);
  const domains = [...knownDomains.values()].sort((a, b) => compareAscii(a.domain, b.domain)).map(Object.freeze);

  // Presence and count differences require two observed phases. Keep the
  // available arm's counts and unknown buckets even if its peer is unavailable.
  const paired = accept !== null && reject !== null ? summarizePresence(domains) : null;
  return Object.freeze({
    totals: Object.freeze({ accept: accept?.total ?? null, reject: reject?.total ?? null }),
    rows: Object.freeze(rows),
    domains: Object.freeze(domains),
    unknown: Object.freeze({ accept: acceptUnknown, reject: rejectUnknown }),
    presence: paired?.presence ?? null,
    sharedCountDifferences: paired?.sharedCountDifferences ?? null,
  });
}

function addRows(phase, countField, startingCounts, tuples, knownDomains) {
  if (phase === null) return null;
  const unknown = [];
  for (const row of phase.rows) {
    const { domain, party, rule, count } = row;
    if (domain === null) {
      unknown.push(row);
      continue;
    }

    // The validated ASCII domains and enums cannot contain a colon or be empty.
    const key = [domain, party, rule].join(":");
    if (!tuples.has(key)) tuples.set(key, { domain, party, rule, ...startingCounts });
    tuples.get(key)[countField] = count;

    if (!knownDomains.has(domain)) knownDomains.set(domain, { domain, ...startingCounts });
    knownDomains.get(domain)[countField] += count;
  }
  // Phase and receipt limits bound both maps and every sum. Unknown counts
  // already contribute to the validated phase total, never to a known domain.
  return Object.freeze(unknown.sort(compareRows));
}

function summarizePresence(domains) {
  const shared = [];
  const acceptOnly = [];
  const rejectOnly = [];
  const sharedCountDifferences = [];
  for (const entry of domains) {
    const { domain, acceptCount, rejectCount } = entry;
    if (acceptCount === 0) {
      rejectOnly.push(domain);
    } else if (rejectCount === 0) {
      acceptOnly.push(domain);
    } else {
      shared.push(domain);
      if (acceptCount !== rejectCount) sharedCountDifferences.push(entry);
    }
  }
  return {
    presence: Object.freeze({
      shared: Object.freeze(shared), acceptOnly: Object.freeze(acceptOnly), rejectOnly: Object.freeze(rejectOnly),
    }),
    sharedCountDifferences: Object.freeze(sharedCountDifferences),
  };
}

function compareAscii(left, right) {
  const a = left ?? "";
  const b = right ?? "";
  return a === b ? 0 : a < b ? -1 : 1;
}

function compareRows(left, right) {
  return compareAscii(left.domain, right.domain) || compareAscii(left.party, right.party) ||
    compareAscii(left.rule, right.rule);
}
