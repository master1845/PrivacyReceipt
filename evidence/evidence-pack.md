# Evidence Pack Index

Stages 00–02 are complete with owner approval. The owner authorized Stage 03 on 17 December 2026. Official contest rules remain unverified. Pre-recovery Codex session evidence is unavailable, according to the participant. The two December 3 commits establish project history.

## Session records

Add one record per actual Codex work session under `sessions/`, using [`SESSION_TEMPLATE.md`](SESSION_TEMPLATE.md). Leave unavailable or unverified details explicitly marked **Unrecorded — verify**. Do not reconstruct model, reasoning, prompts, commands, or outputs from memory as if they were logged.

[Stage 00 recovery](sessions/001-foundation-recovery.md) is a written session summary of observed work. No earlier session record was recovered or reconstructed.

[Stage 00 closure checks](sessions/002-foundation-closure.md) record the live remote verification and final review checks.

[Stage 00 finalization](sessions/003-foundation-finalization.md) records the participant's approved decisions and documentation closure work.

[Stage 01A kickoff](sessions/004-understand-kickoff.md) records the repository verification, problem hypotheses and prepared interview protocol.

[Stage 01B validation closure and competitor research](sessions/005-understand-validation-competitors.md) records the evidence source, research methods and outstanding questions.

[Stage 01C browser and dataset feasibility](sessions/006-understand-browser-dataset-feasibility.md) records source review, permission and isolation constraints, licensing and scope proposals.

[Stage 01D + 01E Understand closure](sessions/007-understand-closure.md) records the scope approval, methodology, readiness checks and handoff.

[Stage 01 final closure](sessions/008-understand-final-publication.md) records owner approval and pre-publication checks. Session 009 records the later participant-reported confirmation of Session 008 model and effort.

[Stage 02A product requirements and UX](sessions/009-plan-product-ux.md) records Stage 02 authorization, the approved schedule change, planning checks, independent artifact review, owner approval and the publication handoff. See the [original planning prompt](prompts/009-plan-product-ux.md).

[Stage 02B architecture and privacy design](sessions/010-plan-architecture-privacy.md) records the approved, independently verified 02A publication baseline, documentation-only authorization, the independent conditional review, owner-approved planning specifications, findings and static verification. Runtime and independent publication verification are separate gates. See the [original architecture prompt](prompts/010-plan-architecture-privacy.md).

[Stage 02C testing and implementation strategy](sessions/011-plan-testing-implementation-strategy.md) records owner acknowledgment of independent 02B publication verification and formal closure, the approved Session 011 baseline and test/backlog designs. The owner approved the 02C planning specifications after independent conditional review and authorized bounded publication. The owner acknowledged independent publication verification at `944a872baa0c36fdf88e5b277164035ec5efbbdf` and formally closed 02C. Proposed experiments and tests remain Not Run. See the [original Session 011 prompt](prompts/011-plan-testing-implementation-strategy.md).

[Stage 02D Plan review and closure](sessions/012-plan-review-closure.md) records 02C closure and metadata confirmation, the integrated review, readiness assessment and proposed Plan closure. See the [original Session 012 prompt](prompts/012-plan-review-closure.md) and [finalization continuation](sessions/012-plan-review-closure.md#finalization-continuation--16-december-2026) for independent Conditional Pass, bounded owner approval and actual metadata confirmations. Publication acknowledgment and closure followed in Session 015-R1.

[Session 015 bounded receipt parser](sessions/015-bounded-receipt-parser.md) preserves the initial stop at the Plan closure gate. [015-R1](sessions/015-bounded-receipt-parser.md#session-015-r1--17-december-2026) records the independent publication verification, owner closure and Build authorization, and continuation results. [Finalization](sessions/015-bounded-receipt-parser.md#session-015-finalization--17-december-2026) records the independent implementation review, two resolved findings, and the local commit `48dc7ef479aa6abfd5342bea539a7d0d73882142` verified at Session 016 entry.

[Session 016 domain classification and PSL](sessions/016-domain-classification-psl.md) records the approved dependency, local classifier and receipt validator, and original tests. [Finalization](sessions/016-domain-classification-psl.md#session-016-finalization--17-december-2026) records the independent PASS for the corrected offline scope, the 58-test result, owner authorization for one local commit, and the outstanding dependency and release obligations.

[Session 016-P Build branch publication](sessions/016-p-build-branch-publication.md) records the authorized publication, remote verification and separate Codex test execution. [Session 017 capture feasibility resolution](sessions/017-capture-feasibility-resolution.md) records the read-only investigation and the outstanding shared delivery proof.

[Session 018 canonical receipt serialization](sessions/018-canonical-receipt-serialization.md) records the owner-approved byte format and input contract, offline exact-byte checks, and [historical review provenance](sessions/018-canonical-receipt-serialization.md#historical-review-provenance) for Sessions 015 and 016. The [finalization record](sessions/018-canonical-receipt-serialization.md#session-018-finalization--17-december-2026) records owner commit approval, the ChatGPT-reported PASS and its execution provenance, two low observations, and separate Codex regression results.

[Session 019 bounded receipt construction and aggregation](sessions/019-bounded-receipt-construction-aggregation.md) records the approved synthetic input contract, offline implementation, and Codex archive and regression verification. The [finalization record](sessions/019-bounded-receipt-construction-aggregation.md#independent-review-and-finalization--18-december-2026) preserves the earlier reported but unsubstantiated ChatGPT verdict and checks, two reported Low findings, and owner approval for one local implementation commit. The [blocked publication checkpoint](sessions/019-bounded-receipt-construction-aggregation.md#session-019-p--blocked-publication-checkpoint) led to an [evidence-only correction](sessions/019-bounded-receipt-construction-aggregation.md#session-019-e--evidence-integrity-correction). The [Session 019-P2 record](sessions/019-bounded-receipt-construction-aggregation.md#session-019-p2--independent-archive-verification) documents the new owner-supplied tool-backed independent archive run, five archived file hashes and limited builder inspection. Complete independent source review remains outstanding. The session also reconciles the [Session 018-P publication](sessions/019-bounded-receipt-construction-aggregation.md#session-018-p-publication-reconciliation).

[Session 020 pure comparison calculations](sessions/020-pure-comparison-calculations.md) records the offline boundaries, ordered guards and synthetic oracle. [Session 020-P evidence reconciliation](sessions/020-pure-comparison-calculations.md#session-020-p-evidence-reconciliation) records fresh tool-backed archive verification, 164 passing independent container tests with TAP duration 695.25169 ms, and inspection of both implementation modules. Earlier independent timings remain reported and unsubstantiated. Codex local checks and commit `1319284849668adbd4ba408b15c782010c4b03c6` are recorded separately. Integration obligations 020-F01 and 020-F02 remain open. The [Session 019-P2 publication reconciliation](sessions/020-pure-comparison-calculations.md#session-019-p2-publication-reconciliation) remains separate from the independent Session 019 archive test run.

## Screenshots

Place only relevant, reviewed screenshots in `screenshots/`. Use descriptive filenames and link them from the associated session record. Review screenshots for credentials, personal data, and sensitive browsing details before retaining or publishing them.

## Model usage

See [`model-usage.md`](model-usage.md) for session-specific settings and their provenance.

## Evidence inventory

| Evidence item | Location | Status |
|---|---|---|
| Session records | `sessions/` | Sessions 001–012 and 015–020, including the 016-P and 018-P publication continuations and the 019-P2 reconciliation, are recorded. Pre-recovery evidence is unavailable. |
| Screenshots | `screenshots/` | None recorded |
| Research / discovery | [Stage 01 discovery](../docs/01-understand/discovery.md) | Working hypotheses, proposed protocol, three retained participant-supplied summaries and primary-source competitor comparison. |
| Browser and dataset feasibility | [Stage 01C review](../docs/01-understand/technical-feasibility.md) | Documentation-based feasibility and licensing. Runtime checks are proposed. |
| Understand closure and handoff | [Stage 01 closure](../docs/01-understand/closure.md) | Owner-approved scope, protocol and acceptance checks. Runtime gates remain open. |
| Product requirements and UX | [PRD](../docs/02-plan/product-requirements.md) and [wireframes](../docs/02-plan/ux-wireframes.md) | Ten frozen requirements mapped to planned behavior and verification, with 18 proposed views. Owner-approved. Architecture feasibility and runtime verification remain pending. |
| Architecture and privacy design | [Architecture](../docs/02-plan/architecture.md), [receipt schema](../docs/02-plan/receipt-schema.md) and [threat model](../docs/02-plan/threat-model.md) | Owner-approved planning specifications. F-01–F-04 addressed in documentation. F-05–F-08 remain verification obligations. |
| Testing and implementation strategy | [Test strategy](../docs/02-plan/test-strategy.md) and [implementation strategy](../docs/02-plan/implementation-strategy.md) | Owner-approved planning specifications, with 02C-F01–F04 addressed in documentation. 02C-F05–F08 and corresponding 02B obligations remain unverified. |
| Plan review and closure | [Plan review](../docs/02-plan/plan-review.md), [Build readiness](../docs/02-plan/build-readiness.md) and [closure](../docs/02-plan/closure.md) | Independent artifact review returned Conditional Pass. After acknowledging independent publication verification, the owner formally closed Plan and authorized Stage 03 and continuation of the bounded Session 015 package on 17 December. Runtime acceptance remains pending. |
| Verification logs | Session records | Local inspection, live remote checks and documentation checks summarized in session records |
| Git commit references | Git history | Original December 3 commits preserved. Stage 00 finalization commit `3efeeb5f7e682e0d3b619ff05264db630bdc3347` verified locally and on GitHub. |

## Before public submission

Confirm official evidence rules, inspect each artifact for secret or personal data, verify links and claims, and keep limitations visible. Never fabricate research findings, tests, benchmarks, or competition evidence.
