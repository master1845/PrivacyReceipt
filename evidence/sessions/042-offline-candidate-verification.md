# Session 042 — offline candidate verification and provenance

Stage 04 Test · 21 December 2026 · owner-accepted working evidence. This record indexes the retained Session 042 review outputs and the linked provenance correction; it does not replace or alter historical evidence files or review archives.

## Direct Codex execution

Codex checked the frozen Session 041 archive SHA-256 (`3b29f8f72ad892a9e4a125a3633be9cc49c5b830ccb9facbe4c402a0a71ad6a7`), all 135 archived payload hashes, ZIP safety and CRC, and the pinned Build baseline. In an isolated external replay, Codex applied the cumulative patch, reconstructed 124 candidate files (28 additions, 16 updates, 80 preserved, zero deletions), reproduced the review HTML byte-for-byte, ran the retained static package verifier, and executed the 15-file socket-free Node regression: 361 tests, 361 passes, zero failures, skips, cancellations and todo. These are offline and static results on the replayed candidate, not native Chrome acceptance. The retained `OUTPUT-SHA256.txt`, `SESSION-042.md`, `ACCEPTANCE-042.md`, `PROVENANCE-042.md`, inventories, verifier and TAP support the exact scope. The original files and generated reports are retained as engineering review artifacts outside repository source.

The subsequent ChatGPT review examined the submitted Session 042 reports. No additional ChatGPT hash computation, TSV analysis, source inspection or test execution is credited without attributable tool evidence. The owner's D042-01 through D042-04 decisions accept the offline baseline and working matrix, approve linked evidence corrections, and authorize bounded local reconciliation. The owner did not authorize native experiments, staging, commits or release.

## Linked historical attribution corrections

The original historical records remain intact; the classifications here supersede unsupported execution claims when those records are cited. A later reproduction does not establish earlier reviewer execution.

| Historical claim | Supported treatment |
| --- | --- |
| 040-A independent 039-D R1 Node run, 348 passes and 887.903336 ms | No attributable independent runner output. Record as unsupported historical ChatGPT execution. Preserve the separate Codex 040-A 348-test result and the narrower earlier outer-package review. |
| 040-D attribution of independent 040-C hash, replay, source and test checks | Underlying independent tool record unavailable; Session 041 already superseded the claim. Preserve separate 040-C and 040-D Codex checks and the narrower 040-D outer-package/document review. |
| 039-C independent 339-test execution | Original independent runner record unavailable. Credit the 339 passes to the Codex record; retain only supported independent artifact inspection. |
| 015/016/018 and 019–021 independent test counts and timings | Link the existing Sessions 018 and 021 provenance qualifications. Preserve Codex tests, documented artifact checks and verified publication metadata separately. Unsupported independent executions and precise timings remain unsubstantiated. |
| Session 032 initial versus final review | Initial independent review lacks supporting execution. Final independent archive hash, CRC, count, patch and evidence inspection is supported at its named scope. Preserve the separate Codex 249-test approved-loopback result. |

Participant-operated 030 and 031 full regressions (244 and 247 passes respectively) remain participant results. The 040-B prelaunch R1 rejection remains participant-operated; subsequent diagnosis is Codex work documented in retained records. The earlier 035/036 native arms have their named historical scope and limitations and do not qualify this candidate. The currently observed ChatGPT activity is report review only.

## Acceptance and metadata

Eight frozen MVP requirements are partially verified offline; MVP-06 and MVP-09 are blocked. General Build is conditionally closed, native qualification is open, and Stage 04 remains in progress. Shared capture is held: FEAS-001 held, FEAS-002 inconclusive, FEAS-003 gated, PLAN-CONS-001 open. R1 blocked before launch with zero of three Starts consumed. D4, production comparison, standalone fallback and distribution remain gated. No qualified runnable release is established.

Session 042 ran in a GPT-6-based Codex environment. Its exact served model, actual reasoning effort and overall measured duration are unrecorded. No further metadata is inferred from recommended settings.


## Linked Session 052-C provenance correction

Preserve the historical record above. The [provenance correction](../provenance-corrections.md) distinguishes attributable Codex work, participant observations and unsupported independent claims through Session 052-C. The owner reported the current ChatGPT check of the resumed archive outer hash, CRC, 17 entries and checkpoint proposal only. Codex separately verified payloads and the live checkout. No ChatGPT test execution or reconstruction is credited.
