import { once } from "node:events";
import { createServer } from "node:http";
import { fixtureResponse } from "./fixture-responses.mjs";
import { controlledPage } from "./controlled-page.mjs";

const loopback = "127.0.0.1";
const unavailable = fixtureResponse();

function exactHost(rawHeaders) {
  let host;
  for (let index = 0; index < rawHeaders.length; index += 2) {
    const name = rawHeaders[index].toLowerCase();
    const value = rawHeaders[index + 1];
    if (name === "host") {
      if (host !== undefined) return;
      host = value;
    }
    // The fixture never needs a request body.
    if (name === "transfer-encoding" || (name === "content-length" && value !== "0")) return;
  }
  return host;
}

function send(response, { status, headers, body }) {
  response.sendDate = false;
  response.writeHead(status, {
    ...headers,
    "Connection": "close",
    "Content-Length": Buffer.byteLength(body),
  });
  response.end(body);
}

/** Start the inert HTTP fixture on IPv4 loopback. Port 0 uses an OS-assigned port. */
export async function startFixtureService(port = 0, { controlled = false } = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65_535) {
    throw new RangeError("Fixture port must be an integer from 0 through 65535.");
  }

  // Apply the same fixed rejection to a missing Host as to an invalid one.
  const server = createServer({ maxHeaderSize: 16_384, requireHostHeader: false }, (request, response) => {
    // Use the parser's original target and single Host field without URL normalization.
    const host = exactHost(request.rawHeaders);
    const page = controlled && host === "fixture.test" && request.method === "GET" && request.url === "/";
    send(response, page ? controlledPage : fixtureResponse("http", host, request.method, request.url));
  });
  // Keep the byte limit and disable field truncation so a second Host stays visible.
  server.maxHeadersCount = 0;
  server.setTimeout(5_000, (socket) => socket.destroy());
  for (const event of ["checkContinue", "checkExpectation"]) {
    server.on(event, (_request, response) => send(response, unavailable));
  }
  for (const event of ["clientError", "connect", "upgrade"]) {
    server.on(event, (_detail, socket) => socket.destroy());
  }

  let failed = false;
  let closing;
  function close() {
    closing ??= new Promise((resolve, reject) => {
      server.close((error) => {
        if (error || failed) reject(new Error("Fixture service shutdown failed."));
        else resolve();
      });
      server.closeAllConnections();
    });
    return closing;
  }

  try {
    await once(server.listen({ host: loopback, port, exclusive: true }), "listening");
  } catch {
    await close().catch(() => {});
    throw new Error("Fixture service could not bind to loopback.");
  }

  server.on("error", () => {
    failed = true;
    close().catch(() => {});
  });
  const address = server.address();
  return Object.freeze({ host: address.address, port: address.port, close });
}
