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
| Decision | Stage boundary at foundation closure | At Stage 00 closure, the owner required separate authorization for Stage 01. Subsequent approvals are recorded below. |
| Decision | Model selection rationale | Participant approved Medium effort for recovery, Git verification, documentation reconciliation and evidence preparation. Structured analysis balanced quality, time and resources without complex architecture or implementation. This rationale is participant supplied. Model and effort are participant reported, with uncertainty about identical settings across sessions retained. |

## Stage 01 kickoff — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Authorize Stage 01 and scope the kickoff | The participant explicitly authorized Stage 01 in a separate Codex thread. This work package covers repository verification, problem hypotheses and preparation for voluntary interviews. Further work awaits participant review. [Session 004](../evidence/sessions/004-understand-kickoff.md) records the authorization. |

## Stage 01B — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Close further questionnaire follow-up and interviews | The participant ended outreach due to the compressed schedule. Retain three de-identified summaries. Exclude P02 from human research evidence based on the participant's concern about possible AI generation. Its origin is unverified. See the [questionnaire evidence](01-understand/discovery.md#stage-01b-questionnaire-findings). |
| Assumption | A guided browser-local consent comparison may reduce manual QA effort | The comparison, readable receipt and local processing each have documented precedents. Workflow advantage and demand remain unvalidated. The scope reductions in the [assessment](01-understand/discovery.md#differentiation-assessment) await participant review. |
| Open question | Formal competition rules and deadline | The public organizer page confirms the contest exists. Formal eligibility, submission details and cutoff remain open. See [competition requirements](CONTEST_REQUIREMENTS.md#source-and-status). |

## Stage 01C feasibility proposals — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Assumption | Tab-scoped passive observation with explicit host grants | Chrome documents dual host access for subresources. Start with known hosts and describe coverage. General discovery requires broader access and remains conditional on permission and runtime verification. |
| Assumption | Matched fresh normal profiles for consent comparisons | Propose manual accept and reject runs with separate baselines and a receipt per profile. Shared tabs do not provide independent cookie state. Stage 01D would review methodology and measurable criteria. |
| Open question | Tracker data rights and coverage | Evaluate a narrow, separately licensed EasyPrivacy subset under the CC option. Prefer unclassified live domains and a synthetic fixture list if provenance, distribution terms or matching quality remain unresolved. |
| Assumption | Smaller receipt workflow | Propose a domain comparison table and optional sanitized JSON. Defer cookie inspection, incognito support and the network graph. Scope awaits participant approval. See the [technical feasibility review](01-understand/technical-feasibility.md). |

## Stage 01D + 01E approvals — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve Stage 01C findings and combine Stage 01D + 01E | The owner approved the documented feasibility findings subject to runtime validation, and authorized one combined session. The final Stage 01 gate and Stage 02 authorization remain separate. |
| Decision | Freeze the revised MVP | The owner approved the [Stage 01 MVP scope](01-understand/mvp-requirements.md#owner-approved-scope), superseding the Stage 00 provisional feature scope. Cross-profile JSON export and import are included. External datasets remain optional. Standalone receipts remain the fallback for an unreliable comparison. |
| Assumption | Initial target and protocol defaults | Manual Chrome QA is the proposed initial target. Two fresh profile pairs in opposite order and 10-second windows are proposed defaults pending review and runtime verification. [Closure](01-understand/closure.md) and [consent methodology](01-understand/consent-methodology.md). |

## Stage 01 final approval — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Close Stage 01 — Understand | Owner approved the final documentation and recommendations and authorized the closure commit and an ordinary push to `origin/main`. Stage 02 — Plan awaits explicit authorization. |
| Decision | Initial audience | Chrome-based manual QA testers and web developers. This is approved product targeting. User demand remains unvalidated. |
| Decision | Comparison defaults and acceptance criteria | Two fresh normal Chrome profile pairs in opposite run order, with ten-second observation windows as the initial default. Owner approved all ten [MVP acceptance criteria](01-understand/mvp-requirements.md#acceptance-checks). Runtime verification remains outstanding. |
| Decision | Fallback and classification | Use standalone receipts if controlled comparison proves unreliable. Start with independently authored synthetic fixture labels. External datasets require verified licensing and matching. |

## Stage 02A authorization and schedule — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Authorize Stage 02 — Plan and scope Session 009 to 02A | The owner explicitly authorized Plan and requested product requirements, UX, tracking and documentation verification for this session. The 02A artifacts await owner review. Packages 02B–02D remain pending. Stage 03 requires separate explicit owner authorization. [Session 009](../evidence/sessions/009-plan-product-ux.md). |
| Decision | Accelerate the Plan and Build schedule | On 15 December the owner approved 15–16 December 2026 for Plan and 17–21 December 2026 for Build, superseding the prior 17–18 and 19–21 windows. Test through Automate stay 22–26 December, the internal submission target stays 27 December, and the expected 28 December deadline remains unverified. All exit criteria and frozen MVP scope and acceptance criteria remain mandatory. The new dates are subject to engineering quality, privacy safeguards and evidence integrity. Build authorization remains a separate gate. [Roadmap](00-master-plan.md#roadmap-and-gates). |
| Assumption | Separate compact capture controls from receipt and comparison views | The 02A proposal uses the popup for permission and capture status, with a larger extension-owned view for tables and explicit file/record actions. The UX proposal keeps usable standalone receipts when pairing fails. Owner review and 02B architecture validation are pending. [Wireframes](02-plan/ux-wireframes.md). |
| Open question | Capture continuity, pairing and safe transfer design | 02B must resolve grants, tab/document boundaries, worker recovery, marker/phase timing, receipt validation and local deletion. 02C must plan fixture plus negative-case verification and evidence for all ten frozen checks. [Open questions](02-plan/product-requirements.md#open-questions-and-dependencies). |

## Stage 02A final approval — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve and finalize Stage 02A | An independent ChatGPT review of the owner-review export found no blocking defect and identified F-01 through F-03. The owner approved 02A, authorized the three findings and corresponding records, and authorized one documentation commit and ordinary push to GitHub main after successful verification. Stage 02 remains in progress. 02B requires separate explicit authorization, 02C and 02D are pending, and Stage 03 remains unauthorized. [Session 009](../evidence/sessions/009-plan-product-ux.md#finalization-continuation--15-december-2026). |
| Decision | Approve the UX proposal within the frozen scope | The larger extension-owned receipt and comparison view is approved as a UX proposal, with technical feasibility pending 02B review. The existing frozen scope, acceptance criteria, schedule and standalone fallback govern. [Wireframes](02-plan/ux-wireframes.md) and [roadmap](00-master-plan.md). |

## Stage 02B authorization — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Accept the independently verified 02A publication and authorize 02B | The owner confirmed independent ChatGPT publication verification, approved `e1748651f8fc93eeee309f55b09109dd217a9fa1` as the Session 010 baseline, and authorized documentation-only architecture and privacy planning. 02B architecture decisions await owner review. 02C and 02D remain pending. Stage 03, staging, commit and push are unauthorized. [Session 010](../evidence/sessions/010-plan-architecture-privacy.md). |
| Assumption | Use a bounded, local MV3 design | Propose worker-owned capture and explicit state gates, exact optional host grants, early raw-data reduction, worker recovery that fails incomplete, strict v1 receipt validation, and a fixture-scoped marker bridge. These are design proposals. [Architecture and ADRs](02-plan/architecture.md#817-architecture-decision-records), [receipt contract](02-plan/receipt-schema.md), [threat model](02-plan/threat-model.md). |
| Open question | Establish ordering, attribution and marker evidence | Confirm that Chrome can support exact capture cutoffs, selected document/hop attribution, and fixture markers without changing the oracle. Uncertain continuity or an invalid pair must fail closed. Standalone fallback requires independently validated shared privacy and capture gates. [Runtime questions](02-plan/architecture.md#819-open-architecture-questions). |

## Stage 02B final approval — 15 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve 02B planning specifications | Independent artifact review gave a conditional pass. The owner approved the architecture, eight ADRs, receipt schema and threat model for planning, subject to F-01–F-04 documentation corrections and tracking F-05–F-08 as unresolved. Runtime acceptance, independent publication review and subsequent package authorization remain separate. The owner authorized exactly one documentation commit and ordinary push to main after static checks. [Session 010](../evidence/sessions/010-plan-architecture-privacy.md#finalization-continuation--15-december-2026). |
| Decision | Preserve shared release gates and scope | Standalone fallback requires independent validation of applicable shared safeguards and frozen criteria plus subsequent owner review. Comparison depends on controlled timing, required fixture coverage, matching conditions, marker integrity and the oracle. Stage 02C, 02D and Build remain unauthorized. [Release gates](02-plan/threat-model.md#109-release-blocking-conditions). |

## Stage 02B closure and 02C authorization — 16 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Close 02B and adopt the verified publication baseline | The owner acknowledged prior independent ChatGPT verification of `7781aecc9c1c856ca845df5678bbaeda133b26bc` and approved formal closure. F-01–F-04 were resolved in documentation. The eight ADRs are approved planning decisions, with F-05–F-08 open and no runtime acceptance. [Session 010](../evidence/sessions/010-plan-architecture-privacy.md). |
| Decision | Authorize 02C documentation only | The owner authorized Session 011 and the confirmed Session 010 continuation metadata correction. 02C artifacts await independent review and owner approval. 02D, Build, implementation, runtime work, staging, commits and pushes remain unauthorized. [Session 011](../evidence/sessions/011-plan-testing-implementation-strategy.md). |
| Assumption | Propose risk-first Build and separate formal acceptance | Dependent Build work is gated on explicit risk decisions and shared capture/privacy evidence. The five-day window is a planning constraint with no promise of completion. Toolchain, experiments, backlog and any eligible standalone fallback remain proposals. [Test strategy](02-plan/test-strategy.md) and [implementation strategy](02-plan/implementation-strategy.md). |

## Stage 02C finalization approval — 16 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve Stage 02C planning specifications and bounded publication | The owner accepted the independent conditional review and approved eight experiments, 22 test families and 17 backlog items as planning specifications. 02C-F01–F04 are addressed in documentation. 02C-F05–F08 and corresponding 02B obligations remain unresolved. One documentation commit and ordinary push were authorized after static verification. Independent publication verification and formal owner closure remain separate. 02D, Session 012 and Build remain unauthorized. [Session 011 continuation](../evidence/sessions/011-plan-testing-implementation-strategy.md#finalization-continuation--16-december-2026). |
| Assumption | Reconcile calendar effort without changing the approved dates | The unchanged backlog sums to 40–82 person-hours, including first feasibility effort. The prior daily ranges summed to 39–76 without a work-item allocation ledger. The clarified effort allocation counts each item once, preserves checkpoints and leaves Build high risk until real capacity and feasibility are established. [Build plan](02-plan/implementation-strategy.md#98-five-day-build-plan). |

## Stage 02C closure and 02D authorization — 16 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Close 02C and adopt the verified publication baseline | The owner acknowledged independent published-commit verification and formally closed 02C. Commit `944a872baa0c36fdf88e5b277164035ec5efbbdf` is the Session 012 baseline. 02C-F05–F08 and the corresponding 02B obligations remain unresolved. [Session 011 acknowledgment](../evidence/sessions/011-plan-testing-implementation-strategy.md#subsequent-model-confirmation-and-02c-closure--16-december-2026). |
| Decision | Authorize 02D documentation only | Session 012 is authorized for integrated Plan review, Build-readiness assessment, a closure proposal and the confirmed Session 011 finalization metadata append. No staging, commit, push, application work, final dependency selection or runtime tests. Stage 02 remains open and Build/Session 013 remain unauthorized. [Session 012](../evidence/sessions/012-plan-review-closure.md). |
| Assumption | Propose a narrow Build decision gate | Initial tooling and synthetic feasibility scope are candidates for separate owner authorization after Plan closure. Uncertain shared capture blocks dependent work, and controlled-only failures cannot waive shared gates. Capacity remains high risk. [Proposed gate](02-plan/build-readiness.md#911-proposed-session-013-authorization-boundary). |

## Stage 02D conditional approval and authorized publication — 16 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve 02D subject to bounded finalization | The owner accepted the independent Conditional Pass and authorized documentation findings 02D-F01–F04, one documentation-only commit and one ordinary push to main after static checks. 02D-F05–F09 remain open. Independent publication verification and explicit acknowledgment are required before formal 02D and Stage 02 closure. [Session 012 continuation](../evidence/sessions/012-plan-review-closure.md#finalization-continuation--16-december-2026). |
| Decision | Confirm 40 focused Build hours | Confirmed 8 h/day on Dec 17–21. Approved dates and 40–82 h workload estimate unchanged. No delivery commitment. The proposed 8 h reserve, daily go/no-go, contingencies and Session 013 timeboxes require separate owner approval. [Build readiness](02-plan/build-readiness.md#913-build-capacity-and-schedule-assessment). |
| Decision | Preserve separate Build approvals | Neither proposed checkpoint is authorized. After formal Plan closure, separately authorize the decision-only checkpoint and then decide whether to approve the exact environment, tools, permissions and probe scope. All engineering and competition obligations remain open. |

## Session 015 bounded receipt parser — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Authorize the bounded Session 015 implementation package | The owner authorized an offline portion of BLD-001 and BLD-008 on the specified Build baseline using existing Node.js v22.23.4, native JavaScript modules, `node:test` and a locally authored parser candidate with zero external dependencies. The authorization includes an explicit stop for an unresolved formal prerequisite. [Session 015](../evidence/sessions/015-bounded-receipt-parser.md). |
| Open question | Resolve the Plan closure prerequisite for Build entry | The local checkout matched the approved Session 015 baseline. [Build readiness §9.10](02-plan/build-readiness.md#910-dependency-and-implementation-gate-sequence) places Plan closure before limited Build entry. The [closure checklist](02-plan/closure.md#109-stage-02-closure-checklist) still records independent verification, acknowledgment and formal closure as pending. Session 015 stopped before implementation. The owner reported browser execution suspended, FEAS-002 inconclusive, FEAS-001 held, FEAS-003 gated and PLAN-CONS-001 open. |

## Session 015-R1 Plan closure and Build authorization — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Acknowledge publication and close Stage 02D and Stage 02 | The owner acknowledged independent ChatGPT GitHub verification of the published `main` commit `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774` and formally closed both on 17 December. Codex separately matched the exact 13-path inventory and published blob IDs against the local commit. [Closure record](02-plan/closure.md) and [Session 015-R1](../evidence/sessions/015-bounded-receipt-parser.md#session-015-r1--17-december-2026). |
| Decision | Authorize Stage 03 and resume Session 015 | The owner authorized Build and continuation of the previously approved offline parser and structural-validation slice. Browser experiments remain suspended. FEAS-001 is held, FEAS-002 is inconclusive, FEAS-003 is gated, and PLAN-CONS-001 remains open. The frozen contracts and downstream release gates continue to apply. |
| Decision | Clarify scope ordering and `domainRev` syntax for the v1 candidate | The owner selected ascending ASCII order by scheme, then host. `domainRev` is 1–32 characters, starts with an ASCII letter or digit, and permits only ASCII letters, digits, dots, underscores and hyphens thereafter. Syntax acceptance leaves revision support to the future domain policy. |

## Session 015 finalization — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve finalization and one local commit | The owner accepted the independent ChatGPT Conditional Pass, authorized recording the two previously approved clarifications in receipt schema §9.3, and approved one local commit of the twelve named paths after verification. [Review and finalization evidence](../evidence/sessions/015-bounded-receipt-parser.md#session-015-finalization--17-december-2026). |

## Session 016 domain classification and PSL — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Adopt the exact `tldts@7.6.9` browser ESM bundle for `psl-1` | The owner approved local vendoring after package integrity, source and data provenance, import and network review, and preservation of MIT and MPL-2.0 notices and source access. Use private rules and require explicit PSL matches for non-fixture names. Updates require manual review. The approval leaves browser work suspended and excludes additional dependencies and Git writes. [Session 016](../evidence/sessions/016-domain-classification-psl.md) and [third-party notices](../extension/core/vendor/NOTICE.md). |

## Session 016-R1 fixture scope clarification — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Pin the exact controlled scope for `consent-demo` fixture revision 1, protocol 1 | The owner approved the three HTTP scheme/host tuples for `fixture.test`, `neutral.test` and `tracker.test` shown in the receipt examples. Complete receipts require all three tuples. Incomplete receipts may declare any nonempty subset, with each counted row still consistent with that scope. The standalone scheme policy is governed by the existing v1 contract. [Review continuation](../evidence/sessions/016-domain-classification-psl.md#session-016-r1--independent-review-corrections). |

## Session 016 finalization — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Approve offline finalization and one local commit | Following the independent ChatGPT PASS for the authorized offline scope, the owner approved finalization and one local commit of the fourteen specified paths on `stage/03-build`. Findings 016-F01 and 016-F02 are resolved. Independent provenance, covered-source availability and the byte-identical rebuild in 016-F03 remain open release obligations. Browser experiments remain suspended and existing gates retain their states. [Finalization evidence](../evidence/sessions/016-domain-classification-psl.md#session-016-finalization--17-december-2026). |

## Session 018 canonical receipt serialization — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Prioritize the bounded offline receipt serializer after Session 017 | The owner approved the independent serialization slice of BLD-007, BLD-008, FEAS-007 and UNIT-004 while browser experiments are suspended. The frozen MVP and existing gates remain in force. [Session 017](../evidence/sessions/017-capture-feasibility-resolution.md) and [Session 018](../evidence/sessions/018-canonical-receipt-serialization.md). |
| Decision | Use the example field order and compact UTF-8 for canonical v1 | The owner approved the field order at every object level, the existing ASCII scheme/host comparator, and ASCII domain/party/rule order with null first. Preserve timing endpoint order. Use native compact JSON escaping, plain decimal integers, zero as `0`, and UTF-8 without a BOM or trailing newline. [Receipt schema §9.5](02-plan/receipt-schema.md#canonical-v1-receipt-bytes). |
| Decision | Use trusted in-process data records as the serializer boundary | The owner approved the descriptor-checked record and dense array representation. Arbitrary external objects and hostile proxies are outside this contract. External bytes use the bounded parser. Construct fresh allowlisted data, reject unsafe or extra fields, and check exact output through structural and domain validation. Both eligibility flags remain false. [Receipt schema §9.5](02-plan/receipt-schema.md#in-process-serializer-input). |

## Session 018 finalization — 17 December 2026

| Type | Item | Rationale, consequence and status |
|---|---|---|
| Decision | Authorize Session 018 finalization and one local commit | The owner approved the ten reviewed paths for the offline serializer after ChatGPT reported a PASS. The two low observations are documented as the trusted-record allocation limitation and a storage and transfer integration verification obligation. The independent test execution remains reported but unsubstantiated. Browser experiments and existing gate states are preserved. [Finalization evidence](../evidence/sessions/018-canonical-receipt-serialization.md#session-018-finalization--17-december-2026). |

## Session 019 bounded receipt construction and aggregation — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Authorize the bounded offline slice of BLD-007 | The owner authorized aggregation and receipt construction from already-admitted synthetic attempts and synthetic sealed snapshots. Browser experiments remain suspended. Existing gates, the architecture and the frozen acceptance criteria retain their scope and status. |
| Decision | Approve the synthetic input contract and safe exhaustion outcome | The owner approved one trusted in-process `{phase, scheme, host}` record per admitted attempt, explicit phase availability, and exact v1 fields for a synthetic sealed snapshot. Event-derived rule labeling uses a code-owned synthetic context with the approved fixture identity, revisions, committed site and exact scope. Compatible snapshot labels remain synthetic claims. Capacity overflow returns a safe rejection without partial aggregates. [Session 019 record](../evidence/sessions/019-bounded-receipt-construction-aggregation.md). |

## Session 019 finalization — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Approve offline finalization and one local commit | The owner explicitly approved the ten reviewed Session 019 paths on `stage/03-build`, with parent `05acbc6ef1075928f699bbf07584807267b79cd2`, subject to candidate integrity and regression checks. The authorization covers one local commit. Browser experiments remain suspended and existing gate states remain in force. [Finalization and findings](../evidence/sessions/019-bounded-receipt-construction-aggregation.md#independent-review-and-finalization--18-december-2026). |

## Session 020 bounded offline comparison calculations — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Authorize the offline portions of BLD-013 and UNIT-005 | The owner approved the offline condition evaluator and synthetic calculations on the specified Build baseline within a 90-minute active execution limit. The implementation is for independent review. Browser experiments remain suspended. |
| Decision | Map two Guard 8 unknowns | The owner approved `LATE_START` for a null Start-before-navigation field and `NAVIGATION_MISMATCH` for a null committed fixture site. Preserve the existing interval consistency rule. Stable document, navigation lineage and unmatched reload verification remain runtime obligations. |
| Decision | Keep general arithmetic outside the extension | The owner approved a Build-only calculator for the exact oracle rehearsal and synthetic non-oracle UNIT-005 cases. The extension evaluator returns immutable validated receipts and an offline field verdict. Both components return `comparisonEligible: false`. [Session 020](../evidence/sessions/020-pure-comparison-calculations.md) |

## Session 020 finalization — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Accept the bounded offline review and authorize one local commit | The owner approved recording the substantiated independent archive verification and source inspection, retaining 020-F01 and 020-F02 as open integration obligations, and committing the nine authorized paths on `stage/03-build`. The approved Guard 8 mappings and Build-only calculator boundary remain in force. [Finalization evidence](../evidence/sessions/020-pure-comparison-calculations.md#independent-review-and-local-finalization) |

## Session 021 bounded offline local receipt storage — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Authorize the offline slice of BLD-009 and UNIT-006 | The owner approved a bounded local repository and synthetic adapter tests in Build. Browser experiments remain suspended. Runtime integration, publication and stage changes require separate authorization. |
| Decision | Set offline local capacity and account for record metadata | The owner approved 20 records and 1.5 MiB (1,572,864 bytes), including the UTF-8 key, exact canonical bytes and a two-byte version/origin envelope per record. A full store refuses new records without eviction. The proposed 512 KiB session budget is deferred. |
| Decision | Approve explicit command and recovery policy | Single-use Save handles bind validated snapshots. Equal canonical contents for the same run return the existing ID. Different contents return a fixed conflict. Confirmed Delete verifies absence and invalidates older outstanding commands. A new explicit Save may follow deletion. Ambiguous adapter results invalidate commands and require a bounded explicit refresh after effects settle. [Session 021](../evidence/sessions/021-local-storage-contracts.md) |

## Session 021-R1 storage contract corrections — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Correct 021-F01 with a combined two-mutation limit | The owner approved two outstanding Save and Delete commands across preparation, queue residence and execution. A dispatched command occupies its slot through settlement, including when invalidated in the queue. The separate eight-operation bound on the serialized queue still applies. |
| Decision | Correct 021-F02 with 36 application bytes of overhead per record | The owner approved canonical receipt length plus the 32-byte key, the two stored version/origin bytes and a two-byte logical allowance. The allowance adds no stored bytes. The 20-record and 1,572,864-byte limits still apply. The 512 KiB session budget remains deferred. |
| Open question | Verify the adapter and identifier guarantees in 021-F03 | A future authorized runtime integration must establish exclusive repository ownership, exclude unauthorized concurrent writers, rule out late effects after settlement and supply fresh opaque IDs across instances and deletions. [Session 021-R1](../evidence/sessions/021-local-storage-contracts.md#session-021-r1--storage-contract-corrections) |

## Session 021 finalization — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Accept independent offline verification and authorize one local implementation commit | The owner approved finalization of the seven Session 021 paths on `stage/03-build` with parent `5e9acbfb3558ee5186c4509a70861573469a9d1e`. 021-F01 and 021-F02 are resolved within the offline contract. |
| Open question | Verify adapter guarantees and extend Refresh ordering coverage | 021-F03 remains an integration obligation. 021-F04 is a non-blocking gap for a deterministic test of Refresh ahead of a dispatched queued mutation, deferred to storage integration or the formal Test stage. [Finalization evidence](../evidence/sessions/021-local-storage-contracts.md#independent-review-and-local-finalization) |

## Session 022 bounded offline synthetic fixture — 18 December 2026

| Type | Item | Detail |
|---|---|---|
| Decision | Authorize the bounded offline portion of BLD-011 | The owner approved the versioned fixture logic, offline assets and deterministic tests within Stage 03. The approved resource roles, host policy and protocol govern the implementation. The experimental originals remain untracked. Candidate work awaits independent review. |
| Decision | Keep fixture intentions and acknowledgement rehearsal in Build tooling | Implementation choice for this checkpoint. Reuse the tracked fixture identity, separate fixed responses from the controller, and require an injected positive acknowledgement tied to the one manual choice cue before returning post-choice intentions. Keep the existing post-choice deadline tied to the choice. |
| Open question | Verify the runtime adapter and fixture oracle | Establish the BLD-012 acknowledgement and timing bounds, exact controlled scope and browser-observed requests after separate authorization. The offline checks establish local behavior and preserve the open feasibility and acceptance gates. [Session 022](../evidence/sessions/022-synthetic-fixture-logic.md) |
| Decision | Authorize the Session 022 correction pass | The owner approved four dedicated offline tests for R022-01 through R022-04 and a revised review package after independent review. The correction uses the existing fixture contract. Any production defect exposed by the tests returns to the owner for review. [Correction evidence](../evidence/sessions/022-synthetic-fixture-logic.md#authorized-review-correction-pass) |
| Decision | Accept the substantiated Session 022 review and authorize local finalization | The owner approved one local commit of the nine Session 022 paths after the revised archive review, a complete diff review and local regression. Runtime fixture verification, BLD-012 and the existing acceptance gates stay open. [Finalization evidence](../evidence/sessions/022-synthetic-fixture-logic.md#independent-verification-and-local-finalization) |

## Session 023 fixture runtime infrastructure — 19 December 2026

| Type | Item | Details |
|---|---|---|
| Decision | Close Session 022 and authorize a bounded Session 023 candidate | The owner acknowledged independent GitHub publication verification of `2730735c5b4f3fbb17ae2b98102ec5f45c95e57b` and approved the independent Node-only portion of BLD-011 within Stage 03. [Publication and scope](../evidence/sessions/023-fixture-runtime-infrastructure.md#session-022-publication) |
| Decision | Serve the existing fixture definitions via an explicit loopback listener | The Session 023 candidate uses Node built-ins, a strict literal HTTP allowlist and an ephemeral port for tests. The caller owns startup and shutdown. The approved controller and response definitions remain the runtime contract. BLD-011 and BLD-012 stay open. [Implementation](../evidence/sessions/023-fixture-runtime-infrastructure.md#implementation) |
| Open question | Approve the interactive document and CSP proposal | The current policy blocks script and the four HTTP images. A fixed hash-authorized inline adapter and precise image sources would change the document and CSP. Owner review must settle the proposal and any revision implications. The local marker and verdict interface, timing proof and browser verification remain pending. [Runtime boundary](../evidence/sessions/023-fixture-runtime-infrastructure.md#remaining-runtime-obligations) |
| Decision | Accept the independent Session 023 review and authorize one local commit | The owner authorized the eight candidate paths after independent verification. R023-01 records the recovered transitive test input. R023-02 and R023-03 preserve the browser origin and approval obligations. [Review reconciliation](../evidence/sessions/023-fixture-runtime-infrastructure.md#independent-review-and-local-finalization) |

## Entry format

For each new entry, include date, type (`Decision`, `Assumption`, or `Open question`), the item, rationale/evidence, consequences, and status. Link supporting research or evidence where available. Record superseded decisions rather than silently rewriting history.

## Session 039-D owner-approved v2 contract

The owner approved the exact standalone v2 inventory and fixed observational-start-v1 policy after the contract stop review. Preserve legacy v1 canonical validation, view and explicit transfer. Keep controlled v2 unsupported until the exact Session 040 wire contract is defined. Native execution, fallback, the shared hold and publication remain separately authorized. See the versioned receipt contract in docs/02-plan/receipt-schema.md.

## Session 040-C controlled v2 offline integration

| Type | Item | Detail |
| --- | --- | --- |
| Decision | Adopt the approved controlled wire and reported origin contract | The owner approved D1–D3 and D5–D6. Retain the exact version two inventory, distinct observational-start-controlled-v1 policy, viewable oracle mismatch, confirmed reported comparison, and existing local provenance envelope. The wire's fixture revision refers to the approved portable schedule. |
| Implementation boundary | Review reported pairs outside the extension | The offline workflow checks two imported snapshots, requests explicit confirmation and calculates with the existing arithmetic. The production worker has no reported comparison command or UI and refuses controlled capture preparation. Controlled v2 can be viewed and explicitly saved as an import. |
| Open question | D4 and native qualification | 040-B stopped before launch and used zero Starts. The served runtime revision and fixture-only bridge remain deferred. Native execution, shared capture hold release, standalone fallback and distribution remain separately gated. |

## Session 040-D offline reported comparison presentation

| Type | Item | Detail |
| --- | --- | --- |
| Implementation boundary | Provide a self-contained review page outside the extension | Reuse the approved 040-C validation, immutable pair, separate confirmation and arithmetic. Review selects local files in memory and invalidates stale selections. Preserve the exact displayed reported provenance and unqualified result flags. |
| Evidence boundary | Keep example inputs separate from imported observations | The page labels and uses test-only synthetic receipts for the example path. Switching to imported files clears both example selections. No native run or runtime qualification is inferred. |
| Open question | Native qualification and production presentation remain gated | The same-PC isolation investigation closed with NO-GO. Preserve 040-B R1 and its environment gate. D4 and any eventual production comparison wiring await their respective approvals and evidence. |

## Session 041 offline engineering consolidation

| Type | Item | Detail |
| --- | --- | --- |
| Owner authorization | Consolidate the cumulative 040-D candidate outside the approved checkout | Preserve the approved repository, index and all eleven original untracked artifacts. Keep Build and the existing authorization gates in force. |
| Routine correction | Permit the packaged popup stylesheet under extension CSP | Use a local-only style source. Preserve the existing optional exact-host flow, connection ban and production feature boundaries. Restore the approved sharing caution beside the export action. Extend the existing simulated capture-to-Save regression with synthetic privacy markers. |
| Open question | Native shared and controlled scope | The same-PC isolation investigation remains closed with NO-GO. 040-B R1 is unchanged, with zero of three Starts consumed. D4 remains deferred. Native controlled receipt generation, production comparison, standalone fallback, shared hold release and distribution remain gated. |

## Session 043 Stage 04 reconciliation authorization — 21 December 2026

| Type | Item | Detail |
| --- | --- | --- |
| Decision | D042-01 and D042-02: accept the offline candidate and working matrix | The owner accepted the Codex-verified Session 042 offline reconstruction of the frozen Session 041 candidate and its working acceptance matrix. The 361 passing socket-free tests support offline behavior only. Eight MVP requirements are partially verified; MVP-06 and MVP-09 are blocked. No native acceptance follows. |
| Decision | D042-03 and D042-04: approve linked provenance corrections and local reconciliation | The owner authorized accurate, scoped evidence corrections and the 44-path candidate source reconciliation against Build `3606eefe3c9a340bf5a2cc59d585e77476a99c69`, leaving all changes unstaged for independent review. Historical evidence and archives remain retained. This does not authorize staging, commit, publication or distribution. [Session 042 evidence](../evidence/sessions/042-offline-candidate-verification.md). |
| Decision | Record current lifecycle position | General Stage 03 Build is conditionally closed; native Build qualification remains open. Stage 04 Test is in progress and not accepted. Shared capture remains on hold: FEAS-001 held, FEAS-002 inconclusive, FEAS-003 gated and PLAN-CONS-001 open. The 040-B R1 prelaunch gate remains blocked with zero of three witness Starts consumed. D4, production comparison, standalone fallback and distribution remain unauthorized; no qualified runnable release is established. |

## Session 047 bounded remediation authorization — 21 December 2026

| Type | Item | Detail |
| --- | --- | --- |
| Decision | Owner approval of D046-01 through D046-05 | The owner authorized Session 047 corrections for 044-F02 and 044-F03 and a separate offline investigation of the proposed Session 048 handoff. Session 047 does not implement that handoff or resolve 044-F01. |
| Open question | Independent review and native qualification | The corrections remain subject to independent review. Shared capture and native qualification remain held. No staging, publication, stage transition or distribution is authorized. |


## Session 049 approved navigation handoff

The owner approved D048-01 through D048-06 and bounded Stage 04 production remediation of 044-F01. Raw selected target ownership, dedicated inert-tab creation, and navigation initiation move to the initiating packaged popup. The popup checks exact observed URL equality. The worker independently corroborates selected-tab and committed document identity and retains sole capture admission authority. A bounded transient document identifier may cross the initiating handoff boundary for inert binding and qualification only.

Observable ambiguity fails closed. The worker cannot independently verify exact-path equality without receiving additional target information. Sender validation authenticates the packaged component and cannot prove the correctness of arbitrary code executing in it. Navigation-command causation remains unproven, including for observationally identical competing navigations. Native qualification and independent source review remain pending. The frozen MVP, permission scope and qualification holds remain in force.

### Session 049 owner approvals

- D048-01 accepts the conditionally feasible Session 048 prototype verdict.
- D048-02 assigns temporary raw target ownership to the initiating popup.
- D048-03 authorizes exact-target validation by the trusted packaged popup.
- D048-04 permits bounded transient document-ID handoff for binding and qualification.
- D048-05 requires independent worker document corroboration and fail-closed handling of observable ambiguity.
- D048-06 authorizes bounded production implementation within Stage 04.

The worker cannot verify exact-path equality independently. A valid document assertion relies on the trusted popup's comparison. Command causation remains unproven. Independent source review and native qualification remain pending.


## Session 052-C owner approvals

- D052-01 accepts the Session 051 remediation review.
- D052-02 accepts final offline source readiness for unqualified development preservation.
- D052-03 approves the proposed two-commit local checkpoint on stage/03-build.
- D052-04 authorizes the four sanitized evidence records identified in the approved allowlist.
- D052-05 authorizes exact-path staging and the two local commits.

Publication, pull requests, merging, branch creation, native experiments, distribution and lifecycle transition remain unauthorized. The [Session 052 record](../evidence/sessions/052-final-offline-review.md) preserves qualification and licensing holds.

## Session 060 licensing closure — 21 December 2026

The owner approved D17–D21 in the Stage 03 conversation and returned lifecycle management to the master conversation. The [master checkpoint](../evidence/sessions/060-licensing-closure.md) records the approval and evidence reconciliation.

| Decision | Owner disposition |
|---|---|
| D17 | Accepted Session 058 upstream provenance and technical source availability. |
| D18 | Accepted Session 059 targeted ESM reproducibility and documented limitations. |
| D19 | Closed 016-F03 by owner acceptance. |
| D20 | Ended the Stage 03 licensing continuation. |
| D21 | Returned lifecycle management to the master conversation. |

Closure covers the pinned dependency evidence. Full Lerna release orchestration remains unverified. Future distribution must preserve MIT and MPL-2.0 notices and provide access to corresponding covered Source Code Form. Native qualification, shared capture, comparison and distribution gates remain in force. Stage 03 and Stage 04 are incomplete. Stage 05 is not authorized.

## Session 060 local checkpoint approval

The participant explicitly approved D22 for the twelve reviewed documentation paths and one local commit with message `docs: record licensing closure and reconcile evidence`. The master conversation's review disposition was Conditional PASS. The reviewed archive and its limitations are recorded in [Session 060](../evidence/sessions/060-licensing-closure.md).

D22 grants no push, merge, publication, lifecycle transition or distribution authorization. Stage 03 and Stage 04 remain incomplete.

## Session 078 local checkpoint — 22 December 2026

The owner confirmed D077-01 through D077-04 for local offline remediation acceptance, separate local engineering and evidence commits, and preservation of all qualification holds. This authorization permits the exact local checkpoint only. No push, merge, release, publication, fallback activation, native experiment or lifecycle transition is authorized. The Session 078 record preserves the unavailable Session 077 archive and does not credit its reported digest as authenticated.
