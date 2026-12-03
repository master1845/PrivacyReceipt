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

## Entry format

For each new entry, include date, type (`Decision`, `Assumption`, or `Open question`), the item, rationale/evidence, consequences, and status. Link supporting research or evidence where available. Record superseded decisions rather than silently rewriting history.
