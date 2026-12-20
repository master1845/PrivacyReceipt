# Session 031 — Synthetic receipt, persistence and byte integrity

20 December 2026, UTC+05:30. Stage 03 Build. The participant authorized offline verification and bounded corrections under the frozen MVP. The local checkout of `master1845/PrivacyReceipt` matched `stage/03-build` at `cea90109fa15de39431d6a8f2fb833eac9d04bf5`, including the local remote-tracking ref. The tracked tree and index were clean at entry. The pre-existing eleven experimental originals were outside the candidate.

Codex used the local Git checkout, Node's test runner and restricted VM modules, PowerShell, and Python for the review package. The verified model family is GPT-6-based Codex. The exact served variant, reasoning effort and selection rationale are **Unrecorded — verify**.

## Contract audit and findings

The audit used the historical plan, project instructions, revised master plan, progress and decisions, frozen MVP, architecture, schema, threat model and test strategy. Prior evidence came from Sessions 018, 019, 021 and 030 and the Session 029 closure archive, including `assessment.md` and `build-impact.md`. The storage audit used the repository source, its 35 baseline tests and the builder, aggregation, parser, domain and wire suites.

| Obligation | Severity and disposition |
| --- | --- |
| 018-F01 and 019-F01 | Low, documented limitation. Own-key enumeration can allocate according to the width of malformed in-process records. The frozen boundary is trusted same-realm records and dense arrays. External bytes continue through the bounded parser. The synthetic results establish behavior within that boundary. |
| 018-F02 | Low, offline byte handoff extended. The builder's independent byte copy, strict parsing, prepared Save, two-byte stored envelope and exact read-back agree with the schema byte oracle. Live native file transfer and point-of-use validation in the production flow remain open. |
| 019-F02 | Low, synthetic linkage verified. The new test supplies phase summaries and total directly from aggregation. Timing, status and scope remain supplied synthetic assertions. The live finalizer must bind the sealed aggregate and those conditions to the actual run. |
| 021-F01 and 021-F02 | Prior offline corrections reconfirmed. Save and Delete share two outstanding mutation slots, including queued and executing commands, and the FIFO has a separate eight-operation bound. Accounting retains the 36-byte overhead, the 20-record cap, the 1,572,864-byte application limit and refusal without eviction. The session storage budget stays deferred. |
| 021-F03 | Low offline, runtime verification open. A Chrome adapter must establish exclusive writer ownership and restricted access, settled operations without late effects, and fresh opaque IDs across owners and deletions. The injected adapter provides these assumptions only in the test. |
| 021-F04 | Low, resolved within the dedicated offline Refresh ordering contract. V36 holds the Refresh adapter read with dispatched Save and Delete queued behind it. Both keep their slots until settlement, reject as stale before any storage access, and leave the existing record intact. |
| Stored-record semantic consistency | Low coverage gap addressed. V37 supplies a structurally valid stored receipt with a row outside its declared scope. Refresh reports corruption, subsequent access requires Refresh, and the adapter retains exactly its previous bytes with zero additional mutations. |
| Managed fixture-service execution | Verification environment limitation. The baseline and candidate had the same eleven fixture-service failures on client connects to `127.0.0.1` with `EACCES`. The remaining service test passed in both runs. |

The existing repository regressions cover explicit Save, absence of implicit writes, canonical copies, duplicate and conflict handling, capacity, write and deletion read-back, definite quota refusal, failures before and after mutation, invalid commands and malformed storage. They continued to pass. The review found no reproducible production defect within the approved contract. The source edit extends the existing test file by three cases. No material contract or architecture decision arose.

## Synthetic receipt and privacy verification

The integration regression uses the approved controlled Accept example and synthetic admitted phase/scheme/host records. The aggregate produces two baseline and three post-choice attempts, the expected first/third-party rows, and the fixture rule only on the tracker row. Reversing the event order produces an equal aggregate. The snapshot carries the documented fixture, protocol, policy revision and reported conditions. Builder output, canonical serialization and the parsed candidate match the version 1 example byte and field oracles. Save preparation makes zero adapter calls. Explicit Save creates exactly one record and reads it back, preserving origin in the local envelope and receipt bytes after the envelope. The reloaded record retains false eligibility flags. Confirmed Delete removes the record, reads back absence and leaves the repository with no record.

The review harness followed the ten-module local dependency graph and evaluated it in a VM with URL and text codecs, fetch and console spies, an in-memory adapter and no Chrome, filesystem or other persistence bindings in the evaluated context. It disabled string and Wasm code generation. The synthetic URL and header probes returned fixed errors without marker echo. The only adapter mutations were the explicit create and remove. The stored payload matched the allowlisted synthetic bytes exactly. Fetch and console call counts were zero. These are source and component checks for the exercised operations. Integrated messaging, browser stores, rendering, transfer and outbound tracing remain open.

## Codex-executed verification

Windows NT `10.0.26300.0` x64, PowerShell `7.7.0`, Node.js `v22.23.4` with ICU `78.3`, Git `2.45.1.windows.1`, and Python `3.12.6`. Commands ran from the repository root.

| Command | Observed result |
| --- | --- |
| `node --test 'tests/unit/*.test.mjs'` at baseline | 233 passed and 11 failed out of 244 in 9,615.7161 ms TAP, exit 1. |
| `node --test --test-name-pattern='UNIT-006-V3[67]\|aggregate-derived' tests/unit/receipt-repository.test.mjs` | Initially 2 passed and 1 failed because V37 selected a standalone example for a controlled post-phase check. Correcting the fixture index yielded 3 passes, exit 0. |
| `node --test tests/unit/receipt-aggregation.test.mjs tests/unit/receipt-builder.test.mjs tests/unit/receipt-parser.test.mjs tests/unit/receipt-wire.test.mjs tests/unit/receipt-repository.test.mjs` | 116 passed in 5,489.7847 ms TAP, exit 0. |
| `node --test 'tests/unit/*.test.mjs'` on candidate | 236 passed and 11 failed out of 247 in 11,754.4656 ms TAP, exit 1. The failed test names and loopback error class match the baseline. |
| `$testFiles = git --no-optional-locks ls-files 'tests/unit/*.test.mjs' \| Where-Object { $_ -ne 'tests/unit/fixture-service.test.mjs' }; node --test @testFiles` | All 235 tests outside the 12-test service file passed in 10,683.1132 ms TAP, exit 0. This was a separate diagnostic. |
| `node --experimental-vm-modules <review-directory>/audit-receipt-boundaries.mjs` | Exit 0. Node emitted its experimental-module notice. The initial text scan misidentified the JSON reader's local `require()` method as a Node API call. The corrected scan and VM linker check reran successfully. |
| `node --check tests/unit/receipt-repository.test.mjs` and `git --no-optional-locks diff --check` | Exit 0. |

All listed test runs reported zero cancellations, skips and todos. The review package preserves the baseline and candidate full TAP logs, focused and diagnostic logs, privacy audit, patch and tested files. Log redactions cover local paths.

## Participant-executed full regression and finalization

The participant ran the complete candidate suite in regular PowerShell and supplied the following results. The exact participant command, runtime versions and raw transcript are **Unrecorded — verify**.

| Tests | Passed | Failed | Cancelled | Skipped | Todo | Duration (ms) | Exit code |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 247 | 247 | 0 | 0 | 0 | 0 | 8705.0152 | 0 |

This pass resolves the Session 031 local regression verification obligation, including the fixture-service cases affected by the managed run's baseline-reproducible `EACCES` failures. The dedicated V36 test resolves 021-F04 within the offline contract.

For finalization, Codex authenticated the initial review ZIP and matched the exact worktree test bytes to its copy, SHA-256 `a0e940d9cf6f30bfec07c1b58910c351c30376c978e9e7fbe5f392266daa879d`. The same focused command above passed 116 tests in 4,345.049 ms TAP, exit 0, with zero failures, cancellations, skips or todos. Final checks covered the approved branch and HEAD, the empty index, all eleven experimental originals and all eleven retained experimental copies, `git diff --check`, and application of the complete candidate patch to an extracted baseline. Final packaging ran as `python <review-directory>/build-final-review.py <review-directory> <session-029-review-directory>`. Files in the ZIP preserve worktree bytes. The patch comparison treats CRLF and LF as equivalent. The exact served variant, reasoning effort and selection rationale for finalization are **Unrecorded — verify**.

The proposed staging list contains five paths. The proposed commit message is `test: verify synthetic receipt persistence and refresh ordering`.

- `docs/PROGRESS.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- `evidence/sessions/031-synthetic-receipt-persistence.md`
- `tests/unit/receipt-repository.test.mjs`

## Evidence attribution and remaining obligations

- **Codex executed** the Session 031 checks above. Codex read the local publication baseline and the earlier Session 029 evidence.
- **Participant executed** the Session 031 regular-PowerShell run with 247 passes. The participant's 244-test run belongs to Session 030.
- **Independent reconciled archive review** covered the uploaded Session 031 reconciled ZIP with SHA-256 `0fc8f299a7f9ea44ef228f5859629d412c98ab2651756768161ac6bce5a5baf7`. ChatGPT accessed that archive, calculated its SHA-256, checked ZIP integrity, and inspected its inventory, candidate patch and session evidence. Test execution, exhaustive payload fingerprint verification and comparison against a fresh GitHub checkout were outside the independent review. The separately reviewed initial final ZIP had SHA-256 `5231d88799a66ebd66c89ba5b500e1fbc819db0be921bb9887921f6accb25ab2`. Codex regenerated the publication package to include this attribution correction.
- **Earlier independent evidence** includes participant-reported Session 030 GitHub publication verification covering HEAD, parent, message, six paths and published progress. Earlier archive verification claims lacking supporting execution records remain unsubstantiated.

BLD-009 and UNIT-006 receive component evidence. Their broader acceptance remains open for the Chrome adapter and lifecycle integration. FEAS-004 still requires ordinary worker suspension/wake, deliberate interruption, checkpoint integrity, no silent resume and immutable terminal state. INT-002 still requires integrated save/delete and reopening, including separate checkpoint and stored-record corruption. E2E-003 retains the fresh-profile standalone flows, visible coverage and receipt states, explicit local actions, native transfer and reload deletion. BLD-007 live finalization, BLD-010 native transfer and integrated BLD-016 and PRIV-001–005 remain open.

The Session 029 shared delivery hold remains in force. FEAS-001 is held, FEAS-002 inconclusive, FEAS-003 gated and PLAN-CONS-001 open. Browser experiments, manifest and permission work remain outside this candidate. The worktree is presented for independent review with no staging or lifecycle transition.
