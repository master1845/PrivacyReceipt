const dnsLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;
const invalidHostInput = /[^A-Za-z0-9.\-\u0080-\u{10FFFF}]|[\p{White_Space}\p{Cc}]/u;
const ipv4 = /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/u;

export const consentFixture = Object.freeze({
  id: "consent-demo",
  revision: 1,
  protocol: 1,
  site: "fixture.test",
  scopeScheme: "http",
  hosts: Object.freeze(["fixture.test", "neutral.test", "tracker.test"]),
  trackerHost: "tracker.test",
  trackerDomain: "tracker.test",
  trackerRule: "fixture-1-tracker",
});

/** Canonicalize a hostname's DNS spelling. A result establishes syntax only. */
export function normalizeHostname(value) {
  if (typeof value !== "string" || value.length === 0 || invalidHostInput.test(value)) {
    return null;
  }

  // Reject URL delimiters before parsing. URL performs local IDNA conversion
  // and maps alternate IPv4 spellings to dotted decimal.
  let hostname;
  try {
    hostname = new URL("http://" + value + "/").hostname;
  } catch {
    return null;
  }
  if (hostname.endsWith(".")) hostname = hostname.slice(0, -1);
  if (hostname.length > 253 || ipv4.test(hostname) ||
      !hostname.split(".").every((label) => dnsLabel.test(label))) {
    return null;
  }
  return hostname;
}

/** Compare already resolved registrable domains. Null represents an unresolved host. */
export function partyForDomains(site, destination) {
  if (site === null || destination === null) return "unknown";
  return site === destination ? "first" : "third";
}

/** Apply the authored rule to a local observation before reducing it to a row. */
export function fixtureRuleForObservation(host, site, destination, context) {
  if (context?.mode !== "controlled" || context.fixtureScopeVerified !== true ||
      context.fixture !== consentFixture.id || context.revision !== consentFixture.revision ||
      context.protocol !== consentFixture.protocol || site !== consentFixture.site ||
      destination !== consentFixture.trackerDomain || host !== consentFixture.trackerHost) {
    return null;
  }
  return consentFixture.trackerRule;
}
