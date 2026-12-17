import { consentFixture, fixtureRuleForObservation, normalizeHostname, partyForDomains } from "./domain-policy.mjs";
import { parse } from "./vendor/tldts-7.6.9.mjs";

export const DOMAIN_REVISION = "psl-1";

// The three controlled hosts and the standalone example in receipt schema §9.6.
const syntheticDomains = new Set([...consentFixture.hosts, "example.test"]);
const pslOptions = Object.freeze({ allowPrivateDomains: true, extractHostname: false });

function registrableDomain(hostname) {
  if (hostname === null || !hostname.includes(".")) return null;
  if (syntheticDomains.has(hostname)) return hostname;

  const { domain, isIcann, isPrivate } = parse(hostname, pslOptions);
  // tldts also returns a candidate for some names with the PSL's default rule.
  // PrivacyReceipt requires an explicit ICANN or private match.
  return isIcann || isPrivate ? domain : null;
}

export function resolveRegistrableDomain(host) {
  return registrableDomain(normalizeHostname(host));
}

/** Reduce a destination relative to the committed top hostname. */
export function classifyObservation(topHost, destinationHost, fixtureContext) {
  const hostname = normalizeHostname(destinationHost);
  const site = resolveRegistrableDomain(topHost);
  const domain = registrableDomain(hostname);
  return Object.freeze({
    domain,
    party: partyForDomains(site, domain),
    rule: fixtureRuleForObservation(hostname, site, domain, fixtureContext),
  });
}
