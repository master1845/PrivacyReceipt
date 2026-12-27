import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { serializeReceipt } from "../../extension/core/receipt-wire.mjs";
import { canonicalReceipt, readLocalReceipt, renderReceipt } from "../../extension/core/popup-receipt.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { reviewReportedFixtureComparison } from "../../tools/comparison/reported-fixture-comparison.mjs";
import { calculateSyntheticComparison } from "../../tools/comparison/synthetic-comparison.mjs";

const vector = (choice) => new Uint8Array(readFileSync(new URL(
  "../fixtures/controlled-v2/" + choice + ".json", import.meta.url,
)));
const encode = (value) => new TextEncoder().encode(JSON.stringify(value));
const decode = (value) => new TextDecoder().decode(value);
const receipt = (choice) => JSON.parse(decode(vector(choice)));
const update = (choice, change) => {
  const value = receipt(choice);
  change(value);
  return encode(value);
};
const preview = (bytes) => readLocalReceipt({
  size: bytes.length, arrayBuffer: async () => bytes.slice().buffer,
});
const removeOne = ({ phases, ...rest }) => {
  phases.post.rows.pop();
  return { ...rest, phases: { ...phases, post: { rows: phases.post.rows, total: 2 } }, total: 4 };
};
const legacy = (choice) => {
  const { policy: _, ...value } = receipt(choice);
  return { ...value, v: 1, status: "complete" };
};

test("controlled v2 uses exact bound schema and approved golden bytes, independently of row or object order", () => {
  const fields = ["v", "policy", "run", "mode", "status", "reason", "site", "domainRev",
    "scope", "control", "phases", "total"];
  for (const choice of ["accept", "reject"]) {
    const input = receipt(choice);
    const original = vector(choice);
    assert.deepEqual(Object.keys(input), fields);
    assert.equal(input.policy, "observational-start-controlled-v1");
    assert.equal(input.status, "finalized");
    assert.equal(input.reason, null);
    assert.equal(decode(original).includes("\n"), false);
    const parsed = inspectReceiptDomains(original);
    assert.equal(parsed.kind, "domain-validated");
    assert.equal(parsed.provenance, "reported");
    assert.equal(parsed.comparisonEligible, false);
    assert.deepEqual(serializeReceipt(parsed.candidate).bytes, original);

    input.phases.baseline.rows.reverse();
    input.phases.post.rows.reverse();
    const reversed = Object.fromEntries(Object.entries(input).reverse());
    assert.deepEqual(canonicalReceipt(encode(reversed)).bytes, original);
    input.scope.hosts.reverse();
    assert.equal(inspectReceiptDomains(encode(input)).kind, "rejected");
    assert.deepEqual(serializeReceipt(input).bytes, original);
  }
});

test("controlled v2 rejects invalid combinations, intrinsic timing and unsafe fields", () => {
  const mutations = [
    ["unknown policy", (r) => { r.policy = "future-policy"; }],
    ["standalone policy", (r) => { r.policy = "observational-start-v1"; }],
    ["standalone binding", (r) => { r.mode = "standalone"; }],
    ["status", (r) => { r.status = "complete"; }],
    ["reason", (r) => { r.reason = "continuity"; }],
    ["site", (r) => { r.site = null; }],
    ["domain revision", (r) => { r.domainRev = "psl-2"; }],
    ["missing scope", (r) => { r.scope.hosts.pop(); }],
    ["wrong scheme", (r) => { r.scope.hosts[2].scheme = "https"; }],
    ["coverage", (r) => { r.scope.coverage = "limited"; }],
    ["fixture", (r) => { r.control.fixture = "other"; }],
    ["fixture revision", (r) => { r.control.revision = 2; }],
    ["protocol", (r) => { r.control.protocol = 2; }],
    ["choice", (r) => { r.control.choice = null; }],
    ["start", (r) => { r.control.startBeforeNavigation = false; }],
    ["readiness", (r) => { r.control.readiness = "unavailable"; }],
    ["choice marker", (r) => { r.control.marker = "ambiguous"; }],
    ["missing interval", (r) => { r.control.navToChoice = null; }],
    ["ready tolerance", (r) => { r.control.readyToChoice = [8999, 9000]; }],
    ["chronology", (r) => { r.control.navToChoice = [0, 9000]; }],
    ["early stop uncertainty", (r) => { r.control.choiceToStop = [9999, 10000]; }],
    ["elapsed limit", (r) => { r.control.choiceToStop = [10000, 300001]; }],
    ["observed version missing", (r) => { r.control.versionSource = "observed"; r.control.chrome = null; }],
    ["mixed version missing", (r) => { r.control.versionSource = "mixed"; r.control.extension = null; }],
    ["missing phase", (r) => { r.phases.post = null; }],
    ["row", (r) => { r.phases.post.rows[2].rule = null; }],
    ["unknown", (r) => { Object.assign(r.phases.post.rows[2], { domain: null, party: "unknown", rule: null }); }],
    ["duplicate", (r) => { r.phases.post.rows[2] = r.phases.post.rows[1]; }],
    ["phase total", (r) => { r.phases.post.total++; r.total++; }],
    ["receipt total", (r) => { r.total++; }],
    ["native claim", (r) => { r.runtimeQualified = true; }],
    ["claim in control", (r) => { r.control.authenticated = true; }],
    ["private field", (r) => { r.control.confirm.url = "https://example.test/private-sentinel"; }],
    ["string limit", (r) => { r.control.chrome = "1".repeat(254); }],
  ];
  for (const [name, change] of mutations) {
    const bytes = update("accept", change);
    const result = inspectReceiptDomains(bytes);
    assert.equal(result.kind, "rejected", name);
    assert.doesNotMatch(JSON.stringify(result), /private-sentinel|https:\/\//);
    assert.equal(serializeReceipt(JSON.parse(decode(bytes))).kind, "rejected", name);
  }

  const original = decode(vector("accept"));
  for (const json of [
    original.replace('"choice":"accept"', '"choice":"reject","choice":"accept"'),
    original.replace('"confirm":{', '"confirm":{"__proto__":null,'),
    "\uFEFF" + original, " ".repeat(65537) + original,
  ]) assert.equal(inspectReceiptDomains(new TextEncoder().encode(json)).kind, "rejected");
  assert.equal(inspectReceiptDomains(Uint8Array.of(255)).kind, "rejected");

  const bounds = update("accept", (r) => {
    r.control.readyToChoice = [9000, 11000];
    r.control.navToChoice = [9000, 11000];
    r.control.choiceToStop = [10000, 300000];
    r.control.chrome = null; // Permitted to view with operator-source uncertainty.
  });
  assert.equal(inspectReceiptDomains(bounds).kind, "domain-validated");
});

test("reported review rejects incompatible pairs before requesting confirmation", async () => {
  const a = vector("accept");
  const r = vector("reject");
  const invalid = [
    ["cross version", encode(legacy("accept")), r, "VERSION_MISMATCH"],
    ["old same version", encode(legacy("accept")), encode(legacy("reject")), "UNSUPPORTED_VERSION"],
    ["unsupported policy", update("accept", (x) => { x.policy = "future-policy"; }), r, "UNSUPPORTED_POLICY"],
    ["unsupported fixture", update("accept", (x) => { x.control.fixture = "other"; }), r, "UNSUPPORTED_VERSION"],
    ["unsupported domain revision", update("accept", (x) => { x.domainRev = "psl-2"; }), r, "UNSUPPORTED_VERSION"],
    ["short scope", update("accept", (x) => { x.scope.hosts.pop(); }), r, "INVALID_RECEIPT"],
    ["same choice", a, update("accept", (x) => { x.run = receipt("reject").run; }), "SAME_CHOICE"],
    ["duplicate run", a, update("reject", (x) => { x.run = receipt("accept").run; }), "DUPLICATE_RUN"],
    ["mismatched versions", a, update("reject", (x) => { x.control.chrome = "159"; }), "ENVIRONMENT_MISMATCH"],
    ["unconfirmed conditions", a, update("reject", (x) => { x.control.confirm.sameNetwork = null; }),
      "CONDITION_UNCONFIRMED"],
    ["unknown reported version", a, update("reject", (x) => { x.control.chrome = null; }), "CONDITION_UNCONFIRMED"],
    ["interaction", a, update("reject", (x) => { x.control.confirm.interaction = "fixture-script-1"; }),
      "ENVIRONMENT_MISMATCH"],
    ["uncertainty mismatch", a, update("reject", (x) => { x.control.navToChoice = [10499, 11500]; }), "TIMING_MISMATCH"],
    ["oracle mismatch", encode(removeOne(receipt("accept"))), r, "ORACLE_MISMATCH"],
    ["baseline mismatch", a, update("reject", (x) => { x.phases.baseline = { rows: [], total: 0 }; x.total -= 2; }),
      "BASELINE_MISMATCH"],
  ];
  for (const [name, left, right, code] of invalid) {
    let prompted = false;
    const result = await reviewReportedFixtureComparison(left, right, () => { prompted = true; return true; });
    assert.equal(result.code, code, name);
    assert.equal(prompted, false, name);
    assert.equal(result.comparisonEligible, false);
    assert.equal(result.phases, undefined);
  }
});

test("one explicit confirmation binds immutable reported snapshots and yields the frozen oracle", async () => {
  const a = vector("accept");
  const r = vector("reject");
  for (const choice of [undefined, () => null, () => false, () => "yes"]) {
    const refused = await reviewReportedFixtureComparison(a, r, choice);
    assert.equal(refused.code, "CONFIRMATION_REQUIRED");
    assert.equal(refused.phases, undefined);
  }
  const failed = await reviewReportedFixtureComparison(a, r, () => { throw new Error("private-sentinel"); });
  assert.equal(failed.code, "CONFIRMATION_FAILED");
  assert.doesNotMatch(JSON.stringify(failed), /private-sentinel/);

  let prompts = 0;
  const reviewed = await reviewReportedFixtureComparison(r, a, async ({ label, confirmation, arms }) => {
    prompts++;
    assert.equal(label, "Reported fixture comparison");
    assert.match(confirmation, /both observations followed the reviewed independent-profile fixture protocol/);
    assert.equal(arms.accept.label, "Imported · conditions reported");
    assert.equal(arms.reject.provenance, "reported");
    assert.ok(Object.isFrozen(arms.accept.receipt.phases.post.rows));
    // The caller may change its selection bytes while the separate confirmation is open.
    await Promise.resolve();
    a.fill(0);
    return true;
  });
  assert.equal(prompts, 1);
  assert.equal(reviewed.kind, "reported-fixture-review");
  assert.equal(reviewed.runtimeQualified, false);
  assert.equal(reviewed.comparisonEligible, false);
  assert.equal(reviewed.reviewOnly, true);
  assert.deepEqual(reviewed.totals, { accept: 5, reject: 4 });
  assert.deepEqual(reviewed.phases.baseline.totals, { accept: 2, reject: 2 });
  assert.deepEqual(reviewed.phases.post.totals, { accept: 3, reject: 2 });
  assert.deepEqual(reviewed.phases.baseline.presence.acceptOnly, []);
  assert.deepEqual(reviewed.phases.post.presence.acceptOnly, ["tracker.test"]);
  assert.deepEqual(reviewed.phases.post.presence.rejectOnly, []);
  assert.deepEqual(reviewed.phases.post.sharedCountDifferences, []);
});

test("oracle mismatch remains viewable, stores only on Save Import and reopens as a reported import", async () => {
  const records = new Map();
  const storage = {
    keys: async () => [...records.keys()], read: async (id) => records.get(id),
    create: async (id, bytes) => { records.set(id, bytes); return "created"; },
    remove: async (id) => { records.delete(id); },
  };
  const id = "a".repeat(32);
  const repo = () => createReceiptRepository(storage, { allocateId: () => id });
  const repository = repo();
  const app = createReceiptCommands(repository);
  const selected = await preview(encode(removeOne(receipt("accept"))));
  assert.equal(selected.kind, "receipt");
  assert.equal(selected.comparisonEligible, false);
  assert.equal(records.size, 0);

  const doc = { createElement(tag) {
    return {
      tag, textContent: "", children: [],
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      set innerHTML(_value) { throw Error("unsafe rendering"); },
    };
  } };
  const mount = doc.createElement("div");
  renderReceipt(doc, mount, selected.receipt, "imported");
  assert.ok(mount.children.some(({ textContent }) => textContent === "Imported receipt. Reported conditions are unverified."));
  assert.ok(mount.children.some(({ textContent }) => textContent.includes("differ from the expected demo results")));
  assert.ok(mount.children.some(({ textContent }) => textContent === "After choice"));

  assert.equal(repository.prepareSave(selected.bytes, false).code, "CONTROLLED_LOCAL_UNAVAILABLE");
  assert.equal(app.handle({ type: "save-import", json: selected.json }).code, "STALE_COMMAND");
  assert.equal(records.size, 0);
  const invalidTicket = app.handle({ type: "import-ticket" });
  const unsafe = { ...selected.receipt, runtimeQualified: true, url: "https://example.test/private-sentinel" };
  assert.equal((await app.handle({ type: "save-import", operation: invalidTicket.operation,
    json: JSON.stringify(unsafe) })).kind, "rejected");
  assert.equal(records.size, 0);

  const saveImport = () => app.handle({
    type: "save-import", operation: app.handle({ type: "import-ticket" }).operation, json: selected.json,
  });
  assert.equal((await saveImport()).kind, "saved");
  assert.equal((await saveImport()).kind, "duplicate");
  assert.deepEqual([...records.get(id).subarray(0, 2)], [1, 1]);
  const reopened = createReceiptCommands(repo());
  const opened = await reopened.handle({ type: "read-saved", id });
  assert.equal(opened.imported, true);
  assert.equal(opened.json, selected.json);
  assert.deepEqual((await preview(encode(JSON.parse(opened.json)))).bytes, selected.bytes);
  assert.equal(reopened.handle({ type: "compare" }), undefined);

  records.get(id)[1] = 2;
  assert.equal((await repo().list()).code, "CORRUPT_STORE");
});

test("legacy controlled bytes and the legacy synthetic calculator remain version-bounded", async () => {
  assert.equal(calculateSyntheticComparison(vector("accept"), vector("reject")).code, "INVALID_SYNTHETIC_INPUT");
  for (const choice of ["accept", "reject"]) {
    const v1 = legacy(choice);
    assert.deepEqual((await preview(encode(v1))).bytes, encode(v1));
  }
});
