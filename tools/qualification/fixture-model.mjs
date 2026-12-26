// Test-only fixed routes and bounded counters. No caller-provided data is retained.
export const phases = Object.freeze({
  setup: ["page"],
  "boundary-pre": ["pre"],
  "boundary-active": ["live"],
  "boundary-hold": ["held"],
  "boundary-post": ["post"],
  "other-tab": ["other"],
  "selected-tab": ["live"],
  "frame-load": ["frame"],
  "frame-child": ["child"],
  redirect: ["redirect", "hop"],
  navigation: ["ended"],
  "privacy-load": ["privacy-page"],
  "privacy-markers": ["privacy-image", "privacy-submit"],
  empty: [],
  denied: [],
  revoked: ["revoked"],
  "worker-initial": ["worker-initial"],
  "worker-wake": ["worker-wake"],
  "worker-fresh": ["worker-fresh"],
  "restart-pre": ["restart-pre"],
  "restart-post": ["restart-post"],
  "controlled-failure": ["document", "baseline-neutral"],
});

const routes = Object.freeze([
  ["fixture.test", "/qual/", "page", "page"],
  ["fixture.test", "/qual/pre.png", "pre", "image"],
  ["fixture.test", "/qual/live.png", "live", "image"],
  ["fixture.test", "/qual/held.png", "held", "held"],
  ["fixture.test", "/qual/post.png", "post", "image"],
  ["fixture.test", "/qual/revoked.png", "revoked", "image"],
  ...["worker-initial", "worker-wake", "worker-fresh", "restart-pre", "restart-post"]
    .map(slot => ["fixture.test", "/qual/" + slot + ".png", slot, "image"]),
  ["fixture.test", "/qual/other.png", "other", "image"],
  ["neutral.test", "/qual/frame", "frame", "frame"],
  ["neutral.test", "/qual/child.png", "child", "image"],
  ["fixture.test", "/qual/redirect", "redirect", "redirect"],
  ["neutral.test", "/qual/hop.png", "hop", "image"],
  ["fixture.test", "/qual/ended", "ended", "ended"],
  ["fixture.test", "/qual/privacy", "privacy-page", "privacy"],
  ["fixture.test", "/qual/PR101_PATH_MARKER.png?synthetic=PR101_QUERY_MARKER&reference=PR101_URL_MARKER", "privacy-image", "image"],
].map(([host, path, slot, kind]) => Object.freeze({ host, path, slot, kind })));

export function classifyRoute(host, method, target) {
  if (host === "fixture.test" && method === "POST" && target === "/qual/privacy-submit") {
    return Object.freeze({ slot: "privacy-submit", kind: "submitted" });
  }
  if (method !== "GET") return null;
  const route = routes.find(x => x.host === host && x.path === target);
  return route ? Object.freeze({ slot: route.slot, kind: route.kind }) : null;
}

const LIMIT = 10_000;
export function createLedger() {
  let phase = null, counts, unexpected, overflow;
  function begin(next) {
    if (!Object.hasOwn(phases, next)) return false;
    phase = next;
    counts = Object.fromEntries(phases[next].map(slot => [slot, 0]));
    unexpected = 0;
    overflow = false;
    return true;
  }
  function record(slot) {
    if (phase === null) return;
    if (unexpected + Object.values(counts).reduce((a, b) => a + b, 0) >= LIMIT) {
      overflow = true; return;
    }
    if (typeof slot === "string" && Object.hasOwn(counts, slot)) counts[slot]++;
    else unexpected++;
  }
  function snapshot() {
    if (phase === null) return { phase: null, valid: false };
    const rows = Object.entries(counts).map(([slot, count]) => ({
      slot, count, missing: count === 0 ? 1 : 0, duplicate: Math.max(0, count - 1),
    }));
    return { phase, rows, unexpected, overflow,
      valid: !overflow && unexpected === 0 && rows.every(x => x.count === 1) };
  }
  return Object.freeze({ begin, record, snapshot });
}
