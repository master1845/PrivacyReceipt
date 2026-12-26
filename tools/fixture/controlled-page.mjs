import { createHash } from "node:crypto";
import { fixtureResources } from "../../extension/core/fixture-resources.mjs";

// Fixed, hash-authorized code. Only the participant's trusted click selects a branch.
const script = `
const buttons = [document.getElementById("accept"), document.getElementById("reject")];
const status = document.getElementById("fixture-status");
let chosen = null, acknowledged = false;
function image(src) {
  return new Promise((resolve, reject) => {
    const item = new Image();
    item.onload = resolve;
    item.onerror = reject;
    item.src = src;
  });
}
function failed() {
  status.textContent = "Fixture resource failed.";
  status.dataset.prState = "failed";
  for (const button of buttons) button.disabled = true;
}
for (const button of buttons) button.addEventListener("click", async event => {
  if (!event.isTrusted || chosen || status.dataset.prState !== "ready") return;
  chosen = button.id;
  for (const item of buttons) item.disabled = true;
  status.dataset.prState = button.id;
  status.textContent = button.id === "accept" ? "Selected Accept." : "Selected Reject.";
});
// The bridge acknowledges the manual choice before the fixture emits post-choice requests.
document.addEventListener("privacyreceipt-choice-ack", async () => {
  if (!chosen || acknowledged) return;
  acknowledged = true;
  try {
    await image("http://fixture.test/acknowledgement.png");
    await image("http://neutral.test/post-neutral.png");
    if (chosen === "accept") await image("http://tracker.test/post-tracker.png");
    status.dataset.prComplete = "yes";
  } catch { failed(); }
});
image("http://neutral.test/baseline-neutral.png").then(() => {
  status.dataset.prReady = String(performance.now());
  status.dataset.prState = "ready";
  status.textContent = "Ready. Wait 10 seconds, then choose manually.";
  for (const button of buttons) button.disabled = false;
}, failed);
`;
const hash = createHash("sha256").update(script).digest("base64");
const csp = "default-src 'none'; script-src 'sha256-" + hash +
  "'; img-src http://fixture.test http://neutral.test http://tracker.test data:; " +
  "base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const body = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>PrivacyReceipt consent fixture</title>
<link rel="icon" href="data:,"></head><body><main>
<h1>Consent fixture</h1><p id="fixture-status" role="status">Loading baseline.</p>
<button type="button" id="accept" disabled>Accept optional cookies</button>
<button type="button" id="reject" disabled>Reject optional cookies</button>
</main><script>${script}</script></body></html>`;
export const controlledPage = Object.freeze({
  status: 200,
  headers: Object.freeze({
    "Cache-Control": "no-store", "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": csp, "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  }),
  body,
});
// Assert the fixed page schedule remains tied to the frozen resource contract.
for (const resource of fixtureResources.slice(1)) {
  if (!body.includes("http://" + resource.host + resource.route)) throw new Error("Fixture schedule mismatch.");
}
