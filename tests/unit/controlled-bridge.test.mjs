import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { runInNewContext } from "node:vm";
import { readFileSync } from "node:fs";
import { controlledPage } from "../../tools/fixture/controlled-page.mjs";
import { setupSelected, site } from "./selected-browser.mjs";
import { renderReceipt } from "../../extension/core/popup-receipt.mjs";

const tick = () => new Promise(resolve => setImmediate(resolve));
test("fixed fixture waits for a trusted choice and bridge acknowledgement", async () => {
  const script = controlledPage.body.match(/<script>([\s\S]*?)<\/script>/u)[1];
  const digest = createHash("sha256").update(script).digest("base64");
  assert.ok(controlledPage.headers["Content-Security-Policy"].includes("'sha256-" + digest + "'"));
  for (const choice of ["accept", "reject"]) {
    const handlers = new Map(), loads = [];
    const status = { dataset: {}, textContent: "" };
    const buttons = Object.fromEntries(["accept", "reject"].map(id => [id, { id, disabled: true,
      addEventListener(_, fn) { this.click = fn; } }]));
    const document = { getElementById: id => id === "fixture-status" ? status : buttons[id],
      addEventListener: (name, fn) => handlers.set(name, fn) };
    class Image {
      set src(value) { loads.push(value); queueMicrotask(() => this.onload()); }
    }
    runInNewContext(script, { document, Image, performance: { now: () => 100 } });
    await tick();
    assert.equal(status.dataset.prState, "ready");
    assert.equal(loads.length, 1);
    buttons[choice].click({ isTrusted: false });
    assert.equal(status.dataset.prState, "ready");
    buttons[choice].click({ isTrusted: true });
    await tick();
    assert.equal(loads.length, 1);
    await handlers.get("privacyreceipt-choice-ack")();
    assert.equal(loads.length, choice === "accept" ? 4 : 3);
    assert.equal(status.dataset.prComplete, "yes");
    await handlers.get("privacyreceipt-choice-ack")();
    assert.equal(loads.length, choice === "accept" ? 4 : 3);
  }
});
test("packaged isolated bridge sends only fixed markers after trusted manual interaction", async () => {
  const source = readFileSync(new URL("../../extension/core/controlled-bridge.js", import.meta.url), "utf8");
  const messages = [], events = [], handlers = new Map();
  const status = { dataset: { prState: "ready", prReady: "100.2" } };
  class Button { constructor(id) { this.id = id; this.disabled = false; } }
  class Event { constructor(type) { this.type = type; } }
  const document = { getElementById: () => status, addEventListener: (name, fn) => handlers.set(name, fn),
    dispatchEvent: event => events.push(event.type) };
  const window = {}; window.top = window;
  const context = { document, window, Event, HTMLButtonElement: Button,
    location: { origin: "http://fixture.test", pathname: "/", search: "", hash: "" },
    performance: { now: () => 10100.5, getEntriesByType: () => [{ startTime: 0 }] },
    MutationObserver: class { observe() {} },
    chrome: { runtime: { async sendMessage(message) { messages.push(message); return { accepted: true }; } } } };
  const result = runInNewContext(source, context);
  assert.equal(result.kind, "sample");
  assert.equal(messages.length, 1);
  const click = handlers.get("click");
  click({ isTrusted: false, target: new Button("accept"), timeStamp: 10100 });
  assert.equal(messages.length, 1);
  click({ isTrusted: true, target: new Button("reject"), timeStamp: 10100 });
  await tick();
  assert.equal(messages.length, 2);
  assert.deepEqual(Object.keys(messages[1]).sort(), ["at", "choice", "kind", "nav", "ready", "type"]);
  assert.equal(messages[1].choice, "reject");
  assert.deepEqual(events, ["privacyreceipt-choice-ack"]);
  click({ isTrusted: true, target: new Button("accept"), timeStamp: 10101 });
  assert.equal(messages.length, 2);
});
test("expected-origin mismatch cannot qualify or start a standalone capture", async () => {
  const h = await setupSelected();
  const detected = await h.popup.detect("https://other.test");
  assert.equal(detected.detection, "mismatch");
  assert.equal(await h.popup.start(), null);
  assert.equal((await h.status()).state, "idle");
  assert.equal((await h.popup.detect(site)).origin, site);
});
test("receipt observations render stacked labeled rows with provenance and counts", () => {
  const doc = { createElement(tag) { return { tag, children: [], textContent: "",
    append(...items) { this.children.push(...items); }, set innerHTML(_) { throw Error("unsafe"); } }; } };
  const mount = { replaceChildren(...items) { this.children = items; } };
  renderReceipt(doc, mount, { v: 2, status: "finalized", site: "example.test", total: 2,
    scope: { coverage: "limited", hosts: [{ scheme: "http", host: "example.test" }] },
    control: null, phases: { observation: { total: 2, rows: [{ domain: "example.test",
      party: "first", rule: null, count: 2 }] } } }, "local");
  const list = mount.children.find(n => n.className === "observation-list");
  assert.equal(list.children[0].tag, "dl");
  assert.deepEqual(list.children[0].children.map(n => n.textContent),
    ["Domain", "example.test", "Relationship", "First-party", "Classification", "Unclassified", "Count", "2"]);
  assert.ok(mount.children.some(n => n.textContent === "Phase count: 2"));
});
