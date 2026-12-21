const connection = chrome.runtime.connect({ name: "privacyreceipt-inert" });
connection.onMessage.addListener((message) => {
  if (message?.type === "confirm-inert") connection.postMessage({ type: "inert-confirmed" });
});
