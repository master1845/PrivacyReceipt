// Isolated qualification copy only. No console, storage, messaging or network output.
(() => {
  if (globalThis.__pr104) return;
  const sinks = Object.freeze(["worker-message-in", "worker-message-out", "popup-message-in",
    "popup-message-out", "controller-message-in", "controller-message-out", "bridge-message-in",
    "bridge-message-out", "storage-read", "storage-write", "storage-delete", "receipt-bytes",
    "popup-render", "controller-render", "popup-file-read", "controller-file-read",
    "popup-export", "controller-export", "worker-log", "popup-log", "controller-log",
    "bridge-log", "bridge-dom", "native-storage", "browser-log", "origin-projection", "worker-script-result"]);
  const categories = Object.freeze(["url", "path", "query", "fragment", "cookie", "header",
    "body", "credential", "auth"]);
  const limit = 65535, nodesLimit = 4096, charsLimit = 65536;
  const rows = new Map(sinks.map(s => [s, { count: 0, incomplete: 0, hits: categories.map(() => 0) }]));
  let invalid = false, disposed = false;
  const controls = new Map();
  function calibrate(sink) {
    if (controls.has(sink)) return;
    const positive = categories.every(c => {
      const result = scan("PR104_" + c.toUpperCase() + "_MARKER");
      return result.complete && result.hits.length === 1 && result.hits[0] === categories.indexOf(c);
    });
    const negative = scan({ state: "idle", count: 1 });
    const bounded = !scan("x".repeat(charsLimit + 1)).complete;
    const acceptsCategory = c => categories.includes(c);
    controls.set(sink, Object.freeze({ positive, negative: negative.complete && !negative.hits.length,
      bounded, rejectsUnknown: !acceptsCategory("unknown") && !acceptsCategory(null) }));
  }
  function scan(input) {
    const hits = new Set(), seen = new Set();
    let nodes = 0, chars = 0, complete = true;
    function visit(value, depth) {
      if (++nodes > nodesLimit || depth > 12) { complete = false; return; }
      if (typeof value === "string") {
        chars += value.length;
        if (chars > charsLimit) { complete = false; return; }
        // Only fixed synthetic markers are recognized. Payloads never enter the ledger.
        categories.forEach((c, i) => {
          if (value.includes("PR104_" + c.toUpperCase() + "_MARKER") ||
              value.includes("PR101_" + c.toUpperCase() + "_MARKER")) hits.add(i);
        });
        return;
      }
      if (value === null || value === undefined || typeof value === "boolean" || Number.isFinite(value)) return;
      if (typeof value !== "object" || seen.has(value)) { complete = false; return; }
      if (value instanceof Uint8Array && Object.getPrototypeOf(value) === Uint8Array.prototype) {
        if (value.byteLength > charsLimit) { complete = false; return; }
        try { visit(new TextDecoder("utf-8", { fatal: true }).decode(value), depth + 1); }
        catch { complete = false; }
        return;
      }
      const proto = Object.getPrototypeOf(value);
      if (proto !== Object.prototype && proto !== Array.prototype && proto !== null) {
        complete = false; return;
      }
      seen.add(value);
      const keys = Reflect.ownKeys(value);
      if (keys.length > nodesLimit) { complete = false; seen.delete(value); return; }
      for (const key of keys) {
        if (Array.isArray(value) && key === "length") continue;
        if (typeof key !== "string") { complete = false; continue; }
        const d = Object.getOwnPropertyDescriptor(value, key);
        if (!d?.enumerable || !Object.hasOwn(d, "value")) { complete = false; continue; }
        visit(key, depth + 1); visit(d.value, depth + 1);
      }
      seen.delete(value);
    }
    try { visit(input, 0); } catch { complete = false; }
    return { complete, hits: [...hits] };
  }
  function tap(sink, value) {
    if (disposed) return value;
    const row = rows.get(sink);
    if (!row) { invalid = true; return value; }
    calibrate(sink);
    const result = scan(value);
    if (row.count === limit) invalid = true;
    else row.count++;
    if (!result.complete) row.incomplete = Math.min(limit, row.incomplete + 1);
    for (const i of result.hits) row.hits[i] = Math.min(limit, row.hits[i] + 1);
    return value;
  }
  function send(sink, receiver, ...args) {
    tap(sink, args);
    return receiver.sendMessage(...args);
  }
  function summary() {
    return Object.freeze({ invalid, disposed, rows: Object.freeze([...rows].map(([sink, row]) =>
      Object.freeze({ sink, count: row.count, incomplete: row.incomplete,
        hits: Object.freeze(Object.fromEntries(categories.map((c, i) => [c, row.hits[i]]))) }))) });
  }
  function calibrationSummary() {
    return Object.freeze([...controls].map(([sink, flags]) => Object.freeze({ sink, ...flags })));
  }
  function dispose() {
    for (const row of rows.values()) { row.count = 0; row.incomplete = 0; row.hits.fill(0); }
    controls.clear();
    disposed = true;
  }
  Object.defineProperty(globalThis, "__pr104", { value: Object.freeze({ tap, send, summary, dispose, calibrationSummary,
    vocabulary: Object.freeze({ sinks, categories }) }), configurable: true });
  if (typeof document !== "undefined" && typeof globalThis.addEventListener === "function")
    globalThis.addEventListener("pagehide", dispose, { once: true });
})();
