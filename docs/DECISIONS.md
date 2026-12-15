# Decisions and Assumptions

This log records material product and architecture decisions. Proposed choices from `PROJECT_PLAN.md` remain hypotheses until reviewed at the appropriate lifecycle stage. Add dated entries as decisions are made; distinguish decisions from assumptions and open questions.

## Current baseline

| Date | Type | Item | Status / rationale |
|---|---|---|---|
| 2026-12-03 | Project constraint | Develop as a solo participant | User-provided challenge context; preserve solo ownership and decision-making. |
| 2026-12-03 | Lifecycle | Start at Stage 01 — Understand | Repository foundation only; later stages require explicit participant approval. |
| 2026-12-03 | Privacy principle | Local-first processing and data minimisation | Product constraint from `PROJECT_PLAN.md`; implementation choices remain subject to feasibility and threat review. |
| 2026-12-03 | Assumption | Users want clearer explanations of website requests and consent effects | Problem hypothesis only; validate with research before treating as a finding. |
| 2026-12-03 | Proposed architecture | Chrome MV3, TypeScript, React, Tailwind, Vite, local storage, tracker classification, graph and export | Candidate stack/features only. Validate API access, permissions, lifecycle, dataset licensing, and scope during Understand/Plan before implementation. |
| 2026-12-03 | Open question | Official deadline and evidence requirements | Expected deadline 28 Dec 2026 and evidence requirements are unverified; confirm official rules. |
| 2026-12-03 | Open question | Tracker source/license, capture permission UX, cookie scope, consent experiment, scoring | No choices made; investigate and record evidence before commitment. |

## Recovery entries — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Preserve existing history | Participant instructed recovery without rewriting either December 3 commit. Both are present locally. No commit or push is authorized. |
| Decision | Introduce Stage 00 recovery | Participant scoped this thread to foundation recovery. Stage 01 awaits review and explicit approval. The December 3 entry “Start at Stage 01” is superseded for current status and sequencing; its historical record remains above. |
| Decision | Use revised roadmap for scheduling | The original December 3–4 Understand window has elapsed. `docs/00-master-plan.md` supersedes original dates and stage statuses. New dates are provisional planning assumptions, subject to approval and the unverified cutoff. |
| Decision | Preserve evidence gaps | Previous local workspace and Codex thread are unavailable, per participant. Existing Git commits establish repository history, not the contents of those sessions. Do not reconstruct prior evidence. |
| Assumption | Product and stack remain proposals | No discovery or feasibility evidence was found in the checkout. Validate during the approved stage before adopting the MVP or stack. |
| Open question | Competition rules and deadline | Official eligibility, required evidence, and exact cutoff remain unverified. Confirm before submission. |
| Open question | Current model and effort | At recovery time the interface did not expose verifiable values. The participant later supplied model and effort during closure. Selection rationale remains unrecorded. |

## Closure review — 15 December 2026

| Type | Item | Rationale and status |
|---|---|---|
| Decision | Conditional recovery approval | Participant conditionally approved the recovery report and requested closure checks. Final approval to commit or start Stage 01 remains pending. |
| Decision | Retain proposed product scope | The revised roadmap now lists the original MVP, secondary and stretch features explicitly. No separate feature or date-window approval was provided. |
| Open question | Roadmap approval | The compressed windows remain proposed. Confirm them with the participant before relying on them for stage commitments. |

## Approved closure decisions — 15 December 2026

These decisions supersede the pending approvals and provisional schedule status recorded in the earlier recovery and closure entries.

| Type | Item | Rationale and status |
|---|---|---|
| Decision | Preserve history and public repository | Participant approved retaining both December 3 commits and the existing GitHub repository. Final documentation commit and ordinary push to `origin/main` authorized. |
| Decision | Adopt working roadmap | December 15–27 working roadmap approved. December 27 is the internal submission target. December 28 remains an expected, unverified official deadline. |
| Decision | Provisional MVP | User-initiated local monitoring, third-party domains, tracker classification with provenance, cookie metadata without raw values, readable receipts, controlled before/accept/reject comparison, interactive domain graph, JSON export, local storage and deletion. Validate in Stage 01. |
| Decision | Stretch and deferred scope | PDF/printable reports, history, website comparison and scoring are stretch. Fingerprinting detection, privacy policy analysis, personal data exposure detection and tracker blocking are deferred. Supersedes the original feature priorities. |
| Decision | License | Preserve the existing MIT license. Check dependency and dataset license compatibility in future work. |
| Decision | Stage boundary | Stage 00 complete. Stage 01 not started; explicit authorization in a separate Codex thread is required. |
| Decision | Model selection rationale | Participant approved Medium effort for recovery, Git verification, documentation reconciliation and evidence preparation. Structured analysis balanced quality, time and resources without complex architecture or implementation. This rationale is participant supplied. Model and effort are participant reported, with uncertainty about identical settings across sessions retained. |

## Entry format

For each new entry, include date, type (`Decision`, `Assumption`, or `Open question`), the item, rationale/evidence, consequences, and status. Link supporting research or evidence where available. Record superseded decisions rather than silently rewriting history.
