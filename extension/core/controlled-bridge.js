// Packaged isolated-world bridge. Injection is restricted by the worker to one qualified document.
(() => {
  const bounds = value => [Math.floor(value), Math.ceil(value)];
  if (globalThis.__privacyReceiptBridge) return globalThis.__privacyReceiptBridge.sample();
  if (location.origin !== "http://fixture.test" || location.pathname !== "/" ||
      location.search || location.hash || window.top !== window) return null;
  const nav = performance.getEntriesByType("navigation")[0];
  if (!nav || nav.startTime !== 0) return null;
  let ready = null, chosen = false;
  const send = message => {
    try { chrome.runtime.sendMessage(message).catch(() => {}); } catch {}
  };
  function readReady() {
    if (ready) return;
    const status = document.getElementById("fixture-status");
    if (status?.dataset.prState !== "ready") return;
    const at = Number(status.dataset.prReady);
    if (!Number.isFinite(at) || at < 0 || at > performance.now()) return;
    ready = bounds(at);
    send({ type: "controlled-marker", kind: "ready", at: ready, nav: [0, 0] });
  }
  const observer = new MutationObserver(readReady);
  observer.observe(document, { subtree: true, childList: true, attributes: true,
    attributeFilter: ["data-pr-state", "data-pr-ready"] });
  document.addEventListener("click", event => {
    if (!event.isTrusted || chosen || !ready || !(event.target instanceof HTMLButtonElement)) return;
    const choice = event.target.id;
    if (!["accept", "reject"].includes(choice) || event.target.disabled ||
        document.getElementById("fixture-status")?.dataset.prState !== "ready") return;
    chosen = true;
    const at = [Math.floor(event.timeStamp), Math.ceil(performance.now())];
    try {
      chrome.runtime.sendMessage({ type: "controlled-marker", kind: "choice", choice, ready, nav: [0, 0], at }).then(reply => {
          if (reply?.accepted === true && performance.now() < at[0] + 10000) {
            document.dispatchEvent(new Event("privacyreceipt-choice-ack"));
          }
        }).catch(() => {});
    } catch {}
  }, true);
  const sample = () => ({ kind: "sample", at: bounds(performance.now()),
    complete: document.getElementById("fixture-status")?.dataset.prComplete === "yes" });
  globalThis.__privacyReceiptBridge = Object.freeze({ sample });
  readReady();
  return sample();
})();
