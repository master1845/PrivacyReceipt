# Session 022 — Synthetic fixture logic

- **Date and stage** · 18 December 2026, Stage 03 Build.
- **Authorization** · The owner approved the offline portion of BLD-011 within 60 minutes of active execution, with a local, unstaged independent review handoff. Browser experiments remain suspended.
- **Codex runtime metadata** · Model variant, reasoning effort and selection rationale are unrecorded because they were unverified.

## Baseline and provenance

Local `stage/03-build` and the published Build ref resolved to `a28d69e2dde323ef3f46e737a7cb8711528aea7e`. The local main tracking ref and the published main base resolved to `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`. Local Git and the GitHub connector agreed on 10 commits ahead and zero behind. The connector's `compare_commits` returned 41 cumulative paths and `fetch_commit` resolved the Build branch to the expected commit. Local `git diff --name-status 5e9acbf HEAD` showed seven outgoing paths across two Session 021 commits. The last commit changed three documentation paths. The index and tracked checkout were clean. Eleven experimental paths were untracked and matched the historical SHA-256 list. Both review archives were present outside the repository.

The owner reported separate independent GitHub Session 021 publication verification that retrieved both outgoing commits and inspected the evidence correction diff. That review verified publication metadata only. The historical 375.414465 ms and 1461.682688 ms Linux measurements remain attributed to the earlier archive review. The 619.4052 ms run of 199 tests, five canonical example checks, lack of available push workflow runs, and 29m 32s execution time remain separately Codex-reported Session 021 results. Session 022 measured its own local suite and compared archive fingerprints before and after. [Session 021 provenance](021-local-storage-contracts.md#session-021-p--evidence-reconciliation)

## Authority and reuse

Reviewed `AGENTS.md`, the historical `PROJECT_PLAN.md`, the revised master plan, decision log, progress, frozen MVP, architecture, receipt schema, implementation/test strategies, threat model and evidence indexes. The governing fixture authorities are the [frozen MVP-02/03/06 and oracle](../../docs/01-understand/mvp-requirements.md#fixture-oracle), [controlled methodology](../../docs/01-understand/consent-methodology.md), [architecture §8.14 and ADR-005/007](../../docs/02-plan/architecture.md#814-controlled-fixture-architecture), [schema §§9.10–9.11](../../docs/02-plan/receipt-schema.md#910-comparison-eligibility-contract), and [test §§8.6–8.8](../../docs/02-plan/test-strategy.md#86-critical-feasibility-experiments).

The checkout has no standalone Session 013 evidence record. Available probe material includes the historical Session 013 plan, [Session 017 gate disposition](017-capture-feasibility-resolution.md) and the untracked `tools/browser-feasibility/` harness. The harness inventory is the server and its tests, the runner notes, PowerShell runner and its tests, the reducer test, and the probe extension manifest, popup HTML and JavaScript, reducer and worker. `fixture.mjs` identifies itself as `probe-1` and embeds a page script and PNG for a separate permission and event probe. Its live HTTP tests and runner remained idle. It has neither the approved consent oracle nor its readiness, manual choice and acknowledgement sequence.

Tracked authority reused or cross-checked comprises `extension/core/domain-policy.mjs` and its PSL companion from [Session 016](016-domain-classification-psl.md), [the five canonical schema examples](../../docs/02-plan/receipt-schema.md#96-illustrative-receipt-examples), existing aggregation from [Session 019](019-bounded-receipt-construction-aggregation.md), and the pair conditions and Build-only calculator from [Session 020](020-pure-comparison-calculations.md). Canonical example rows were projected independently into synthetic aggregation inputs in the new tests. The tests compared planned phase/host tuples with those inputs and kept both comparison verdict flags false.

## Implemented contract

`createConsentFixture()` creates one bounded run with explicit synthetic event times. Baseline issues the document intention and, after its successful fixture result, the baseline neutral intention. A second successful result emits readiness. One explicit manual choice 9,000–11,000 ms inclusive from readiness emits a choice cue. An injected positive acknowledgement for that exact cue, within the existing window, is required before the controller issues the post-choice batch. The deadline remains 10,000 ms after the choice and the post-choice interval is half-open. Explicit Stop reaches offline completion after the full window and all required successes. Invalid order, duplicate or conflicting choice, invalid or missing acknowledgement, early Stop and missing or failed resources yield fixed failure codes. Terminal runs return no new cue or intentions.

| Phase | Ordered planned resources |
|---|---|
| Baseline in both arms | `fixture.test/` document, then `neutral.test/baseline-neutral.png` |
| Accept post-choice | `fixture.test/acknowledgement.png`, `neutral.test/post-neutral.png`, then `tracker.test/post-tracker.png` |
| Reject post-choice | `fixture.test/acknowledgement.png`, then `neutral.test/post-neutral.png` |

All tuples use HTTP and GET. Accept expects 2 + 3 = 5 and Reject expects 2 + 2 = 4. The neutral domain stays unclassified. The existing policy awards `fixture-1-tracker` only to the approved exact host within the verified controlled context.

The fixed response lookup rejects all other method, scheme, host and path combinations with one uncached 404. HTML uses a restrictive CSP, an inline data PNG icon and fixed, accessible status snapshots and native buttons. The snapshots are inert and a future authorized adapter owns event binding. The assets carry no scripts, additional HTTP references, redirects, cookies, storage, polling or worker. The scope check is exact and the responses never reflect supplied strings.

## Local verification

`node --version` returned v22.23.4 (exit 0). TAP totals in the passing runs include zero failures, cancellations, skips and todos. Wall time below uses PowerShell Stopwatch and TAP measures the Node run. Parallel invocations are elapsed measurements for this checkout, with no performance benchmark implied.

| Command | Exit | Result | TAP ms | Command elapsed ms |
|---|---:|---|---:|---:|
| `node --test tests/unit/*.test.mjs` before edits | 0 | 199 passed | 864.3009 | 1405 |
| `node --check tools/fixture/consent-fixture.mjs` | 0 | Parsed | — | 125.5 |
| `node --check tools/fixture/fixture-responses.mjs` | 0 | Parsed | — | 90.2 |
| `node --check tests/unit/consent-fixture.test.mjs` | 0 | Parsed | — | 104.1 |
| `node --test tests/unit/consent-fixture.test.mjs` | 0 | 26 passed | 188.5712 | 300.4 |
| `node --test tests/unit/*.test.mjs` | 0 | 225 passed | 639.3649 | 740.1 |
| Explicit original eight files below | 0 | 199 passed | 694.7618 | 817.5 |

```powershell
node --test tests/unit/domain-policy.test.mjs tests/unit/receipt-aggregation.test.mjs tests/unit/receipt-builder.test.mjs tests/unit/receipt-conditions.test.mjs tests/unit/receipt-parser.test.mjs tests/unit/receipt-repository.test.mjs tests/unit/receipt-wire.test.mjs tests/unit/synthetic-comparison.test.mjs
```

The first fixture run passed 25 and failed one PNG assertion (exit 1, TAP 190.4437 ms, wall 327.8 ms). Reading the PNG chunk length from the response fixed the test. A separate protected-file check initially returned 1 after comparing the checkout's CRLF root LICENSE with the LF Git blob as raw bytes (wall 532.6 ms). The corrected check compared the five JSON blocks byte-for-byte, accounted for that existing checkout conversion, checked all protected paths and searched extension module imports for tooling paths (exit 0, wall 2513.1 ms). The existing receipt wire suite also reproduced all five canonical receipts. Existing extension modules, original tests, the approved protocol and schema, the synthetic calculator, dependencies, permissions, licenses and vendor files stayed unchanged.

Baseline Git verification used `git status --porcelain=v1 -uall`, `git branch --show-current`, `git rev-parse HEAD refs/remotes/origin/main refs/remotes/origin/stage/03-build`, `git rev-list --left-right --count HEAD...refs/remotes/origin/main` and `git diff --cached --name-only`. Local implementation and verification invoked no Chrome executable, fixture server, DNS lookup or HTTP request. Published refs were checked by the authorized GitHub connector outside the offline fixture checks. No system-wide network trace was collected.

Final local integrity checks confirmed the nine candidate paths, the empty staging area, the unchanged experimental files and archive hashes, and zero Chrome processes at the check. `git diff --check` passed. Git's `diff --no-index --check` for each new file against `/dev/null` returned the expected difference status 1 with no whitespace diagnostics. The initial integrity wrapper expected status 0 from those no-index comparisons and exited 1 (877.4 ms). The corrected wrapper exited 0 (1170.8 ms). Elapsed time through this evidence checkpoint was 9m 1s, measured from the first baseline tool call.

## Exact change inventory

| Path | Working-tree change |
|---|---|
| `tools/fixture/consent-fixture.mjs` | New fixture state and resource schedule |
| `tools/fixture/fixture-responses.mjs` | New pure response lookup and page snapshots |
| `tools/fixture/README.md` | New fixture contract and verification obligations |
| `tests/unit/consent-fixture.test.mjs` | New offline tests |
| `docs/PROGRESS.md` | Build progress entry |
| `docs/DECISIONS.md` | Owner authorization, implementation choices and open obligations |
| `evidence/evidence-pack.md` | Evidence index entry |
| `evidence/model-usage.md` | Actual capabilities and unverified model metadata |
| `evidence/sessions/022-synthetic-fixture-logic.md` | This evidence record |

Both review archive fingerprints match the pre-edit snapshot: `PrivacyReceipt-021-review.zip` (271,459 bytes, SHA-256 `fb94fb1cb30309380b32827b292d283036d0a3ffad8d6d85c94da754a79a40cb`) and `PrivacyReceipt-021-R1-review.zip` (263,004 bytes, SHA-256 `a2512b7ea057d32b5cbe99d13f71ed12523d302b6a8d9e60a516f236a828039d`). The eleven experimental files remain untracked and match the [recorded hash inventory](020-pure-comparison-calculations.md#experimental-artifact-integrity).

## Review handoff and obligations

Browser-observed deterministic counts, incidental browser requests such as favicon candidates, and actual asset dispatch, rendering and controlled host mapping remain unverified. Future authorized work must establish sender and document binding, effective scope, lineage, worker continuity, marker order and acknowledgement latency, clock calibration and pair navigation-to-choice skew. Redirect attribution stays a separate scenario. The controller reports only its own fixture cues and outcomes and supplies no extension evidence or eligibility result.

BLD-011 runtime work and BLD-012 remain open, along with FEAS-003/005/006/008, E2E-001/002, MVP-02/03/06 and prior findings. FEAS-001 stays held, FEAS-002 inconclusive and PLAN-CONS-001 open. All candidate changes remain unstaged and uncommitted at the Session 022 handoff.

## Authorized review correction pass

Following independent review of `PrivacyReceipt-022-review.zip`, the owner authorized four dedicated tests under Session 022 and a revised review package. Before editing, Git and SHA-256 checks matched the branch, baseline HEAD, all nine prior candidate fingerprints, the empty staging area, the eleven untracked experimental files, both Session 021 archives and the original Session 022 ZIP. The original ZIP measured 291,926 bytes with SHA-256 `f5fa953bdb24a429ede28a0a3345d9d5a4da36674804697bb0198a03243c1ebb`.

| Finding | Dedicated test | Expected and observed offline behavior |
|---|---|---|
| R022-01 | `R022-01 returned snapshots, intentions, cues and response headers resist mutation` | Mutation attempts throw `TypeError`. Run state, Accept host schedule and response headers retain their values. The existing PNG test still verifies fresh mutable response bytes. |
| R022-02 | `R022-02 a pending resource may settle after the fixed deadline before Stop` | The tracker intention is issued earlier in the arm. Its result settles at 20,101 ms, one millisecond after the fixed deadline. The deadline stays at 20,100 ms, with no new cue or intention. Explicit Stop at 20,102 ms completes the offline run. A fixture resource result provides no evidence of attempt start timing or browser capture. |
| R022-03 | `R022-03 an unsolicited post-choice result before acknowledgement fails the run` | The premature acknowledgement **resource result** fails with `UNEXPECTED_RESOURCE_RESULT`. A later positive choice acknowledgement cannot schedule resources or revive the run. |
| R022-04 | `R022-04 an unsolicited tracker result during Reject fails the run` | Reject issues only its acknowledgement and neutral intentions. The unexpected tracker result fails with `UNEXPECTED_RESOURCE_RESULT`. Later valid results and Stop preserve the failure. |

The correction changed `tests/unit/consent-fixture.test.mjs`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `evidence/evidence-pack.md`, `evidence/model-usage.md` and this record. The tests passed on their first run. Production source and the approved contract stayed byte-identical. The original 26 assertions and historical verification record are preserved.

| Local command | Exit | Result | TAP ms | Wall ms |
|---|---:|---|---:|---:|
| `node --version` | 0 | v22.23.4 | — | 68.714 |
| `node --check tools/fixture/consent-fixture.mjs` | 0 | Parsed | — | 201.530 |
| `node --check tools/fixture/fixture-responses.mjs` | 0 | Parsed | — | 76.835 |
| `node --check tests/unit/consent-fixture.test.mjs` | 0 | Parsed | — | 79.000 |
| `node --test tests/unit/consent-fixture.test.mjs` | 0 | 30 passed | 199.5465 | 296.557 |
| `node --test tests/unit/*.test.mjs` | 0 | 229 passed | 587.2499 | 672.395 |
| `git diff --check` | 0 | No whitespace diagnostics | — | 97.693 |
| `git -c core.autocrlf=false diff --no-index --check -- /dev/null tests/unit/consent-fixture.test.mjs` | 1 | Expected difference status, no whitespace diagnostics | — | 74.892 |

Both local test runs had zero failures, skips, cancellations and todos. The fresh-extraction command results and sanitized TAP output belong to the revised review archive. The actual model variant, reasoning effort and rationale remain unverified. Browser experiments remain suspended. Browser-observed attempt timing, fixture determinism, network asset delivery, marker provenance and all previously open runtime gates still require separately authorized verification. The review handoff stays in Session 022.

## Independent verification and local finalization

The owner supplied substantiated results from independent ChatGPT tool execution for `PrivacyReceipt-022-review-r2.zip` and authorized one local commit of the nine Session 022 paths on `stage/03-build`, with parent `a28d69e2dde323ef3f46e737a7cb8711528aea7e`. The revised archive measured 296,531 bytes with SHA-256 `558d22abf29b74d2895d86199c303449440c1a875db4018ed3c763ce6c19d38f`.

The independent reviewer matched all 38 unique baseline Git blob identities to GitHub at that parent commit, verified the byte lengths and SHA-256 fingerprints of all 49 manifest payloads, and checked archive CRC. The complete unit suite passed 229 of 229 tests on Node.js v22.16.0 with TAP duration **821.190562 ms** and zero failures, skips, cancellations or todos. This is the substantiated independent execution result for the revised package. Earlier unsupported ChatGPT measurements carry no independent verification credit. Previous Codex and Session 021 records retain their separate attribution.

Codex separately matched the revised ZIP, all 49 payloads, the local baseline blob IDs and the nine-path checkout diff. The offline controller, responses and fixture contract matched the original Session 022 candidate byte-for-byte. A review of the full diff confirmed dedicated coverage for R022-01 through R022-04 and found no material defect or unauthorized implementation, dependency, permission or privacy changes. The experimental inventory and all three earlier review archives matched their recorded fingerprints. The five documentation files in this candidate include the finalization evidence added after the independent archive review. The reviewed code, fixture contract and tests remain byte-identical to the revised archive.

Codex local regression on Node.js v22.23.4 was separately measured.

| Command | Exit | Result | TAP ms | Wall ms |
|---|---:|---|---:|---:|
| `node --test tests/unit/consent-fixture.test.mjs` | 0 | 30 passed | 216.3132 | 499.314 |
| `node --test tests/unit/*.test.mjs` | 0 | 229 passed | 677.4788 | 772.257 |

Both runs had zero failures, skips, cancellations and todos. The exact model variant, reasoning effort and selection rationale remain unverified. Browser experiments remain suspended. Browser-observed requests, timing, controlled scope, marker validation and other runtime obligations remain open. BLD-011 runtime, BLD-012, FEAS-003/005/006/008, E2E-001/002, MVP-02/03/06 and prior gates retain their existing status. Stage 03 remains open.
