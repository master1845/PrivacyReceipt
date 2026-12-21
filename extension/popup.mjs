import { createHandoffPopup } from "./core/popup-handoff.mjs";
import { canonicalReceipt, captureSelection, discardNeedsConfirmation, readLocalReceipt,
  renderReceipt } from "./core/popup-receipt.mjs";

const byId = (id) => document.getElementById(id);
const opening = ["accepted-start", "inert-tab-created", "inert-document", "navigation-authorized", "document-qualification"];
const labels = {
  idle: "Choose a page and prepare permissions.", "permission-preparation": "Checking exact permissions…",
  "renewal-required": "Worker renewal required. Reopen and prepare again after renewal.",
  ready: "Ready to start in a dedicated tab.", "accepted-start": "Starting…", "inert-tab-created": "Starting…",
  "inert-document": "Starting…", "navigation-authorized": "Opening the selected page…",
  "document-qualification": "Qualifying the new document…", active: "Capture active.",
  sealing: "Stopping and checking continuity…", finalized: "Capture finalized.",
  unavailable: "Observation unavailable or interrupted. Discard to prepare a new capture.",
};
const reasons = {
  CAPACITY: "The saved receipt limit has been reached.",
  QUOTA: "The browser could not allocate more local storage.",
  REFRESH_REQUIRED: "Refresh saved receipts to reconcile the repository.",
  STORAGE_FAILURE: "The storage outcome could not be confirmed. Refresh and inspect saved receipts.",
  CORRUPT_STORE: "Saved records could not be validated. Storage changes are blocked.",
  STALE_COMMAND: "The selection expired. Open the receipt again.",
  RECORD_REVIEW_REQUIRED: "Open the saved receipt before reviewing deletion.",
  NOT_FOUND: "That saved receipt is no longer available.",
  BUSY: "Finish the pending operation first.",
  FILE_SIZE: "Choose a receipt file up to 64 KiB.",
  UNSUPPORTED_VERSION: "This receipt version or domain policy is unsupported.",
  UNSUPPORTED_POLICY: "This observational policy is unsupported.",
  RUN_CONFLICT: "A different receipt already uses this run identity.",
  "unsupported-target": "Enter a supported page and exact origins.",
  "permission-unavailable": "The effective permission scope differs or could not be verified.",
  "stale-command": "The capture worker changed. Unsaved observations from it are unavailable.",
};
let worker;
let view;
let review;
let busy = false;
let polling = false;
let actionRevision = 0;
let handoff;
let preparing = false;
let preparationRevision = 0;

const say = (text) => { byId("feedback").textContent = text; };
const display = (id, visible) => { byId(id).hidden = !visible; };
const replyMessage = (response, fallback) => {
  const code = response?.code ?? response?.reason;
  say(reasons[code] ?? fallback);
};

function updateStatus(status) {
  if (!status || typeof status.state !== "string") return;
  if (worker && worker.epoch !== status.epoch) {
    handoff?.close();
    review = undefined;
    if (view?.source === "current") setView(undefined);
    say(reasons["stale-command"]);
  }
  worker = status;
  if (["unavailable", "finalized", "renewal-required"].includes(status.state)) handoff?.close();
  const scope = status.scope?.length ? " Selected scope: " + status.scope.map((value) => value.slice(0, -2)).join(", ") + "." : "";
  byId("state").textContent = (labels[status.state] ?? "Capture worker unavailable.") + scope;
  renderControls();
}

function renderControls() {
  const state = worker?.state;
  byId("prepare").disabled = !worker || busy || preparing ||
    (state !== "idle" && !(state === "renewal-required" && !worker.session));
  display("renew", state === "renewal-required" && Boolean(worker.session));
  display("start", state === "ready");
  display("stop", state === "active" || state === "sealing" || opening.includes(state));
  display("cancel", preparing || state === "ready" || state === "permission-preparation" || opening.includes(state) ||
    state === "active" || state === "sealing");
  display("discard", state === "finalized" || state === "unavailable");
  display("current", state === "finalized");
  display("save", view?.source === "current" || view?.source === "import");
  display("export", Boolean(view));
  display("export-warning", Boolean(view));
  display("review-delete", view?.source === "saved" && !review);
  display("delete-review", Boolean(review));
  for (const id of ["renew", "start", "stop", "cancel", "discard", "current", "save", "export",
    "review-delete", "delete", "cancel-delete", "list", "file", "saved", "read-grants"]) {
    byId(id).disabled = busy || (id === "stop" && state === "sealing");
  }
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
    replyMessage(validated, "Receipt validation failed.");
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
  } else replyMessage(result, "The finalized receipt is unavailable.");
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
    empty.textContent = "No retained host permissions.";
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
      say(uncertain ? "The outcome could not be confirmed. Refresh and inspect saved receipts." :
        "The operation could not be completed. Check the worker and try again.");
    } finally {
      busy = false;
      renderControls();
    }
  };
}

byId("prepare-form").addEventListener("submit", action(() => {
  if (preparing) return;
  const page = byId("page").value.trim();
  const hosts = byId("hosts").value;
  if (!captureSelection(page, hosts)) return say("Enter a supported page and up to 16 exact origins.");
  handoff?.close();
  handoff = createHandoffPopup(chrome, { clearInput: () => { byId("page").value = ""; } });
  const revision = ++preparationRevision;
  preparing = true;
  // Request permission in the submit gesture. Cancellation remains available.
  void handoff.prepare(page, hosts).then(async result => {
    if (revision !== preparationRevision) return;
    preparing = false;
    await readGrants();
    const status = await send("status");
    if (revision !== preparationRevision) return;
    updateStatus(status);
    if (worker?.state === "renewal-required") say("Renew the worker, reopen the popup and prepare again.");
    else if (!result.ok) say("Permission or preparation could not be confirmed. Review retained permissions.");
    else say("Exact scope verified. Start when ready.");
  }).catch(() => {
    if (revision === preparationRevision) {
      preparing = false;
      say("Preparation could not be confirmed.");
      renderControls();
    }
  });
}));
byId("read-grants").addEventListener("click", action(readGrants));
byId("start").addEventListener("click", action(() => {
  if (!handoff) return say("Reopen and prepare the selected page again.");
  // Keep Stop and Cancel available while the browser handoff is pending.
  void handoff.start().then(async result => {
    updateStatus(await send("status"));
    if (!result.ok) say("Navigation could not be qualified. Capture is unavailable.");
  }).catch(() => say("Navigation could not be qualified."));
}));
for (const id of ["renew", "stop", "cancel"]) {
  byId(id).addEventListener("click", action(async () => {
    if (id === "cancel" && preparing) {
      preparationRevision++;
      preparing = false;
      handoff?.close();
      const status = await send("status");
      const result = status.session
        ? await chrome.runtime.sendMessage({type:"cancel",epoch:status.epoch,session:status.session})
        : status;
      updateStatus(result);
      await readGrants();
      return;
    }
    const result = await send(id);
    if (id === "cancel" || id === "stop" || id === "renew") handoff?.close();
    updateStatus(result);
    if (result?.reason) replyMessage(result, "Capture ended without a receipt (" + result.reason + ").");
    if (result?.state === "finalized") await viewCurrent();
    if (id === "renew" && !result?.reason) say("Reopen the popup and prepare the selected scope again.");
  }));
}

byId("discard").addEventListener("click", action(async () => {
  if (worker?.state === "finalized") {
    const result = await send("current-receipt");
    if (result?.kind === "current-receipt" && discardNeedsConfirmation({ source: "current", saved: result.saved }) &&
        !globalThis.confirm("Discard this unsaved observation? It cannot be recovered.")) return;
  }
  await clearSelection();
  const result = await send("discard");
  if (view?.source === "current" && (result?.state === "idle" || result?.state === "renewal-required")) setView(undefined);
  updateStatus(result);
}));
byId("current").addEventListener("click", action(viewCurrent));

async function refreshList() {
  await clearSelection();
  if (view?.source === "saved") setView(undefined);
  const refresh = await send("refresh-saved");
  if (refresh?.kind !== "refreshed") return replyMessage(refresh, "Saved receipts could not be refreshed.");
  const result = await send("list-saved");
  if (result?.kind !== "list") return replyMessage(result, "Saved receipts could not be listed.");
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
  say(result.records.length ? result.records.length + " saved receipts." : "No saved receipts.");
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
  } else replyMessage(result, "The selected receipt is unavailable.");
}));
byId("review-delete").addEventListener("click", action(async () => {
  const selected = view;
  const result = await send("prepare-delete", { id: selected.id });
  if (result?.kind !== "delete-review" || result.id !== selected.id || result.json !== selected.json ||
      view !== selected || byId("saved").value !== selected.id) {
    await clearSelection();
    return replyMessage(result, "Reopen the selected record before deleting.");
  }
  review = result;
  byId("delete-label").textContent = "Delete saved receipt " + selected.id + " for " +
    (selected.receipt.site ?? "unresolved site") + "?";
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
  } else replyMessage(result, "Deletion could not be confirmed. Refresh and inspect saved receipts.");
}, true));

byId("file").addEventListener("change", action(async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  const result = await readLocalReceipt(file);
  if (result.kind !== "receipt") return replyMessage(result, "The selected file is not a valid receipt.");
  await clearSelection();
  byId("saved").value = "";
  setView({ ...result, source: "import", imported: true });
  say("Receipt imported for viewing. Use Save receipt to store it.");
}));

byId("save").addEventListener("click", action(async () => {
  const selected = view;
  let result;
  if (selected?.source === "current") {
    const fresh = await send("current-receipt");
    if (fresh?.kind !== "current-receipt" || fresh.json !== selected.json || worker.session !== selected.session ||
        !fresh.operation) return say("The current receipt is no longer available for Save.");
    result = await send("save", { operation: fresh.operation });
  } else if (selected?.source === "import") {
    const ticket = await send("import-ticket");
    if (ticket?.kind !== "import-ticket") return replyMessage(ticket, "Import Save is unavailable.");
    result = await send("save-import", { operation: ticket.operation, json: selected.json });
  }
  if (result?.kind === "saved" || result?.kind === "duplicate") {
    selected.saved = true;
    say(result.kind === "duplicate" ? "An identical saved receipt already exists." : "Receipt saved locally.");
  } else replyMessage(result, "Save could not be confirmed. Refresh and inspect saved receipts.");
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
    if (!busy && revision === actionRevision) updateStatus(result);
  } catch {
    if (!busy && revision === actionRevision) byId("state").textContent = "Capture worker unavailable. Reopen the popup to reconnect.";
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
})();
setInterval(poll, 700);

globalThis.addEventListener?.("pagehide", () => handoff?.close());
