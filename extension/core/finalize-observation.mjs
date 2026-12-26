import { OBSERVATION_POLICY, CONTROLLED_OBSERVATION_POLICY } from "./receipt-parser.mjs";
import { aggregateReceiptAttempts } from "./receipt-aggregation.mjs";
import { DOMAIN_REVISION, resolveRegistrableDomain } from "./psl-domain-policy.mjs";
import { serializeReceipt } from "./receipt-wire.mjs";
import { requestOrigin } from "./capture-core.mjs";

// Only the worker supplies a terminal issued by the capture core.
export function finalizeObservation(observation, run) {
  if (observation?.state === "finalized" && observation.mode === "controlled") {
    if (observation.coverage !== "fixture" || !observation.control ||
        observation.origin !== "http://fixture.test" || !Array.isArray(observation.scope)) {
      return { kind: "rejected", code: "OBSERVATION_UNAVAILABLE" };
    }
    const { fixture, revision, protocol } = observation.control;
    const scope = { hosts: observation.scope, coverage: "fixture" };
    const input = aggregateReceiptAttempts({ mode: "controlled", site: "fixture.test", scope,
      control: { fixture, revision, protocol }, availability: { baseline: true, post: true },
      events: observation.attempts });
    if (input.kind !== "aggregated") return input;
    return serializeReceipt({ v: 2, policy: CONTROLLED_OBSERVATION_POLICY, run, mode: "controlled",
      status: "finalized", reason: null, site: "fixture.test", domainRev: DOMAIN_REVISION,
      scope, control: observation.control, phases: input.phases, total: input.total });
  }
  if (observation?.state !== "finalized" || observation.mode !== "standalone" ||
      observation.coverage !== "limited" || observation.choice !== null ||
      typeof observation.origin !== "string" || requestOrigin(observation.origin) !== observation.origin ||
      !Array.isArray(observation.scope)) return { kind: "rejected", code: "OBSERVATION_UNAVAILABLE" };
  const url = new URL(observation.origin);
  if (!observation.scope.some((entry) => entry?.scheme + ":" === url.protocol && entry?.host === url.hostname)) {
    return { kind: "rejected", code: "OBSERVATION_UNAVAILABLE" };
  }
  const site = resolveRegistrableDomain(url.hostname);
  const scope = { hosts: observation.scope, coverage: "limited" };
  const input = aggregateReceiptAttempts({
    mode: "standalone", site, scope, control: null,
    availability: { observation: true }, events: observation.attempts,
  });
  if (input.kind !== "aggregated") return input;
  return serializeReceipt({
    v: 2, policy: OBSERVATION_POLICY, run, mode: "standalone", status: "finalized", reason: null, site,
    domainRev: DOMAIN_REVISION, scope, control: null, phases: input.phases, total: input.total,
  });
}
