# Stage 04 acceptance coverage

## Release acceptance

**10/10 frozen MVP criteria accepted. All eight stages closed.** The owner accepted final REL-001, [consolidated REL-002](../PROGRESS.md#accepted-release-smoke) and distribution licensing for [v0.1.0](../PROGRESS.md#public-release-and-ship-closure). [Hosted CI](../PROGRESS.md#hosted-ci-and-automation-closure) covers automated regressions only.

AC10 combines source review, synthetic tests, reached hooks, participant observations, local transfer and selective deletion checks, and bounded NetLog attribution. Earlier inconclusive evidence stays inconclusive. These checks cannot prove complete pre-dispatch visibility or coverage of every browser internal or execution context. Deletion covers the app-held record only. See [privacy and architecture](../06-document/guide.md#privacy-and-architecture). Earlier checkpoints follow.

## Historical Session 127 · Prepublication status

**Stage 07 Ship remains open under D127.** The owner concluded Session 126 as PASS and accepted consolidated REL-002. Final REL-001 and distribution licensing remain accepted. Stages 01–06 are unconditionally closed. All 10 frozen MVP criteria retain acceptance with layered AC10 limits. The original MV3 controlled comparison remains in place. No fallback or public release. Stage 08 is unauthorized and competition evidence remains a draft. See [accepted release smoke](../PROGRESS.md#accepted-release-smoke) for the consolidated results and attribution limits.

### Historical Ship checkpoints

**Stage 07 Ship open under D126.** Session 125 concluded as PARTIAL. The owner accepted its standalone smoke, eligible Pair 1 and Pair 1 R2 feedback evidence. The fresh Reject-then-Accept pair met both timing windows and the exact fixture oracle. The participant verified imported comparison and feedback reset, and cleanup and preservation passed. Consolidated REL-002 has a technical PASS recommendation pending independent review and owner acceptance. Final REL-001 and distribution licensing remain owner accepted for the exact R2 ZIP. All six lifecycle closures, 10/10 MVP acceptance and layered AC10 limits remain in force.

**27 December 2026 · Stage 07 Ship open under D125.** The owner concluded Session 124 and accepted final REL-001 and distribution licensing for the exact R2 ZIP. Session 125 native REL-002 is BLOCKED. Standalone and Pair 1 passed. Pair 2 stopped after A2 could not resolve the fixture following automatic hosts restoration. B2 and Pair 2 comparison remain unexecuted. Six lifecycle stages remain closed unconditionally and all ten frozen MVP criteria retain owner acceptance with layered AC10 limits. The original MV3 controlled comparison remains the accepted product scope. Stage 08 requires separate authorization.

Session 124 historical checkpoint. **27 December 2026 · Stage 07 Ship open under D124.** Stages 01–06 closed unconditionally, 10/10 frozen criteria accepted with layered AC10 limits. The original MV3 extension retains controlled comparison. Session 123 closed after PR #3 merged. Session 124 verified final R2 REL-001 locally. Independent review and native REL-002 remain pending. No fallback or published release. Stage 08 remains unauthorized and competition evidence remains a draft.

**MVP-01 through MVP-10 are all accepted.** The [Session 109 table](#session-109--owner-approved-acceptance-at-that-checkpoint) maps each criterion to its owner decision. D109 closes Build and Test. The [current guide](../06-document/guide.md#privacy-and-architecture) describes bounded observation and selective deletion. The [decision log](../DECISIONS.md) records later Review closure. The subsequent dated snapshots preserve earlier partial, blocked and pending results for traceability.

## Historical status — 26 December 2026

Under D109-01 through D109-06 the owner accepted REL-001 and its inventory, repeatability and license checks, closed Build and Test unconditionally and authorized Stage 05 Review. MVP acceptance is 10/10 for the original MV3 candidate. Independent Session 110 review, Git publication, release and further transitions remain separate. Earlier statuses below are historical.

The [frozen requirements](../01-understand/mvp-requirements.md) and [test strategy](../02-plan/test-strategy.md) govern acceptance. Session 051 recorded 156/156 focused and 406/406 socket-free passes, with static and simulated privacy checks passing. Session 052 reviewed the source and evidence. Eight requirements have partial offline coverage. MVP-06 and MVP-09 remain blocked. No current native acceptance is established.

| Requirement and frozen criterion | Test families and offline variants | Historical native evidence | Pending proof and blockers | Disposition |
|---|---|---|---|---|
| MVP-01 — Explicit Start with grants, selected tab, zero outside boundaries, once per eligible start, stable repeated Stop | FEAS-001, UNIT-003, INT-001; synchronous Stop, late events and repeated Stop | 036 healthy lab arm reported same-epoch cutoff and after-Stop checks | Native sentinel delivery and cutoff ordering. Local cutoff has no browser delivery watermark. | Partial offline; held |
| MVP-02 — Isolate tabs, attribute permitted iframe and redirect hops once, exclude unresolved or replaced tabs, fail safely on navigation | FEAS-003, UNIT-002, INT-001, E2E-002; churn, stale frame, duplicate inert port, child lineage and redirect ambiguity | 036 named foreign-tab and same-document noise controls | Native two-tab, iframe, redirect, replacement and closure proof. 044-F01/F03 corrected in source. | Partial offline; gated |
| MVP-03 — Correct registrable domains including private suffixes and lookalikes, unknown stays unknown, exact synthetic labels with provenance | FEAS-008, UNIT-001, E2E-003; domain policy, synthetic match and unknown cases | 035/036 host gates and named synthetic controls | Native classification table pending. 016-F03 provenance closed by D19 | Partial offline |
| MVP-04 — Suspend/wake preserves exact state or flags uncertainty, no silent restart | FEAS-004, UNIT-003, INT-002; replacement epoch, stale replies and seal interruption | 036 deliberate worker stop produced a new epoch and unavailable observation; earlier changed-epoch attempt inconclusive | Normal worker suspension, browser restart and gap behavior | Partial offline |
| MVP-05 — Denial blocks, revocation stops or marks incomplete, no comparable arm, scope visible | FEAS-002, INT-001, E2E-002, UX-001; denial, removal during seal, regrant and renewal | 036 F-only refusal and N removal in bounded lab | Native permission prompts, scope and revocation races; FEAS-002 inconclusive | Partial offline |
| MVP-06 — Two counterbalanced fresh-profile pairs reproduce exact oracle; blocked host or ambiguous choice invalidates arm | FEAS-005/006, INT-004, E2E-001/002; request-first and commit-first synthetic oracle, 2/3 accept and 2/2 reject | R1 stopped before launch; zero witness Starts | D4 deferred, bridge and native pairs absent, production comparison gated | Blocked |
| MVP-07 — Complete, empty and incomplete receipts show accurate state, counts, relationship, provenance, scope and limits | UNIT-004, E2E-003, UX-001; incomplete legacy, null versus zero, complete v1 and finalized v2 | No current UI qualification | Native layout, keyboard and accessibility; 050-F01 corrected in source | Partial offline |
| MVP-08 — Explicit cross-profile export/import preserves allowed data; invalid files rejected without mutation, execution, upload or silent save | FEAS-007, UNIT-004, INT-003, PRIV-004, UX-002; canonical round trip, malformed and oversized inputs | No current cross-profile proof | Native file selection, export/import and no mutation | Partial offline |
| MVP-09 — Eligible opposite choices yield exact diff; reject duplicate, incomplete, unconfirmed and mismatched pairs with individual receipts and reasons | UNIT-005, E2E-001/002, UX-002; oracle, invalid conditions, confirmation and stale selection | No current qualified pair | Controlled pairs, D4 and production comparison remain gated; reported review cannot prove runtime origin | Blocked |
| MVP-10 — No prohibited synthetic markers across sinks, no extension outbound, explicit deletion survives reload | UNIT-002/006, INT-002, PRIV-001–005, E2E-003; malformed commands, simulated sinks, Save/Delete and refresh; historical UNIT-006-V36/V37 | 035/036 bounded lab evidence only | Native messages, storage, logs, egress and deletion/reload; 050-F02 corrected in source | Partial offline |

Test families identify the strategy coverage. Unnumbered synthetic cases are described by scenario; they do not establish new native executions. Historical native observations are participant-reported and limited to their named lab arms. Earlier failures and inconclusive attempts remain in the historical records. No standalone fallback is authorized.

## Session 060 licensing reconciliation

016-F03 is closed by owner acceptance of the [Session 058](../../evidence/sessions/058-upstream-provenance.md) and [Session 059](../../evidence/sessions/059-targeted-reproducibility.md) evidence. The MVP-03 row's provenance obligation is satisfied within that scope. Native classification proof remains pending and MVP-03 remains partial. No other MVP disposition changes. Stage 04 acceptance remains blocked.

## Session 106 owner-approved acceptance

| Criterion | Disposition |
|---|---|
| AC01 | Pending targeted verification |
| AC02 | Pending targeted verification |
| AC03 | Owner-accepted, authenticated CSS-only candidate |
| AC04 | Pending targeted verification |
| AC05 | Pending targeted verification |
| AC06 | Owner-accepted, recovered pairs and negative control with provenance limits |
| AC07 | Owner-accepted, combined UI/renderer evidence with loaded-identity limits |
| AC08 | Pending targeted verification |
| AC09 | Owner-accepted, combined corpus/source/renderer evidence with native limits |
| AC10 | Blocked |

Formal owner-approved acceptance is 4/10 under D106-02–05. P01 remains
incomplete pending targeted source-to-sink calibration. P02 remains blocked
pending the D106-06 layered method and defensible native attribution.
D106-07 separately accounts for explicit fixed-fixture navigation. All other
unauthorized extension outbound activity remains prohibited. See the
privacy assessment (local evidence only).

## Session 108 continuation — owner-approved acceptance

| Criterion | Current disposition |
|---|---|
| AC01 | Accepted D108-B01, combined native and automated evidence with repeated-Stop limitation |
| AC02 | Accepted D108-B02, split production/diagnostic evidence |
| AC03 | Previously accepted D106-02 |
| AC04 | Accepted D108-B03, lifecycle evidence limitations |
| AC05 | Inconclusive, native diagnostic evidence pending |
| AC06 | Previously accepted D106-03 |
| AC07 | Previously accepted D106-04 |
| AC08 | Functional evidence supported, privacy obligations pending |
| AC09 | Previously accepted D106-05 |
| AC10 | Blocked pending P01 and P02, bounded deletion pass retained |

Formal acceptance is 7/10. The implementation review (local evidence only) records offline results and remaining gates. Native execution and formal closure remain unauthorized.

## Session 108 — native B/C proposed dispositions

| Criterion | Proposed disposition |
|---|---|
| AC05 | Bounded PASS proposed from native revocation, fixed admission counts and source/regression evidence. Browser delivery after revocation remains unknown. |
| AC08 | Canonical and negative import observations supported. Privacy source evidence and bounded controller observations support no silent persistence and no imported execution. Outbound qualification remains gated on P02. |
| AC10 | Blocked. P01 retains browser-managed coverage limits, P02 needs bounded receiver remediation and separate approval. Selective deletion retains its bounded pass. |

Formal acceptance remains 7/10. The proposed count is 8/10 if the owner accepts AC05. No stage closure or distribution approval was granted. See the native review (local evidence only).

## Session 108 D — owner acceptance and offline remediation

| Criterion | Current disposition |
|---|---|
| AC01–AC04 | Accepted |
| AC05 | Accepted under D108-D01 on combined evidence. Browser delivery after revocation remains unknown. |
| AC06–AC07 | Accepted |
| AC08 | Functional import and rejection supported. Privacy qualification remains pending. |
| AC09 | Accepted |
| AC10 | Blocked pending sufficient P01 and P02 qualification. Selective deletion retains its bounded pass. |

Formal acceptance is 8/10. P02 r1 is verified offline only and requires separate native execution approval. See the remediation review (local evidence only).


## Session 108 G — P02 Attempt 03

No acceptance changes. Formal acceptance remains 8/10. The owner-authorized P02-R1-A03 run supported five initiator-attributed positive controls and the observed CSP block. Two receiver rejections remain unexplained, so P02 calibration is inconclusive. AC08 privacy remains pending and AC10 blocked. See the attempt handoff (local evidence only).

## Session 108 H — recovery assessment

Formal acceptance remains 8/10. AC08 functional import and rejection remain supported with privacy pending. AC10 remains blocked on sufficient P01 and P02 evidence. Selective deletion retains its bounded pass. The closure matrix (local evidence only) records the remaining obligations and proposed recovery path.


## Session 108 P | AC08 owner acceptance

D108-P02 records formal owner acceptance of AC08 on authenticated production source, historical automated checks and the Profile A and B local transfer, canonical byte equality, rejection and persistence records. Formal MVP acceptance is 9/10. AC01 through AC09 are accepted. AC10 remains open. Bounded selective deletion remains supported. Build and Test remain open. AC08 acceptance retains documented observer and error-visibility limitations.
Owner acceptance and evidence (local evidence only).


## Session 109 — owner-approved acceptance at that checkpoint

| Frozen criterion | Formal owner acceptance and retained evidence scope |
|---|---|
| AC01 / MVP-01 | D108-B01, combined cutoff evidence with repeated-Stop limitation |
| AC02 / MVP-02 | D108-B02, combined production and diagnostic run evidence |
| AC03 / MVP-03 | D106-02, authenticated CSS-only candidate |
| AC04 / MVP-04 | D108-B03, combined evidence with lifecycle visibility limits |
| AC05 / MVP-05 | D108-D01, combined revocation evidence with browser delivery after revocation unknown |
| AC06 / MVP-06 | D106-03, recovered controlled pairs and negative control with provenance bounds |
| AC07 / MVP-07 | D106-04, combined UI and renderer evidence with loaded-identity limits |
| AC08 / MVP-08 | D108-P02, cross-profile transfer and negative import with observer and error-visibility bounds |
| AC09 / MVP-09 | D106-05, combined corpus, source and renderer evidence with native limits |
| AC10 / MVP-10 | D108-X01 and D108-X02, combined privacy evidence with bounded observation and selective-deletion findings |

Formal MVP acceptance is **10/10**. The owner accepted AC10 under the approved layered methodology while preserving the frozen requirements. The native privacy investigation is concluded under D108-X04. Earlier entries describe historical checkpoints. REL-001 passed as a separate package check. At that checkpoint Build and Test remained open pending independent review and separate owner closure approval. Final AC10 evidence (local evidence only) · Session 109 closure matrix (local evidence only)
