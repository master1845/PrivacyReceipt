import { fixturePatterns } from "./core/controlled-session.mjs";
import { canonicalReceipt, readLocalReceipt, renderReceipt } from "./core/popup-receipt.mjs";
import { compareControlledReceipts, renderComparison } from "./core/comparison-view.mjs";

const el = id => document.getElementById(id);
const say = text => { el("feedback").textContent = text; };
let status, current, busy = false, polling = false;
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
function update(next) {
  if (!next?.epoch) return;
  if (status?.epoch && status.epoch !== next.epoch) {
    current = null; el("receipt").replaceChildren();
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
function action(fn) {
  return async event => {
    event?.preventDefault();
    if (busy) return;
    busy = true; controls();
    try { await fn(event); } catch { say("The operation could not be confirmed. Check the worker and try again."); }
    finally { busy = false; controls(); }
  };
}
function showCurrent() {
  if (!current) return;
  renderReceipt(document, el("receipt"), current.receipt, "local");
}
async function loadCurrent() {
  const reply = await send("c-receipt");
  if (reply?.kind !== "current-receipt") return say("The finalized receipt is unavailable.");
  const value = canonicalReceipt(new TextEncoder().encode(reply.json));
  if (value.kind !== "receipt") return say("Receipt validation failed.");
  current = { ...value, operation: reply.operation, saved: reply.saved };
  showCurrent(); controls();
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
  current = null; el("receipt").replaceChildren();
  const reply = await send("c-start", { confirm });
  update(reply);
  if (!reply?.preparationFailure) say(reply?.reason ?? reply?.failure ??
    "Keep the controller open. The fixture tab opens automatically. Wait for its Ready cue.");
}));
el("stop").addEventListener("click", action(async () => {
  const reply = await send("c-stop"); update(reply);
  if (reply?.state === "finalized") await loadCurrent();
  else say(reply?.failure ?? "The run could not be finalized.");
}));
el("cancel").addEventListener("click", action(async () => { update(await send("c-cancel")); }));
el("discard").addEventListener("click", action(async () => {
  if (current && !current.saved && !globalThis.confirm("Discard the unsaved current receipt?")) return;
  const reply = await send("c-discard"); update(reply);
  if (reply?.state === "idle") { current = null; el("receipt").replaceChildren(); }
}));
el("save").addEventListener("click", action(async () => {
  if (!current) return;
  const fresh = await send("c-receipt");
  if (fresh?.kind !== "current-receipt" || fresh.json !== current.json || !fresh.operation) return;
  const result = await send("c-save", { operation: fresh.operation });
  if (["saved", "duplicate"].includes(result?.kind)) { current.saved = true; say("Receipt saved locally."); }
  else say("Save failed · " + (result?.code ?? "unavailable"));
}));
el("export").addEventListener("click", action(() => {
  if (!current) return;
  const url = URL.createObjectURL(new Blob([current.bytes], { type: "application/json" }));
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
  el("current-" + i).addEventListener("click", action(() => { if (current) setSlot(i, current, "Local"); }));
}
el("pair-confirm").addEventListener("change", () => el("comparison").replaceChildren());
el("compare").addEventListener("click", action(() => {
  if (!slots.every(Boolean)) return say("Select both receipts first.");
  const result = compareControlledReceipts(slots[0].bytes, slots[1].bytes, el("pair-confirm").checked);
  renderComparison(document, el("comparison"), result);
  say(result.kind === "comparison" ? "Comparison ready." : "Comparison rejected.");
}));
async function poll() {
  if (busy || polling) return;
  polling = true;
  try { const next = await send("c-status"); if (!busy) { update(next); if (next?.state === "finalized" && !current) await loadCurrent(); } }
  catch { say("Worker unavailable. Reopen the controller to reconnect."); }
  finally { polling = false; }
}
controls(); void poll(); setInterval(poll, 700);
