import { consentFixture } from "./domain-policy.mjs";

function resource(id, phase, host, route) {
  return Object.freeze({ id, phase, scheme: consentFixture.scopeScheme, host, method: "GET", route });
}

export const fixtureResources = Object.freeze([
  resource("document", "baseline", consentFixture.site, "/"),
  resource("baseline-neutral", "baseline", "neutral.test", "/baseline-neutral.png"),
  resource("acknowledgement", "post", consentFixture.site, "/acknowledgement.png"),
  resource("post-neutral", "post", "neutral.test", "/post-neutral.png"),
  resource("post-tracker", "post", consentFixture.trackerHost, "/post-tracker.png"),
]);
