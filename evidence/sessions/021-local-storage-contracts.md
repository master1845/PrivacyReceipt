# Session 021 — Build — Local Storage Contracts

18 December 2026 UTC. The owner authorized a bounded offline repository and synthetic tests within a 90-minute active timebox. The objective was explicit immutable Save, validated local reads and confirmed deletion under adapter failure and overlap. Exact model variant, reasoning effort and selection rationale are unverified.

## Governing requirements and baseline

The contract follows architecture §8.12 and ADR-004/006, receipt schema §§9.5 and 9.7–9.9, and threat-model INV-05/07 and THR-018/019/025. The implementation item is BLD-009 and the offline test family is UNIT-006. BLD-009 maps to MVP-04/07/10. Integrating storage and testing reopen, reload and lifecycle behavior still requires INT-002 and E2E-003, with FEAS-004 for worker continuity and checkpoint behavior. BLD-010, INT-003 and PRIV-004 govern later transfer integration.

`git rev-parse` and `git rev-list --left-right --count origin/main...HEAD` confirmed `stage/03-build` at `5e9acbfb3558ee5186c4509a70861573469a9d1e`, eight ahead of and zero behind `main` at `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`. The GitHub connector branch listing and comparison confirmed both published tips and the same divergence. The tracked tree and index were clean before edits. Git enumerated 11 untracked experimental paths. Their SHA-256 values matched the [prior inventory](020-pure-comparison-calculations.md#experimental-artifact-integrity). Direct `git ls-remote` exited 1 after a DNS failure. A GitHub connector request using the encoded Build branch path returned HTTP 400. The connector's branch collection and comparison succeeded.

## Approved contract and implementation

The owner approved §8.12's proposed local limits for offline use during the checkpoint. The limit is 20 records and 1,572,864 application bytes. Each entry costs its canonical receipt byte length plus 34 bytes, comprising a 32-byte ASCII storage key and two envelope bytes for repository version and import origin. A full store rejects new records. The 512 KiB session budget stays deferred. The byte-limit test uses a smaller bound because even 20 receipts at the 64 KiB input ceiling occupy at most 1,311,400 bytes with this envelope. The offline accounting provides no Chrome quota measurement.

- `createReceiptRepository(storage, { allocateId, byteLimit })` takes a dedicated trusted asynchronous adapter with `keys(limit)`, `read(id)`, `create(id, bytes)` and `remove(id)`. One repository owns writes. Enumeration requests at most 21 keys. Adapter promises settle after all effects, including when a request throws after a partial mutation. The injected ID supplier must provide fresh opaque IDs across owners. The optional byte limit can only tighten the default and provides the boundary test seam.
- `prepareSave(bytes, imported)` copies a bounded non-shared `Uint8Array` synchronously, validates structure and domains, then binds the validated canonical bytes to a single-use handle. `save(command)` serializes persistence, checks same-run duplication and conflict before capacity, and verifies the exact stored envelope by read-back. Equal canonical bytes return `duplicate` with the original ID and preserve its origin. Different content with the same run returns `RUN_CONFLICT`. Preparation, validation, and reads never write. ID handles and import origin metadata do not establish provenance.
- `list()` returns frozen summaries and `read(id)` returns an immutable validated receipt and a function that produces a fresh byte copy. Both rescan a bounded store and expose only allowlisted fields. `importEligible` and `comparisonEligible` remain false. Noncanonical, malformed, unsupported, oversized and otherwise inconsistent stored records fail closed.
- `prepareDelete(id, true)` binds confirmation to the intended ID. `delete(command)` awaits removal and establishes absence with a separate read-back. It invalidates older prepared and queued commands before acknowledging success. Old IDs cannot address a replacement record. Only a newly prepared explicit Save can create a new record after deletion. `cancel(command)` releases abandoned preparations. The implementation bounds prepared handles and queued operations at eight each. The repository keeps no persisted command log, cached restore source or tombstone collection.
- A definite quota refusal is an adapter response guaranteeing no change. Ambiguous exceptions and failed mutation read-back produce fixed `STORAGE_FAILURE`, invalidate commands and block access until `refresh()` successfully revalidates the store. Refresh does not replay, repair, evict or delete. Tests cover both pre-effect and post-effect errors. The trusted in-process boundary does not include hostile proxies, simultaneous owners or adapter effects continuing after settlement. External exports are outside deletion and removal conveys no secure-erasure guarantee.

## Verification and scope

| Command | Observed result |
|---|---|
| `node --version` | Exit 0, v22.23.4 |
| `node --test tests/unit/*.test.mjs` before editing | Exit 0, 164 passed, TAP 532.4385 ms |
| `node --check extension/core/receipt-repository.mjs` and `node --check tests/unit/receipt-repository.test.mjs` | Both exit 0 |
| `node --test tests/unit/receipt-repository.test.mjs` | Initial exit 0, 29 passed, TAP 247.4593 ms. Final exit 0, 31 passed, TAP 252.808 ms |
| `node --test tests/unit/*.test.mjs` after implementation | Exit 0, 195 passed, final TAP 687.2231 ms |
| `node --test @original` in PowerShell, with `$original = @(git ls-files 'tests/unit/*.test.mjs')` | Exit 0, all seven original files and 164 tests passed, TAP 565.5253 ms |
| `node --test tests/unit/receipt-wire.test.mjs` | Exit 0, 18 passed, TAP 181.7415 ms. All five canonical examples reproduced byte-for-byte |
| `node --input-type=module -` with frozen schema examples piped to the serializer and checked against compact UTF-8 | Exit 0, five byte matches at 1,229, 1,150, 365, 302 and 989 bytes |
| `git diff --check` and `git diff --cached --exit-code` | Both exit 0, empty index |
| `git -c core.autocrlf=false diff --no-index --check -- /dev/null <new-path>` | Exit 1 per new file because contents differ from `/dev/null`, with zero whitespace diagnostics |

All unit runs reported zero failures, cancellations, skips and todos. UNIT-006-V01–V31 cover exact-byte handoff, input and returned-byte mutation, fixed errors, version and size rejection, immutable record identity, capacity and bounded auxiliary state, stale and foreign handles, serialization, quota, corruption, partial effects and fresh-owner reads after deletion. The tests use controlled promises for delayed operations and synthetic fixtures and errors.

Source and diff checks confirmed unchanged parser, domain validator, serializer, aggregator, builder, evaluator, Build-only calculator and frozen schema. No extension import path reaches the synthetic calculator. The repository uses no Chrome, network, filesystem or UI API and contains no raw browsing data, credentials, rejected payload echo or new dependency. Its adapter copy closes the offline exact-byte handoff slice of 018-F02. Revalidating a receipt preserves the offline validator boundary in 019-F02. Its relationship to the sealed live aggregate, status, timing and scope remains to be demonstrated in integrated finalization.

The changed paths are `extension/core/receipt-repository.mjs`, `tests/unit/receipt-repository.test.mjs`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `evidence/evidence-pack.md`, `evidence/model-usage.md` and this record. Final `git status --porcelain=v1 --branch --untracked-files=all`, `git ls-files --others --exclude-standard -- tools/browser-feasibility` and `Get-FileHash -Algorithm SHA256` confirmed all 11 experimental paths and hashes unchanged. Changes are unstaged and uncommitted for independent review. Measured elapsed wall time from 14:25:33 through the 14:37:25 UTC verification checkpoint was 11m 52s, including the owner checkpoint.

## Publication and evidence provenance

The ChatGPT reviewer independently used the GitHub connector to verify published Session 020 metadata, changed paths, correction diff and available push workflow records. Codex separately reproduced the same metadata in Session 021. The two published Session 020 commits are `1319284849668adbd4ba408b15c782010c4b03c6` and `5e9acbfb3558ee5186c4509a70861573469a9d1e`. They changed nine paths in total. The correction touched `docs/PROGRESS.md`, `evidence/evidence-pack.md` and `evidence/sessions/020-pure-comparison-calculations.md`. The connector returned zero available push workflow runs for each commit.

Available records do not substantiate the reported independent Session 020 archive verification, source inspection or Linux TAP runs of 695.25169, 634.469282, 581.247194 or 862.604122 ms. The reported Session 019-P2 independent execution of 490.222107 ms also has unresolved execution provenance. This qualification supersedes the validation language in the historical Session 019 and 020 records, which remain available for traceability. The Session 020 publication regression remains Codex-reported on Node.js v22.23.4, 164 passes, TAP 651.2508 ms. Owner-supplied measured Codex times were 13m 55s implementation, 3m 27s handoff, 2m 53s local finalization and 3m 58s publication, totaling 24m 13s. Actual model variants and reasoning efforts remain unverified.

## Open obligations

FEAS-001 stays held, FEAS-002 inconclusive and FEAS-003 gated. FEAS-007, FEAS-008, UNIT-004, PLAN-CONS-001, 016-F03, 018-F01, 018-F02, 019-F01, 019-F02, 020-F01, 020-F02, BLD-013, UNIT-005 and MVP-09 remain open. BLD-009, formal UNIT-006 acceptance and applicable MVP-04/07/10 obligations remain open. Browser experiments stay suspended. Chrome storage quota and restricted access, worker continuity, deletion across reload and restart, runtime messaging and production wiring await separately authorized verification.

## Session 021-R1 — Storage contract corrections

18 December 2026 UTC. The owner authorized 021-F01 and 021-F02 corrections in Build on `stage/03-build` at `5e9acbfb3558ee5186c4509a70861573469a9d1e`, within 20 minutes. The current approval supersedes Session 021's original implementation limits. Historical owner replies and the original archive are preserved. The R1 model variant, reasoning effort and selection rationale are unverified.

| Finding | Codex disposition |
|---|---|
| 021-F01 · Medium | Corrected, pending independent re-review. A combined maximum of two covers prepared Save and Delete, queued mutations and executing mutations. Dispatch transfers the slot to dispatched work before enqueueing. Completion, duplicate, conflict, refusal, failure and queue admission rejection release it at settlement. Cancel removes only a prepared handle. Invalid, foreign and replayed handles leave counts alone. Delete, blocked-state transitions and refresh discard prepared handles and invalidate the generation of older dispatched commands. Stale queued commands retain their slots until they settle without adapter access. |
| 021-F02 · Low | Corrected, pending independent re-review. Save and store loading, including refresh, charge 36 bytes plus canonical receipt length. The charge includes the 32-byte ASCII ID, two stored envelope bytes and two logical allowance bytes. The envelope, ID and v1 receipt formats are preserved. The 20-record and 1,572,864-byte limits still apply with no eviction. The 512 KiB session budget stays deferred. |
| 021-F03 · Low offline | Open. Runtime integration must verify exclusive ownership, absence of unauthorized writers and late effects from settled operations, and freshness of opaque IDs across instances and after deletion. |

Read, List and Refresh use the same serialized FIFO as dispatched mutations. The FIFO admits at most eight operations total, including the running operation. These three operations consume FIFO capacity and leave the two mutation slots available. Mutation commands must satisfy both bounds when dispatched.

### Review provenance

The owner supplied the ChatGPT reviewer’s container observations from the R1 authorization turn. The review confirmed the 271,459-byte original archive and SHA-256 `fb94fb1cb30309380b32827b292d283036d0a3ffad8d6d85c94da754a79a40cb`. It confirmed the archived `MAX_PENDING = 8`, separate preparation and operation limits, `recordBytes` summing key and value lengths, the 32-character lowercase hexadecimal ID, the two-byte envelope and the recorded discrepancies. The reviewer performed no regression execution in that turn. The reported independent 824.089221 ms regression remains unsubstantiated. Earlier provenance qualifications above still apply. Prior measured Codex execution was 11m 52s for implementation plus 4m 12s for the handoff, totaling 16m 04s. Prior model variants and reasoning effort remain unverified.

### R1 verification

Before editing, Codex verified the original archive SHA-256, matched all seven working files to the archive manifest and payloads, and matched all eleven experimental paths and SHA-256 hashes to the prior inventory. The Git index was empty.

| Command or check | Codex result on Node.js v22.23.4 |
|---|---|
| `node --version` | Exit 0, v22.23.4 |
| `node --test tests/unit/*.test.mjs` before correction | Exit 0, 195 passed, TAP 1009.863 ms |
| `node --check extension/core/receipt-repository.mjs` and `node --check tests/unit/receipt-repository.test.mjs` | Both exit 0 |
| `node --test tests/unit/receipt-repository.test.mjs` after correction | Exit 0, 35 passed, TAP 265.6446 ms |
| `node --test tests/unit/*.test.mjs` after correction | Exit 0, 199 passed, TAP 687.2504 ms |
| `node --test` with the seven original unit-test paths explicitly listed | Exit 0, 164 passed, TAP 544.118 ms |

All runs reported zero test failures, skips, cancellations and todos. Updated variants V08, V09 and V12–V14 exercise exact accounting, mixed command capacity, gate-controlled ordering and invalidated queue-slot retention. V16/V17 and V19–V22 now also check capacity after recovery. New V32 covers a single-record byte boundary and physical format. V33 covers invalid, replayed and cross-instance handles during repeated preparation and settlement. V34 covers FIFO admission failure and refresh invalidation. V35 retains the overlapping conflict case as a separate test from the overlapping duplicate case.

The seven original test files still reproduce all five canonical examples byte-for-byte. Git confirmed the parser, domain validator, serializer, aggregator, builder, evaluator, schema and synthetic calculator remain unchanged from HEAD. No extension import reaches the calculator. Eligibility flags remain false. No dependency, permission, vendor or license changed. Browser experiments remain suspended. BLD-009, UNIT-006, FEAS-004, INT-002 and E2E-003 remain open, alongside all previously recorded gates. Runtime Chrome quota, restricted storage access, worker continuity, deletion across reload and runtime messaging remain unverified.

The final integrity checkpoint confirmed the same branch and HEAD, empty index, exactly seven authorized changes, all eleven original experimental hashes and the original review archive SHA-256. Tracked Git whitespace checks passed, and the three untracked paths had zero whitespace diagnostics. Changes are unstaged and uncommitted. Measured R1 elapsed time from 15:30:07 to the 15:35:11 UTC integrity checkpoint was 5m 04s.

## Independent review and local finalization

18 December 2026 UTC. The owner approved recording the independent offline review and creating one local implementation commit of the seven Session 021 paths. Measured Codex time before finalization was 11m 52s for implementation, 4m 12s for the original handoff, 5m 04s for R1 and 3m 29s for the R1 handoff, totaling 24m 37s. Actual model variants, reasoning efforts and selection rationale remain unverified, including for finalization.

The finalization record originally treated a reported 199-test Linux run at 929.517275 ms as independently substantiated. Session 021-P established that its execution record is unavailable. The timing is retained here as a historical report. See the independently substantiated publication checks below.

The complete module retrieved during Session 021-P confirms a combined two-mutation limit across prepared, queued and executing Save and Delete, plus a separate eight-operation FIFO. Dispatch transfers a slot and settlement releases it through `finally`. Cancellation removes only a prepared command. Generation invalidation clears preparations and stale dispatched commands retain their slots until they reject before storage access. Refresh invalidates commands before reading. Accounting preserves the 32-byte ID and two-byte stored envelope, adds two logical allowance bytes, and retains the 20-record, 1,572,864-byte application and 65,536-byte receipt bounds. The source confirms canonical validation on retrieval, create-only Save with read-back, verified absence on Delete, blocked access after uncertain failures, defensive byte copies and false eligibility flags.

Reported independent durations of 824.089221 ms, 1629.958642 ms and 929.517275 ms remain unsubstantiated. Evidence qualifications for Sessions 015, 016, 018, 019 and 020 still apply.

| Finding | Final disposition |
|---|---|
| 021-F01 · Medium | Resolved within the offline contract. Two outstanding mutations share the limit across preparation, queueing and execution. |
| 021-F02 · Low | Resolved within the offline contract. Canonical bytes plus 36 application bytes per record include the two-byte logical allowance. This accounting does not measure Chrome quota usage. |
| 021-F03 · Low offline | Open integration obligation. Verify exclusive ownership, absence of unauthorized concurrent writers and late effects after settlement, and ID freshness across repository instances and deletion. |
| 021-F04 · Low | Open non-blocking coverage improvement. Add a deterministic test for Refresh ahead of an already-dispatched queued mutation during storage integration or formal Test. The source checks generation before storage access. |

Codex separately verified both archive hashes, all 41 corrected manifest payloads, all seven working-file fingerprints before editing, the published refs, and the eleven experimental artifact hashes. On Node.js v22.23.4, both `node --check` commands exited 0. The focused `node --test tests/unit/receipt-repository.test.mjs` run passed 35 tests (291.1642 ms TAP), and `node --test tests/unit/*.test.mjs` passed 199 (749.4605 ms TAP), including the original 164 and all five byte-exact canonical examples. Both runs exited 0 with zero failures, skips or cancellations. The two reviewed JavaScript files were preserved byte-for-byte. BLD-009, UNIT-006, FEAS-004, INT-002 and E2E-003 remain open. Browser experiments stay suspended. Chrome quota and restricted access, worker continuity, reload deletion, runtime messaging, live capture, production eligibility and release readiness remain unverified.

## Session 021-P — Evidence reconciliation

The owner authorized one documentation-only correction and an ordinary fast-forward publication to `stage/03-build`. Prior measured Codex time was 11m 52s implementation, 4m 12s original handoff, 5m 04s R1, 3m 29s R1 handoff and 2m 36s local finalization, totaling 27m 13s before publication. Actual model variants and reasoning efforts remain unverified.

The owner supplied results from three actual independent container calls. The reviewer retrieved the complete repository module, review manifest and repository test inventory. The corrected archive measured 263,004 bytes with SHA-256 `a2512b7ea057d32b5cbe99d13f71ed12523d302b6a8d9e60a516f236a828039d`. All 42 ZIP entry paths were unique and safe, with no symbolic links. CRC checks passed, the manifest inventory matched, and all 41 payload lengths and SHA-256 hashes matched, including the two reviewed JavaScript fingerprints.

In a fresh Linux extraction on Node.js v22.16.0, `node --test tests/unit/receipt-repository.test.mjs` passed 35 tests with TAP duration 375.414465 ms. The complete run, with all eight sorted unit-test paths passed to Node, passed 199 tests with TAP duration 1461.682688 ms. Both exited 0 with zero failures, skips, cancellations or todos. The temporary extraction was removed. These durations record execution and establish no performance benchmark. The reviewer did not authenticate live GitHub baseline blobs, inspect every test body, verify the Windows checkout or unpublished commit, or execute Chrome or a real Chrome storage adapter.

Codex independently matched the archives and committed and working JavaScript bytes to the approved hashes. On Node.js v22.23.4, both `node --check` commands exited 0 and `node --test tests/unit/*.test.mjs` exited 0 with 199 passes and TAP duration 619.4052 ms, including the original 164 tests and five byte-exact canonical examples. Failures, skips, cancellations and todos were zero. 021-F01 and 021-F02 are resolved within the offline contract. 021-F03, 021-F04 and all existing runtime gates remain open.
