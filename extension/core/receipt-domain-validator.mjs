import { consentFixture } from "./domain-policy.mjs";
import { DOMAIN_REVISION, resolveRegistrableDomain } from "./psl-domain-policy.mjs";
import { inspectReceiptBytes } from "./receipt-parser.mjs";

function rejection(code) {
  return Object.freeze({ kind: "rejected", importEligible: false, code });
}

/** Inspect bytes through both validation layers. The candidate remains reported data. */
export function inspectReceiptDomains(bytes) {
  const structural = inspectReceiptBytes(bytes);
  if (structural.kind !== "domain-validation-required") return structural;

  const { candidate } = structural;
  if (candidate.domainRev !== DOMAIN_REVISION) return rejection("UNSUPPORTED_VERSION");
  if (candidate.site !== null && resolveRegistrableDomain(candidate.site) !== candidate.site) {
    return rejection("UNSAFE_INPUT");
  }

  // Structural validation already guarantees nonempty, unique scheme/host entries.
  const { hosts: scopeHosts } = candidate.scope;
  if (candidate.mode === "controlled") {
    const exactFixture = candidate.v === 2 || candidate.status === "complete";
    if ((candidate.v === 2 || candidate.site !== null) && candidate.site !== consentFixture.site) {
      return rejection("INVALID_INVARIANT");
    }
    if (scopeHosts.some(({ scheme, host }) =>
      scheme !== consentFixture.scopeScheme || !consentFixture.hosts.includes(host)) ||
      (exactFixture && scopeHosts.length !== consentFixture.hosts.length)) {
      return rejection("INVALID_INVARIANT");
    }
  }
  // Null is present only when at least one scoped destination is unresolved.
  const scopedDomains = new Set(scopeHosts.map(({ host }) => resolveRegistrableDomain(host)));
  if (candidate.v === 2 && !scopedDomains.has(candidate.site)) return rejection("INVALID_INVARIANT");
  for (const phase of Object.values(candidate.phases)) {
    if (phase === null) continue;
    for (const { domain, rule } of phase.rows) {
      if (domain !== null && resolveRegistrableDomain(domain) !== domain) return rejection("UNSAFE_INPUT");
      if (!scopedDomains.has(domain)) return rejection("INVALID_INVARIANT");
      if (candidate.v === 2 && candidate.mode === "controlled" &&
          domain === consentFixture.trackerDomain && rule !== consentFixture.trackerRule) {
        return rejection("INVALID_INVARIANT");
      }
    }
  }

  return Object.freeze({
    kind: "domain-validated",
    provenance: "reported",
    importEligible: false,
    comparisonEligible: false,
    candidate,
  });
}
