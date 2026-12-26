import { createHash } from "node:crypto";

// All destinations are fixed synthetic names on the prequalified loopback setup.
const script = `
const status = document.getElementById("status");
for (const button of document.querySelectorAll("button[data-image]")) {
  button.addEventListener("click", event => {
    if (!event.isTrusted) return;
    button.disabled = true;
    const image = new Image();
    image.onload = () => { status.textContent = "Resource completed."; };
    image.onerror = () => { status.textContent = "Resource failed."; };
    image.src = button.dataset.image;
  });
}
document.getElementById("frame")?.addEventListener("click", event => {
  if (!event.isTrusted) return;
  event.currentTarget.disabled = true;
  const frame = document.createElement("iframe");
  frame.title = "Synthetic qualification frame";
  frame.src = "http://neutral.test/qual/frame";
  document.body.append(frame);
});
`;
const hash = createHash("sha256").update(script).digest("base64");
const csp = "default-src 'none'; script-src 'sha256-" + hash +
  "'; img-src http://fixture.test http://neutral.test data:; frame-src http://neutral.test; " +
  "base-uri 'none'; form-action 'none'; frame-ancestors ";
const button = (label, url) => '<button type="button" data-image="' + url + '">' + label + "</button>";
const icon = '<link rel="icon" href="data:,">';
function page(body, ancestors) {
  return Object.freeze({ status: 200, headers: Object.freeze({
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
    "Content-Security-Policy": csp + ancestors, "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  }), body: '<!doctype html><html lang="en"><head><meta charset="utf-8">' + icon +
    '<title>Qualification fixture</title></head><body><h1>Qualification fixture</h1>' +
    body + '<p id="status" role="status">Ready.</p><script>' + script + "</script></body></html>" });
}
export const qualificationPage = page([
  button("Pre-Start sentinel", "http://fixture.test/qual/pre.png"),
  button("Selected sentinel", "http://fixture.test/qual/live.png"),
  button("Hold response", "http://fixture.test/qual/held.png"),
  button("Post-Stop sentinel", "http://fixture.test/qual/post.png"),
  button("Post-revocation sentinel", "http://fixture.test/qual/revoked.png"),
  ...["worker-initial", "worker-wake", "worker-fresh", "restart-pre", "restart-post"]
    .map(slot => button(slot + " sentinel", "http://fixture.test/qual/" + slot + ".png")),
  button("Other tab sentinel", "http://fixture.test/qual/other.png"),
  button("Redirect sentinel", "http://fixture.test/qual/redirect"),
  '<button id="frame" type="button">Load frame</button>',
  '<a href="http://fixture.test/qual/ended">Navigate away</a>',
].join("\n"), "'none'");
export const framePage = page(button("Frame sentinel", "http://neutral.test/qual/child.png"),
  "http://fixture.test");

// Synthetic markers exercise browser-provided request fields. Responses never echo them.
const privacyScript = `
document.getElementById("markers").addEventListener("click", async event => {
  if (!event.isTrusted) return;
  event.currentTarget.disabled = true;
  const status = document.getElementById("status");
  const image = new Image();
  image.hidden = true;
  document.body.append(image);
  image.src = "/qual/PR101_PATH_MARKER.png?synthetic=PR101_QUERY_MARKER&reference=PR101_URL_MARKER#PR101_FRAGMENT_MARKER";
  try {
    const response = await fetch("/qual/privacy-submit", {
      method: "POST", credentials: "same-origin",
      headers: { "X-PR-Synthetic": "PR101_HEADER_MARKER", "X-PR-Synthetic-Credential": "PR101_CREDENTIAL_MARKER",
        Authorization: "Synthetic PR101_AUTH_MARKER" },
      body: "PR101_BODY_MARKER"
    });
    status.textContent = response.ok ? "Synthetic submission complete." : "Synthetic submission failed.";
  } catch { status.textContent = "Synthetic submission failed."; }
});
`;
const privacyHash = createHash("sha256").update(privacyScript).digest("base64");
export const privacyPage = Object.freeze({ status: 200, headers: Object.freeze({
  "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'sha256-" + privacyHash +
    "'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
  "Set-Cookie": "pr101=PR101_COOKIE_MARKER; SameSite=Strict; Path=/qual/",
}), body: '<!doctype html><html lang="en"><head><meta charset="utf-8">' + icon +
  '<title>Privacy qualification</title></head><body><button id="markers" type="button">Emit synthetic markers</button>' +
  '<p id="status" role="status">Ready.</p><script>' + privacyScript + "</script></body></html>" });
