import { createReviewSelection } from "./review-selection.mjs";
import { matchesFixtureOracle } from "../../extension/core/receipt-conditions.mjs";

const failures = Object.freeze({
  VERSION_MISMATCH: "These receipts use different versions. Choose two controlled v2 receipts.",
  UNSUPPORTED_VERSION: "The receipt version, fixture revision, protocol revision or domain policy revision is unsupported.",
  UNSUPPORTED_POLICY: "The receipt uses an unsupported measurement policy.",
  INVALID_INVARIANT: "The declared scope, mode, timing or counts do not match the receipt contract.",
  INVALID_FIELDS: "The file has missing or unsupported receipt fields.",
  INVALID_RECEIPT: "A receipt is malformed or its reported scope or conditions are incompatible.",
  MALFORMED: "The file is not a valid receipt JSON document.",
  UNSAFE_INPUT: "The file contains unsupported receipt content.",
  FILE_SIZE: "Choose a nonempty receipt file of at most 64 KiB.",
  READ_FAILED: "The file could not be read. Choose the receipt again.",
  WRONG_MODE: "Comparison requires two controlled fixture receipts.",
  DUPLICATE_RUN: "These receipts describe the same run. Choose two separate observations.",
  SAME_CHOICE: "Both receipts report the same consent choice. Use one Accept and one Reject receipt.",
  INCOMPLETE: "Comparison requires two finalized observations.",
  CHOICE_MISSING: "A receipt is missing its consent choice.",
  CONDITION_UNCONFIRMED: "One or more fixture conditions are unconfirmed in the receipts.",
  ENVIRONMENT_MISMATCH: "The reported Chrome version, extension version or interaction differs.",
  MARKER_INVALID: "A required readiness or choice marker is missing.",
  LATE_START: "A receipt does not report a timely Start.",
  NAVIGATION_MISMATCH: "The receipts do not report the same qualified fixture navigation.",
  EARLY_STOP: "A receipt reports stopping before the observation window ended.",
  TIMING_MISMATCH: "The reported observation windows are incompatible.",
  BASELINE_MISMATCH: "The reported baselines differ from each other.",
  ORACLE_MISMATCH: "The reported counts do not match the approved fixture expectations.",
  CONFIRMATION_REQUIRED: "The reported comparison was not confirmed.",
  CONFIRMATION_FAILED: "The operator confirmation could not be completed.",
  SELECTION_REQUIRED: "Choose two valid individual receipts first.",
  STALE_SELECTION: "The receipts changed. Review the current selection again.",
});
const phaseLabel = Object.freeze({ baseline: "Baseline", post: "Post-choice", observation: "Observation" });
const choiceLabel = Object.freeze({ accept: "Accept", reject: "Reject" });
const failureText = (code) => Object.hasOwn(failures, code)
  ? failures[code] : "This receipt or comparison could not be reviewed.";

function text(doc, tag, value, className) {
  const element = doc.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function table(doc, caption, headings, rows, rowHeadings = false) {
  const element = doc.createElement("table");
  const head = doc.createElement("thead");
  const headers = doc.createElement("tr");
  const body = doc.createElement("tbody");
  for (const heading of headings) {
    const cell = text(doc, "th", heading);
    cell.scope = "col";
    headers.append(cell);
  }
  head.append(headers);
  for (const values of rows) {
    const row = doc.createElement("tr");
    values.forEach((value, index) => {
      const label = rowHeadings && index === 0;
      const cell = text(doc, label ? "th" : "td", String(value));
      if (label) cell.scope = "row";
      row.append(cell);
    });
    body.append(row);
  }
  element.append(text(doc, "caption", caption), head, body);
  return element;
}

function renderSlot(doc, mount, slot, synthetic) {
  if (slot.kind === "empty" || slot.kind === "reading") {
    mount.replaceChildren(text(doc, "p",
      slot.kind === "reading" ? "Reading local receipt…" : "Choose a receipt to view its observation.",
      "muted"));
    return;
  }
  if (slot.kind === "rejected") {
    mount.replaceChildren(text(doc, "p", failureText(slot.code), "warning"));
    return;
  }

  const r = slot.receipt;
  const choice = choiceLabel[r.control?.choice] ?? "Consent choice unavailable";
  const details = doc.createElement("details");
  details.append(text(doc, "summary", "View individual observation"));
  for (const [phase, data] of Object.entries(r.phases)) {
    if (data?.rows.length) {
      details.append(table(doc, phaseLabel[phase], ["Domain", "Starts"],
        data.rows.map(({ domain, count }) => [domain ?? "Unresolved domain", count])));
    } else {
      details.append(text(doc, "p", phaseLabel[phase] + (data ? " · No starts reported." : " · Unavailable.")));
    }
  }
  const partial = r.status === "incomplete";
  const status = { complete: "Complete", incomplete: "Incomplete", finalized: "Finalized" }[r.status];
  const content = [
    text(doc, "p", synthetic ? "Synthetic example receipt" : "Imported · conditions reported", "provenance"),
    text(doc, "p", choice, "choice"),
    text(doc, "p", (r.site ?? "Site unresolved") + " · Receipt v" + r.v, "muted"),
    text(doc, "p", "Status · " + status, partial ? "warning" : "muted"),
    text(doc, "p", "Coverage · " + r.scope.coverage, "muted"),
    text(doc, "p", "Declared hosts · " + r.scope.hosts.map(({ scheme, host }) =>
      scheme + "://" + host).join(", "), "muted"),
    text(doc, "p", (partial ? "Partial counts · " : "Counts · ") + Object.entries(r.phases).map(([key, value]) =>
      phaseLabel[key] + " " + (value?.total ?? "unavailable")).join(" · ") + " · Total " + r.total, "counts"),
  ];
  if (partial) content.push(text(doc, "p", "Reason · " + r.reason, "warning"));
  content.push(text(doc, "p", "Coverage is limited to declared hosts. Cached activity, restricted pages and unattributed requests may be absent.", "muted"));
  if (r.v === 2 && r.mode === "controlled") {
    content.push(text(doc, "p", "Version source · " + r.control.versionSource +
      " · Reported Chrome " + (r.control.chrome ?? "unrecorded") +
      " · PrivacyReceipt " + (r.control.extension ?? "unrecorded") +
      " · Native execution remains unverified.", "provenance"));
  }
  if (r.v === 2 && r.mode === "controlled" && !matchesFixtureOracle(r)) {
    content.push(text(doc, "p", "The reported counts differ from the fixture expectations.", "warning"));
  }
  content.push(details);
  mount.replaceChildren(...content);
}

function renderReport(doc, mount, result, synthetic) {
  if (result?.kind !== "reported-fixture-review" || result.reviewOnly !== true ||
      result.comparisonEligible !== false || result.runtimeQualified !== false) {
    mount.hidden = true;
    mount.replaceChildren();
    return;
  }
  const { arms, phases, totals } = result;
  const receipt = arms.accept.receipt;
  const provenance = synthetic ? "Synthetic example results" : "Imported · conditions reported";
  const confirmationSummary = synthetic
    ? "Confirmation demonstrated with synthetic examples."
    : "The operator confirmed the independent-profile fixture protocol. Native execution remains unverified.";
  const sections = [
    text(doc, "h2", result.label),
    text(doc, "p", provenance, "provenance"),
    text(doc, "p", confirmationSummary),
    table(doc, "Observed request starts", ["Window", "Accept", "Reject"], [
      ["Baseline", phases.baseline.totals.accept, phases.baseline.totals.reject],
      ["Post-choice", phases.post.totals.accept, phases.post.totals.reject],
      ["Total", totals.accept, totals.reject],
    ], true),
    text(doc, "h3", "Observed domain differences"),
  ];
  for (const [phase, data] of Object.entries(phases)) {
    const { acceptOnly, rejectOnly } = data.presence;
    sections.push(table(doc, phaseLabel[phase], ["Domain", "Accept", "Reject"],
      data.domains.map(({ domain, acceptCount, rejectCount }) => [domain, acceptCount, rejectCount]), true));
    sections.push(text(doc, "p", phaseLabel[phase] + " · Accept-only: " + (acceptOnly.join(", ") || "None") +
      " · Reject-only: " + (rejectOnly.join(", ") || "None"), "differences"));
  }
  const metadata = doc.createElement("details");
  metadata.append(text(doc, "summary", "Matching reported conditions"));
  for (const value of [
    "Measurement policy · " + receipt.policy,
    "Fixture · " + receipt.control.fixture + " · revision " + receipt.control.revision +
      " · protocol " + receipt.control.protocol + " · domain policy " + receipt.domainRev,
    "Scope · " + receipt.scope.hosts.map(({ scheme, host }) => scheme + "://" + host).join(", "),
    "Reported versions · Chrome " + receipt.control.chrome + " · PrivacyReceipt " + receipt.control.extension,
  ]) metadata.append(text(doc, "p", value));
  sections.push(metadata);
  mount.replaceChildren(...sections);
  mount.hidden = false;
}

export function mountReviewPage(doc, exampleFiles) {
  const byId = (id) => doc.getElementById(id);
  const compare = byId("review");
  const prompt = byId("confirmation");
  const outcome = byId("outcome");
  const report = byId("report");

  const controller = createReviewSelection((state) => {
    for (const [index, slot] of state.slots.entries()) {
      renderSlot(doc, byId("receipt-" + index), slot, state.synthetic);
    }
    compare.disabled = state.busy || state.slots.some(({ kind }) => kind !== "receipt");
    byId("synthetic-note").hidden = !state.synthetic;
    if (state.confirmation) {
      const { token, request } = state.confirmation;
      const title = text(doc, "h2", "Confirm this pair");
      const message = text(doc, "p", state.synthetic
        ? "Demonstrate the confirmation step for these synthetic example receipts."
        : request.confirmation);
      const actions = doc.createElement("div");
      actions.className = "actions";
      const yes = text(doc, "button", state.synthetic ? "Confirm example review" : "Confirm reported conditions", "primary");
      const no = text(doc, "button", "Cancel");
      yes.type = no.type = "button";
      yes.addEventListener("click", () => controller.confirm(token, true));
      no.addEventListener("click", () => controller.confirm(token, false));
      actions.append(yes, no);
      prompt.replaceChildren(title, message, actions);
      prompt.hidden = false;
      yes.focus();
    } else {
      prompt.hidden = true;
      prompt.replaceChildren();
    }
    outcome.textContent = state.outcome?.kind === "rejected" ? failureText(state.outcome.code) : "";
    renderReport(doc, report, state.outcome, state.synthetic);
  });

  for (const index of [0, 1]) {
    const picker = byId("file-" + index);
    byId("select-" + index).addEventListener("click", () => picker.click());
    picker.addEventListener("change", () => {
      const file = picker.files[0];
      picker.value = "";
      void controller.choose(index, file);
    });
  }
  byId("examples").addEventListener("click", () => controller.examples(...exampleFiles));
  byId("clear").addEventListener("click", () => controller.clear());
  compare.addEventListener("click", async () => {
    const result = await controller.review();
    if (result.kind !== "rejected") report.focus();
  });
  byId("loading").hidden = true;
}
