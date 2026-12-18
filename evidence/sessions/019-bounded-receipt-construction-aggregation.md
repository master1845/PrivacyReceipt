# Session 019 — Bounded receipt construction and aggregation

18 December 2026 · Stage 03 — Build · Offline synthetic implementation

- **Authorization and prompt.** The owner requested “Session 019 — Bounded Receipt Construction and Aggregation” with a 90-minute active execution ceiling. The approved scope covers already-admitted synthetic attempts and sealed synthetic snapshots. The Plan describes live reduced events and v1 receipts. The supplied Codex decision record documents owner approval of the previously unspecified synthetic input, snapshot, provenance and exhaustion semantics. [Owner decision](../../docs/DECISIONS.md#session-019-bounded-receipt-construction-and-aggregation--18-december-2026).
- **Model and effort.** GPT-6.2 Sol, High, verified in Codex Desktop for the active thread. High suited the validation, provenance, capacity and exact-byte boundaries. Session 019 retained the configured setting.
- **Elapsed time.** 12 min 47 s from the Codex Desktop turn start at 06:46:12 UTC through the completed test and repository integrity checks at 06:58:59 UTC, before entering this measurement.
- **Capabilities.** Local PowerShell and Git inspection, patch editing, Node.js v22.23.4 and native `node:test`, SHA-256 via PowerShell, read-only GitHub connector queries, and Codex Desktop thread metadata and history reads.

## Contract and scope

This advances BLD-007's bounded offline aggregation and finalization, reuses BLD-006's domain policy and BLD-008's parser, domain validation and serializer, and exercises the offline accounting and receipt checks in UNIT-003 and UNIT-004. It adds offline exact-byte evidence relevant to FEAS-007. The applicable frozen MVP behavior concerns attempt counts and uncertainty (MVP-01/04), classification and fixture rules (MVP-03/06), receipt status and interoperable bytes (MVP-07/08), and allowlisted data (MVP-10). The governing design is architecture §§8.7–8.12 and ADR-003–006, receipt schema §§9.2–9.5 and 9.7–9.9, and threat model INV-01/06/09 and THR-012/014/022. Integrated acceptance remains pending. [Frozen MVP](../../docs/01-understand/mvp-requirements.md) · [Architecture](../../docs/02-plan/architecture.md) · [Receipt schema](../../docs/02-plan/receipt-schema.md) · [Threat model](../../docs/02-plan/threat-model.md) · [Build backlog](../../docs/02-plan/implementation-strategy.md) · [Test strategy](../../docs/02-plan/test-strategy.md).

- `aggregateReceiptAttempts({ mode, site, scope, control, availability, events })` accepts an exact trusted same-realm record with canonical v1 `site` and `scope`, `control` as `null` or the exact `{ fixture, revision, protocol }` identity, and boolean availability by `observation` or by `baseline` and `post`. Each dense array entry is exactly `{ phase, scheme, host }` with a canonical DNS hostname and `http` or `https`. Scope tuple and phase checks enforce consistency of supplied synthetic data. The literal event phase is supplied by the synthetic producer. Each entry counts once, including repeated entries with the same key.
- The existing pinned PSL classifier reduces each scoped host. Aggregate within phase by registrable domain, party and rule. An unresolved destination uses `null` and `unknown`. An unresolved site leaves relationships unknown even for resolved destinations. The authored rule requires the exact intended host and the code-owned context for the approved controlled fixture identity, revisions, committed site and complete exact synthetic scope. A partial controlled scope can yield safe counts without event-derived rule labels. Third-party relationship and a synthetic match are separate fields. [Domain policy](../../extension/core/psl-domain-policy.mjs).
- Aggregation returns frozen `{ kind: "aggregated", phases, total }`. Zero is `{ total: 0, rows: [] }` in an available phase. Unavailable is `null`. Input with no available phase or an attempt in an unavailable phase is rejected. The aggregate carries no terminal status. All scopes are capped at 16 unique scheme/host tuples of at most 253 host characters and 63 characters per label. A dense batch is capped at 10,000 attempts across phases, which bounds all integer increments. The cumulative row guard is 128. Current inputs can produce at most 16 standalone rows or six controlled rows because each scoped host has a single classification per phase and the controlled fixture has three exact hosts. The builder exercises the 127/128/129 row boundary with scope-incompatible candidates, plus cumulative overflow. Capacity returns a fixed safe rejection and no partial aggregates.
- `buildReceipt(snapshot)` accepts only the exact trusted v1 record shape supplied by the synthetic producer for a terminal snapshot. It preserves existing status, reason, control, timing, scope, counts and compatible rule identifiers. The serializer performs the fresh deep allowlisted projection, canonical UTF-8 encoding, and validation of those bytes with the bounded structural parser and the domain policy. The successful wrapper marks the result as synthetic and keeps `importEligible` and `comparisonEligible` false. `copyBytes()` copies the private validated bytes into a fresh `Uint8Array` on each call. The successful validation applies to the exact bytes as returned. [Canonical serializer](../../extension/core/receipt-wire.mjs).
- The offline tests use declared phases and count inputs separately from status, timing and operator assertions. No test derives those assertions from event counts or demonstrates exactly-once browser capture. Event records carry no browser identifiers or request times. Tests cover malformed allowed-boundary inputs, unsafe properties and hooks, extra metadata, forged flags, invalid counts and revisions, out-of-scope domains and unapproved labels. The input boundary is trusted same-realm records and dense arrays. External bytes use the bounded parser. 018-F01 remains applicable because `Reflect.ownKeys()` may allocate based on malformed record width. 018-F02 remains an open storage and transfer obligation because caller-owned byte copies can change after return.

## Verification and findings

| Command or operation | Observed result |
|---|---|
| `git status --short --branch`, `git rev-parse`, `git remote get-url origin`, `git diff --exit-code HEAD --`, `git diff --cached --exit-code --` | Entry was the approved repository on `stage/03-build` at `05acbc6ef1075928f699bbf07584807267b79cd2`. The tracked tree had no modifications and the index had no staged entries. Remote-tracking Build and main matched the approved refs. |
| `git ls-remote origin refs/heads/stage/03-build refs/heads/main` and read-only GitHub commit, comparison and push-workflow queries | Direct Git failed in the sandbox with `getaddrinfo() thread failed to start`. The GitHub connector resolved both live branch heads and verified the published refs and comparison independently of the local tracking refs. No network configuration changed. |
| `node --version` | `v22.23.4`. |
| `node --test tests/unit/receipt-parser.test.mjs tests/unit/domain-policy.test.mjs tests/unit/receipt-wire.test.mjs` | The entry run passed 76 tests with zero failures, skips or cancellations. |
| `node --test tests/unit/receipt-parser.test.mjs tests/unit/domain-policy.test.mjs tests/unit/receipt-wire.test.mjs tests/unit/receipt-aggregation.test.mjs tests/unit/receipt-builder.test.mjs` | 100 tests passed, including all 76 baseline tests and 24 new tests. Zero failures, skips, cancellations or todos. Final TAP duration was 345.7154 ms. |
| `node --check` for each of the five source and test files below | All passed. |
| `git diff --check`, `git diff --cached --check` and `git -c core.autocrlf=false diff --no-index --check -- /dev/null <new-path>` | No whitespace errors in tracked or new files and no staged changes. Git emitted its configured LF-to-CRLF checkout notices. The first integrity wrapper stopped at the expected no-index difference exit code of 1. The rerun checked diagnostics as well as exit codes and completed the file and index checks. |
| `git ls-files --others --exclude-standard -- tools/browser-feasibility`; `Get-FileHash -Algorithm SHA256` | All eleven pre-existing paths and SHA-256 values matched the entry inventory and the prior Session 018 manifest. The artifacts remained untracked. [Artifact manifest](018-canonical-receipt-serialization.md#experimental-artifact-inventory). |
| PowerShell `Test-Path` on relative file links | All relative file targets in the five changed Markdown records exist. |

All five documented examples reproduced the canonical bytes. Synthetic Accept and Reject replayed only the admitted count inputs from the frozen oracle and produced baseline/post counts of 2/3 and 2/2. Supplied metadata completed those synthetic snapshots. An incomplete replay preserved its `continuity` reason and `null` post phase. A separate sealed snapshot preserved `capacity`, an available zero and an unavailable phase. Over-cap aggregation returned no data for building a receipt. Independent returned byte copies remained identical after mutation of another copy and of the source snapshot. Both structural and domain checks accepted the successful bytes and both eligibility flags stayed false. These checks ran offline with Node.js.

## Changed files and SHA-256

| File | Change | SHA-256 |
|---|---|---|
| `extension/core/receipt-aggregation.mjs` | Bounded aggregation of trusted synthetic attempts | `3c296a964e9ba223dfecfd8184c2cfdc5b4bcaaeacb11d38ddebe1c3a13d9ebe` |
| `extension/core/receipt-builder.mjs` | Synthetic receipt construction, canonical validation and independent byte copies | `7f5f8bec27fff9f1d3b59e3ad5a7a05bb13170b9d339c4d2aae3a5d942e50503` |
| `extension/core/receipt-parser.mjs` | Exports the existing host, row and attempt constants for reuse | `d8e4cb581436fae445444531fa0b96732ad37f328147ee31e0a2d540b039ac0d` |
| `tests/unit/receipt-aggregation.test.mjs` | Counts, phase availability, classification, capacity and input validation | `9c95229c8d043392232686bbf8af22dc4f28306a2492c0755bb921f6f2f1a5a3` |
| `tests/unit/receipt-builder.test.mjs` | Examples, bounded finalization, exact-byte handoff and offline end-to-end checks | `772692601f0f540af07b6fb1988d368f9fda71ce2cd72ab755c6113d81ac4e0d` |

Documentation paths are `docs/DECISIONS.md`, `docs/PROGRESS.md`, `evidence/evidence-pack.md`, `evidence/model-usage.md` and this session record. The branch and HEAD match entry. The index has no staged changes. The worktree contains the named implementation and documentation changes and the eleven baseline untracked experimental artifacts. Dependencies, vendor and license files, frozen contracts and browser integration are outside this change.

## Session 018-P publication reconciliation

The archived Codex Desktop publication turn verifies GPT-6.2 Sol, Medium, and records 1 min 50 s through post-publication verification. It records 76 Codex regression passes and one successful fast-forward from `21f9eff18d53182912d03b7527522c9d5b555769` to `05acbc6ef1075928f699bbf07584807267b79cd2` on `stage/03-build`. Published `main` remained `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`. [Published Build commit](https://github.com/master1845/PrivacyReceipt/commit/05acbc6ef1075928f699bbf07584807267b79cd2) · [Published main baseline](https://github.com/master1845/PrivacyReceipt/commit/c783e31ecc11bae43dce9ffcb1b8da90e4ba7774).

The archived ChatGPT response records independent verification of the published Build and main refs, Build three commits ahead and zero behind main, the one-commit publication delta, its ten changed paths, 28 cumulative changed paths, and zero available push workflow runs for the published SHA. Session 019 reproduced those GitHub results with read-only connector calls. ChatGPT did not independently execute the tests during publication verification. Earlier ChatGPT independent test execution claims for Sessions 015, 016 and 018 remain reported but unsubstantiated. [Build comparison](https://github.com/master1845/PrivacyReceipt/compare/main...stage/03-build) · [Historical evidence and qualifications](018-canonical-receipt-serialization.md#historical-review-provenance) · [Session 018 finalization](018-canonical-receipt-serialization.md#session-018-finalization--17-december-2026).

| Session 018 activity | Effort | Measured execution |
|---|---|---|
| Implementation | High | 14 min 16 s |
| Review handoff | Medium | 2 min 01 s |
| Finalization | Medium | 2 min 37 s |
| Publication | Medium | 1 min 50 s |
| Total, excluding owner review and waiting time | | 20 min 44 s |

## Review handoff

Codex Desktop verified GPT-6.2 Sol, Medium. The handoff measured 2 min 36 s through archive and repository verification. Implementation measured 12 min 47 s with GPT-6.2 Sol, High, verified in Codex Desktop. Combined execution was 15 min 23 s. The review archive was 200,191 bytes with SHA-256 `e404f93af46d1d9ea38173d12b3db1c8d6b64f3d2ca46463cac336af1850b4b8`. Codex recorded 100 passes from a disposable extraction on Node.js v22.23.4 and another 100 with filesystem reads confined to the extraction.

## Independent review and finalization — 18 December 2026

The owner explicitly approved finalization and one local commit of the ten reviewed paths on `stage/03-build`, with approved parent `05acbc6ef1075928f699bbf07584807267b79cd2`. Codex created and verified local implementation commit `7ba5c3036cc4d1373952f6a968ef680ecbc0da14`. The supplied Codex decision record supports the original bounded input approval. ChatGPT had no independently authenticated conversation history for that approval. [Finalization decision](../../docs/DECISIONS.md#session-019-finalization--18-december-2026).

ChatGPT reported a PASS for the authorized offline scope with two Low findings and no identified Critical, High or Medium findings. It also reported independent archive SHA-256, manifest payload and Git blob identity checks, aggregation and builder source inspection, parser diff inspection, and regression execution. The underlying tool records for those claims are unavailable. The verdict, inspections and earlier reported independent execution durations, `343.581957 ms`, `329.461177 ms`, `390.493151 ms`, `347.257317 ms` and `468.950312 ms`, are **reported but unsubstantiated**. This supersedes the stronger provenance previously assigned to those reports, including the 019-P characterization of the `347.257317 ms` result. Session 019-P2 records a separate, later verification with narrower scope. Earlier independent test execution claims for Sessions 015, 016 and 018 retain their existing reported-but-unsubstantiated status.

Codex used the following command for the local regression checks.

```text
node --test tests/unit/receipt-parser.test.mjs tests/unit/domain-policy.test.mjs tests/unit/receipt-wire.test.mjs tests/unit/receipt-aggregation.test.mjs tests/unit/receipt-builder.test.mjs
```

| Reported review observation | Disposition pending substantiated independent source inspection |
|---|---|
| 019-F01 · Low · Trusted-record allocation | `record()` and `arrayLength()` in `receipt-aggregation.mjs` materialize property-key arrays with `Reflect.ownKeys()` before checking their length. This extends 018-F01. The supported boundary remains trusted in-process records and dense arrays. Arbitrary external objects and proxies remain out of scope for aggregation. |
| 019-F02 · Low · Aggregate-to-snapshot consistency | The builder validates the supplied snapshot. Its outcome alone cannot tie the snapshot to a particular aggregate. Integrated finalization must establish that the receipt reflects the actual sealed aggregate, status, timing and scope. UNIT-004 and the shared capture obligations remain open. |

Finalization leaves production and test source bytes unchanged. The builder's private validated bytes and independent copies address the immediate byte-handoff concern within the synthetic boundary. 018-F02 remains open for storage and transfer consumers at their points of use. 018-F01 and 016-F03 remain open.

Codex finalization used GPT-6.2 Sol, Medium, verified in Codex Desktop. Codex matched all ten working files against the review archive before documentation updates, verified the 18 local baseline blobs and original parser reference, and matched all eleven experimental artifact paths and digests. `node --version` reported `v22.23.4`. All five reviewed source and test files passed `node --check`. Codex separately ran the command above and recorded 100 passes, zero failures, skips, cancellations or todos, and TAP duration 434.8501 ms. The tests reproduced all five canonical examples, the synthetic Accept 2/3 and Reject 2/2 counts, status and unavailable phases, zero versus unavailable, safe capacity rejection, deterministic results, byte-copy isolation and mandatory structural and domain validation. Both eligibility flags remained false.

Measured time from the finalization turn start at 07:25:43 UTC through the candidate and regression verification checkpoint at 07:26:26 UTC was 43 s. Total measured finalization through post-commit verification was 3 min 03 s.

## Session 019-P — Blocked publication checkpoint

Codex Desktop verified GPT-6.2 Sol, Medium. Measured execution was 2 min 12 s. Local and live remote baselines passed. The outgoing inventory matched all ten authorized paths, the five production and test hashes matched, and the parser diff only exported the three existing constants. Codex passed all 100 regression tests on Node.js v22.23.4 and the outgoing whitespace check. The checkpoint report identified no material privacy or security blocker. The evidence-integrity checkpoint failed because the committed documents presented unsubstantiated independent claims as established. The stop condition worked as intended. Codex stopped before the dry run, with no file changes, new or rewritten commits, or push.

| Session 019 activity | Codex Desktop model and effort | Measured execution |
|---|---|---|
| Implementation | GPT-6.2 Sol, High | 12 min 47 s |
| Review handoff | GPT-6.2 Sol, Medium | 2 min 36 s |
| Finalization | GPT-6.2 Sol, Medium | 3 min 03 s |
| Blocked publication checkpoint | GPT-6.2 Sol, Medium | 2 min 12 s |
| Evidence correction | GPT-6.2 Sol, Medium | 3 min 05 s |
| Total before Session 019-P2 | | 23 min 43 s |

## Session 019-E — Evidence integrity correction

The owner authorized an evidence-only correction in this session record, `docs/PROGRESS.md` and `evidence/evidence-pack.md`. Codex created local commit `ae5d066b394c8a8963854dfbae02c8a5c942c9bc` with the implementation commit as its parent. The correction changed documentation only, and Codex made no push. Codex Desktop verified GPT-6.2 Sol, Medium. Elapsed time through post-commit verification was 3 min 05 s. The reported 019-F01 and 019-F02 observations remain open alongside 018-F01, 018-F02 and 016-F03.

Codex verified the local implementation baseline and both live published refs, then ran `node --version` and the regression command above. Node.js v22.23.4 returned 100 passes, zero failures, skips, cancellations or todos, and a TAP duration of 492.3914 ms. The pre-stage checks confirmed the three authorized paths, exact production, test and vendor bytes, all eleven experimental artifact hashes, an empty index and clean whitespace checks. Elapsed time from 11:46:35 UTC through the pre-stage verification checkpoint at 11:48:36 UTC was 2 min 01 s.

## Session 019-P2 — Independent archive verification

The owner supplied the newly substantiated ChatGPT container results for this continuation and authorized one evidence-only commit and conditional publication. The reviewer located `PrivacyReceipt-019-review.zip`, measured 200,191 bytes, calculated SHA-256 `e404f93af46d1d9ea38173d12b3db1c8d6b64f3d2ca46463cac336af1850b4b8`, and tested a fresh extraction in a Linux container on Node.js v22.16.0. The regression command above exited with code `0`. The TAP summary was `1..90`, `tests 100`, `suites 0`, `pass 100`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, and `duration_ms 490.222107`. The five independently calculated archived file hashes matched the SHA-256 table above. Codex separately matched those five values to the local committed bytes and matched the archive size and hash.

The recorded builder inspection confirmed delegation to `serializeReceipt`, private retention of validated bytes, independent `validatedBytes.slice()` copies, synthetic provenance, and `importEligible: false` and `comparisonEligible: false`. Complete independent source review remains outstanding. Independent checks of all manifest payloads, published governing blobs and upstream PSL provenance remain unverified by this run. The archive checks cover the five hashed archived files. Live browser correctness, integrated finalization, storage, transfer and release readiness remain unverified. The earlier independent claims retain their qualifications.

Browser experiments remain suspended. FEAS-001 remains held, FEAS-002 inconclusive, FEAS-003 gated, and FEAS-007, FEAS-008, UNIT-004, PLAN-CONS-001 and 016-F03 open. Live capture correctness, storage, transfer, comparison and release readiness remain unverified.
