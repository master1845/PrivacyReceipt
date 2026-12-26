// Read-only, manually invoked probe of this extension's own IndexedDB.
import { inspectReceiptDomains } from "../../extension/core/receipt-domain-validator.mjs";
export function inspectStoredRecords(records, observe = value => value) {
  if (!Array.isArray(records) || records.length > 20) return { valid: false, count: 0, invalid: 0 };
  let invalid = 0;
  for (const value of records) {
    observe(value);
    if (!(value instanceof Uint8Array) || value.length < 3 || value.length > 65538 ||
        value[0] !== 1 || value[1] > 1 ||
        inspectReceiptDomains(value.subarray(2)).kind !== "domain-validated") invalid++;
  }
  return { valid: invalid === 0, count: records.length, invalid };
}

if (typeof document !== "undefined") {
  const output = document.getElementById("result");
  document.getElementById("read").addEventListener("click", async () => {
    output.textContent = "Unavailable";
    let db;
    try {
      db = await new Promise((resolve, reject) => {
        const request = indexedDB.open("privacyreceipt-local", 1);
        request.onupgradeneeded = () => { request.transaction.abort(); };
        request.onerror = request.onblocked = () => reject(Error());
        request.onsuccess = () => resolve(request.result);
      });
      const records = await new Promise((resolve, reject) => {
        const tx = db.transaction("receipts", "readonly");
        const request = tx.objectStore("receipts").getAll(undefined, 21);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(Error());
      });
      const result = inspectStoredRecords(records, value => globalThis.__pr104.tap("native-storage", value));
      output.textContent = JSON.stringify(result);
    } catch { output.textContent = "Unavailable"; }
    finally { db?.close(); }
  });
}
