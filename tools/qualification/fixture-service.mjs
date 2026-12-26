import { once } from "node:events";
import { createServer } from "node:http";
import { classifyRoute, createLedger, phases } from "./fixture-model.mjs";
import { qualificationPage, framePage, privacyPage } from "./fixture-page.mjs";
import { controlledPage } from "../fixture/controlled-page.mjs";
import { fixtureResponse } from "../fixture/fixture-responses.mjs";
import { fixtureResources } from "../fixture/consent-fixture.mjs";

const plain = (status, body) => ({ status, headers: {
  "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'", "X-Content-Type-Options": "nosniff",
}, body });
const rejected = plain(404, "Fixture resource unavailable.\n");
const failed = plain(503, "Synthetic required resource unavailable.\n");
const image = fixtureResponse("http", "neutral.test", "GET", "/baseline-neutral.png");
const redirect = { ...plain(302, ""), headers: {
  ...plain(302, "").headers, Location: "http://neutral.test/qual/hop.png",
} };

// A pure response selector for socket-free negative controls.
export function qualificationResponse(host, method, target, controlledFailure = false) {
  const slot = fixtureResources.find(x => x.scheme === "http" && x.host === host &&
    x.method === method && x.route === target);
  if (slot) {
    return { slot: slot.id, response: slot.id === "document" ? controlledPage :
      controlledFailure && slot.id === "baseline-neutral" ? failed : fixtureResponse("http", host, method, target) };
  }
  if (controlledFailure) return { slot: null, response: rejected };
  const route = classifyRoute(host, method, target);
  if (!route) return { slot: null, response: rejected };
  const response = ({ page: qualificationPage, frame: framePage, privacy: privacyPage, redirect,
    submitted: plain(200, "Synthetic submission complete.\n"),
    ended: plain(200, "Synthetic navigation complete.\n") })[route.kind] ?? image;
  return { slot: route.slot, kind: route.kind, response };
}

function hostOnly(headers, allowBody) {
  let host;
  for (let i = 0; i < headers.length; i += 2) {
    const key = headers[i].toLowerCase(), value = headers[i + 1];
    if (key === "host") {
      if (host !== undefined) return null;
      host = value;
    }
    if (key === "transfer-encoding" || (key === "content-length" && value !== "0" &&
        !(allowBody && /^\d{1,3}$/u.test(value) && Number(value) <= 256))) return null;
  }
  return host ?? null;
}

function send(res, response) {
  if (res.destroyed || res.writableEnded) return;
  res.sendDate = false;
  res.writeHead(response.status, { ...response.headers, Connection: "close",
    "Content-Length": Buffer.byteLength(response.body) });
  res.end(response.body);
}

export async function startQualificationService({ port = 80, controlledFailure = false } = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error("Invalid fixture port.");
  const ledger = createLedger();
  if (controlledFailure) ledger.begin("controlled-failure");
  let held = null, timer = null, failures = 0;
  function release() {
    if (!held) return false;
    clearTimeout(timer);
    const response = held;
    held = null;
    send(response, image);
    return true;
  }
  const server = createServer({ maxHeaderSize: 16384, requireHostHeader: false }, (req, res) => {
    const submission = !controlledFailure && req.method === "POST" && req.url === "/qual/privacy-submit";
    const host = hostOnly(req.rawHeaders, submission);
    const result = qualificationResponse(host, req.method, req.url, controlledFailure);
    if (submission && result.slot === "privacy-submit") req.resume(); // Discard the bounded body.
    ledger.record(result.slot);
    if (result.kind !== "held") { send(res, result.response); return; }
    if (held) { failures++; send(res, failed); return; }
    held = res;
    res.once("close", () => {
      if (held === res) {
        held = null; clearTimeout(timer); failures++;
      }
    });
    timer = setTimeout(() => {
      if (held !== res) return;
      held = null; failures++; send(res, failed);
    }, 30000);
  });
  server.maxHeadersCount = 0;
  server.setTimeout(35000, socket => socket.destroy());
  for (const event of ["checkContinue", "checkExpectation"]) server.on(event, (_req, res) => {
    ledger.record(null); send(res, rejected);
  });
  for (const event of ["clientError", "connect", "upgrade"]) server.on(event, (_detail, socket) => {
    ledger.record(null); socket.destroy();
  });
  try { await once(server.listen({ host: "127.0.0.1", port, exclusive: true }), "listening"); }
  catch { throw Error("Qualification fixture could not bind to loopback."); }
  let closing;
  function close() {
    if (!closing) {
      if (held) { clearTimeout(timer); held.destroy(); held = null; }
      closing = new Promise((resolve, reject) => {
        server.close(error => error ? reject(Error("Fixture shutdown failed.")) : resolve());
        server.closeAllConnections();
      });
    }
    return closing;
  }
  server.on("error", () => { failures++; void close().catch(() => {}); });
  function begin(phase) {
    if (controlledFailure || held || phase === "controlled-failure" || !Object.hasOwn(phases, phase)) return false;
    return ledger.begin(phase);
  }
  function snapshot() {
    const result = ledger.snapshot();
    return { ...result, pending: Boolean(held), failures, valid: result.valid && !held && failures === 0 };
  }
  return Object.freeze({ host: "127.0.0.1", port: server.address().port, begin, snapshot, release, close });
}
