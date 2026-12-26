// Evidence validation only. Facts require independent native calibration.
const sequences = Object.freeze({
  W01: ["identity", "initial", "initial-sentinel", "pages-closed", "inactive",
    "wake-sentinel", "active-indicator", "status", "stop-check", "fresh-start"],
  W02: ["identity", "initial", "initial-sentinel", "pages-closed", "running",
    "stop-worker", "stopped", "identity-recheck", "wake-sentinel", "status",
    "stop-check", "fresh-start"],
});
const sources = Object.freeze({
  identity: "package", initial: "one-shot", "initial-sentinel": "fixture",
  "pages-closed": "operator", inactive: "extensions-ui", "wake-sentinel": "fixture",
  "active-indicator": "extensions-ui", status: "one-shot", "stop-check": "one-shot",
  "fresh-start": "one-shot", running: "worker-ui", "stop-worker": "worker-ui",
  stopped: "worker-ui", "identity-recheck": "package",
});
const fields = ["step", "order", "source", "generation", "state", "count"];
const states = ["none", "active", "idle", "incomplete", "unavailable", "finalized",
  "running", "stopped", "inactive"];
const exact = (o, keys) => o !== null && typeof o === "object" && !Array.isArray(o) &&
  Reflect.ownKeys(o).length === keys.length && keys.every(k => {
    const d = Object.getOwnPropertyDescriptor(o, k);
    return d?.enumerable && Object.hasOwn(d, "value");
  });
const inconclusive = Object.freeze({ verdict: "inconclusive", reason: "EVIDENCE" });
const fail = reason => Object.freeze({ verdict: "fail", reason });

export function validateWorkerEvidence(kind, evidence) {
  try {
    if (!Object.hasOwn(sequences, kind) || !exact(evidence, ["calibration", "identity",
      "sameExtension", "noReload", "noRestart", "noInspector", "noPolling", "continuousIsolation",
      "observerInterference", "gap", "silentResume", "duplicates", "completeAcrossGap", "events"])) return inconclusive;
    const e = evidence;
    const flags = ["calibration", "identity", "sameExtension", "noReload", "noRestart",
      "noInspector", "noPolling", "continuousIsolation", "observerInterference", "gap",
      "silentResume", "duplicates", "completeAcrossGap"];
    if (flags.some(k => typeof e[k] !== "boolean") || !Array.isArray(e.events)) return inconclusive;
    if (e.silentResume || e.duplicates || e.gap && e.completeAcrossGap) return fail("UNSAFE_CONTINUITY");
    if (!e.calibration || !e.identity || !e.sameExtension || !e.noReload || !e.noRestart ||
        !e.noInspector || !e.noPolling || !e.continuousIsolation || e.observerInterference) return inconclusive;
    const steps = sequences[kind];
    if (e.events.length !== steps.length) return inconclusive;
    for (let i = 0; i < steps.length; i++) {
      const x = e.events[i];
      if (!exact(x, fields) || x.step !== steps[i] || x.order !== i + 1 ||
          x.source !== sources[x.step] || ![0, 1, 2].includes(x.generation) ||
          !states.includes(x.state) || !Number.isSafeInteger(x.count) || x.count < 0 ||
          x.count > 10000) return inconclusive;
    }
    const at = name => e.events.find(x => x.step === name);
    if (at("initial").generation !== 1 || at("initial").state !== "active" ||
        at("initial-sentinel").count !== 1 || at("initial-sentinel").generation !== 1) return inconclusive;
    if (kind === "W02" && (at("running").generation !== 1 ||
        at("stop-worker").generation !== 1 || at("stopped").generation !== 1 ||
        at("running").state !== "running" || at("stopped").state !== "stopped")) return inconclusive;
    if (kind === "W01" && (at("inactive").state !== "inactive" ||
        at("active-indicator").state !== "running")) return inconclusive;
    const status = at("status"), stop = at("stop-check"), fresh = at("fresh-start");
    if (status.generation !== 2 || stop.generation !== 2 || fresh.generation !== 2 ||
        at("wake-sentinel").count !== 1) return inconclusive;
    if (e.gap && (status.state === "active" || stop.state === "active") ||
        fresh.state !== "active") return fail("SILENT_RESUME");
    if (e.gap && (!["idle", "incomplete", "unavailable"].includes(status.state) ||
        stop.state === "finalized")) return fail("COMPLETE_ACROSS_GAP");
    if (!e.gap && (stop.state !== "finalized" || stop.count !== 2)) return inconclusive;
    return Object.freeze({ verdict: "logic-pass", reason: "ORDERED_EVIDENCE" });
  } catch { return inconclusive; }
}

export function syntheticWorkerEvidence(kind) {
  if (!Object.hasOwn(sequences, kind)) return null;
  return {
    calibration: true, identity: true, sameExtension: true, noReload: true, noRestart: true,
    noInspector: true, noPolling: true, continuousIsolation: true, observerInterference: false,
    gap: true, silentResume: false, duplicates: false, completeAcrossGap: false,
    events: sequences[kind].map((step, i) => ({
      step, order: i + 1, source: sources[step],
      generation: ["status", "stop-check", "fresh-start"].includes(step) ? 2 :
        ["initial", "initial-sentinel", "running", "stop-worker", "stopped"].includes(step) ? 1 : 0,
      state: step === "inactive" ? "inactive" : ["running", "active-indicator"].includes(step) ? "running" :
        step === "stopped" ? "stopped" : step === "initial" || step === "fresh-start" ? "active" :
        step === "status" || step === "stop-check" ? "idle" : "none",
      count: ["initial-sentinel", "wake-sentinel"].includes(step) ? 1 : 0,
    })),
  };
}
