# Session 020 — Pure comparison calculations

- **Date and stage** · 18 December 2026 UTC, Stage 03 — Build. First clock sample 12:54:10 UTC.
- **Task** · Implement bounded offline receipt-condition evaluation and phase-separated synthetic calculations for the offline portions of BLD-013 and UNIT-005. Return a local candidate for independent review.
- **Actual model and reasoning effort** · Unrecorded — verify for both the exact model variant and reasoning setting. Used the active Codex runtime without a model change. Guard precedence, provenance, and complete interval bounds warranted focused cross-checking of the approved requirements. Actual selection rationale is unrecorded.
- **Capabilities used** · Local PowerShell, Git, `rg`, SHA-256 hashing, patch editing, Node.js v22.23.4 syntax and unit tests, read-only GitHub connector, owner questions in Codex, and the UTC clock.
- **Review and lifecycle** · Independent review pending. Build-local verification only. Stage 04 remains unstarted.

## Owner prompt and clarifications

The original prompt is the owner's Session 020 message in the Codex conversation. It authorizes 90 minutes of active Stage 03 work from the exact Build baseline. It asks for the ordered §§9.9–9.11 condition evaluator, separate deterministic phase arithmetic, UNIT-005 coverage, verification and evidence. It requires current gate preservation and excludes staging, commit, push, pull request, browser experiments and later-stage work. It requires owner clarification before implementing undetermined semantic decisions.

Before editing code the owner approved two Guard 8 mappings and the calculator boundary. A null Start-before-navigation field returns `LATE_START`. A null committed fixture site returns `NAVIGATION_MISMATCH`. The parser's existing navigation/readiness interval consistency rule stays in force. The general calculator lives outside the extension and serves the exact oracle rehearsal and explicitly synthetic non-oracle cases. The extension exposes the offline field evaluation alone. [Decision log](../../docs/DECISIONS.md#session-020-bounded-offline-comparison-calculations--18-december-2026)

## Governing requirements

Reviewed `AGENTS.md`, the historical `PROJECT_PLAN.md`, revised master plan, decision log, progress, contest requirements, frozen MVP, consent methodology, receipt schema, architecture, implementation strategy, test strategy, threat model, evidence pack, model usage and Session 019. Inspected the existing bounded parser, structural and domain validators, canonical serializer, synthetic aggregator and builder with their tests. The approved criteria are MVP-06/07/09/10, receipt-schema §§9.9–9.11, ADR-008, INV-10, THR-015/016/023 and the offline portions of BLD-013 and UNIT-005. E2E-001 and E2E-002 remain future evidence dependencies.

## Baseline and repository scope

On entry `stage/03-build`, local HEAD and its tracking ref resolved to `f774e736fdd744a2d1121cdb73bfa4b1b9201cef`. The GitHub connector resolved the published branch to that SHA and compared it against published `main` at `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`. Both comparisons showed six ahead and zero behind. The index and tracked working tree were clean. Exactly eleven pre-existing untracked files belonged to the suspended experiment. The initial Node.js suite passed 100 tests.

## Input and output contracts

| Component | Input | Output |
|---|---|---|
| `evaluateReceiptPairConditions(leftBytes, rightBytes)` in `extension/core/receipt-conditions.mjs` | Two bounded non-shared `Uint8Array` values through the existing structural and domain chain. Trusted v1 records can use the unchanged canonical serializer to produce those bytes. | Frozen `offline-conditions-met` with `arms.accept` and `arms.reject`, each containing an immutable receipt and reported provenance. `rejected` returns the first stable code and receipt slots in input order. An invalid slot is null. An individually valid arm remains available. Both results have `comparisonEligible: false` and omit a paired difference. |
| `calculateSyntheticComparison(acceptBytes, rejectBytes)` in `tools/comparison/synthetic-comparison.mjs` | Two bounded v1 controlled-receipt byte values in explicit calculation slot order. Uses the existing structural and domain chain as a safety boundary for the fields. The caller owns the Build-only synthetic test context. | Frozen `synthetic-calculation` with per-arm scope, status, reason, reported provenance and receipt totals. Baseline and post-choice summaries remain separate. Invalid bytes or mode return a fixed `INVALID_SYNTHETIC_INPUT` result with no partial arithmetic. Both results have `comparisonEligible: false`. |
| `calculateSyntheticObservationPhase(acceptBytes, rejectBytes)` in the same Build-only module | Two bounded v1 standalone-receipt byte values in explicit calculation slot order. UNIT-005 uses this entry to exercise unknown destination buckets that valid complete controlled scope cannot contain. | Same result shape with one `observation` phase for isolated synthetic arithmetic. |

The oracle rehearsal calls the evaluator, preserves its rejection, and supplies the oriented arms to the calculator only after the offline field checks succeed. Non-oracle calculations are explicitly synthetic and separate from that rehearsal. The calculator does not establish eligibility. Bytes have no local record origin. Each validated arm retains reported claims and its original declared version source for later presentation. The evaluator does not assign an imported status.

A phase reports observed totals, known tuple counts and known domain counts in canonical ASCII order. There is one aggregate per known domain even when multiple tuples contribute. Shared, Accept-only and Reject-only domain lists are separate from unequal shared-domain counts. Each unequal count is represented by the two named counts. Unknown destination buckets are separate per arm and use that arm's retained scope and coverage. Zero means an observed empty count. Null means unavailable. If either phase is unavailable, presence and shared-count differences are null while individual observations remain available. Receipt totals for incomplete arms sum available phases only and retain the incomplete status.

## Ordered guard coverage

| Order | Offline result | Runtime or storage obligation |
|---|---|---|
| 1. Validity | `INVALID_RECEIPT` or `UNSUPPORTED_VERSION` using the existing validators. If both arms fail, invalid takes precedence over unsupported in the listed order. | Valid syntax and semantics establish reported data. Authenticated capture history remains outside this result. |
| 2. Distinct runs | `DUPLICATE_RUN` for shared ID, including a conflicting payload or canonical duplicate. The canonical representation includes the run ID. | Check duplicate record handles in the future storage and selection layer. |
| 3. Mode and completeness | `WRONG_MODE`, then `INCOMPLETE`. Retain available phases and their observed totals. | Establish complete state from actual capture and sealed finalization. |
| 4. Choice | `CHOICE_MISSING` or `SAME_CHOICE`. A claimed choice without an observed choice marker fails structural validation. Normalize the arms by choice. | Establish actual choice observation and unique marker binding. |
| 5. Revisions | Guard 1 already rejects unsupported fixture, protocol and domain revisions as `UNSUPPORTED_VERSION`. The later mismatch codes are unreachable with the supported v1 policy. | Future support for multiple revisions needs a reviewed compatibility rule. |
| 6. Scope | Guard 1 requires exact complete controlled scope and rejects malformed, incompatible or missing tuples. A valid incomplete subset fails Guard 3. Read the scope as reported. Its canonical order comes from v1. | Verify originating Chrome permissions where applicable. `SCOPE_UNKNOWN`, `SCOPE_MISMATCH` and `REQUIRED_HOST_BLOCKED` remain future classifications for evidence beyond accepted complete v1 fields. |
| 7. Environment | `CONDITION_UNCONFIRMED` for absent versions, missing or false confirmations, or unconfirmed interaction. `ENVIRONMENT_MISMATCH` for a version difference or unsupported interaction. Preserve each reported version source. | Actual environment, profile freshness and operator affirmations remain claims unless established through the approved procedure. |
| 8. Markers and navigation | `MARKER_INVALID` for missing or ambiguous readiness, `LATE_START` for false or unknown Start order, `NAVIGATION_MISMATCH` for null committed site. The validators reject a contradictory asserted choice, incompatible site or impossible nav/readiness intervals first. | Prove stable selected document, lineage, actual ordering and absence of unmatched reload. |
| 9. Coverage | Known permission, attribution and continuity reasons fail Guard 3. A complete status paired with such a reason fails Guard 1. The offline verdict makes no continuity or permission-loss finding. | `COVERAGE_GAP` needs actual permission, attribution and worker evidence. A complete receipt alone cannot establish continuity. |
| 10. Timing | `EARLY_STOP` if a known lower Stop bound is under 10,000 ms. `TIMING_MISMATCH` if any interval is unknown, readiness endpoints escape 9,000–11,000 ms, or either cross-arm navigation endpoint difference exceeds 1,000 ms. The parser bounds each safe integer endpoint to 0–300,000 ms. Late Stop is allowed. | Establish the intervals and apply the half-open post-choice cutoff at event admission. Late Stop cannot extend the window or hide an event gap. |
| 11. Baseline and oracle | `BASELINE_MISMATCH` for unequal tuple-and-count baseline rows. `ORACLE_MISMATCH` for a baseline or an oriented post-choice phase inconsistent with the exact expected tuples and counts. | Prove that counters represent expected admitted attempts and that missing, extra or duplicate actual events could not be hidden by incorrect capture accounting. |

## Observed synthetic result

| Phase | Accept attempts | Reject attempts | Known domain presence |
|---|---:|---:|---|
| Baseline | 2 | 2 | Shared `fixture.test` and `neutral.test`, one attempt each per arm |
| Post-choice | 3 | 2 | Shared `fixture.test` and `neutral.test`, one attempt each per arm. Accept-only `tracker.test`, one attempt. Reject-only empty |
| Receipt total | 5 | 4 | Phase summaries remain separate |

`fixture.test` is first-party. `neutral.test` is unclassified third-party. The Accept-only third-party row carries the authored synthetic rule `fixture-1-tracker`. The results describe attempts in the synthetic fixture data. Real-world tracking, delivery, personal data collection and legal conclusions remain outside the evidence.

## Build-local verification

| Check | Command or tool | Result |
|---|---|---|
| Local refs, index and inventory | `git status --porcelain=v1 --branch --untracked-files=all`, `git rev-parse HEAD refs/remotes/origin/stage/03-build refs/remotes/origin/main`, `git rev-list --left-right --count refs/remotes/origin/main...HEAD`, `git diff --quiet`, `git diff --cached --quiet` | Baseline matched. Ahead/behind command printed `0 6` with main on the left. |
| Published refs | GitHub connector `fetch_commit` for `stage/03-build` and `compare_commits` for `main...stage/03-build` | Exact published SHAs and six ahead, zero behind confirmed. |
| Artifact fingerprints | `git ls-files --others --exclude-standard` and `Get-FileHash -Algorithm SHA256 -LiteralPath` per experiment path | Eleven paths and hashes recorded below. |
| Baseline regression | `node --version` and `node --test tests/unit/*.test.mjs` before edits | v22.23.4. 100 passed, TAP duration 497.8162 ms. |
| Syntax | `node --check` for each of the four JavaScript paths listed below | All four passed. |
| Existing production regression | `node --test tests/unit/domain-policy.test.mjs tests/unit/receipt-aggregation.test.mjs tests/unit/receipt-builder.test.mjs tests/unit/receipt-parser.test.mjs tests/unit/receipt-wire.test.mjs` | 100 passed, TAP duration 395.1767 ms. |
| New comparison tests | `node --test tests/unit/receipt-conditions.test.mjs tests/unit/synthetic-comparison.test.mjs` | 64 passed, TAP duration 257.0558 ms. |
| Combined regression | `node --test tests/unit/*.test.mjs` | 164 passed, TAP duration 549.0969 ms. |
| Exact canonical examples | `node --test --test-name-pattern='UNIT-004-V35' tests/unit/receipt-wire.test.mjs` | Five exact example subtests and parent passed after implementation. Byte sizes in schema order 1229, 1150, 365, 302 and 989. |
| Exact oracle | `node --test --test-name-pattern='approved synthetic oracle has exact' tests/unit/synthetic-comparison.test.mjs` | One test passed, including exact rows, phase presence, totals, provenance and arm reversal. |
| Focused compatibility and eligibility flags | `node --test --test-name-pattern='validates the five documented receipts\|builds all five documented examples\|UNIT-004-V35' tests/unit/domain-policy.test.mjs tests/unit/receipt-builder.test.mjs tests/unit/receipt-wire.test.mjs` | 13 passed, including canonical example variants and existing false eligibility assertions. |

Full test runs returned zero failures, skips, cancellations and todos. The existing suites and source inspection confirm that existing eligibility flags still return false. The parser continues to produce only a structural candidate awaiting domain validation. Rejection tests require exact output keys, preventing partial or misleading paired results. Preliminary source discovery used a PowerShell-incompatible brace expression and was repeated with explicit paths. The first combined documentation patch failed context verification on a historical anchor and was reapplied using the actual anchor. No test failures were observed.

### UNIT-005 inventory

- `receipt-conditions.test.mjs` contains 56 tests covering malformed and unsafe bytes, untrusted record claims, all revision classes, duplicate and conflicting identities, mode and completeness, missing and blocked scope, choice, all six confirmations, version and interaction policy, markers, Start and navigation evidence, coverage cases reachable through earlier gates, interval boundaries and unknowns, baseline and oracle tuple checks, and multi-fault precedence. Each rejection assertion checks output shape and input reversal.
- `synthetic-comparison.test.mjs` contains eight tests covering the exact oracle and safe suppression in the oracle rehearsal. Separate synthetic arithmetic covers an unequal shared domain with a rule split, both one-arm-only sets, canonical ordering, observed zero and unavailable phases, unknown buckets and per-arm scope, bounded output, immutability, and unsafe or over-limit rejection.

## Changes and privacy self-review

| Path | Change |
|---|---|
| `extension/core/receipt-conditions.mjs` | Offline v1 condition evaluator and immutable individual receipt results. |
| `tools/comparison/synthetic-comparison.mjs` | Build-only phase, tuple and domain arithmetic. |
| `tests/unit/receipt-conditions.test.mjs` | Ordered negative and boundary cases and offline oracle conditions. |
| `tests/unit/synthetic-comparison.test.mjs` | Exact oracle rehearsal and isolated non-oracle arithmetic. |
| `docs/PROGRESS.md` | Build progress and publication reconciliation. |
| `docs/DECISIONS.md` | Session authorization and the two owner clarification decisions. |
| `evidence/evidence-pack.md`, `evidence/model-usage.md`, this record | Evidence index, attribution, timing, verification and review handoff. |

The two components are synchronous and offline. The extension module imports only local policy and receipt validation. Production has no path to the Build-only calculator. Both paths consume bounded bytes and return fixed codes, reconstructed allowlisted data or bounded projections. They expose no raw input bytes or arbitrary diagnostic text. Imported status requires a future trusted local record. The code introduces no browser, network, persistence, file adapter, UI, permission, dependency, vendor or dynamic execution changes. The v1 receipt wire and the existing validation, serialization, aggregation and builder code remain unchanged. The existing serializer's own-key enumeration allocation limit for trusted records still applies if a trusted caller uses it to prepare bytes. These source checks do not replace the future runtime data-sink and network proof under MVP-10.

## Experimental artifact integrity

| Existing path | Baseline SHA-256 |
|---|---|
| `tools/browser-feasibility/RUNNER.md` | `adb5c40451f53b341e4e4bea49889957181ae57540c245dbd1738cbc02e36fdf` |
| `tools/browser-feasibility/extension/manifest.json` | `6813400003be7b3589c522745b1511cc35c294e6275380ef7d5f93b4427e682b` |
| `tools/browser-feasibility/extension/popup.html` | `4682403b357b8bbd529bcf2741667bacdcec4e30e294a3f32c2e53f56813d687` |
| `tools/browser-feasibility/extension/popup.js` | `8380d83c56155e42e1a746497b328dbe318747e2e691992d46cc978d3a8913b1` |
| `tools/browser-feasibility/extension/reducer.mjs` | `7fa421dc02ba40da97ea7af4e00d803741448bdaa13fe02d1e5ca2cc4a91d24b` |
| `tools/browser-feasibility/extension/worker.mjs` | `92ef8188e4dbc1485ec718b67661f8e67ffb2235265235544f67cafc39bf8cc9` |
| `tools/browser-feasibility/fixture.mjs` | `e84ea42c09d42e65eb2708b0ec8fab96a5659bb6d017212d4be1ef9b23c12d67` |
| `tools/browser-feasibility/fixture.test.mjs` | `9fea41295e15d6c5b707203322d9f027a013a192218682e3ccac7d78631cd48a` |
| `tools/browser-feasibility/reducer.test.mjs` | `64a90caea49a8bba1f518fd508e2c806d95504967407fc3ccb5b31551bcc7382` |
| `tools/browser-feasibility/run-experiment.ps1` | `b28fa05fd093405735282d1d12aa2013914123e1aba4b5c6b83684cdf2914610` |
| `tools/browser-feasibility/runner.test.ps1` | `dc29bb224fe67860e5d88f47182c74e02a481874276b9cb5e01eeea912c4174f` |

## Session 019-P2 publication reconciliation

The owner supplied the publication reconciliation for Build HEAD `f774e736fdd744a2d1121cdb73bfa4b1b9201cef`, six commits ahead of main and zero behind. Measured Codex execution was 4m 07s for 019-P2 and 27m 50s for consolidated Session 019. The owner reports independent ChatGPT verification through the GitHub connector of publication metadata, changed-path inventories, the latest evidence correction diff and zero available push workflow runs. That publication check did not rerun tests. The independently tested archive and limited builder inspection are recorded separately. Earlier independent claims retain their evidence qualifications. [Session 019-P2 archive verification](019-bounded-receipt-construction-aggregation.md#session-019-p2--independent-archive-verification)

## Remaining gates and review

BLD-013, UNIT-005 and MVP-09 remain open. FEAS-001 is held, FEAS-002 inconclusive and FEAS-003 gated. FEAS-007, FEAS-008, UNIT-004, PLAN-CONS-001, 016-F03, 018-F01, 018-F02, 019-F01 and 019-F02 remain open. Live capture, integrated finalization, storage and transfer, actual controlled comparison across four profiles, browser privacy verification and release readiness remain unverified. Browser experiments remain suspended. Independent review of this local candidate is pending.

## Final checkout verification

Inspected the complete tracked diff using `git diff` and all five new files using `git diff --no-index -- /dev/null <path>`. Tracked and cached `git diff --check` and per-file `git diff --no-index --check` produced no whitespace diagnostics. The index remained empty. `git diff --quiet HEAD -- extension tests docs/02-plan` confirmed the tracked implementation, tests and approved Plan references kept their baseline bytes. An `rg` search of extension modules found no import of the Build-only calculator.

Recomputed SHA-256 with `Get-FileHash` for the eleven paths from `git ls-files --others --exclude-standard -- tools/browser-feasibility`. All paths and hashes matched the entry inventory. Final status showed the same branch and HEAD, four modified tracked documents and five new Session 020 files. The eleven original experimental files remained untracked. No staging, commit, push, merge, pull request or Session 021 activity occurred.

Measured wall-clock time from the first UTC sample at 12:54:10 through the final verification checkpoint at 13:08:05 was **13 min 55 s**, within the 90-minute active execution limit. Independent review is pending.

## Independent review and local finalization

The owner supplied an independent ChatGPT review report in the finalization authorization and approved one local commit of the nine Session 020 paths. Its evidence classification is reconciled below. The approved Guard 8 mappings remain `LATE_START` for unknown Start-before-navigation and `NAVIGATION_MISMATCH` for a null committed fixture site. General synthetic arithmetic remains outside the extension as a Build-only component.

The finalization review report described verification of the archive inventory, payload hashes and byte lengths, and manifest-relative Git blob identities. The execution record supporting that report is unavailable here. The subsequent independent archive verification is recorded below.

The report attributed 164 passing tests on Node.js v22.16.0 to a container run with TAP duration 581.247194 ms. That duration and the earlier reported 634.469282 ms and 862.604122 ms remain reported but unsubstantiated because their underlying execution records are unavailable. The later execution does not authenticate those historical runs. Earlier evidence qualifications for Sessions 015, 016, 018 and 019 still apply.

The finalization report recommended local finalization within the offline scope. The fresh inspection of the archived evaluator and calculator is recorded below.

| Finding | Severity and status | Integration obligation |
|---|---|---|
| 020-F01 | Low within scope, open | `tools/comparison/synthetic-comparison.mjs` performs synthetic arithmetic without pair eligibility. Before exposing production differences through UI or message handlers, separately review the boundary and require all applicable runtime and receipt eligibility conditions. |
| 020-F02 | Low within scope, open | `extension/core/receipt-conditions.mjs` returns an offline field result. Duplicate storage handles, actual Chrome grants, stable document lineage, permission and worker continuity, attribution, and event admission and cutoff require runtime or storage proof. |

Codex matched the archive and all nine original working-file fingerprints before updating documentation. The four reviewed JavaScript files, unchanged runtime prerequisites and vendor files, and eleven experiment artifacts matched the baseline evidence. Local `node --version` reported v22.23.4. `node --check` passed for both implementation modules and both new test files. `node --test tests/unit/*.test.mjs` passed 164 tests, including the 100 existing and 64 new tests, with zero failures, cancellations, skips or todos and TAP duration 550.1305 ms. The suite reproduced the five byte-exact canonical examples and the synthetic 2/2 baseline, 3/2 post-choice and 5/4 totals. It also verified rejection suppression and the false eligibility flags.

Implementation and handoff measured 13m 55s and 3m 27s, totaling 17m 22s before finalization. Exact model variant and reasoning effort are unverified for implementation, handoff and finalization. All prior gates and findings remain in force. Live capture, integrated finalization, storage, transfer, real controlled comparison and release readiness remain unverified.

## Session 020-P evidence reconciliation

The owner supplied the results of three fresh ChatGPT container tool calls during publication authorization. The independent reviewer measured `PrivacyReceipt-020-review.zip` at 269,638 bytes with SHA-256 `955b863b4b3887c2e8586f75364e92f420e8533eb5280a1c7846d321315a0176`. The ZIP held 43 unique paths with no absolute paths, backslashes, drive colons or parent-directory traversal. All 42 manifest paths, sizes and SHA-256 hashes matched. The payload included nine changed files, 18 baseline prerequisites, ten governing references and five review-only artifacts. The remaining entry was the manifest. All 28 unchanged prerequisite and reference blob IDs matched the manifest when computed from archived bytes using Git blob hashing. The reviewer did not retrieve those blobs from live GitHub.

The reviewer extracted the archive in a fresh Linux container on Node.js v22.16.0 and passed all seven sorted unit-test paths explicitly to Node's test runner, equivalent to `node --test tests/unit/*.test.mjs`. The exit code was `0`. TAP reported `1..154`, `tests 164`, `suites 0`, `pass 164`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, and `duration_ms 695.25169`. The temporary extraction was automatically cleaned up. This is the substantiated independent run for the publication record.

| Archived JavaScript path | Independently calculated SHA-256 |
|---|---|
| `extension/core/receipt-conditions.mjs` | `e9b2ab1b6202df738e7bc7f70d95f42da7dbb5f7c46e0c7aceb19084528eac2c` |
| `tools/comparison/synthetic-comparison.mjs` | `7f3dd841011164196828750f6f6737fae424113b63b9b1df3945ef558048785b` |
| `tests/unit/receipt-conditions.test.mjs` | `244fa6ea3dc930862d80f0f5e53a11417a6fbc564435bfabd30ee25ff72de982` |
| `tests/unit/synthetic-comparison.test.mjs` | `505c012d9aba9550f3d08a11a457da7a13ec8281745d267012a5b49492a29aff` |

The reviewer inspected both complete archived implementation modules. The evaluator calls `inspectReceiptDomains`, retains independently valid receipt candidates, returns fixed rejection codes, rejects duplicate run IDs, requires complete controlled receipts with opposite choices, applies the approved Guard 8 mappings and checks full timing endpoints, baseline and oracle tuples and counts. Its `offline-conditions-met` result retains `comparisonEligible: false`. The calculator reuses domain validation, separates baseline, post-choice and standalone observation phases, aggregates known domains separately from canonical tuples, keeps per-arm unknown buckets, distinguishes unavailable from observed zero, and suppresses paired presence and shared-count differences for an unavailable phase. It produces deterministic sorted results with `comparisonEligible: false`.

The independent evidence covers the archive, manifest-relative blob identities, four JavaScript hashes, test execution, and the two module inspections. A comprehensive prerequisite and test-body audit, verification of the unpublished commit and live local tree, authentication of every governing GitHub blob and the original owner clarification messages, upstream PSL reproduction, and complete import-graph isolation were outside that independent verification. Browser capture correctness, runtime comparison eligibility and release readiness remain unverified. 020-F01 and 020-F02 remain open.

Codex local finalization created `1319284849668adbd4ba408b15c782010c4b03c6` with parent `f774e736fdd744a2d1121cdb73bfa4b1b9201cef` and exactly nine authorized paths. It took 2m 53s through post-commit verification. Codex ran 164 passing tests on Node.js v22.23.4 with TAP duration 550.1305 ms. Finalization made no production or test edits and did not push. Implementation at 13m 55s, handoff at 3m 27s and finalization at 2m 53s total 20m 15s before publication. Exact model variants and reasoning settings remain unverified for those activities and Session 020-P.

At the publication checkpoint, Codex matched the four committed and working JavaScript files to the archive hashes above, checked all eleven experimental artifact paths and hashes, and passed `node --check` on all four JavaScript files. `node --test tests/unit/*.test.mjs` on v22.23.4 passed all 164 tests with zero failures, skips or cancellations and TAP duration 651.2508 ms. The run covered all five canonical examples, synthetic 2/2 baseline, 3/2 post-choice and 5/4 totals, rejection suppression and false eligibility flags. The owner authorized one reconciliation commit and a conditional fast-forward publication of the two Session 020 commits.
