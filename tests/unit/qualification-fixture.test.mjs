import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { classifyRoute, createLedger, phases } from "../../tools/qualification/fixture-model.mjs";
import { qualificationResponse } from "../../tools/qualification/fixture-service.mjs";
import { qualificationPage, framePage, privacyPage } from "../../tools/qualification/fixture-page.mjs";
import { controlledPage } from "../../tools/fixture/controlled-page.mjs";
import { fixtureResources } from "../../tools/fixture/consent-fixture.mjs";
import { fixtureResponse } from "../../tools/fixture/fixture-responses.mjs";

test("each fixed phase admits exactly its expected slots", () => {
  for (const [phase, slots] of Object.entries(phases)) {
    const ledger = createLedger();
    assert.equal(ledger.begin(phase), true);
    for (const slot of slots) ledger.record(slot);
    assert.equal(ledger.snapshot().valid, true, phase);
    assert.equal(ledger.snapshot().unexpected, 0);
  }
});
test("missing, duplicate and unexpected activity are independently detected", () => {
  const ledger = createLedger();
  ledger.begin("redirect");
  ledger.record("redirect");
  assert.equal(ledger.snapshot().rows.find(x => x.slot === "hop").missing, 1);
  ledger.record("redirect");
  ledger.record("other");
  ledger.record("hop");
  const result = ledger.snapshot();
  assert.equal(result.valid, false);
  assert.equal(result.unexpected, 1);
  assert.equal(result.rows.find(x => x.slot === "redirect").duplicate, 1);
});
test("unknown input is never retained and invalid phase cannot erase evidence", () => {
  const ledger = createLedger();
  ledger.begin("empty");
  ledger.record("synthetic-sensitive-marker");
  assert.equal(ledger.begin("synthetic-sensitive-marker"), false);
  assert.equal(ledger.snapshot().valid, false);
  assert.equal(JSON.stringify(ledger.snapshot()).includes("synthetic-sensitive-marker"), false);
});
test("counter saturation invalidates the phase", () => {
  const ledger = createLedger();
  ledger.begin("boundary-active");
  for (let i = 0; i < 10001; i++) ledger.record("live");
  assert.equal(ledger.snapshot().overflow, true);
  assert.equal(ledger.snapshot().valid, false);
});
test("route matching rejects variants, wrong hosts and methods without reflection", () => {
  for (const [host, method, target] of [
    ["FIXTURE.TEST", "GET", "/qual/"], ["fixture.test:80", "GET", "/qual/"],
    ["fixture.test", "POST", "/qual/"], ["fixture.test", "GET", "/qual/?synthetic"],
    ["neutral.test", "GET", "/qual/pre.png"], ["fixture.test", "GET", "/qual/%70re.png"],
    [null, "GET", "/qual/"], ["fixture.test", "GET", "http://fixture.test/qual/"],
  ]) {
    assert.equal(classifyRoute(host, method, target), null);
    const result = qualificationResponse(host, method, target);
    assert.equal(result.response.status, 404);
    assert.equal(JSON.stringify(result).includes("synthetic-sensitive-marker"), false);
  }
});
test("redirect and held responses are distinct and fixed", () => {
  const redirect = qualificationResponse("fixture.test", "GET", "/qual/redirect");
  assert.equal(redirect.response.status, 302);
  assert.equal(redirect.response.headers.Location, "http://neutral.test/qual/hop.png");
  assert.equal(qualificationResponse("neutral.test", "GET", "/qual/hop.png").slot, "hop");
  assert.equal(qualificationResponse("fixture.test", "GET", "/qual/held.png").kind, "held");
});
test("controlled failure changes only the required baseline response", () => {
  for (const resource of fixtureResources) {
    const result = qualificationResponse(resource.host, resource.method, resource.route, true);
    assert.equal(result.slot, resource.id);
    assert.equal(result.response.status, resource.id === "baseline-neutral" ? 503 : 200);
    if (resource.id === "document") assert.equal(result.response, controlledPage);
  }
  assert.equal(qualificationResponse("fixture.test", "GET", "/qual/", true).response.status, 404);
});
test("normal controlled routes serve only the fixed demonstration resources", () => {
  const expected = [
    ["fixture.test", "/"], ["neutral.test", "/baseline-neutral.png"],
    ["fixture.test", "/acknowledgement.png"], ["neutral.test", "/post-neutral.png"],
    ["tracker.test", "/post-tracker.png"],
  ];
  assert.deepEqual(fixtureResources.map(r => [r.host, r.route]), expected);
  for (const [host, route] of expected) {
    const result = qualificationResponse(host, "GET", route);
    assert.equal(result.response.status, 200);
    if (route === "/") assert.equal(result.response, controlledPage);
    else assert.deepEqual(result.response, fixtureResponse("http", host, "GET", route));
    for (const [h, m, r] of [[host.toUpperCase(), "GET", route], [host + ":80", "GET", route],
      [host, "POST", route], [host, "GET", route + "?extra"], ["other.test", "GET", route]]) {
      assert.equal(qualificationResponse(h, m, r).response.status, 404);
    }
  }
  assert.equal(qualificationResponse("fixture.test", "GET", "/qual/").response, qualificationPage);
  assert.equal(qualificationResponse("neutral.test", "GET", "/qual/frame").response, framePage);
  assert.equal(qualificationResponse("fixture.test", "GET", "/anything").response.status, 404);
  assert.equal(qualificationResponse("fixture.test", "GET", "/qual/pre.png", true).response.status, 404);
});
test("fixture pages use hash-authorized scripts and restrictive policies", () => {
  for (const page of [qualificationPage, framePage, privacyPage]) {
    const script = /<script>([\s\S]*?)<\/script>/u.exec(page.body)[1];
    const hash = createHash("sha256").update(script).digest("base64");
    assert.ok(page.headers["Content-Security-Policy"].includes("'sha256-" + hash + "'"));
    assert.ok(page.headers["Content-Security-Policy"].includes("default-src 'none'"));
    assert.equal(page.headers["Cache-Control"], "no-store");
    assert.doesNotMatch(page.body, /https?:\/\/(?!fixture\.test|neutral\.test)[^" ]+/u);
  }
});
test("privacy routes return fixed responses without reflecting input", () => {
  const target = "/qual/PR101_PATH_MARKER.png?synthetic=PR101_QUERY_MARKER&reference=PR101_URL_MARKER";
  assert.equal(qualificationResponse("fixture.test", "GET", target).slot, "privacy-image");
  const response = qualificationResponse("fixture.test", "POST", "/qual/privacy-submit");
  assert.equal(response.slot, "privacy-submit");
  assert.doesNotMatch(response.response.body, /PR101_/u);
  assert.equal(qualificationResponse("fixture.test", "POST", "/qual/privacy-submit?extra").response.status, 404);
});
