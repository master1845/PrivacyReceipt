import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Execute the shipped UI body. Stub only imports, browser APIs and worker transport.
const read = name => readFileSync(new URL("../../extension/" + name, import.meta.url), "utf8");
const body = read("controlled.mjs").replace(/^import .*;$/gm, "");
const turn = () => new Promise(resolve => setImmediate(resolve));
const finalized = (run, epoch = "one") => ({ epoch, run, state: "finalized" });
const idle = { epoch: "one", run: null, state: "idle" };
const decode = bytes => new TextDecoder().decode(bytes);
const receipt = bytes => ({ kind: "receipt", bytes, json: decode(bytes), receipt: { run: decode(bytes) } });

async function open(initial = finalized("A")) {
  const nodes = new Map(), calls = [], downloads = [], pauses = new Map();
  let state = initial, poll, prompts = 0, pair;
  function el(id) {
    if (!nodes.has(id)) nodes.set(id, {
      addEventListener(k, f) { this[k] = f; },
      replaceChildren(...children) { this.display = null; this.children = children; }
    });
    return nodes.get(id);
  }
  function sendMessage(m) {
    calls.push(m);
    let result = state;
    if (m.run && m.run === state.run && m.epoch === state.epoch) {
      if (m.type === "c-receipt") result = { kind: "current-receipt", json: m.run, operation: "ticket-" + m.run };
      if (m.type === "c-save" && m.operation === "ticket-" + m.run) result = { kind: "saved" };
      if (m.type === "c-discard") result = state = idle;
    }
    const pause = pauses.get(m.type);
    if (!pause) return result;
    pauses.delete(m.type);
    return new Promise(resolve => { pause.release = (value = result) => resolve(value); });
  }
  const document = { getElementById: el, querySelectorAll: () => [], body: { append() {} },
    createElement: () => ({ click() { downloads.push(this.href); }, remove() {} }) };
  const bindings = {
    document, chrome: { runtime: { sendMessage } }, setInterval(fn) { poll = fn; }, setTimeout() {},
    globalThis: { confirm() { prompts++; return true; } }, URL: { createObjectURL: blob => blob },
    canonicalReceipt: receipt, readLocalReceipt: file => receipt(new TextEncoder().encode(file)),
    renderReceipt(_, mount, value) { mount.display = value.run; },
    compareControlledReceipts(a, b, confirmed) {
      pair = [decode(a), decode(b)];
      return { kind: confirmed ? "comparison" : "rejected" };
    },
    renderComparison(_, mount, result) { mount.replaceChildren(result.kind); }
  };
  new Function(...Object.keys(bindings), body)(...Object.values(bindings));
  await turn();
  return { el, calls, downloads, poll, pair: () => pair, prompts: () => prompts,
    click: id => el(id).click(), peer(next) { state = next; },
    hold(type) { const pause = {}; pauses.set(type, pause); return pause; } };
}

function check(h, expected) {
  assert.equal(h.el("receipt").display ?? null, expected);
  for (const id of ["save", "export", "current-0", "current-1"]) assert.equal(h.el(id).disabled, !expected, id);
}
test("peer discard then replacement in the same epoch", async () => {
  const h = await open();
  check(h, "A");
  h.peer(idle); await h.poll(); check(h, null);
  h.peer(finalized("B")); await h.poll(); check(h, "B");
  await h.click("export"); assert.equal(await h.downloads[0].text(), "B");
  await h.click("current-0"); assert.equal(h.el("individual-0").display, "B");
});
for (const next of [finalized("B"), finalized("B", "two")]) {
  test("late receipt cannot displace replacement in epoch " + next.epoch, async () => {
    const h = await open(idle);
    h.peer(finalized("A"));
    const gate = h.hold("c-receipt"), first = h.poll();
    await turn();
    h.peer(next); await h.poll();
    gate.release(); await first;
    check(h, "B");
  });
}
test("peer discard during initial load, without a second poll", async () => {
  const h = await open(idle);
  h.peer(finalized("A"));
  const gate = h.hold("c-receipt"), first = h.poll();
  await turn(); h.peer(idle); gate.release(); await first; check(h, null);
});
test("local discard retires old status even after another run arrives", async () => {
  const h = await open();
  const gate = h.hold("c-status"), first = h.poll();
  await h.click("discard"); check(h, null);
  h.peer(finalized("B")); await h.poll(); gate.release(); await first; check(h, "B");
});
for (const id of ["save", "export", "current-0", "current-1"]) {
  test(id + " fails closed after unseen peer discard", async () => {
    const h = await open();
    h.peer(idle); await h.click(id);
    assert.equal(h.downloads.length, 0);
    assert.ok(!h.calls.some(m => m.type === "c-save"));
    assert.ok(!h.el("individual-0").display && !h.el("individual-1").display);
    check(h, null);
  });
}
test("delayed export snapshot loses to a newer poll", async () => {
  const h = await open(), gate = h.hold("c-receipt"), action = h.click("export");
  h.peer(finalized("B")); await h.poll(); gate.release(); await action;
  assert.equal(h.downloads.length, 0); check(h, "B");
});
test("late Save cannot mark replacement saved", async () => {
  const h = await open(), gate = h.hold("c-save"), action = h.click("save");
  await turn(); h.peer(finalized("B")); await h.poll();
  assert.equal(h.el("receipt").display, "B");
  gate.release(); await action; check(h, "B");
  assert.doesNotMatch(h.el("feedback").textContent ?? "", /saved locally/);
  await h.click("discard"); assert.equal(h.prompts(), 1);
});
test("normal actions and independent local and imported slot bytes survive replacement", async () => {
  const h = await open();
  await h.click("save"); assert.match(h.el("feedback").textContent, /saved locally/);
  await h.click("export"); assert.equal(await h.downloads[0].text(), "A");
  await h.click("current-0");
  await h.el("file-1").change({ preventDefault() {}, target: { files: ["import"] } });
  await h.click("discard"); assert.equal(h.prompts(), 0);
  h.peer(finalized("B")); await h.poll(); check(h, "B");
  await h.click("compare"); assert.deepEqual(h.pair(), ["A", "import"]);
});
test("invalid worker response disables actions and a later poll recovers", async () => {
  const h = await open(), gate = h.hold("c-status"), first = h.poll();
  gate.release(null); await first; check(h, null);
  await h.poll(); check(h, "A");
});
test("popup states prerequisites without pending qualification", () => {
  assert.match(read("popup.html"), /Use two fresh, matching Chrome profiles in normal mode\. In the fixed synthetic demo, manually choose Accept in one and Reject in the other\./);
  assert.doesNotMatch(read("popup.html"), /Native qualification remains pending/);
});

test("replacement between receipt ticket and Save rejects old operation", async () => {
  const h = await open(), gate = h.hold("c-receipt"), action = h.click("save");
  h.peer(finalized("B")); gate.release(); await action;
  assert.deepEqual(h.calls.find(m => m.type === "c-save"),
    { type: "c-save", epoch: "one", run: "A", operation: "ticket-A" });
  check(h, "B");
  assert.doesNotMatch(h.el("feedback").textContent ?? "", /saved locally/);
});
test("wrong receipt run is rejected even when worker status is unchanged", async () => {
  const h = await open(idle);
  h.peer(finalized("A"));
  const gate = h.hold("c-receipt"), first = h.poll();
  await turn(); await h.poll();
  gate.release({ kind: "current-receipt", json: "B" }); await first;
  check(h, null); await h.poll(); check(h, "A");
});
test("worker replacement invalidates even a reused run identifier", async () => {
  const h = await open();
  h.peer(finalized("A", "two")); await h.poll(); await h.click("save");
  assert.equal(h.calls.find(m => m.type === "c-save")?.epoch, "two");
});

const importSlot = (h, slot, file) =>
  h.el("file-" + slot).change({ preventDefault() {}, target: { files: [file] } });
function confirmPair(h, checked) {
  const confirmation = h.el("pair-confirm");
  confirmation.checked = checked;
  confirmation.change();
}
const comparison = h => h.el("comparison").children;
const feedback = h => h.el("feedback").textContent;

test("withdrawing confirmation clears the result and reconfirming requires Compare", async () => {
  const h = await open();
  await h.click("save");
  const saved = feedback(h);
  assert.match(saved, /saved locally/);
  await importSlot(h, 0, "accept");
  await importSlot(h, 1, "reject");
  confirmPair(h, true);
  await h.click("compare");
  assert.deepEqual(comparison(h), ["comparison"]);
  assert.equal(feedback(h), saved);
  confirmPair(h, false);
  assert.deepEqual(comparison(h), []);
  confirmPair(h, true);
  assert.deepEqual(comparison(h), []);
  await h.click("compare");
  assert.deepEqual(comparison(h), ["comparison"]);
  assert.equal(feedback(h), saved);
});

test("comparison prompts and rejections clear when inputs change", async () => {
  const h = await open();
  await h.click("compare");
  assert.equal(comparison(h)[0].textContent, "Select both receipts first.");
  assert.equal(feedback(h), undefined);
  await importSlot(h, 0, "accept");
  assert.deepEqual(comparison(h), []);
  await importSlot(h, 1, "reject");
  await h.click("compare");
  assert.deepEqual(comparison(h), ["rejected"]);
  await importSlot(h, 0, "new-accept");
  assert.deepEqual(comparison(h), []);
  confirmPair(h, true);
  await h.click("compare");
  assert.deepEqual(comparison(h), ["comparison"]);
  await importSlot(h, 1, "new-reject");
  assert.deepEqual(comparison(h), []);
  assert.equal(h.el("pair-confirm").checked, false);
  confirmPair(h, true);
  await h.click("compare");
  assert.deepEqual(h.pair(), ["new-accept", "new-reject"]);
  assert.deepEqual(comparison(h), ["comparison"]);
  assert.equal(feedback(h), undefined);
});

test("loss of a selected current run clears comparison while retaining its slot snapshot", async () => {
  const h = await open();
  await h.click("current-0");
  await importSlot(h, 1, "reject");
  confirmPair(h, true);
  await h.click("compare");
  assert.deepEqual(comparison(h), ["comparison"]);
  h.peer(idle);
  await h.poll();
  assert.deepEqual(comparison(h), []);
  assert.equal(h.el("pair-confirm").checked, false);
  assert.equal(h.el("individual-0").display, "A");
  assert.equal(feedback(h), "The current run changed.");
});
