import { fixturePatterns } from "./core/controlled-session.mjs";
import { canonicalReceipt, readLocalReceipt, renderReceipt } from "./core/popup-receipt.mjs";
import { compareControlledReceipts, renderComparison } from "./core/comparison-view.mjs";

const el = id => document.getElementById(id);
const say = text => { el("feedback").textContent = text; };
let status, current, busy = false, revision = 0, watching = true;
let loading, checking;
const slots = [null, null];
const checks = [...document.querySelectorAll("[data-confirm]")];
const messages = {
  idle: "No controlled run active.", preparing: "Checking permissions and opening the demo tab…",
  navigating: "Checking the demo page…", active: "Capture in progress.",
  finalized: "Receipt finalized.", unavailable: "Run unavailable. Discard to start again."
};
const runIssues = {
  "capture-busy": "Finish the other capture first.",
  "stale-command": "The run changed. Check its status and try again.",
  "invalid-command": "Check the current run and try again.",
  "operation-failed": "Check the run status before trying again.",
  "permission-unavailable": "Demo permissions changed or couldn’t be verified. Allow scripting and access to exactly the three demo sites.",
  "version-unavailable": "Couldn’t verify the Chrome or extension version. Check both versions in Chrome.",
  "preparation-timeout": "Setup took too long.",
  "tab-unqualified": "Couldn’t verify the demo tab.",
  "navigation-initiation": "Chrome didn’t confirm opening the demo.",
  navigation: "The demo page changed or didn’t load as expected.",
  "initial-request": "Couldn’t verify the first demo request.",
  "document-unqualified": "Couldn’t verify the demo page or its resources.",
  "bridge-unavailable": "Couldn’t confirm the demo script was running.",
  "redirect-ambiguous": "An unexpected redirect interrupted the run.",
  "clock-uncertain": "Couldn’t verify the timing of this run.",
  attribution: "Couldn’t match a request to the demo page.",
  "fixture-slot": "A demo request was unexpected or repeated.",
  "fixture-phase": "A demo request occurred in the wrong phase.",
  "fixture-oracle": "Request attempts didn’t match the expected demo counts.",
  marker: "Couldn’t verify Ready or your choice.",
  timing: "The choice was too early or too late. Wait 10 seconds after Ready next time.",
  "early-stop": "Run stopped too soon. Wait at least 10 seconds after choosing.",
  "receipt-unavailable": "Couldn’t create a receipt.",
  deadline: "The five-minute limit expired.",
  "tab-ended": "The demo tab closed or became unavailable.",
  cancelled: "Run cancelled.",
};
const setupSteps = {
  "permission-readiness": "Permissions and versions",
  "tab-creation": "Opening the demo tab",
  "initial-document-qualification": "Checking the new tab",
  "navigation-initiation": "Opening the demo",
  "navigation-confirmation": "Confirming the demo opened",
  "fixture-document-qualification": "Checking the demo page",
  "bridge-installation": "Starting the demo script",
  "ready-marker": "Waiting for Ready",
};
const saveIssues = {
  CAPACITY: "Receipt storage is full. Export receipts you need before deleting saved copies in the popup.",
  QUOTA: "Chrome couldn’t store this receipt. Free up space and try again.",
  BUSY: "Wait for the current action to finish, then save again.",
  RUN_CONFLICT: "Another receipt has the same run ID. Check your saved receipts.",
  STALE_COMMAND: "The selection expired. Check the current receipt and try again.",
  CORRUPT_STORE: "Saved receipts couldn’t be verified. Saving and deletion are blocked.",
};
const importIssues = {
  FILE_SIZE: "Choose a nonempty receipt file up to 64 KiB.",
  UNSUPPORTED_VERSION: "Unsupported receipt version or domain rules. Choose a compatible export.",
  UNSUPPORTED_POLICY: "Unsupported capture rules. Choose a compatible export.",
};
const preparationGuidance = {
  "permission-readiness": "See “Prepare a run” for the next step.",
  "tab-creation": "Check extension access in Chrome and let PrivacyReceipt open a new tab.",
  "initial-document-qualification": "Leave the new tab on the page PrivacyReceipt opens.",
  "navigation-initiation": "Let PrivacyReceipt open the demo automatically.",
  "navigation-confirmation": "Check that the local demo is running.",
  "fixture-document-qualification": "Check that the local demo is running.",
  "bridge-installation": "Check demo site access and scripting permission.",
  "ready-marker": "The demo script ran, but Ready wasn’t confirmed in time.",
};
async function send(type, fields = {}) {
  return chrome.runtime.sendMessage(type === "c-status" ? { type } : type === "c-start" ?
    { type, epoch: status?.epoch, ...fields } : { type, epoch: status?.epoch, run: status?.run, ...fields });
}
function matches(owner, next) {
  return owner?.epoch && owner.run && next?.state === "finalized" &&
    owner.epoch === next.epoch && owner.run === next.run;
}
function clearCurrent() {
  if (current && slots.some(slot => slot?.epoch === current.epoch && slot.run === current.run)) clearComparison();
  current = null;
  el("receipt").replaceChildren();
}
function update(next) {
  if (!next?.epoch || (next.state === "finalized" && !next.run)) throw new Error("Invalid status");
  if (current && !matches(current, next)) {
    clearCurrent();
    say("The current run changed.");
  }
  if (status?.epoch && status.epoch !== next.epoch) {
    say("PrivacyReceipt restarted. Any unsaved run was interrupted. Start a new run.");
  }
  status = next;
  el("state").textContent = (messages[next.state] ?? "Run status unavailable.") +
    (next.failure ? " " + (runIssues[next.failure] ?? next.failure) : "") +
    (next.preparationFailure ? " Setup step · " + (setupSteps[next.preparationFailure] ?? next.preparationFailure) : "") +
    (next.choice ? " Choice · " + next.choice : "") +
    (next.state === "active" && next.ready && !next.choice ? " Make your choice on the demo page 10 seconds after Ready." : "") +
    (next.state === "idle" && !next.canStart ? " Check demo permissions, finish any other capture and wait for Start controlled run to become available." : "") +
    (next.state === "active" && next.canStop ? " · The 10-second wait is over. Select Stop and finalize." : "");
  if (next.preparationFailure) say(preparationGuidance[next.preparationFailure] ?? "Discard the run and try again.");
  controls();
}
function controls() {
  const state = status?.state;
  for (const id of ["grant", "remove", "start", "stop", "cancel", "discard", "save", "export", "compare",
    "current-0", "current-1"]) el(id).disabled = busy;
  el("start").disabled = busy || state !== "idle" || !status?.canStart;
  el("stop").disabled = busy || state !== "active" || !status?.canStop;
  el("cancel").disabled = busy || !["preparing", "navigating", "active"].includes(state);
  el("discard").disabled = busy || !["finalized", "unavailable"].includes(state);
  el("save").disabled = busy || !current;
  el("export").disabled = busy || !current;
  for (const i of [0, 1]) el("current-" + i).disabled = busy || !current;
}
function action(fn, watch = false) {
  return async event => {
    event?.preventDefault();
    if (busy) return;
    ++revision; // Retire any outstanding poll, even if it returns after this action.
    watching = watch;
    busy = true; controls();
    try { await fn(event); } catch { await recover(); say("Couldn’t confirm the action. Check the run status before trying again."); }
    finally { watching = true; busy = false; controls(); }
  };
}
async function refresh(next) {
  const ticket = ++revision;
  try {
    if (next === undefined) next = await send("c-status");
    if (ticket !== revision) return;
    update(next);
    if (next.state !== "finalized" || current) return;
    loading = ticket;
    const reply = await send("c-receipt", { epoch: next.epoch, run: next.run });
    if (ticket !== revision) return;
    // A peer may have replaced the run while the receipt was in transit.
    const latest = await send("c-status");
    if (ticket !== revision) return;
    update(latest);
    if (!matches(next, latest)) return;
    if (reply?.kind !== "current-receipt") return say("The finalized receipt is unavailable. Check saved receipts in the popup.");
    const value = canonicalReceipt(new TextEncoder().encode(reply.json));
    if (value.kind !== "receipt" || value.receipt.run !== next.run || value.json !== reply.json) {
      return say("Couldn’t verify this receipt. Repeat the run in a fresh profile.");
    }
    current = { ...value, epoch: next.epoch, run: next.run, saved: reply.saved };
    renderReceipt(document, el("receipt"), current.receipt, "local");
    controls();
  } catch {
    if (ticket !== revision) return;
    status = null;
    clearCurrent(); controls();
    el("state").textContent = "Connection lost.";
    say("Reopen the comparison page to reconnect.");
  } finally {
    if (loading === ticket) loading = undefined;
  }
}
async function recover() {
  clearCurrent(); controls();
  await refresh();
}
function currentAction(use) {
  return action(async () => {
    const selected = current;
    if (!selected || !matches(selected, status)) return recover();
    const { epoch, run } = selected;
    // The worker atomically selects bytes for this finalized identity.
    const fresh = await send("c-receipt", { epoch, run }).catch(() => null);
    if (current !== selected) return;
    if (fresh?.kind !== "current-receipt" || fresh.json !== selected.json) {
      return recover();
    }
    return use(selected, fresh);
  }, true);
}
function clearComparison() {
  el("pair-confirm").checked = false; el("comparison").replaceChildren();
}
function setSlot(index, value, source) {
  slots[index] = value;
  el("slot-" + index).textContent = value ? source + " · " + (value.receipt.control?.choice ?? "unknown") : "No receipt selected.";
  if (value) renderReceipt(document, el("individual-" + index), value.receipt, source === "Imported" ? "imported" : "local");
  else el("individual-" + index).replaceChildren();
  clearComparison();
}
el("grant").addEventListener("click", action(async () => {
  const ok = await chrome.permissions.request({ permissions: ["scripting"], origins: [...fixturePatterns] });
  say(ok ? "Demo permissions granted." : "Permission denied. Grant demo permissions to start a controlled run.");
}));
el("remove").addEventListener("click", action(async () => {
  const ok = await chrome.permissions.remove({ permissions: ["scripting"], origins: [...fixturePatterns] });
  say(ok ? "Demo permissions removed." : "Couldn’t confirm removal. Check the extension settings in Chrome.");
}));
el("start").addEventListener("click", action(async () => {
  const confirm = Object.fromEntries(checks.map(input => [input.dataset.confirm, input.checked ? true : null]));
  confirm.interaction = el("interaction").checked ? "default" : "unconfirmed";
  clearCurrent();
  const reply = await send("c-start", { confirm });
  update(reply);
  if (!reply?.preparationFailure) say(runIssues[reply?.reason] ?? reply?.reason ??
    runIssues[reply?.failure] ?? reply?.failure ??
    "Keep this page open. The demo opens in a new tab. Wait for Ready.");
}));
el("stop").addEventListener("click", action(async () => {
  const reply = await send("c-stop"); update(reply);
  if (reply?.state === "finalized") await refresh();
  else say(runIssues[reply?.failure] ?? reply?.failure ?? "Couldn’t finalize this run. Check its status.");
}));
el("cancel").addEventListener("click", action(async () => { update(await send("c-cancel")); }));
el("discard").addEventListener("click", action(async () => {
  if (current && !current.saved && !globalThis.confirm("Discard this unsaved receipt and close the demo tab? You can’t undo this.")) return;
  update(await send("c-discard"));
}));
el("save").addEventListener("click", currentAction(async (selected, fresh) => {
  if (!fresh.operation) return recover();
  const result = await send("c-save", { epoch: selected.epoch, run: selected.run, operation: fresh.operation }).catch(() => null);
  if (current !== selected) return;
  await refresh();
  if (current !== selected) return;
  if (["saved", "duplicate"].includes(result?.kind)) { selected.saved = true; say("Receipt saved locally."); }
  else say(saveIssues[result?.code] ?? "Couldn’t confirm the save. Refresh saved receipts in the popup and check the list.");
}));
el("export").addEventListener("click", currentAction(selected => {
  const url = URL.createObjectURL(new Blob([selected.bytes], { type: "application/json" }));
  const link = document.createElement("a"); link.href = url; link.download = "privacyreceipt-v2.json";
  document.body.append(link);
  try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
}));
for (const i of [0, 1]) {
  el("file-" + i).addEventListener("change", action(async event => {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    const value = await readLocalReceipt(file);
    if (value.kind !== "receipt") return say(importIssues[value.code] ?? "Invalid receipt. Choose a fresh JSON export.");
    setSlot(i, value, "Imported");
  }));
  el("current-" + i).addEventListener("click", currentAction(selected => setSlot(i, selected, "Local")));
}
el("pair-confirm").addEventListener("change", () => el("comparison").replaceChildren());
el("compare").addEventListener("click", action(() => {
  if (!slots.every(Boolean)) {
    const prompt = document.createElement("p");
    prompt.textContent = "Select both receipts first.";
    el("comparison").replaceChildren(prompt);
    return;
  }
  const result = compareControlledReceipts(slots[0].bytes, slots[1].bytes, el("pair-confirm").checked);
  renderComparison(document, el("comparison"), result);
}));
async function poll() {
  if (!watching || checking === revision) return;
  const ticket = checking = revision;
  let next;
  try {
    next = await send("c-status");
    if (ticket !== revision) return;
    // Do not keep restarting a slow receipt load for the same finalized run.
    if (loading === ticket && matches(status, next)) return;
  } catch {
    if (ticket === revision) return recover();
    return;
  } finally {
    if (checking === ticket) checking = undefined;
  }
  return refresh(next ?? null);
}
controls(); void poll(); setInterval(poll, 700);
