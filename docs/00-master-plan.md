# PrivacyReceipt — Revised master plan

Version 1.0 | 15 December 2026 | Stage 00 complete, Stage 01 not started

## Authority and scope

This roadmap follows the participant's Stage 00 recovery request and the repository instructions. `PROJECT_PLAN.md` version 0.1 remains the historical proposed baseline. This document supersedes its stage dates and status labels. The participant owns decisions and must explicitly approve each stage transition. No application implementation or dependency installation is authorized in Stage 00.

## Recovery and baseline comparison

| Original baseline | Revised treatment |
|---|---|
| Stage 01 described as in progress, scheduled 3–4 December | Add Stage 00 for recovery on 15 December. Stage 01 is ready for review and awaits approval to start. No discovery work is evidenced. |
| Stages 02–08 scheduled from 5–26 December | Replace elapsed dates with the provisional windows below. Reassess scope against remaining time at each gate. |
| First Codex session described as planned | Preserve the plan as historical. Earlier session evidence is unavailable. Record only this actual recovery session and future observed work. |
| Chrome MV3 stack and receipt features proposed | Retain as candidates. API access, permissions, licensing, consent isolation, user need and MVP scope remain unverified. |
| 27 December internal submission and 28 December expected deadline | Retain as planning assumptions. Official rules, cutoff and evidence requirements remain unverified. |

## Product direction

The proposed product is a local-first browser extension that helps users understand observed website requests and compare consent outcomes under controlled conditions. User demand and differentiation are hypotheses. A request alone does not establish personal data collection or legal violations. Minimise retained data, avoid raw cookie values and identifiers, and make observation explicitly user initiated.

## Approved provisional feature scope

The participant approved the following provisional MVP, subject to Stage 01 validation

- User-initiated local network monitoring and third-party domain identification.
- Known tracker classification with provenance.
- Cookie metadata analysis without retaining raw cookie values.
- Human-readable privacy receipts.
- Controlled before/accept/reject consent comparison.
- Interactive domain network graph and JSON export.
- Local storage and deletion.

PDF/printable reports, receipt history, website comparison and privacy scoring are stretch features. Fingerprinting detection, privacy policy analysis, personal data exposure detection and tracker blocking are deferred. Do not claim legal violations or infer personal data collection from requests. The candidate stack remains in `PROJECT_PLAN.md` pending investigation.

The participant approved the revised working roadmap and retained the existing MIT license, subject to future dependency and dataset license compatibility checks.

## Roadmap and gates

Dates are participant-approved December 2026 working windows, subject to feasibility and stage authorization. December 27 is the internal submission target. December 28 is the expected, unverified official deadline. Dates do not certify completion.

| Window | Stage | Exit evidence |
|---|---|---|
| 15 | 00 — Foundation and Project Recovery | Complete. History, environment, roadmap and evidence reviewed and approved. |
| 15–16 | 01 — Understand | Sourced discovery, voluntary user input if available, competitor comparison, API and dataset feasibility, risks and measurable MVP criteria. Record gaps. |
| 17–18 | 02 — Plan | Reviewed PRD, architecture, threat model, wireframes and backlog. |
| 19–21 | 03 — Build | Incremental MVP with relevant automated checks and recorded decisions. Cut optional features if needed. |
| 22 | 04 — Test | Controlled fixture, browser, privacy and performance checks with actual results and limitations. |
| 23 | 05 — Review | Record security and accessibility review and disposition of findings; genuine Codex review if available. |
| 24 | 06 — Document | Setup, privacy and security guidance, methodology, limitations and evidence index. |
| 25 | 07 — Ship | Versioned runnable release and clean-profile verification, subject to approval. |
| 26 | 08 — Automate | Reviewed CI and release checks; record actual workflow results. |
| 27 | Submission target | Review public access, evidence and official requirements before any authorized submission. |
| 28 | Possible buffer | Use only if the official cutoff permits. |

Testing, review and documentation may accompany work throughout. Formal stage gates remain sequential. The compressed schedule is a risk. Prioritise core receipt and controlled consent comparison, and defer scoring, history and PDF if necessary.

## Stage 01 handoff

After explicit authorization in a separate Codex thread, investigate target users, competing tools, Chrome MV3 observation permissions and worker lifecycle, dataset provenance and licensing, and controlled consent comparison methodology. Record sources, uncertainties and proposed acceptance criteria in `docs/01-understand/`. Obtain voluntary input without sensitive data. Do not infer completed interviews or tests from this plan.

## Evidence and open risks

Record real sessions using `evidence/SESSION_TEMPLATE.md`. Keep model and effort unrecorded unless verified. Preserve both existing commits and do not commit or push without participant approval. Earlier Codex session evidence is unavailable. Confirm official competition rules and cutoff, evaluate dataset licensing and browser permissions, and resolve the feasible MVP before implementation.
