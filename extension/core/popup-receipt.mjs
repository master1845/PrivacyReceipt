import { inspectReceiptDomains } from "./receipt-domain-validator.mjs";
import { serializeReceipt } from "./receipt-wire.mjs";
import { matchesFixtureOracle } from "./receipt-conditions.mjs";
import { normalizeHostname } from "./domain-policy.mjs";
import { MAX_HOSTS } from "./receipt-parser.mjs";

export const MAX_FILE_BYTES = 64 * 1024;

export function captureSelection(page, additional) {
  if (page.length > 8192 || additional.length > 4300 || !/^https?:\/\//.test(page) || /[?#\s\\]/u.test(page) || /^https?:\/\/[^/]*@/.test(page)) return null;
  function supported(url) {
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password && !url.port &&
      normalizeHostname(url.hostname) === url.hostname;
  }
  try {
    const url = new URL(page);
    if (!supported(url)) return null;
    const patterns = new Set([url.origin + "/*"]);
    for (const entry of additional.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)) {
      const origin = new URL(entry);
      if (!supported(origin) || (entry !== origin.origin && entry !== origin.origin + "/")) return null;
      patterns.add(origin.origin + "/*");
    }
    return patterns.size <= MAX_HOSTS
      ? { pageUrl: url.href, origin: url.origin, patterns: [...patterns] }
      : null;
  } catch {
    return null;
  }
}

export function canonicalReceipt(bytes) {
  const checked = inspectReceiptDomains(bytes);
  if (checked.kind !== "domain-validated") return checked;
  const wire = serializeReceipt(checked.candidate);
  return wire.kind !== "serialized" ? wire : {
    kind: "receipt", receipt: checked.candidate, bytes: wire.bytes,
    json: new TextDecoder().decode(wire.bytes), comparisonEligible: false,
  };
}

export async function readLocalReceipt(file) {
  if (!file || !Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_FILE_BYTES) {
    return { kind: "rejected", code: "FILE_SIZE" };
  }
  return canonicalReceipt(new Uint8Array(await file.arrayBuffer()));
}

export function discardNeedsConfirmation(view) {
  return view?.source === "current" && view.saved !== true;
}

export function renderReceipt(doc, mount, receipt, provenance) {
  const node = (tag, value) => {
    const element = doc.createElement(tag);
    element.textContent = value;
    return element;
  };
  const content = [
    node("h3", receipt.site ?? "Site unresolved"),
    node("p", receipt.v === 2 ? "Finalized observation" : "Legacy v1 receipt · " + receipt.status),
  ];
  if (receipt.v === 1) content.push(node("p", "This receipt uses the earlier measurement contract."));
  if (receipt.reason) content.push(node("p", "Recorded reason: " + receipt.reason));
  const controlledV2 = receipt.v === 2 && receipt.mode === "controlled";
  if (provenance === "imported") {
    content.push(node("p", controlledV2 ? "Imported · conditions reported" :
      "Imported receipt. Capture conditions are reported."));
  }
  if (controlledV2 && !matchesFixtureOracle(receipt)) {
    content.push(node("p", "Reported counts differ from the fixture oracle. This receipt is ineligible for comparison."));
  }
  if (receipt.control) {
    content.push(node("p", "Reported fixture: " + receipt.control.fixture +
      " · choice: " + (receipt.control.choice ?? "unknown") + " · comparison unavailable"));
  }
  const partial = receipt.status === "incomplete";
  content.push(node("p", (partial ? "Partial recorded attempts: " :
    receipt.v === 2 ? "Admitted observations: " : "Recorded attempts: ") + receipt.total));
  content.push(node("p", "Coverage: " + receipt.scope.coverage));
  const scope = doc.createElement("ul");
  for (const { scheme, host } of receipt.scope.hosts) scope.append(node("li", scheme + "://" + host));
  content.push(scope);
  for (const [phase, data] of Object.entries(receipt.phases)) {
    const title = { observation: "Observation", baseline: "Baseline", post: "Post-choice" }[phase];
    content.push(node("h3", title));
    if (partial && data) content.push(node("p", "Partial phase count: " + data.total));
    if (!data || !data.rows.length) {
      content.push(node("p", data ? "No eligible observations were recorded." : "Phase unavailable."));
      continue;
    }
    const table = doc.createElement("table");
    const heads = doc.createElement("tr");
    for (const label of ["Domain", "Relationship", "Classification", partial ? "Partial count" : "Count"]) {
      const th = node("th", label);
      th.scope = "col";
      heads.append(th);
    }
    const head = doc.createElement("thead");
    head.append(heads);
    table.append(head);
    const body = doc.createElement("tbody");
    for (const row of data.rows) {
      const tr = doc.createElement("tr");
      for (const value of [row.domain ?? "Unknown", { first: "First-party", third: "Third-party",
        unknown: "Unknown" }[row.party], row.rule ?? "Unclassified", String(row.count)]) {
        tr.append(node("td", value));
      }
      body.append(tr);
    }
    table.append(body);
    content.push(table);
  }
  mount.replaceChildren(...content);
}
