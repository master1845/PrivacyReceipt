# PrivacyReceipt — Revised master plan

## Final engineering status

**8/8 stages closed.** The owner accepted the [frozen MVP](04-test/acceptance-matrix.md) at 10/10 with layered AC10 limits, final REL-001, consolidated REL-002 and distribution licensing. [PrivacyReceipt v0.1.0](https://github.com/master1845/PrivacyReceipt/releases/tag/v0.1.0) remains the frozen release.

| Stage | Status | Stage | Status |
|---|---|---|---|
| 01 Understand | Closed | 05 Review | Closed |
| 02 Plan | Closed | 06 Document | Closed |
| 03 Build | Closed | 07 Ship | Closed |
| 04 Test | Closed | 08 Automate | Closed |

[Hosted CI and integration](PROGRESS.md#hosted-ci-and-automation-closure) resolved 116-R02 and 128-F01. [Session 132](DECISIONS.md#final-administrative-authority) is supplementary administration. 130-A01 awaits authorized public persistence and owner acceptance. Evidence clearance and competition submission remain separate. Earlier plans and gates below describe their original checkpoints.

## Historical Session 127 · Prepublication status

**Stage 07 Ship remains open under D127.** The owner concluded Session 126 as PASS and accepted consolidated REL-002. Final REL-001 and distribution licensing remain accepted. Stages 01–06 are unconditionally closed. All 10 frozen MVP criteria retain acceptance with layered AC10 limits. The original MV3 controlled comparison remains in place. No fallback or public release. Stage 08 is unauthorized and competition evidence remains a draft.

Review the local administrative commit and release materials. Obtain separate approval for integration, tag and publication, then verify the runnable link and seek Ship closure. Keep 116-R02 open for separately approved CI verification.

### Historical Ship checkpoints

Version 2.0 · **Stage 07 Ship open under D126.** Session 125 concluded as PARTIAL. The owner accepted its standalone smoke, eligible Pair 1 and Pair 1 R2 feedback evidence. The fresh Reject-then-Accept pair met both timing windows and the exact fixture oracle. The participant verified imported comparison and feedback reset, and cleanup and preservation passed. Consolidated REL-002 has a technical PASS recommendation pending independent review and owner acceptance. Final REL-001 and distribution licensing remain owner accepted for the exact R2 ZIP. All six lifecycle closures, 10/10 MVP acceptance and layered AC10 limits remain in force.

Version 2.0 · **27 December 2026 · Stage 07 Ship open under D125.** The owner concluded Session 124 and accepted final REL-001 and distribution licensing for the exact R2 ZIP. Session 125 native REL-002 is BLOCKED. Standalone and Pair 1 passed. Pair 2 stopped after A2 could not resolve the fixture following automatic hosts restoration. B2 and Pair 2 comparison remain unexecuted. Six lifecycle stages remain closed unconditionally and all ten frozen MVP criteria retain owner acceptance with layered AC10 limits. The original MV3 controlled comparison remains the accepted product scope. Stage 08 requires separate authorization.

## Historical Session 124 Ship plan

Version 2.0 · **27 December 2026 · Stage 07 Ship open under D124.** Stages 01–06 closed unconditionally, 10/10 frozen criteria accepted with layered AC10 limits. The original MV3 extension retains controlled comparison. Session 123 closed after PR #3 merged. Session 124 verified final R2 REL-001 locally. Independent review and native REL-002 remain pending. No fallback or published release. Stage 08 remains unauthorized and competition evidence remains a draft.

### Historical Session 124 sequence

1. Review [Session 124](PROGRESS.md) and obtain owner direction for REL-002 on the exact package. Resolve any discrepancy before distribution.
2. Obtain separate authorization for a runnable GitHub release with provenance, installation, checksum, licenses and source access. Reserve Ship closure.
3. Keep 116-R02 for separately authorized Stage 08. Record actual CI results and seek separate submission approval after privacy review.

## Historical Session 123 instructions

Version 2.0 · **27 December 2026 · Stages 01–06 closed unconditionally (6/8).** The owner accepted 10/10 frozen MVP criteria with layered AC10 limits. The original MV3 product retains controlled comparison. No fallback or published release. Earlier REL-001 acceptance covers the earlier package. Final REL-001 and REL-002 remain mandatory. Ship and Automate await separate authorization. Competition evidence remains a draft.

### Earlier sequence

1. Obtain independent review and explicit approval for the two [Session 123 proposals](PROGRESS.md). Keep publication, integration and Ship separately gated.
2. After separate approval, Ship must verify final REL-001, distribution inputs, source and notices, perform REL-002 in a clean profile and supply the runnable release link.
3. After separate approval, Automate must implement and verify CI (116-R02) and retain actual run evidence. Complete the evidence file only after Stage 08.

D118-07 accelerates work where feasible. The [27 December target](CONTEST_REQUIREMENTS.md) cannot waive gates. No identified unresolved production defect is carried forward.

## Authority and scope

This revised roadmap supersedes the dates and statuses in the historical `PROJECT_PLAN.md` version 0.1. Follow the owner-approved decisions in [the decision log](DECISIONS.md) and the [frozen MVP](01-understand/mvp-requirements.md). The owner must explicitly approve each stage transition. See [current progress](PROGRESS.md).

## Historical planning snapshots

Everything below records earlier assumptions, gates and schedules. The final engineering status above supersedes earlier execution instructions.

## Stage 00 recovery record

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

This section records the Stage 00 baseline. The owner-approved [Stage 01 MVP freeze](01-understand/mvp-requirements.md#owner-approved-scope) supersedes the provisional feature list below. The lifecycle roadmap and authorization gates still apply.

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
| 15–16 | 01 — Understand | Complete and owner-approved. [Closure and handoff](01-understand/closure.md) record findings, acceptance criteria and open validation gates. |
| 15–16 | 02 — Plan | Formally closed 17 December after independent Stage 02D publication verification and owner acknowledgment. |
| 17–21 | 03 — Build | Authorized 17 December. Session 015 resumes with an offline parser and structural validator. Browser experiments remain suspended. |
| 22 | 04 — Test | Controlled fixture, browser, privacy and performance checks with actual results and limitations. |
| 23 | 05 — Review | Record security and accessibility review and disposition of findings; genuine Codex review if available. |
| 24 | 06 — Document | Setup, privacy and security guidance, methodology, limitations and evidence index. |
| 25 | 07 — Ship | Versioned runnable release and clean-profile verification, subject to approval. |
| 26 | 08 — Automate | Reviewed CI and release checks; record actual workflow results. |
| 27 | Submission target | Review public access, evidence and official requirements before any authorized submission. |
| 28 | Possible buffer | Use only if the official cutoff permits. |

Testing, review and documentation may accompany work throughout. Formal stage gates remain sequential. The frozen MVP governs implementation scope. It includes explicit local receipt saving and deletion. Broader receipt history, privacy scoring, PDF or printable reports, and previously proposed features outside the frozen scope are deferred beyond the current MVP. The compressed schedule is subject to the existing acceptance criteria, privacy safeguards and evidence integrity. Preserve usable standalone receipts if reliable controlled comparison cannot be demonstrated.

On 15 December 2026, the owner approved moving Plan from 17–18 to 15–16 December and Build from 19–21 to 17–21 December. All subsequent dates and existing exit criteria remain in force. Build requires separate explicit owner authorization. Frozen MVP scope and acceptance criteria, engineering quality, privacy safeguards and evidence integrity govern the work. See the [decision log](DECISIONS.md#stage-02a-authorization-and-schedule--15-december-2026) and [Session 009](../evidence/sessions/009-plan-product-ux.md).

## Stage 01 handoff

See the [owner-approved Understand closure and handoff](01-understand/closure.md) for the initial target, approved methodology, acceptance criteria and outstanding runtime gates. On 15 December 2026 the owner authorized Stage 02 and limited Session 009 to 02A.

## Stage 02 work packages

- **02A — Product Requirements and UX.** [PRD](02-plan/product-requirements.md) and [wireframes](02-plan/ux-wireframes.md) complete and owner-approved. The larger extension-owned view is an approved UX proposal pending architecture feasibility review.
- **02B — Architecture and Privacy Design.** Formally closed by the owner on 16 December 2026 after acknowledgment of independent publication verification at `7781aecc9c1c856ca845df5678bbaeda133b26bc`. [Architecture](02-plan/architecture.md), [receipt contract](02-plan/receipt-schema.md) and [threat model](02-plan/threat-model.md) govern planning. F-01–F-04 were resolved in documentation, all eight ADRs remain approved planning decisions, and F-05–F-08 and runtime acceptance remain open.
- **02C — Testing and Implementation Strategy.** Formally closed on 16 December 2026 after owner acknowledgment of independent publication verification at `944a872baa0c36fdf88e5b277164035ec5efbbdf`. The [test strategy](02-plan/test-strategy.md) and [implementation strategy](02-plan/implementation-strategy.md) are approved. 02C-F05–F08 and corresponding 02B obligations remain open.
- **02D — Plan Review and Closure.** [Plan review](02-plan/plan-review.md), [Build readiness](02-plan/build-readiness.md) and the [closure record](02-plan/closure.md) received Conditional Pass. The owner acknowledged independent verification of `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`, formally closed 02D and Stage 02, and authorized Build and Session 015 continuation on 17 December. Confirmed Build availability remains 40 focused hours against 40–82 h estimated. Approved dates and open findings remain in force.

## Evidence and open risks

Record real sessions using `evidence/SESSION_TEMPLATE.md`. Keep model and effort unrecorded unless verified. Preserve Git history and obtain owner approval to commit or push. Earlier Codex session evidence is unavailable. Official contest requirements, browser runtime behavior, and any external dataset distribution rights remain open.

## Session 060 licensing disposition

The owner accepted D17–D21 on 21 December. [016-F03 closure](DECISIONS.md#session-060-licensing-closure--21-december-2026) ends the licensing continuation and returns lifecycle management to the master conversation. Native Build qualification and Stage 04 acceptance remain open. Stage 05 and distribution remain unauthorized. Future distribution requires MIT and MPL-2.0 notices and access to the corresponding covered Source Code Form.
