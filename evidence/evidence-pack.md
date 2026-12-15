# Evidence Pack Index

Stages 00 and 01 are complete with owner approval. Stage 02 is in progress and Stage 02A is complete and owner-approved. Official contest rules remain unverified. Pre-recovery Codex session evidence is unavailable, according to the participant. The two December 3 commits establish project history.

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

## Screenshots

Place only relevant, reviewed screenshots in `screenshots/`. Use descriptive filenames and link them from the associated session record. Review screenshots for credentials, personal data, and sensitive browsing details before retaining or publishing them.

## Model usage

See [`model-usage.md`](model-usage.md) for session-specific settings and their provenance.

## Evidence inventory

| Evidence item | Location | Status |
|---|---|---|
| Session records | `sessions/` | Stage 00 through Session 010 recorded. Pre-recovery evidence is unavailable. |
| Screenshots | `screenshots/` | None recorded |
| Research / discovery | [Stage 01 discovery](../docs/01-understand/discovery.md) | Working hypotheses, proposed protocol, three retained participant-supplied summaries and primary-source competitor comparison. |
| Browser and dataset feasibility | [Stage 01C review](../docs/01-understand/technical-feasibility.md) | Documentation-based feasibility and licensing. Runtime checks are proposed. |
| Understand closure and handoff | [Stage 01 closure](../docs/01-understand/closure.md) | Owner-approved scope, protocol and acceptance checks. Runtime gates remain open. |
| Product requirements and UX | [PRD](../docs/02-plan/product-requirements.md) and [wireframes](../docs/02-plan/ux-wireframes.md) | Ten frozen requirements mapped to planned behavior and verification, with 18 proposed views. Owner-approved. Architecture feasibility and runtime verification remain pending. |
| Architecture and privacy design | [Architecture](../docs/02-plan/architecture.md), [receipt schema](../docs/02-plan/receipt-schema.md) and [threat model](../docs/02-plan/threat-model.md) | Owner-approved planning specifications. F-01–F-04 addressed in documentation. F-05–F-08 remain verification obligations. |
| Verification logs | Session records | Local inspection, live remote checks and documentation checks summarized in session records |
| Git commit references | Git history | Original December 3 commits preserved. Stage 00 finalization commit `3efeeb5f7e682e0d3b619ff05264db630bdc3347` verified locally and on GitHub. |

## Before public submission

Confirm official evidence rules, inspect each artifact for secret or personal data, verify links and claims, and keep limitations visible. Never fabricate research findings, tests, benchmarks, or competition evidence.
