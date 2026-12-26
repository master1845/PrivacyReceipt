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
  idle: "Ready to prepare a run.", preparing: "Checking permissions and creating the dedicated tab.",
  navigating: "Qualifying the fixture document.", active: "Capture active.",
  finalized: "Receipt finalized.", unavailable: "Run unavailable or interrupted."
};
const preparationGuidance = {
  "permission-readiness": "Check the exact fixture permissions and scripting grant, then discard and retry.",
  "tab-creation": "Chrome could not create the dedicated tab. Check extension access, then discard and retry.",
  "initial-document-qualification": "The initial document could not be verified. Discard and retry without navigating the owned tab.",
  "navigation-initiation": "Chrome did not confirm the navigation command. Discard and retry.",
  "navigation-confirmation": "The automatic navigation was not confirmed. Check the local fixture and retry after discarding.",
  "fixture-document-qualification": "The fixture document could not be verified. Check the local fixture, discard and retry.",
  "bridge-installation": "The packaged bridge could not be confirmed. Check fixture permissions, discard and retry.",
  "ready-marker": "The bridge was installed, but the fixture ready marker was not accepted before the deadline. Discard and retry.",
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
    say("The worker changed. Any unsaved run was interrupted. Start a new run.");
  }
  status = next;
  el("state").textContent = (messages[next.state] ?? "Unavailable.") +
    (next.failure ? " Reason · " + next.failure : "") +
    (next.preparationFailure ? " Stage · " + next.preparationFailure : "") +
    (next.choice ? " Choice · " + next.choice : "") +
    (next.state === "active" && next.ready && !next.choice ? " Fixture ready for manual choice." : "") +
    (next.state === "idle" && !next.canStart ? " Grant fixture permissions and wait for preparation readiness." : "") +
    (next.state === "active" && next.canStop ? " The observation window has elapsed." : "");
  if (next.preparationFailure) say(preparationGuidance[next.preparationFailure] ?? "Discard and retry.");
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
    try { await fn(event); } catch { await recover(); say("The operation could not be confirmed. Check the worker and try again."); }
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
    if (reply?.kind !== "current-receipt") return say("The finalized receipt is unavailable.");
    const value = canonicalReceipt(new TextEncoder().encode(reply.json));
    if (value.kind !== "receipt" || value.receipt.run !== next.run || value.json !== reply.json) {
      return say("Receipt validation failed.");
    }
    current = { ...value, epoch: next.epoch, run: next.run, saved: reply.saved };
    renderReceipt(document, el("receipt"), current.receipt, "local");
    controls();
  } catch {
    if (ticket !== revision) return;
    status = null;
    clearCurrent(); controls();
    el("state").textContent = "Worker unavailable.";
    say("Check the worker and try again.");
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
  say(ok ? "Fixture permissions granted." : "Permission denied. No controlled run can start.");
}));
el("remove").addEventListener("click", action(async () => {
  const ok = await chrome.permissions.remove({ permissions: ["scripting"], origins: [...fixturePatterns] });
  say(ok ? "Fixture permissions removed." : "Some permissions could not be removed. Check Chrome extension settings.");
}));
el("start").addEventListener("click", action(async () => {
  const confirm = Object.fromEntries(checks.map(input => [input.dataset.confirm, input.checked ? true : null]));
  confirm.interaction = el("interaction").checked ? "default" : "unconfirmed";
  clearCurrent();
  const reply = await send("c-start", { confirm });
  update(reply);
  if (!reply?.preparationFailure) say(reply?.reason ?? reply?.failure ??
    "Keep the controller open. The fixture tab opens automatically. Wait for its Ready cue.");
}));
el("stop").addEventListener("click", action(async () => {
  const reply = await send("c-stop"); update(reply);
  if (reply?.state === "finalized") await refresh();
  else say(reply?.failure ?? "The run could not be finalized.");
}));
el("cancel").addEventListener("click", action(async () => { update(await send("c-cancel")); }));
el("discard").addEventListener("click", action(async () => {
  if (current && !current.saved && !globalThis.confirm("Discard the unsaved current receipt?")) return;
  update(await send("c-discard"));
}));
el("save").addEventListener("click", currentAction(async (selected, fresh) => {
  if (!fresh.operation) return recover();
  const result = await send("c-save", { epoch: selected.epoch, run: selected.run, operation: fresh.operation }).catch(() => null);
  if (current !== selected) return;
  await refresh();
  if (current !== selected) return;
  if (["saved", "duplicate"].includes(result?.kind)) { selected.saved = true; say("Receipt saved locally."); }
  else say("Save failed · " + (result?.code ?? "unavailable"));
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
    if (value.kind !== "receipt") return say("Invalid receipt · " + (value.code ?? "unavailable"));
    setSlot(i, value, "Imported");
  }));
  el("current-" + i).addEventListener("click", currentAction(selected => setSlot(i, selected, "Local")));
}
el("pair-confirm").addEventListener("change", () => el("comparison").replaceChildren());
el("compare").addEventListener("click", action(() => {
  if (!slots.every(Boolean)) return say("Select both receipts first.");
  const result = compareControlledReceipts(slots[0].bytes, slots[1].bytes, el("pair-confirm").checked);
  renderComparison(document, el("comparison"), result);
  say(result.kind === "comparison" ? "Comparison ready." : "Comparison rejected.");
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
