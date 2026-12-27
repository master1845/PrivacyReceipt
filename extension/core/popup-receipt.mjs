import { inspectReceiptDomains } from "./receipt-domain-validator.mjs";
import { serializeReceipt } from "./receipt-wire.mjs";
import { matchesFixtureOracle } from "./receipt-conditions.mjs";

export const MAX_FILE_BYTES = 64 * 1024;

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
    node("h3", receipt.site ?? "Unknown site"),
    node("p", receipt.v === 2 ? "Finalized observation. Request attempts don’t prove successful transfers." : "Legacy v1 receipt · " + receipt.status),
  ];
  if (receipt.v === 1) content.push(node("p", "This older format uses different capture rules and can’t be compared. Request attempts don’t prove successful transfers."));
  if (receipt.reason) content.push(node("p", "Reason · " + ({
    continuity: "Capture may have gaps.",
    permission: "Site access was missing or changed.",
    "tab-ended": "The tab closed or became unavailable.",
    navigation: "The page changed.",
    attribution: "Some requests couldn’t be matched to the page.",
    "early-stop": "The run stopped too soon.",
    "missing-marker": "Ready or the choice couldn’t be verified.",
    capacity: "Capture reached its limit.",
    finalization: "The receipt couldn’t be finalized.",
  }[receipt.reason] ?? receipt.reason)));
  const controlledV2 = receipt.v === 2 && receipt.mode === "controlled";
  if (provenance === "imported") {
    content.push(node("p", controlledV2 ? "Imported receipt. Reported conditions are unverified." :
      "Imported receipt. Reported capture conditions are unverified."));
  }
  if (controlledV2 && !matchesFixtureOracle(receipt)) {
    content.push(node("p", "Reported attempts differ from the expected demo results. This receipt can’t be compared."));
  }
  if (receipt.control) {
    content.push(node("p", (provenance === "imported" ? "Reported synthetic demo: " : "Synthetic demo: ") + receipt.control.fixture +
      " · choice: " + (receipt.control.choice ?? "unknown") + " · Comparison requires a valid pair of version 2 receipts."));
  }
  if (receipt.control) {
    const interval = value => value ? value.join("–") + " ms" : "Unavailable";
    content.push(node("p", "Time from Ready to choice: " + interval(receipt.control.readyToChoice)),
      node("p", "Time from navigation to choice: " + interval(receipt.control.navToChoice)),
      node("p", "Time from choice to Stop: " + interval(receipt.control.choiceToStop)));
  }
  const partial = receipt.status === "incomplete";
  content.push(node("p", (partial ? "Request attempts (partial): " :
    receipt.v === 2 ? "Observed request attempts: " : "Recorded request attempts: ") + receipt.total));
  content.push(node("p", "Coverage: " + ({ limited: "Limited to listed sites", fixture: "Synthetic demo" }[receipt.scope.coverage] ?? receipt.scope.coverage)));
  const scope = doc.createElement("ul");
  for (const { scheme, host } of receipt.scope.hosts) scope.append(node("li", scheme + "://" + host));
  content.push(scope);
  for (const [phase, data] of Object.entries(receipt.phases)) {
    const title = { observation: "Observation", baseline: "Before choice", post: "After choice" }[phase];
    content.push(node("h3", title));
    if (data) content.push(node("p", (partial ? "Attempts (partial): " : "Attempts: ") + data.total));
    if (!data || !data.rows.length) {
      content.push(node("p", data ? "No eligible attempts recorded. This doesn’t rule out network activity or tracking." : "No data available for this phase."));
      continue;
    }
    const list = doc.createElement("div");
    list.className = "observation-list";
    for (const row of data.rows) {
      const item = doc.createElement("dl");
      item.className = "observation-row";
      const values = [row.domain ?? "Unknown", { first: "First-party", third: "Third-party",
        unknown: "Unknown" }[row.party], row.rule ?? "Unclassified", String(row.count)];
      const labels = ["Domain", "Relationship", "Classification", partial ? "Partial count" : "Count"];
      labels.forEach((label, index) => item.append(node("dt", label), node("dd", values[index])));
      list.append(item);
    }
    content.push(list);
  }
  mount.replaceChildren(...content);
}
