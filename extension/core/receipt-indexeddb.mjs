const storeName = "receipts";

// The adapter remains worker-only. Each mutation resolves at transaction settlement.
export function createIndexedReceiptStorage(factory) {
  let connection;
  function open() {
    if (connection) return connection;
    const pending = new Promise((resolve, reject) => {
      const opening = factory.open("privacyreceipt-local", 1);
      let blocked = false;
      opening.onblocked = () => {
        blocked = true;
        reject(new Error("DATABASE_UNAVAILABLE"));
      };
      opening.onupgradeneeded = () => opening.result.createObjectStore(storeName);
      opening.onerror = () => reject(new Error("DATABASE_UNAVAILABLE"));
      opening.onsuccess = () => {
        const db = opening.result;
        if (blocked) {
          db.close();
          return;
        }
        const release = () => {
          if (connection === pending) connection = undefined;
          db.close();
        };
        db.onversionchange = release;
        db.onclose = release;
        resolve(db);
      };
    });
    connection = pending;
    void pending.catch(() => { if (connection === pending) connection = undefined; });
    return pending;
  }

  async function transact(mode, operation, write = false) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = mode === "readwrite"
        ? db.transaction(storeName, mode, { durability: "strict" })
        : db.transaction(storeName, mode);
      let value;
      let quota = false;
      let issued = false;
      tx.oncomplete = () => {
        if (issued) resolve(write ? "created" : value);
        else reject(new Error("DATABASE_UNAVAILABLE"));
      };
      tx.onabort = () => {
        if (write && (quota || tx.error?.name === "QuotaExceededError")) resolve("quota");
        else reject(new Error("DATABASE_UNAVAILABLE"));
      };
      try {
        const request = operation(tx.objectStore(storeName));
        issued = true;
        request.onsuccess = () => { value = request.result; };
        request.onerror = () => { quota = request.error?.name === "QuotaExceededError"; };
      } catch {
        tx.abort();
      }
    });
  }

  return Object.freeze({
    keys: (limit) => transact("readonly", (store) => store.getAllKeys(undefined, limit)),
    read: (id) => transact("readonly", (store) => store.get(id)),
    create: (id, bytes) => transact("readwrite", (store) => store.add(bytes, id), true),
    remove: (id) => transact("readwrite", (store) => store.delete(id)),
  });
}
