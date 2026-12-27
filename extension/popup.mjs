import { createSelectedPopup } from "./core/selected-popup.mjs";
import { diagnosticText } from "./core/handoff-diagnostics.mjs";
import { canonicalReceipt, discardNeedsConfirmation, readLocalReceipt,
  renderReceipt } from "./core/popup-receipt.mjs";

const byId = (id) => document.getElementById(id);
const labels = {
  idle: "Review site access before starting.", "permission-preparation": "Checking site permissions…",
  ready: "Ready to start.", active: "Capturing request attempts in the selected tab.",
  sealing: "Stopping capture and checking for gaps…", finalized: "Capture finalized.",
  unavailable: "Capture unavailable or interrupted.",
};
const reasons = {
  CAPACITY: "Receipt storage is full. Export receipts you need before deleting saved copies.",
  QUOTA: "Chrome couldn’t store this receipt. Free up space and try again.",
  REFRESH_REQUIRED: "Refresh saved receipts before trying again.",
  STORAGE_FAILURE: "Couldn’t confirm the change. Refresh saved receipts and check the list.",
  CORRUPT_STORE: "Saved receipts couldn’t be verified. Saving and deletion are blocked.",
  STALE_COMMAND: "Selection expired. Reopen the receipt.",
  RECORD_REVIEW_REQUIRED: "Open the saved receipt before deleting it.",
  NOT_FOUND: "That saved receipt is no longer available.",
  BUSY: "Wait for the current action to finish.",
  FILE_SIZE: "Choose a nonempty receipt file up to 64 KiB.",
  UNSUPPORTED_VERSION: "Unsupported receipt version or domain rules. Choose a compatible export.",
  UNSUPPORTED_POLICY: "Unsupported capture rules. Choose a compatible export.",
  RUN_CONFLICT: "Another receipt has the same run ID. Check your saved receipts.",
  "unsupported-target": "Open an HTTP or HTTPS site and check the listed origins.",
  "permission-unavailable": "Site permissions changed or couldn’t be verified. Recheck the site.",
  "stale-command": "PrivacyReceipt restarted. Unsaved observations are unavailable.",
};
let worker;
let view;
let review;
let busy = false;
let polling = false;
let actionRevision = 0;
const selection = createSelectedPopup(chrome);

const say = (text) => { byId("feedback").textContent = text; };
const display = (id, visible) => { byId(id).hidden = !visible; };
const replyMessage = (response, fallback) => {
  const code = response?.code ?? response?.reason;
  say(reasons[code] ?? fallback);
};

function updateStatus(status) {
  if (!status || typeof status.state !== "string") return;
  if (worker && worker.epoch !== status.epoch) {
    review = undefined;
    if (view?.source === "current") setView(undefined);
    say(reasons["stale-command"]);
  }
  worker = status;
  const scope = status.scope?.length ? " Selected sites: " + status.scope.map((value) => value.slice(0, -2)).join(", ") + "." : "";
  const failure = status.state === "unavailable" ? " Select Discard, then recheck the site before starting again." : "";
  byId("state").textContent = (labels[status.state] ?? "Capture unavailable. Reopen PrivacyReceipt.") + scope + failure;
  const diagnostic = diagnosticText(status.diagnostic);
  byId("diagnostic").hidden = !diagnostic;
  byId("diagnostic-events").textContent = diagnostic;
  renderControls();
}

function renderControls() {
  const state = worker?.state;
  const chosen = selection.snapshot();
  const idle = state === "idle";
  display("start", idle && Boolean(chosen.patterns && chosen.granted && chosen.listenerReady && chosen.qualification === "qualified"));
  display("grant", idle && Boolean(chosen.patterns && !chosen.granted && !chosen.permissionUnavailable));
  display("stop", state === "active" || state === "sealing");
  display("cancel", state === "active");
  display("discard", state === "finalized" || state === "unavailable");
  display("current", state === "finalized");
  display("save", view?.source === "current" || view?.source === "import");
  display("export", Boolean(view));
  display("export-warning", Boolean(view));
  display("review-delete", view?.source === "saved" && !review);
  display("delete-review", Boolean(review));
  for (const id of ["start", "grant", "detect", "stop", "cancel", "discard", "current", "save", "export",
    "review-delete", "delete", "cancel-delete", "list", "file", "saved", "read-grants"]) {
    byId(id).disabled = busy || (id === "stop" && state === "sealing");
  }
  byId("website").textContent = !idle && worker?.scope?.length ?
    "Capture sites · " + worker.scope.map(p => p.slice(0, -2)).join(", ") :
    chosen.origin ? "Selected site · " + chosen.origin :
    chosen.detection === "mismatch" ? "The origin doesn’t match the selected site. Check the address." :
    chosen.detection === "invalid" ? "Enter http:// or https:// and the hostname only." :
    chosen.detection === "tab-access" ? "Can’t access this tab. Reopen PrivacyReceipt on the site." :
    chosen.detection === "unsupported" ? "Can’t access this page. Open PrivacyReceipt on an HTTP or HTTPS site." :
      "Checking the selected tab…";
  byId("scope-review").textContent = idle && chosen.patterns ?
    "Requested access · " + chosen.patterns.map(p => p.slice(0, -2)).join(", ") : "";
  byId("permission-status").textContent = !idle ? "" : !chosen.patterns ? "Check the site and any origins in Advanced capture options." :
    chosen.permissionUnavailable ? "Can’t verify access. Select Recheck site, then review permissions." :
    chosen.denied && !chosen.granted ? "Permission denied. Allow access to the listed sites to continue." :
    !chosen.granted ? "Allow access to the listed sites to start." :
      chosen.qualification !== "qualified" ? "Can’t verify this page. Reload it and reopen PrivacyReceipt." :
      chosen.listenerReady ? "Ready to capture new request attempts." :
        "Can’t verify access. Select Recheck site, then review permissions.";
  display("advanced", idle);
  display("detect", idle);
}

function send(type, fields = {}) {
  if (type === "status") return chrome.runtime.sendMessage({ type });
  return chrome.runtime.sendMessage({ type, epoch: worker?.epoch, session: worker?.session, ...fields });
}

function setView(next) {
  view = next;
  if (next) renderReceipt(document, byId("receipt"), next.receipt, next.imported ? "imported" : "local");
  else byId("receipt").replaceChildren();
  renderControls();
}

function showJson(json, details) {
  if (typeof json !== "string" || json.length > 65536) return false;
  const validated = canonicalReceipt(new TextEncoder().encode(json));
  if (validated.kind !== "receipt") {
    replyMessage(validated, "Couldn’t verify this receipt. Reopen it and try again.");
    return false;
  }
  setView({ ...validated, ...details });
  return true;
}

async function viewCurrent() {
  await clearSelection();
  const result = await send("current-receipt");
  if (result?.kind === "current-receipt") {
    showJson(result.json, { source: "current", saved: result.saved, session: worker.session });
  } else replyMessage(result, "The current receipt is unavailable. Check saved receipts.");
}

async function clearSelection() {
  review = undefined;
  renderControls();
  if (worker) await send("clear-selection");
}

async function readGrants() {
  const scope = await chrome.permissions.getAll();
  const list = byId("grants");
  list.replaceChildren();
  for (const origin of scope.origins ?? []) {
    const row = document.createElement("li");
    row.append(document.createTextNode(origin + " "));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove permission for " + origin);
    remove.addEventListener("click", action(async () => {
      await chrome.permissions.remove({ origins: [origin] });
      await readGrants();
      updateStatus(await send("status"));
    }));
    row.append(remove);
    list.append(row);
  }
  if (!list.childElementCount) {
    const empty = document.createElement("li");
    empty.textContent = "No saved site permissions.";
    list.append(empty);
  }
}

function action(operation, uncertain = false) {
  return async (event) => {
    event?.preventDefault();
    if (busy) return;
    busy = true;
    actionRevision++;
    renderControls();
    try {
      await operation(event);
    } catch {
      say(uncertain ? "Couldn’t confirm the change. Refresh saved receipts and check the list." :
        "Action failed. Reopen PrivacyReceipt and try again.");
    } finally {
      busy = false;
      renderControls();
    }
  };
}

async function detectWebsite() {
  byId("page").value = "";
  byId("hosts").value = "";
  await selection.detect();
  renderControls();
}

function configureScope() {
  selection.configure(byId("hosts").value, byId("page").value);
  renderControls();
  void selection.check().then(renderControls).catch(() => say("Can’t check permissions. Select Recheck site."));
}

byId("page").addEventListener("input", configureScope);
byId("hosts").addEventListener("input", configureScope);
byId("detect").addEventListener("click", action(detectWebsite));
byId("confirm-site").addEventListener("click", action(async () => {
  await selection.detect(byId("page").value.trim());
  selection.configure(byId("hosts").value, byId("page").value);
  await selection.check();
  renderControls();
}));
byId("controlled").addEventListener("click", action(() =>
  chrome.tabs.create({ url: chrome.runtime.getURL("controlled.html") })));
byId("grant").addEventListener("click", action(async () => {
  const allowed = await selection.grant();
  say(allowed ? "Permission granted." :
    "Couldn’t confirm permission. Reopen PrivacyReceipt to check site access.");
  updateStatus(await send("status"));
  await readGrants();
}));
byId("start").addEventListener("click", action(async () => {
  const result = await selection.start();
  if (!result || result.state !== "active") {
    say("Couldn’t confirm that capture started. Check the status and selected site.");
    updateStatus(await send("status"));
    if (worker?.state === "idle") await detectWebsite();
    return;
  }
  updateStatus(result);
  say("Capture started. Earlier requests are excluded.");
}));
for (const id of ["stop", "cancel"]) {
  byId(id).addEventListener("click", action(async () => {
    const result = await send(id);
    updateStatus(result);
    if (result?.state === "finalized") await viewCurrent();
    else if (result?.state === "unavailable") say("Capture ended without a finalized receipt.");
  }));
}

byId("discard").addEventListener("click", action(async () => {
  if (worker?.state === "finalized") {
    const result = await send("current-receipt");
    if (result?.kind === "current-receipt" && discardNeedsConfirmation({ source: "current", saved: result.saved }) &&
        !globalThis.confirm("Discard this unsaved receipt? You can’t undo this.")) return;
  }
  await clearSelection();
  const result = await send("discard");
  if (view?.source === "current" && (result?.state === "idle" || result?.state === "renewal-required")) setView(undefined);
  updateStatus(result);
  if (worker?.state === "idle") await detectWebsite();
}));
byId("current").addEventListener("click", action(viewCurrent));

async function refreshList() {
  await clearSelection();
  if (view?.source === "saved") setView(undefined);
  const refresh = await send("refresh-saved");
  if (refresh?.kind !== "refreshed") return replyMessage(refresh, "Couldn’t refresh saved receipts. Try again.");
  const result = await send("list-saved");
  if (result?.kind !== "list") return replyMessage(result, "Couldn’t list saved receipts. Refresh and try again.");
  const select = byId("saved");
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a saved receipt";
  select.replaceChildren(placeholder);
  for (const record of result.records) {
    const option = document.createElement("option");
    option.value = record.id;
    option.textContent = record.id + " · " + record.status + (record.imported ? " · imported" : "");
    select.append(option);
  }
  display("saved", result.records.length > 0);
  display("saved-label", result.records.length > 0);
  say(result.records.length ? "Saved receipts · " + result.records.length : "No saved receipts.");
}
byId("list").addEventListener("click", action(refreshList));

byId("saved").addEventListener("change", action(async () => {
  await clearSelection();
  setView(undefined);
  const id = byId("saved").value;
  if (!id) return;
  const result = await send("read-saved", { id });
  if (result?.kind === "record" && result.id === byId("saved").value) {
    showJson(result.json, { source: "saved", id, imported: result.imported });
  } else replyMessage(result, "Receipt unavailable. Refresh saved receipts.");
}));
byId("review-delete").addEventListener("click", action(async () => {
  const selected = view;
  const result = await send("prepare-delete", { id: selected.id });
  if (result?.kind !== "delete-review" || result.id !== selected.id || result.json !== selected.json ||
      view !== selected || byId("saved").value !== selected.id) {
    await clearSelection();
    return replyMessage(result, "Reopen the saved receipt before deleting it.");
  }
  review = result;
  byId("delete-label").textContent = "Delete saved receipt " + selected.id + " for " +
    (selected.receipt.site ?? "an unknown site") + "? This removes only the saved copy in this profile. Exported files remain.";
  renderControls();
  byId("cancel-delete").focus();
}));
byId("cancel-delete").addEventListener("click", action(clearSelection));
byId("delete").addEventListener("click", action(async () => {
  const pending = review;
  if (!pending || view?.source !== "saved" || view.id !== pending.id || byId("saved").value !== pending.id) {
    return clearSelection();
  }
  review = undefined;
  const result = await send("delete", { id: pending.id, operation: pending.operation, confirmed: true });
  if (result?.kind === "deleted") {
    await refreshList();
    say("Saved receipt deleted.");
  } else replyMessage(result, "Couldn’t confirm deletion. Refresh saved receipts and check the list.");
}, true));

byId("file").addEventListener("change", action(async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  const result = await readLocalReceipt(file);
  if (result.kind !== "receipt") return replyMessage(result, "Invalid receipt. Choose a fresh JSON export.");
  await clearSelection();
  byId("saved").value = "";
  setView({ ...result, source: "import", imported: true });
  say("Imported for viewing only. Select Save receipt to keep a local copy.");
}));

byId("save").addEventListener("click", action(async () => {
  const selected = view;
  let result;
  if (selected?.source === "current") {
    const fresh = await send("current-receipt");
    if (fresh?.kind !== "current-receipt" || fresh.json !== selected.json || worker.session !== selected.session ||
        !fresh.operation) return say("Can’t save this receipt. Reopen the current receipt.");
    result = await send("save", { operation: fresh.operation });
  } else if (selected?.source === "import") {
    const ticket = await send("import-ticket");
    if (ticket?.kind !== "import-ticket") return replyMessage(ticket, "Can’t save this import. Reimport the file and try again.");
    result = await send("save-import", { operation: ticket.operation, json: selected.json });
  }
  if (result?.kind === "saved" || result?.kind === "duplicate") {
    selected.saved = true;
    say(result.kind === "duplicate" ? "This receipt is already saved." : "Receipt saved locally.");
  } else replyMessage(result, "Couldn’t confirm the save. Refresh saved receipts and check the list.");
}, true));

byId("export").addEventListener("click", action(() => {
  if (!view) return;
  const file = new Blob([view.bytes], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "privacyreceipt-v" + view.receipt.v + ".json";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}));

async function poll() {
  if (busy || polling) return;
  polling = true;
  const revision = actionRevision;
  try {
    const result = await send("status");
    if (!busy && revision === actionRevision) {
      const previous = worker;
      updateStatus(result);
      if (previous && previous.epoch !== result.epoch && result.state === "idle") {
        say("PrivacyReceipt restarted. Any unsaved capture was interrupted.");
        await detectWebsite();
      } else if (result.state === "idle") {
        await selection.check();
        renderControls();
      }
    }
  } catch {
    if (!busy && revision === actionRevision) byId("state").textContent = "Connection lost. Reopen PrivacyReceipt.";
  } finally {
    polling = false;
  }
}

renderControls();
void action(async () => {
  updateStatus(await send("status"));
  await clearSelection();
  await readGrants();
  if (worker?.state === "finalized") await viewCurrent();
  if (worker?.state === "idle") await detectWebsite();
})();
setInterval(poll, 700);

globalThis.addEventListener?.("pagehide", () => selection.close());
