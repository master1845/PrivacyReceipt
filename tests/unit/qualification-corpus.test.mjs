import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { negativeCorpus } from "../../tools/qualification/negative-corpus.mjs";
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
import { compareControlledReceipts } from "../../extension/core/comparison-view.mjs";

const source = new URL("../../evidence/session-100-review/artifacts/", import.meta.url);
const corpus = negativeCorpus(...["A-accept.json", "B-reject.json"].map(n => readFileSync(new URL(n, source))));
test("qualification import copies reject without accepting unsafe input", () => {
  for (const n of ["malformed", "unsupported", "oversized", "schema-invalid", "unsafe-text", "scope"]) {
    assert.equal(inspectReceiptDomains(corpus[n + ".json"]).kind, "rejected", n);
  }
});
test("qualification comparison copies produce the intended rejection categories", () => {
  const a = corpus["accept.json"];
  for (const [name, code] of [
    ["accept", "DUPLICATE_RUN"], ["same-choice", "SAME_CHOICE"], ["unconfirmed", "CONDITION_UNCONFIRMED"],
    ["timing", "TIMING_MISMATCH"], ["scope", "INVALID_RECEIPT"], ["baseline", "BASELINE_MISMATCH"],
  ]) {
    const result = compareControlledReceipts(a, corpus[name + ".json"], true);
    assert.equal(result.kind, "rejected", name);
    assert.equal(result.code, code, name);
  }
  assert.equal(compareControlledReceipts(a, corpus["reject.json"], false).code, "CONFIRMATION_REQUIRED");
  assert.equal(compareControlledReceipts(a, corpus["reject.json"], true).kind, "comparison");
  assert.equal(inspectReceiptDomains(corpus["incomplete.json"]).kind, "domain-validated");
  assert.equal(compareControlledReceipts(corpus["legacy-accept.json"], corpus["incomplete.json"], true).code, "INCOMPLETE");
  assert.equal(inspectReceiptDomains(corpus["scope.json"]).kind, "rejected");
});
