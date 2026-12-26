import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { negativeCorpus } from "../../tools/qualification/negative-corpus.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { compareControlledReceipts } from "../../extension/core/comparison-view.mjs";
import { canonicalReceipt } from "../../extension/core/popup-receipt.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";

const source = new URL("../../evidence/session-100-review/artifacts/", import.meta.url);
const corpus = negativeCorpus(...["A-accept.json", "B-reject.json"].map(n => readFileSync(new URL(n, source))));
const encode = value => new TextEncoder().encode(JSON.stringify(value));

test("S102-C01 matched legacy versions reach the incomplete guard", () => {
  for (const name of ["legacy-accept", "incomplete"]) {
    assert.equal(inspectReceiptDomains(corpus[name + ".json"]).kind, "domain-validated");
  }
  assert.equal(compareControlledReceipts(corpus["legacy-accept.json"], corpus["incomplete.json"], true).code, "INCOMPLETE");
});

test("S102-C02 a changed controlled scope is rejected at the domain boundary", () => {
  assert.equal(inspectReceiptDomains(corpus["scope.json"]).code, "INVALID_INVARIANT");
  assert.equal(compareControlledReceipts(corpus["accept.json"], corpus["scope.json"], true).code, "INVALID_RECEIPT");
  // A complete controlled receipt must contain exactly the three fixture hosts.
  // No distinct, schema-valid complete controlled scope can reach comparison.
});

test("S102-C03 invalid imports return fixed errors without payload echo or storage writes", () => {
  const calls = [];
  const store = Object.fromEntries(["keys", "read", "create", "remove"].map(name =>
    [name, async () => { calls.push(name); throw Error("unexpected storage access"); }]));
  const repository = createReceiptRepository(store, { allocateId: () => "0".repeat(32) });
  for (const name of ["malformed", "unsupported", "oversized", "schema-invalid", "unsafe-text"]) {
    const bytes = corpus[name + ".json"];
    const parsed = canonicalReceipt(bytes);
    assert.equal(parsed.kind, "rejected", name);
    assert.deepEqual(Object.keys(parsed).sort(), ["code", "importEligible", "kind"]);
    assert.equal(repository.prepareSave(bytes, true).kind, "rejected", name);
    assert.doesNotMatch(JSON.stringify(parsed), /<img|synthetic-marker|src=/u);
  }
  assert.deepEqual(calls, []);
});
