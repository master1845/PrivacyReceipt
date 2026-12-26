// Derived synthetic copies only. Never edit the protected Session 100 artifacts.
export function negativeCorpus(acceptBytes, rejectBytes) {
  const decoder = new TextDecoder("utf-8", { fatal: true }), encoder = new TextEncoder();
  const accept = JSON.parse(decoder.decode(acceptBytes)), reject = JSON.parse(decoder.decode(rejectBytes));
  const encode = value => encoder.encode(JSON.stringify(value));
  function changed(edit) {
    const copy = structuredClone(reject);
    edit(copy);
    return encode(copy);
  }
  return Object.freeze({
    "malformed.json": encoder.encode('{"synthetic":'),
    "unsupported.json": changed(r => { r.v = 999; }),
    "oversized.json": encoder.encode(" ".repeat(65537)),
    "schema-invalid.json": changed(r => { r.extra = "synthetic-marker"; }),
    "unsafe-text.json": changed(r => { r.domainRev = "<img src=synthetic>"; }),
    "accept.json": encode(accept),
    "reject.json": encode(reject),
    "same-choice.json": changed(r => {
      // A distinct valid Accept uses the original Accept with the Reject run ID.
      Object.assign(r, structuredClone(accept), { run: reject.run });
    }),
    "unconfirmed.json": changed(r => { r.control.confirm.sameNetwork = false; }),
    "timing.json": changed(r => { r.control.navToChoice = r.control.navToChoice.map(n => n + 2000); }),
    "scope.json": changed(r => { r.scope.hosts.pop(); }),
    "baseline.json": changed(r => {
      r.phases.baseline.rows[0].count++;
      r.phases.baseline.total++;
      r.total++;
    }),
    "oracle.json": changed(r => {
      r.phases.post.rows[0].count++; r.phases.post.total++; r.total++;
    }),
    "environment.json": changed(r => { r.control.chrome = "1.2.3.4"; }),
    "choice-missing.json": changed(r => {
      r.v = 1; delete r.policy; r.status = "complete";
      r.control.choice = null; r.control.marker = "unavailable";
    }),
    "early-stop.json": changed(r => {
      r.v = 1; delete r.policy; r.status = "complete"; r.control.choiceToStop = [1, 1];
    }),
    "standalone.json": changed(r => {
      r.v = 1; delete r.policy; r.mode = "standalone"; r.status = "complete";
      r.scope.coverage = "limited"; r.control = null;
      r.phases = { observation: r.phases.baseline }; r.total = r.phases.observation.total;
    }),
    "unsupported-policy.json": changed(r => { r.policy = "future-policy"; }),
    "incomplete.json": changed(r => {
      r.v = 1; delete r.policy; r.status = "incomplete"; r.reason = "continuity";
      r.phases.post = null; r.total = r.phases.baseline.total;
    }),
    "legacy-accept.json": encode((({ policy, ...r }) => ({ ...r, v: 1, status: "complete" }))(accept)),
  });
}

// Each comparison names its left arm, right arm and expected guard.
export const comparisonCases = Object.freeze([
  ["duplicate", "accept", "accept", "DUPLICATE_RUN"],
  ["same-choice", "accept", "same-choice", "SAME_CHOICE"],
  ["unconfirmed", "accept", "unconfirmed", "CONDITION_UNCONFIRMED"],
  ["environment", "accept", "environment", "ENVIRONMENT_MISMATCH"],
  ["timing", "accept", "timing", "TIMING_MISMATCH"],
  ["baseline", "accept", "baseline", "BASELINE_MISMATCH"],
  ["oracle", "accept", "oracle", "ORACLE_MISMATCH"],
  ["incomplete", "legacy-accept", "incomplete", "INCOMPLETE"],
  ["choice-missing", "legacy-accept", "choice-missing", "CHOICE_MISSING"],
  ["early-stop", "legacy-accept", "early-stop", "EARLY_STOP"],
  ["mode", "legacy-accept", "standalone", "WRONG_MODE"],
  ["version", "accept", "incomplete", "VERSION_MISMATCH"],
  ["scope", "accept", "scope", "INVALID_RECEIPT"],
  ["policy", "accept", "unsupported-policy", "UNSUPPORTED_POLICY"],
].map(row => Object.freeze(row)));
