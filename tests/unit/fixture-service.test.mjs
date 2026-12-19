import assert from "node:assert/strict";
import { once } from "node:events";
import { createConnection, createServer } from "node:net";
import { test } from "node:test";
import { fixtureResources } from "../../tools/fixture/consent-fixture.mjs";
import { fixtureResponse } from "../../tools/fixture/fixture-responses.mjs";
import { startFixtureService } from "../../tools/fixture/fixture-service.mjs";

const loopback = "127.0.0.1";
const bounded = { timeout: 5_000 };
const unavailable = fixtureResponse();

async function fixture(t) {
  const service = await startFixtureService();
  t.after(service.close);
  return service;
}

function openSocket(port) {
  const socket = createConnection({ host: loopback, port });
  socket.setTimeout(1_000, () => socket.destroy(new Error("Fixture test socket timed out.")));
  return socket;
}

function waitForClose(socket, allowReset) {
  return new Promise((resolve, reject) => {
    let failure;
    socket.on("error", (error) => {
      if (!allowReset || error.code !== "ECONNRESET") failure = error;
    });
    socket.once("close", () => {
      if (failure) reject(failure);
      else resolve();
    });
  });
}

async function exchange(port, message, { allowReset = false } = {}) {
  const socket = openSocket(port);
  const chunks = [];
  socket.on("data", (chunk) => chunks.push(chunk));
  try {
    const closed = waitForClose(socket, allowReset);
    socket.write(message);
    await closed;
  } finally {
    socket.destroy();
  }
  return Buffer.concat(chunks);
}

function request(method, target, fields, body = "") {
  return [method + " " + target + " HTTP/1.1", ...fields, "", body].join("\r\n");
}

function verifyResponse(wire, expected, { head = false } = {}) {
  const endOfHeaders = wire.indexOf("\r\n\r\n");
  assert.ok(endOfHeaders >= 0);
  const [status, ...headerLines] = wire.subarray(0, endOfHeaders).toString("ascii").split("\r\n");
  assert.match(status, new RegExp("^HTTP/1\\.1 " + expected.status + " "));
  const actualHeaders = Object.fromEntries(headerLines.map((line) => {
    const separator = line.indexOf(":");
    return [line.slice(0, separator).toLowerCase(), line.slice(separator + 1).trim()];
  }));
  const expectedHeaders = Object.fromEntries(Object.entries(expected.headers)
    .map(([name, value]) => [name.toLowerCase(), value]));
  assert.deepEqual(actualHeaders, {
    ...expectedHeaders,
    "cache-control": "no-store",
    "connection": "close",
    "content-length": String(Buffer.byteLength(expected.body)),
  });
  assert.deepEqual(wire.subarray(endOfHeaders + 4), Buffer.from(head ? "" : expected.body));
}

test("serves the five exact tuples with the approved bytes and headers", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const { scheme, host, method, route } of fixtureResources) {
    const wire = await exchange(port, request(method, route, ["Host: " + host]));
    verifyResponse(wire, fixtureResponse(scheme, host, method, route));
  }
});

test("rejects unknown hosts, host and route mismatches, and unknown routes", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const [host, route] of [
    ["unlisted.test", "/"],
    ["127.0.0.1", "/"],
    ["neutral.test", "/"],
    ["tracker.test", "/post-neutral.png"],
    ["fixture.test", "/favicon.ico"],
    ["fixture.test", "/missing"],
  ]) {
    verifyResponse(await exchange(port, request("GET", route, ["Host: " + host])), unavailable);
  }
});

test("rejects parsed methods other than GET", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const method of ["HEAD", "POST", "OPTIONS", "TRACE", "PUT", "DELETE"]) {
    verifyResponse(await exchange(port, request(method, "/", ["Host: fixture.test"])), unavailable,
      { head: method === "HEAD" });
  }
});

test("rejects malformed or noncanonical Host authorities", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const host of [
    "", "FIXTURE.TEST", "fixture.test.", "sub.fixture.test", "fixture.test:80",
    "fixture.test:" + port, "fixture.test:", "fixture.test:invalid", "fixture.test@unlisted.test",
    "fixture.test/unlisted", "fixture.test, neutral.test", "fixture.test neutral.test",
    "%66ixture.test", "[::1]",
  ]) {
    verifyResponse(await exchange(port, request("GET", "/", ["Host: " + host])), unavailable);
  }
});

test("rejects missing and repeated Host fields, including beyond the default field count", bounded, async (t) => {
  const { port } = await fixture(t);
  verifyResponse(await exchange(port, request("GET", "/", [])), unavailable);
  for (const fields of [
    ["Host: fixture.test", "Host: fixture.test"],
    ["Host: fixture.test", "hOsT: neutral.test"],
    ["Host: neutral.test", "Host: fixture.test"],
    ["Host: fixture.test", ...Array(2_100).fill("X:"), "Host: neutral.test"],
  ]) {
    verifyResponse(await exchange(port, request("GET", "/", fields)), unavailable);
  }
});

test("rejects query strings and raw target variants without normalizing them", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const target of [
    "/?", "/?synthetic=query", "/#synthetic", "//", "/%2F", "/%2e/", "/.", "/./",
    "http://fixture.test/", "https://fixture.test/", "http://neutral.test/baseline-neutral.png",
  ]) {
    verifyResponse(await exchange(port, request("GET", target, ["Host: fixture.test"])), unavailable);
  }
  const encodedAsset = request("GET", "/%62aseline-neutral.png", ["Host: neutral.test"]);
  verifyResponse(await exchange(port, encodedAsset), unavailable);
});

test("rejects body framing and expectations without reflecting synthetic request data", bounded, async (t) => {
  const { port } = await fixture(t);
  const marker = "fixture-test-sentinel";
  const safeHeaders = ["Host: fixture.test", "Cookie: synthetic=" + marker, "X-Synthetic: " + marker];
  verifyResponse(await exchange(port, request("GET", "/", safeHeaders)), fixtureResponse("http", "fixture.test", "GET", "/"));
  for (const [fields, body] of [
    [["Content-Length: " + marker.length], marker],
    [["Transfer-Encoding: chunked"], marker.length.toString(16) + "\r\n" + marker + "\r\n0\r\n\r\n"],
    [["Expect: 100-continue", "Content-Length: 1"], ""],
    [["Expect: " + marker], ""],
  ]) {
    const wire = await exchange(port, request("GET", "/", [...safeHeaders, ...fields], body));
    assert.equal(wire.includes(marker), false);
    verifyResponse(wire, unavailable);
  }
});

test("drops protocol switches and parser failures without echo and still serves valid requests", bounded, async (t) => {
  const { port } = await fixture(t);
  for (const input of [
    request("FIXTUREUNKNOWN", "/", ["Host: fixture.test"]),
    request("GET", "/", ["Host: fixture.test", "Bad Header: synthetic"]),
    request("GET", "/", ["Host: fixture.test", "X-Oversized: " + "x".repeat(16_384)]),
    request("GET", "/", ["Host: fixture.test", "Connection: upgrade", "Upgrade: synthetic"]),
  ]) {
    const wire = await exchange(port, input, { allowReset: true });
    assert.equal(wire.length, 0);
  }
  verifyResponse(await exchange(port, request("GET", "/", ["Host: fixture.test"])),
    fixtureResponse("http", "fixture.test", "GET", "/"));
});

test("never forwards absolute-form targets or CONNECT to a loopback sentinel", bounded, async (t) => {
  let connections = 0;
  const sentinel = createServer((socket) => {
    connections += 1;
    socket.destroy();
  });
  sentinel.listen({ host: loopback, port: 0 });
  t.after(() => new Promise((resolve) => sentinel.close(resolve)));
  await once(sentinel, "listening");
  const { port } = await fixture(t);
  const authority = loopback + ":" + sentinel.address().port;
  const absolute = request("GET", "http://" + authority + "/", ["Host: fixture.test"]);
  verifyResponse(await exchange(port, absolute), unavailable);
  const tunnel = request("CONNECT", authority, ["Host: " + authority]);
  assert.equal((await exchange(port, tunnel, { allowReset: true })).length, 0);
  assert.equal(connections, 0);
  await exchange(sentinel.address().port, "", { allowReset: true });
  assert.equal(connections, 1);
});

test("binds to explicit loopback and rejects invalid port values", bounded, async (t) => {
  const service = await fixture(t);
  assert.equal(service.host, loopback);
  assert.ok(service.port > 0 && service.port <= 65_535);
  for (const port of [-1, 65_536, 1.5, "80", null, {}, NaN]) {
    await assert.rejects(startFixtureService(port), {
      name: "RangeError", message: "Fixture port must be an integer from 0 through 65535.",
    });
  }
});

test("shutdown is repeatable, closes incomplete requests, and releases the port", bounded, async (t) => {
  const service = await fixture(t);
  const socket = openSocket(service.port);
  t.after(() => socket.destroy());
  await once(socket, "connect");
  const closed = waitForClose(socket, true);
  socket.write("GET / HTTP/1.1\r\nHost: fixture.test\r\n");
  const closing = service.close();
  assert.equal(service.close(), closing);
  await Promise.all([closing, closed]);
  await assert.rejects(exchange(service.port, ""), { code: "ECONNREFUSED" });
  const restarted = await startFixtureService(service.port);
  t.after(restarted.close);
  assert.equal(restarted.port, service.port);
});

test("bind failure leaves the occupying fixture intact and allows a clean restart", bounded, async (t) => {
  const service = await fixture(t);
  await assert.rejects(startFixtureService(service.port), {
    message: "Fixture service could not bind to loopback.",
  });
  verifyResponse(await exchange(service.port, request("GET", "/", ["Host: fixture.test"])),
    fixtureResponse("http", "fixture.test", "GET", "/"));
  await service.close();
  const restarted = await startFixtureService(service.port);
  t.after(restarted.close);
  assert.equal(restarted.port, service.port);
});
