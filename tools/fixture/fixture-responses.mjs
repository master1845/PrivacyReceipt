import { fixtureResources } from "./consent-fixture.mjs";

const image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=";
const statusText = new Map([
  ["initial", "Preparing the fixture."],
  ["baseline", "Loading baseline resources."],
  ["ready", "Ready. Wait 10 seconds, then choose manually."],
  ["awaiting-acknowledgement", "Waiting for choice acknowledgement."],
  ["post-choice", "Post-choice window in progress."],
  ["complete", "Fixture sequence complete."],
  ["failed", "Fixture run failed."],
]);
const choiceText = new Map([
  ["accept", "Selected Accept."],
  ["reject", "Selected Reject."],
]);

export function renderFixturePage(state = { status: "initial" }) {
  const disabled = state?.status === "ready" ? "" : " disabled";
  const status = statusText.get(state?.status) ?? statusText.get("failed");
  const choice = choiceText.get(state?.choice) ?? "No choice selected.";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>PrivacyReceipt consent fixture</title>
  <link rel="icon" href="data:image/png;base64,${image}">
</head>
<body>
  <main>
    <h1>Consent fixture</h1>
    <p id="fixture-status" role="status">${status} ${choice}</p>
    <button type="button" id="accept"${disabled}>Accept optional cookies</button>
    <button type="button" id="reject"${disabled}>Reject optional cookies</button>
  </main>
</body>
</html>
`;
}

const headers = Object.freeze({
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
});

function response(status, contentType, body) {
  return Object.freeze({ status, headers: Object.freeze({ ...headers, "Content-Type": contentType }), body });
}

const unavailable = response(404, "text/plain; charset=utf-8", "Fixture resource unavailable.\n");
const page = response(200, "text/html; charset=utf-8", renderFixturePage());

/** Look up an offline response. body is UTF-8 text or a fresh PNG byte buffer. */
export function fixtureResponse(scheme, host, method, route) {
  const resource = fixtureResources.find((entry) => entry.scheme === scheme && entry.host === host &&
    entry.method === method && entry.route === route);
  if (!resource) return unavailable;
  if (resource.id === "document") return page;
  return response(200, "image/png", Buffer.from(image, "base64"));
}
