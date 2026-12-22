# Session 078 — Local engineering and evidence checkpoint

22 December 2026, Stage 04 — Test. Owner approvals D077-01 through D077-04 remain the authority for this unqualified local checkpoint. The owner accepted the offline remediation, authorized separate local engineering and evidence commits, and retained every qualification hold. Requested reasoning effort was Medium. Exact served model and effective reasoning effort are unverified. Task start time and reliable elapsed duration are unrecorded.

## Recovery and provenance

Two earlier Session 078 attempts stopped before archive authentication or Git writes. The first found the reported temporary sandbox archive path absent. The second found both the requested Session 077 ZIP and sidecar absent in the owner-authorized Downloads directory. The original Session 077 resumed archive remains unavailable. Its reported SHA-256 `2e1af94210d662a52dc1dd0573dc18eb419b20c08216d8048b767f461f5876af` was not authenticated. These attempts receive no archive-verification credit.

The recovery used the three owner-authorized historical archives in Downloads. Fresh SHA-256 matched the supplied expected digests for Session 073 (`03f61be51403f47a79f37f76498c747955a2599e218a7dbe525e185e3567e649`), Session 074 (`c782f13b29ffb1c43055111c30c91e54ae99d3f191ec7f3be7ad9c66fa219424`) and Session 075 (`c01c9f56f20d1a07eb9af29a839b96e2bc7acb84639a3c79e32aaf0cdc709488`). Python ZIP checks found no CRC errors, unsafe names or duplicate paths. Fingerprint manifests exactly covered all payloads and all payload hashes matched. Entry/payload counts were 35/34, 15/14 and 12/11 respectively. No adjacent `.zip.sha256` file was present for these three Downloads copies. The Session 073 sidecar verification is retained only as historical Session 074 provenance. Session 071's original outer sidecar remains unavailable. Session 075's sidecar was unavailable in Downloads during the reported Session 077 review; Session 076's result remains historical provenance.

The authenticated Session 074 preservation map contains 145 protected file digests. All 145 current repository files matched, including the original Session 065 evidence file and eleven untracked feasibility files. The three live engineering candidates matched the archived Session 075 bytes exactly. The Session 075 incremental correction diff names only `extension/core/chrome-capture-adapter.mjs` and `tests/unit/chrome-capture-adapter.test.mjs`. The unchanged handoff test helper matches the archived candidate.

## Fresh targeted verification

In a temporary workspace outside the repository, the two Session 075 mismatch-recovery cases were run against the authenticated Session 073 adapter and then the Session 075 adapter. Command in both runs was `node --test --test-name-pattern='valid snapshot mismatch exhaustion permits one bounded explicit recovery|mismatch exhaustion during recovery does not restore the spent allowance' tests/unit/chrome-capture-adapter.test.mjs`.

- Session 073 negative control exited 1. Both cases failed at the intended sample-count assertion, actual 4 versus expected 8.
- Session 075 corrected candidate exited 0. Both cases passed, with zero failures, skips, cancellations or todos.

An initial temporary harness attempt overlaid the wrong candidate and passed. That result was superseded and is not credited. The subsequent run printed and checked the authenticated Session 073 adapter hash before executing the negative control.

`node --check` passed for all three live candidate files. `git diff --check` and later `git diff --cached --check` passed. No full regression suite or socket-binding test was run because the candidate identity matched Session 075. No browser was launched and no native capture, permission grant, fallback, fixture server or network listener was used.

## Historical evidence attribution

Session 065's participant-supplied native smoke findings and Codex fixture result are preserved in the original unchanged file. 065-F01 remains open. The native console errors and diagnostic investigation do not establish native capture qualification. The available authenticated Session 073 and Session 074 records provide historical summaries for the Session 070 approved design, Session 071–073 implementation and the 072-F01–F03 offline dispositions. The Session 069 registration-timing diagnostic has no recovered source artifact in this checkpoint, so its details remain attributable only to participant-supplied historical context. Session 074 found residual 074-F01 after two differing valid snapshot pairs. Session 075 records the bounded correction and two added regression cases, resolving 074-F01 within the simulated offline contract. The original session records for 066–072 and a direct Session 077 review record were not recovered here. Individual `075-R01`, `R03`, `R04` and `R05` dispositions cannot be independently reconstructed from the available authenticated artifacts and remain unclaimed in this record.

The Session 076 result counts supplied for this checkpoint remain historical results: adapter 121/121, worker/handoff 82/82 and established socket-free suite 457/457. The separate broader diagnostic's 11 loopback `EACCES` failures and scope deviation remain a failure, not a pass. The historical Session 077 negative-control and corrected-candidate claims are participant-reported. The fresh Session 078 negative and positive controls above are separately attributable to this execution. Unsupported prior ChatGPT archive-inspection claims are not credited as independent verification.

## Commits and status

Engineering commit `cdb6dfc5db7520c923bb3e6b72d5e3406d63f249` has parent `48cbcc8629a9c9aae2bcfdba00ab298e74f9970b`, tree `65e9fa5edde97d5c0d305d2e11bd530718ea31bd`, and changes exactly the three authorized engineering paths. It was verified immediately after creation. The evidence commit SHA and final repository state are recorded in the external Session 078 review package after creation.

This is unqualified local development source. Formal MVP acceptance remains 0/10 unless separate approved acceptance evidence establishes otherwise. 065-F01 and native production qualification remain open. Shared capture and privacy qualification holds remain active. D4 remains deferred. Controlled comparison remains gated. Standalone fallback, distribution and release remain unauthorized. Stage 03 and Stage 04 final acceptance remain outstanding. Stage 05 is not authorized. No remote publication or lifecycle transition occurred.
