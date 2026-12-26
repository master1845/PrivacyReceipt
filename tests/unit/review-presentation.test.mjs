import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { createReviewSelection } from "../../tools/comparison/review-selection.mjs";
import { buildReviewPage } from "../../tools/comparison/build-review-page.mjs";
import { mountReviewPage } from "../../tools/comparison/review-page.mjs";

const fixture = (choice) => new Uint8Array(readFileSync(new URL(
  "../fixtures/controlled-v2/" + choice + ".json", import.meta.url,
)));
const encoder = new TextEncoder();
const file = (bytes) => ({ size: bytes.byteLength, arrayBuffer: async () => bytes.slice().buffer });
const input = (choice, edit) => {
  const receipt = JSON.parse(new TextDecoder().decode(fixture(choice)));
  edit(receipt);
  return file(encoder.encode(JSON.stringify(receipt)));
};

function testDocument() {
  const ids = new Map();
  function createElement(tagName) {
    const handlers = new Map();
    return {
      tagName, children: [], hidden: false, disabled: false, textContent: "",
      set innerHTML(_value) { throw Error("Unsafe HTML sink"); },
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      addEventListener(name, handler) { handlers.set(name, handler); },
      click() { return handlers.get("click")?.(); },
      change() { return handlers.get("change")?.(); },
      focus() {},
    };
  }

  const doc = { createElement, getElementById(id) {
    if (!ids.has(id)) ids.set(id, createElement("section"));
    return ids.get(id);
  } };
  return doc;
}

const flatten = (node) => [node.textContent, ...node.children.map(flatten)].filter(Boolean).join(" ");
const tick = () => new Promise((resolve) => setImmediate(resolve));

async function pick(doc, index, selected) {
  const picker = doc.getElementById("file-" + index);
  picker.files = [selected];
  picker.change();
  await tick();
  assert.equal(picker.value, "");
}

test("an imported pair renders the frozen totals and domain difference only after confirmation", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  const get = (id) => doc.getElementById(id);
  await pick(doc, 0, file(fixture("reject"))); // Inputs need not be in choice order.
  await pick(doc, 1, file(fixture("accept")));
  const reviewing = get("review").click();
  assert.equal(get("report").hidden, true);
  assert.equal(get("confirmation").hidden, false);
  assert.match(flatten(get("confirmation")), /both observations followed the reviewed independent-profile fixture protocol/);
  get("confirmation").children[2].children[0].click();
  await reviewing;

  assert.equal(get("report").hidden, false);
  const output = flatten(get("report"));
  assert.match(output, /Reported fixture comparison/);
  assert.match(output, /Imported · conditions reported/);
  assert.match(output, /The operator confirmed/);
  assert.match(output, /Native execution remains unverified/);
  assert.match(output, /Observed request starts Window Accept Reject Baseline 2 2 Post-choice 3 2 Total 5 4/);
  assert.match(output, /Post-choice · Accept-only: tracker\.test · Reject-only: None/);
  assert.match(output, /Measurement policy · observational-start-controlled-v1/);
  assert.match(output, /Fixture · consent-demo · revision 1 · protocol 1 · domain policy psl-1/);
  assert.match(output, /Scope · http:\/\/fixture\.test, http:\/\/neutral\.test, http:\/\/tracker\.test/);
});

test("fixed rejection copy leaves the independently valid inputs viewable", async () => {
  const cases = [
    ["version", (r) => { r.v = 1; delete r.policy; r.status = "complete"; }, /different versions/],
    ["policy", (r) => { r.policy = "unsupported"; }, /unsupported measurement policy/],
    ["fixture revision", (r) => { r.control.revision++; }, /fixture revision/],
    ["domain revision", (r) => { r.domainRev = "other"; }, /domain policy revision/],
    ["scope", (r) => { r.scope.hosts.pop(); }, /declared scope/],
    ["same choices", (r) => { r.control.choice = "accept"; }, /same consent choice/],
    ["oracle mismatch", (r) => { r.phases.post.rows[1].count++; r.phases.post.total++; r.total++; }, /fixture expectations/],
    ["unsafe field", (r) => { r.url = '<img src="https://outside.test" onerror="private-sentinel">'; },
      /missing or unsupported receipt fields/],
  ];
  for (const [name, update, expected] of cases) {
    const doc = testDocument();
    const get = (id) => doc.getElementById(id);
    mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
    await pick(doc, 0, file(fixture("accept")));
    await pick(doc, 1, input("reject", update));
    if (!get("review").disabled) await get("review").click();
    assert.equal(get("confirmation").hidden, true, name);
    assert.equal(get("report").hidden, true, name);
    assert.match(flatten(get("receipt-1")) + " " + flatten(get("outcome")), expected, name);
    assert.match(flatten(get("receipt-0")), /View individual observation/, name);
    if (name === "oracle mismatch") assert.match(flatten(get("receipt-1")), /View individual observation/);
    assert.doesNotMatch(flatten(get("receipt-1")) + " " + flatten(get("outcome")), /outside\.test|private-sentinel|<img/);
  }

  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, file(encoder.encode('{"choice":"private-sentinel"')));
  assert.match(flatten(doc.getElementById("receipt-0")), /not a valid receipt JSON/);
  assert.doesNotMatch(flatten(doc.getElementById("receipt-0")), /private-sentinel/);
});

test("confirmation tokens and file reads expire on selection changes", async () => {
  let state;
  const controller = createReviewSelection((update) => { state = update; });
  let resolveOlder;
  const slow = { size: fixture("accept").length, arrayBuffer: () => new Promise((resolve) => { resolveOlder = resolve; }) };
  const oldRead = controller.choose(0, slow);
  await controller.choose(0, file(fixture("reject")));
  resolveOlder(fixture("accept").buffer);
  assert.equal((await oldRead).code, "STALE_SELECTION");
  assert.equal(state.slots[0].receipt.control.choice, "reject");
  await controller.choose(1, file(fixture("accept")));
  const oldReview = controller.review();
  const oldPrompt = state.confirmation;
  assert.ok(Object.isFrozen(oldPrompt.request.arms.accept.receipt));
  await controller.choose(0, file(fixture("reject")));
  assert.equal(controller.confirm(oldPrompt.token, true), false);
  assert.equal((await oldReview).code, "STALE_SELECTION");
  assert.equal(state.outcome, undefined);

  const refused = controller.review();
  assert.equal(controller.confirm(state.confirmation.token, false), true);
  assert.equal((await refused).code, "CONFIRMATION_REQUIRED");
  assert.equal(state.outcome.phases, undefined);

  const accepted = controller.review();
  const newPrompt = state.confirmation;
  assert.equal(controller.confirm(oldPrompt.token, true), false);
  assert.equal(controller.confirm(newPrompt.token, true), true);
  assert.equal(controller.confirm(newPrompt.token, true), false);
  const result = await accepted;
  assert.equal(result.arms.accept.receipt, newPrompt.request.arms.accept.receipt);
  assert.equal(result.arms.reject.receipt, newPrompt.request.arms.reject.receipt);
  assert.equal(result.reviewOnly, true);
  assert.equal(result.comparisonEligible, false);
  assert.equal(result.runtimeQualified, false);

  const staleAfterConfirm = controller.review();
  assert.equal(controller.confirm(state.confirmation.token, true), true);
  controller.clear();
  assert.equal((await staleAfterConfirm).code, "STALE_SELECTION");
  assert.equal(state.outcome, undefined);
});

test("example mode is explicitly synthetic and switching to a real file clears the example pair", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  const get = (id) => doc.getElementById(id);
  get("examples").click();
  assert.equal(get("synthetic-note").hidden, false);
  const reviewing = get("review").click();
  assert.match(flatten(get("confirmation")), /synthetic example receipts/);
  get("confirmation").children[2].children[0].click();
  await reviewing;
  assert.match(flatten(get("report")), /Synthetic example results/);
  assert.doesNotMatch(flatten(get("report")), /The operator confirmed/);
  await pick(doc, 0, file(fixture("accept")));
  assert.equal(get("synthetic-note").hidden, true);
  assert.equal(get("report").hidden, true);
  assert.equal(get("review").disabled, true);
  assert.match(flatten(get("receipt-1")), /Choose a receipt/);
});

test("the shipped HTML boots its embedded graph and requires no network, storage or extension API", async () => {
  const html = buildReviewPage();
  const mapText = html.match(/<script type="importmap">([^<]+)<\/script>/)[1];
  const entry = html.match(/<script type="module">([^<]+)<\/script>/)[1];
  const css = html.match(/<style>([^<]+)<\/style>/)[1];
  assert.equal(buildReviewPage(), html);
  assert.match(html, /default-src 'none'/);
  assert.match(html, /connect-src 'none'/);
  for (const source of [mapText, entry, css]) {
    const hash = createHash("sha256").update(source).digest("base64");
    assert.ok(html.includes("'sha256-" + hash + "'"));
  }
  assert.doesNotMatch(html, /unsafe-inline|unsafe-eval|<script[^>]+src|<link|https?:\/\//);
  const { imports } = JSON.parse(mapText);
  assert.ok(Object.keys(imports).length > 5);
  assert.ok(Object.values(imports).every((url) => url.startsWith("data:text/javascript;base64,")));
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (Object.hasOwn(imports, specifier)) return { url: imports[specifier], shortCircuit: true };
      return next(specifier, context);
    },
  });
  const doc = testDocument();
  const previous = new Map();
  try {
    for (const key of ["document", "fetch", "XMLHttpRequest", "WebSocket", "indexedDB",
      "localStorage", "sessionStorage", "chrome"]) {
      previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
      Object.defineProperty(globalThis, key, key === "document" ? { configurable: true, value: doc } : {
        configurable: true, get() { throw Error("Unexpected offline capability: " + key); },
      });
    }

    await import("data:text/javascript;base64," + Buffer.from(entry).toString("base64"));
    doc.getElementById("examples").click();
    const reviewing = doc.getElementById("review").click();
    doc.getElementById("confirmation").children[2].children[0].click();
    await reviewing;
    assert.match(flatten(doc.getElementById("report")), /tracker\.test/);
  } finally {
    hooks.deregister();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test("production exposes the controlled controller with only approved permissions", () => {
  const extension = new URL("../../extension/", import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL("manifest.json", extension), "utf8"));
  assert.deepEqual(manifest.permissions, ["webRequest", "webNavigation", "activeTab"]);
  assert.deepEqual(manifest.optional_permissions, ["scripting"]);
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.optional_host_permissions, ["http://*/*", "https://*/*"]);
  assert.match(readFileSync(new URL("controlled.html", extension), "utf8"), /Start controlled run/);
  for (const file of readdirSync(extension, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !/\.(?:mjs|html|json)$/.test(file.name) || file.name === "tldts-7.6.9.mjs") continue;
    const source = readFileSync(file.parentPath + "/" + file.name, "utf8");
    assert.doesNotMatch(source, /reviewReportedFixtureComparison|createReviewSelection|mountReviewPage|review-template/);
  }
});

function legacyReceipt(edit = () => {}) {
  const receipt = JSON.parse(new TextDecoder().decode(fixture("accept")));
  receipt.v = 1;
  delete receipt.policy;
  receipt.status = "complete";
  edit(receipt);
  return file(encoder.encode(JSON.stringify(receipt)));
}

const incomplete = (receipt) => {
  receipt.status = "incomplete";
  receipt.reason = "continuity";
};

test("F02 displays incomplete legacy receipts with both phases as partial", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, legacyReceipt(incomplete));
  const output = flatten(doc.getElementById("receipt-0"));
  assert.match(output, /Status · Incomplete/);
  assert.match(output, /Reason · continuity/);
  assert.match(output, /Coverage · fixture/);
  assert.match(output, /Partial counts/);
  assert.match(output, /Baseline 2 · Post-choice 3 · Total 5/);
});

test("F02 distinguishes unavailable phases from observed zero in incomplete receipts", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, legacyReceipt((r) => {
    incomplete(r);
    r.phases.baseline = { total: 0, rows: [] };
    r.phases.post = null;
    r.total = 0;
  }));
  const output = flatten(doc.getElementById("receipt-0"));
  assert.match(output, /Partial counts/);
  assert.match(output, /Baseline 0 · Post-choice unavailable · Total 0/);
  assert.match(output, /Baseline · No starts reported/);
  assert.match(output, /Post-choice · Unavailable/);
});

test("F02 complete legacy receipts show completion and coverage without warnings", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, legacyReceipt());
  const output = flatten(doc.getElementById("receipt-0"));
  assert.match(output, /Status · Complete/);
  assert.match(output, /Coverage · fixture/);
  assert.match(output, /Counts · Baseline 2/);
  assert.doesNotMatch(output, /Incomplete|Partial counts|Reason ·/);
});

test("F02 v2 retains finalized reported provenance and oracle semantics", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, file(fixture("accept")));
  const output = flatten(doc.getElementById("receipt-0"));
  assert.match(output, /Imported · conditions reported/);
  assert.match(output, /Status · Finalized/);
  assert.match(output, /Coverage · fixture/);
  assert.match(output, /Version source · operator/);
  assert.doesNotMatch(output, /Incomplete|Partial counts|Reason ·|independently verified/);
});

test("F02 rejected pair retains individual incomplete warnings and inert text", async () => {
  const doc = testDocument();
  mountReviewPage(doc, [fixture("accept"), fixture("reject")]);
  await pick(doc, 0, legacyReceipt(incomplete));
  await pick(doc, 1, legacyReceipt((r) => {
    incomplete(r);
    r.reason = "permission";
    r.run = "00000000-0000-4000-8000-000000000002";
  }));
  await doc.getElementById("review").click();
  assert.match(flatten(doc.getElementById("outcome")), /two finalized observations/);
  assert.equal(doc.getElementById("report").hidden, true);
  assert.match(flatten(doc.getElementById("receipt-0")), /Reason · continuity/);
  assert.match(flatten(doc.getElementById("receipt-1")), /Reason · permission/);
  await pick(doc, 1, input("reject", (r) => { r.site = "<img onerror=private-sentinel>"; }));
  assert.doesNotMatch(flatten(doc.getElementById("receipt-1")), /<img|private-sentinel/);
});
