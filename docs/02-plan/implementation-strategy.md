# Stage 02C — Implementation strategy

16 December 2026 · Owner-approved planning specification · Documentation only

## 9.1 Purpose and implementation status

Translate the [frozen MVP](../01-understand/mvp-requirements.md#acceptance-checks), [approved 02B architecture](architecture.md), [receipt contract](receipt-schema.md) and [threat model](threat-model.md) into an ordered work plan. No source, implementation, dependency or runtime test was created in Session 011. Stage 03 Build, Stage 02D and the future testing, review and release work remain separately authorized gates. The linked [test strategy](test-strategy.md) defines all test IDs below.

## 9.2 Engineering principles

Use small native UI and narrow modules, local-only inputs/outputs, minimum grants and early raw-event reduction. Isolate pure functions and trust boundaries. Fail closed on uncertain attribution, cutoff, continuity, parser state or persistence. Require explicit user actions and exact field allowlists. Verify real Chrome behavior before relying on platform assumptions. Integrate incrementally, preserve failures, pin reproducible artifacts and carry user-visible limitations into release gates.

## 9.3 Critical path and dependency graph

```text
Owner Build approval -> BLD-001 toolchain -> BLD-002 shell/probe -> BLD-003 grants/cutoff
                                                     -> BLD-004 lineage/reduction -> BLD-005 recovery
BLD-001 -> BLD-006 domains + BLD-008 strict parser; both and BLD-005 -> BLD-007 finalization
BLD-007 -> BLD-009 local records -> BLD-010 transfer
BLD-004/006 -> BLD-011 approved fixture; BLD-003/007/011 -> BLD-012 bridge and timing
BLD-010/012 -> BLD-013 comparison
BLD-002/003 -> BLD-014 view foundation; BLD-009/010/013/014 -> BLD-015 integration
BLD-004/005/010/012/015 -> BLD-016 full Build-local privacy/regression checkpoint
BLD-015/016 -> BLD-017 package/handoff -> owner Stage 04 gate
```

Critical chain runs through exact permission and capture cutoffs, document attribution, recovery, finalization, transfer and fixture bridge before integrated comparison. Domain and parser review can proceed independently after their approval gate; some fixture assets, pure logic and accessible view structure can run in parallel conceptually. A solo developer still pays the full effort. Avoid dependent Chrome implementation if shared capture cannot be supported. For comparison-only failure, bypassing comparison is a separate owner decision after independent shared-safeguard and applicable acceptance verification. That case requires a revised plan, not a shortcut through this graph.

## 9.4 Risk-first implementation sequence

Use the smallest authorized synthetic harness to distinguish platform proof from application behavior. Permission and cutoff evidence comes first, followed by attribution and worker continuity. Reduction is part of the first callback work so no temporary workflow needs raw retention. Domain and parser vetting can begin alongside experiments after tool approval, but safe finalization depends on them. Establish explicit storage and transfer before controlled comparison. Start thin UI only against stable messages and integrate views as dependencies clear to reduce the final-day queue. Run privacy smoke as boundaries land. Formal verification waits for a fixed candidate and Stage 04 authorization.

## 9.5 Implementation backlog

Priority P0 means shared enabling or release-critical. P1 means required workflow after dependencies. Every row is proposed and requires **explicit Stage 03 authorization**, with separate owner approval for dependencies, permission changes, commits and pushes where applicable. Effort ranges are estimates including a first local check, excluding retries, formal acceptance and owner waiting; risk is qualitative. Test IDs and exit conditions apply to the specified work, with formal acceptance deferred where appropriate.

| ID | Priority | Work item | Dependencies | Future component, objective and scope | Traceability | Verification and exit | Estimated effort, milestone, risk and failure consequence |
|---|---|---|---|---|---|---|---|
| BLD-001 | P0 | Build entry and tooling approvals | None; owner Build authorization and approved baseline | Toolchain, test and bundle decisions; verify normal Chrome availability and evidence handling. No new access by default. | MVP-05/10 · ADR-001/002/005/006 · THR-021 | PRIV-005, REL-001: approvals and pinned, reviewable setup recorded or work blocked. | 1–3 h · Dec 17 · high · stop if approval/baseline missing |
| BLD-002 | P0 | Minimal extension shell and local feasibility harness | BLD-001 | Proposed extension/manifest and browser adapters; scoped passive callbacks, reduced synthetic feasibility markers and scheduler only. No full fixture or UI yet. | MVP-01/02/05/10 · ADR-001–004 · INV-01/03/08 | PRIV-001, PRIV-005: clean load with approved minimal scope, no raw event logs or outbound code. | 2–4 h · Dec 17 · high · block experiments if shell or instrumentation unsafe |
| BLD-003 | P0 | Permission and Start/Stop feasibility | BLD-002 | Permission manager and temporary boundary probe: known grants, explicit Start and Stop, occurrence/callback comparisons. | MVP-01/05 · ADR-002/004 · THR-003/007/009 | FEAS-001, FEAS-002: approved grants and defensible cutoff evidence or explicit no-go. | 3–8 h · Dec 17 gate · critical · stop dependent capture on ambiguity |
| BLD-004 | P0 | Raw ingress, tab/document attribution and hop bookkeeping | BLD-003 | Worker-only raw callback, immediate projection, navigation association and bounded request/hop identities; first prove initial/iframe/redirect eligibility. | MVP-02/03/10 · ADR-003 · THR-001/004–006; INV-01/08 | FEAS-003, UNIT-002, INT-001, PRIV-001: correct counts and no raw or unrelated data beyond the boundary. | 3–6 h · Dec 17–18 · critical · shared attribution failure blocks release |
| BLD-005 | P0 | Capture coordinator, checkpoint and recovery | BLD-003, BLD-004 | Worker owns generation, admission, ordered reducer, session checkpoint and terminal state. Prove controlled interruption before relying on durable state. | MVP-01/04/05/07 · ADR-004 · THR-007–009/025; INV-08/09 | FEAS-004, UNIT-003, INT-002: uncertain gaps remain incomplete, no stale command or restart resumes capture. | 3–6 h · Dec 18 · critical · false completeness blocks shared work |
| BLD-006 | P0 | Local domain normalization and exact synthetic labels | BLD-001 | Core domain/PSL adapter and fixture rules; evaluate pinned local data, exact-host rules and conservative unknowns before integration. | MVP-03/06/07 · ADR-005 · THR-021/022 | FEAS-008, UNIT-001: exact table, provenance and compliant local bundle candidate. | 2–4 h · Dec 18 · high · hold classification/package if correctness or rights uncertain |
| BLD-007 | P0 | Bounded aggregation and receipt finalization | BLD-005, BLD-006, BLD-008 | Worker aggregation, phases, canonical allowlisted receipt and capacity outcomes. Preserve zero versus unavailable. | MVP-01/03/04/06–08/10 · ADR-004–006 · INV-01/06/09 | UNIT-003, UNIT-004: exact totals, immutable state and a valid same-contract receipt or safe error. | 2–4 h · Dec 19 · high · block invalid/false-complete receipts |
| BLD-008 | P0 | Strict bounded parser and v1 contract | BLD-001 | Core validation, lexical limits, duplicate-safe allowlisted construction and semantic checks. Approve parser candidate before integration. | MVP-07/08/10 · ADR-006 · THR-011–014/021 | FEAS-007, UNIT-004, PRIV-004: no hostile mutation/execution and all valid examples and bounds verified. | 3–6 h · Dec 18–19 · critical · unsafe parser blocks transfer/release |
| BLD-009 | P0 | Worker-owned repository, explicit Save and Delete | BLD-005, BLD-007 | Session-only working copies, immutable explicit local writes, quota/corruption errors and serialized deletion with stale-handle rejection. | MVP-04/07/10 · ADR-004/006 · THR-018/019/025 | UNIT-006, INT-002, E2E-003: only explicit records persist; delete survives stale writes and reload. | 2–4 h · Dec 19 · critical · unsafe persistence blocks release |
| BLD-010 | P0 | Sanitized local import/export | BLD-007, BLD-008, BLD-009 | Local file UI adapter, validate exact serialized UTF-8, inert imported data, truthful provenance and separate Save. | MVP-07–10 · ADR-006 · INV-04–06; THR-024 | INT-003, PRIV-002, PRIV-004: exact eligible cross-profile round trip, rejection without mutation/traffic. | 2–4 h · Dec 19 · critical · block shared transfer if unsafe |
| BLD-011 | P1 | Versioned deterministic fixture | BLD-004, BLD-006 | Future fixture assets with approved host roles, expected event schedule, no primary redirects/cache/service worker and separate redirect variant. | MVP-02/03/06 · ADR-005/007 · THR-006/010/022 | FEAS-003, FEAS-008, E2E-001: expected fixture events and versions identifiable, no added attempts. | 2–4 h · Dec 19–20 · high · comparison blocked if oracle deviates |
| BLD-012 | P1 | Fixture-scoped marker bridge and phase timing | BLD-003, BLD-007, BLD-011 | Conditional scripting path, sender and document validation, manual readiness/choice and observed timing bounds. | MVP-05/06/09 · ADR-007 · THR-009/010; INV-08–10 | FEAS-005, FEAS-006, INT-004: valid marker pair, no added attempts, ineligible when evidence is absent. | 3–6 h · Dec 20 · high · controlled-only failure stops pairing |
| BLD-013 | P1 | Eligibility and comparison calculator | BLD-010, BLD-012 | Pure ordered validation and phase-separated diff, output with observed/reported labels and individual fallback. | MVP-06/07/09 · ADR-008 · THR-015/016/023; INV-10 | UNIT-005, E2E-001, E2E-002: safe rejection reasons, no invalid diff, oracle matches in formal verification. | 2–4 h · Dec 20 · high · suppress comparison on failure |
| BLD-014 | P1 | Popup and extension page foundations | BLD-002, BLD-003 | Native view shell, scoped messaging and accessible labels/status hooks. Integrate preflight/active states only when their worker contract exists. | MVP-01/05/07/10 · ADR-001/002 · THR-017/023; INV-02 | PRIV-003, UX-001: accessible preflight/denial and safe message boundary. | 2–4 h · Dec 18–19 · medium · block affected workflow if user consent/scope unclear |
| BLD-015 | P1 | Receipt, transfer, comparison and deletion UX | BLD-009, BLD-010, BLD-013, BLD-014 | Wire 18 approved views incrementally to stable features. Validate receipt provenance, errors, focus, announced status and keyboard interaction. | MVP-05–10 · ADR-001/006/008 · THR-015/018/022–024 | UX-001, UX-002, E2E-003: correct accessible states and safe explicit actions. | 3–5 h · Dec 19–21 · high · hold misleading surface; scope change requires owner |
| BLD-016 | P0 | Privacy verification and local regression | BLD-004, BLD-005, BLD-010, BLD-012, BLD-015 | Source and browser verification for sinks, outbound attribution, commands, grants, IO and storage; run shared checks as components land. | MVP-01–10 · ADR-001–008 · INV-01–10 | PRIV-001, PRIV-002, PRIV-003, PRIV-004, PRIV-005, INT-001, INT-002, INT-003, INT-004: no unresolved critical shared failure. | 3–6 h · Dec 18–21 · critical · any shared failure blocks distribution |
| BLD-017 | P1 | Package and Build-to-Test handoff | BLD-015, BLD-016 | Reviewed artifact, reproducibility, license inventory, fix/defect evidence and exact Stage 04 instructions. Keep formal tests separate. | MVP-01–10 · ADR-001/005/006/008 · THR-021; INV-04/10 | REL-001, REL-002 and §9.13: Build-local packaging evidence and a reviewable Stage 04 candidate or no-go. Ship repeats clean smoke later. | 2–4 h · Dec 21 · high · no handoff as runnable if gate fails |

### Build-local exit evidence and later verification (02C-F03)

For each existing item, the Build-local deliverable is the scope in §9.5. The table below sets the evidence required before dependent work, the blocking outcome, and references for later execution. In particular, the E2E, privacy, UX and release references in §9.5 do not count as formal acceptance just because Build exercises a representative case.

| Existing item | Build-local exit and evidence required before dependents | Blocking failure | Later formal verification references |
|---|---|---|---|
| **BLD-001** | Record approval, pinned candidate inventory and reproducible setup identity. | No shell or dependency work without approval. | Stage 04 PRIV-005 and REL-001 candidate checks, Stage 05 license/bundle review. |
| **BLD-002** | Demonstrate minimal clean load with approved scope and synthetic reduced probe. Retain local manifest/sink inspection. | Unsafe or unobservable shell blocks experiments. | Stage 04 PRIV-001/005 and INT-001 on integrated candidate. |
| **BLD-003** | FEAS-001/002 must establish defensible admission, cutoff and scope for continuing. Retain clock-bound, sentinel, grant and denial/revoke observations. | Block dependent capture on shared uncertainty. | Stage 04 INT-001 and E2E-002 relevant variants. |
| **BLD-004** | FEAS-003 and local UNIT-002 confirm selected lineage and hop behavior, zero unrelated events and no raw downstream data. Retain projected topology and sentinel counts. | Unsafe projection or shared attribution failure blocks core integration. | Stage 04 INT-001 and PRIV-001, Stage 05 boundary review. |
| **BLD-005** | FEAS-004 and local reducer/recovery checks show terminal immutability, no silent resume and safe incomplete on uncertainty. Retain lifecycle and fault evidence. | False completeness or unstable generation blocks finalization. | Stage 04 INT-002 and E2E-002 worker variants. |
| **BLD-006** | FEAS-008 and local domain vectors establish local candidate behavior and license/pinning evidence. | Hold classification and affected packaging if correctness or rights uncertain. | Stage 04 UNIT-001 and fixture labels in E2E-001, Stage 05 license review. |
| **BLD-007** | Local UNIT-003/004 checks show exact bounded totals and valid receipt or safe incomplete/error. Retain phase and capacity fixtures. | Invalid or falsely complete receipt blocks persistence and transfer. | Stage 04 UNIT-004 regression and E2E-003 readable states. |
| **BLD-008** | FEAS-007 and local parser corpus show exact bounds, safe duplicate/invalid rejection and supported clean round trip. Retain candidate approval and corpus outcomes. | Unsafe parser blocks receipt/transfer dependents. | Stage 04 UNIT-004 and PRIV-004, Stage 05 security review. |
| **BLD-009** | Demonstrate explicit local save, read-back deletion and stale/reload protection with local fault cases. Retain mutation/state evidence. | Unsafe persistence or resurrection blocks release path. | Stage 04 INT-002 and E2E-003. |
| **BLD-010** | Demonstrate authorized local cross-profile transfer, exact compatible bytes and representative invalid rejection without mutation or traffic. Retain round-trip and negative snapshots. | Unsafe shared transfer blocks comparison integration and distribution. | Stage 04 INT-003 and PRIV-002/004, Stage 05 transfer review. |
| **BLD-011** | Review fixture version and trace expected eligible sequence in a synthetic rehearsal, separate from four-profile acceptance. | Unexplained fixture attempts block controlled integration. | Stage 04 E2E-001/002, including complete four-profile oracle. |
| **BLD-012** | FEAS-005/006 and representative local bridge controls demonstrate scoped cues, timing bounds, early/late Stop and zero bridge-added requests. | Block pairing if controlled-only proof fails; shared faults block both modes. | Stage 04 INT-004 and E2E-001/002. |
| **BLD-013** | Local UNIT-005 and representative valid/invalid rehearsals demonstrate stable reasons, separate phase arithmetic and no invalid diff. | Hold comparison path on any misleading result. | Stage 04 full UNIT-005/E2E-001/002 coverage. |
| **BLD-014** | Native foundation exposes safe preflight and accessible status with validated role/handle operations. Retain local state and sender smoke. | Scope or consent confusion blocks dependent UI integration. | Stage 04 PRIV-003 and UX-001, Stage 05 accessibility review. |
| **BLD-015** | Wire all approved views and rehearse accessible states and destructive/transfer actions; record unresolved issues and targeted screenshots. | A misleading or unsafe surface blocks affected acceptance. | Stage 04 UX-001/002 and E2E-003, Stage 05 accessibility review. |
| **BLD-016** | Run applicable Build-local sink, outbound, command, grants, IO and storage smoke. Retain defects, redacted observations and shared gate status. | Shared failure blocks distribution and handoff as ready. | Stage 04 formal PRIV-001–005 and INT-001–004; Stage 05 engineering/security and evidence review. |
| **BLD-017** | Produce candidate identity, bundle/notice inventory, local clean-load rehearsal and §9.13 handoff or explicit no-go. | No runnable-candidate claim if build or package checks fail. | Stage 04 REL-001 package checks, Stage 05 evidence review, Stage 06 approved docs, Stage 07 final REL-001/002 installation and distribution verification. |

Stage 04 separately executes formal acceptance, regression, negatives and the controlled four-profile experiment against the fixed candidate, logging expected and actual outcomes. Stage 05 reviews engineering/security, evidence and defects with separate owner approval. Stage 06 prepares user/developer instructions, limitations and evidence pack based on measured results. Stage 07 verifies and authorizes the release package. Stage 08 requires separate automation approval and evidence. Build checkpoints are candidate-readiness decisions and do not satisfy those later gates.

## 9.6 Proposed module and interface contracts

Future logical boundaries under the reviewed extension/worker, extension/core, extension/ui and fixture-bridge layout. Keep module count small by colocating closely related pure operations. Conceptual data below are planning descriptions.

| Module | Allowed inputs → outputs, responsibility and state ownership | Trust boundary, dependencies, failure and verification |
|---|---|---|
| Browser adapters and raw ingress | Browser callbacks and immutable run gate → allowlisted projected events or safe exclusion. Raw fields exist only synchronously here. | Worker boundary, grants and generation; no storage/log/async raw data. UNIT-002, PRIV-001. |
| Permission manager | Explicit UI intent and verified Chrome grant state → allowlisted effective scope and transitions. Worker owns truth. | Validate role and scope, deny/revoke safely, no silent broadening. FEAS-002. |
| Tab/document attribution | Reduced metadata, navigation lineage and hop IDs → selected-run eligibility. Bounded, worker-transient associations only. | Confirm context, fail incomplete on known attribution gaps; zero unrelated events. FEAS-003. |
| Domain and synthetic classification | Canonical transient host, top-site and approved revision → registrable relationship and optional fixture rule. Stateless. | Local pinned PSL, exact-host rules, unclear relationships stay unknown, unmatched unclassified. UNIT-001, FEAS-008. |
| Capture coordinator and aggregation | Valid commands and reduced attempt envelopes → serialized phase state, bounded counts and immutable terminal snapshot. Worker owns state. | Run/generation gating, no reopening after Stop, safe incomplete on uncertainty. UNIT-003, FEAS-001. |
| Checkpoint storage | Reduced versioned worker checkpoint → validated session recoverable state. | Bounded writer; unknown or corrupt continuity cannot be restored as complete, no assumed replay. FEAS-004, INT-002. |
| Finalization and schema | Reduced state or local bounded bytes → canonical allowlisted v1 receipt or safe reason. No persistence authority. | Shared strict validation, exact serialized limits and duplicate detection; reject unsafe or invalid values. UNIT-004, FEAS-007. |
| Local repository and file transfer | Explicit validated commands / file bytes → saved immutable record, sanitized JSON or safe rejection. Worker owns durable local store, page owns transient file read. | No raw file through messages; safe validated receipt, serializer bounds, local only, stale deletion rejected. UNIT-006, INT-003, PRIV-004. |
| Comparison eligibility and calculator | Two immutable valid receipts and provenance → ordered safe reason or per-phase diff. Pure functions. | Invalid pair has no calculated output; reported provenance retained, no inferred legal conclusion. UNIT-005, E2E-001/002. |
| Native UI and messaging | User gestures, allowed handles and safe status → explicit validated request, inert rendered view. UI only owns ephemeral display. | Sender/role guard and no browser identifiers; fixed errors, accessible status. PRIV-003, UX-001/002. |
| Fixture bridge | Approved first-party controlled cues → scoped marker envelope only. No command authority. | Conditional permissions, sender/document binding, page content remains untrusted and marker adds no eligible attempt. FEAS-005/006. |

## 9.7 Dependency and tooling decision plan

The approved ADRs describe preferred directions, not installed dependencies. Owner reviews the exact package, source, licenses/notices and derived PSL data separately; record version/digest and reproducible package/build setup. Only pre-approved local assets at runtime, no remote code/data update. Review maintenance and transitive packages. Reject a dependency that cannot satisfy behavioral, security, privacy, rights or reproducibility gates. If a materially different solution is needed, reopen the ADR with owner approval.

| Category and need | Minimal candidate / alternative | Selection checks and approval |
|---|---|---|
| TypeScript / type boundaries | Small TypeScript modules / checked JavaScript | Approved language/compile baseline, source provenance, same boundary checks and reproducible local output. |
| Local bundling | Minimal local bundle / reviewed unbundled modules | Pin toolchain, inspect artifact content, dependency notices, worker/page load and no remote modules. |
| Domain parsing | Approved ADR preference for tldts and pinned PSL / other reviewed local implementation | Verify private suffix/IDNA/unknown cases and separate parser/data versions and license notices. No live updates. |
| Strict parser | Reviewed bounded duplicate-aware tokenizer/parser / narrowly reviewed local implementation | Reject decoded duplicates before object merge, bound lexical resources, precision, inert validation, rights/pin and offline behavior. Native JSON.parse alone insufficient. |
| Unit testing | Node built-in runner / approved minimal harness | Pin runtime and assert deterministic offline mocks; no production test libraries. |
| Chrome integration | Manual real Chrome then approved Puppeteer/Playwright / minimal manual and extension integration harness | Verify worker lifecycles without debugger side effects, version/channel, access and sanitized attribution. No automation of approved manual choice. |
| Fixture service | Minimal local deterministic server / reviewed local static harness plus approved schedule | Pinned reproducibility, isolated reserved hosts, no network dependence or extra requests, no package in release. |
| Package tools | Local reproducible file packaging and hash / reviewable native archive tooling | Pin package inputs, content list, artifact/hash and applicable notices; no credentials or unrelated generated data. |

Source support for provisional verification tools is in the [test strategy research note](test-strategy.md#targeted-authoritative-research). Runtime and exact install/license decisions remain open.

## 9.8 Five-day Build plan

December 17–21 remains the target Build calendar. Each of the 17 unchanged backlog ranges is counted once. Lower bounds sum to **40 person-hours** and upper bounds to **82 person-hours**. In the reviewed strategy, the five daily figures of 6–13, 9–18, 9–16, 7–14 and 8–15 sum to **39–76 person-hours**. That total was implicit in the table; it was never a reconciled workload ledger. Multi-day rows appeared at several checkpoints (including BLD-004, BLD-008, BLD-011, BLD-014 and BLD-015) without distinct splits. BLD-016 smoke work was distributed across days but had no explicit hour reconciliation. Use the allocation below for effort accounting and the daily checkpoint table for work sequencing.

| Day | Counted portions of backlog effort, in person-hours | Daily total |
|---|---|---:|
| Dec 17 | BLD-001 1–3, BLD-002 2–4, BLD-003 3–8, BLD-004 1–2 | 7–17 |
| Dec 18 | BLD-004 2–4, BLD-005 3–6, BLD-006 2–4, BLD-008 2–4, BLD-014 1–2 | 10–20 |
| Dec 19 | BLD-007 2–4, BLD-008 1–2, BLD-009 2–4, BLD-010 2–4, BLD-011 1–2, BLD-014 1–2, BLD-015 1–1 | 10–19 |
| Dec 20 | BLD-011 1–2, BLD-012 3–6, BLD-013 2–4, BLD-015 1–2 | 7–14 |
| Dec 21 | BLD-015 1–2, BLD-016 3–6, BLD-017 2–4 | 6–12 |
| Total | Each backlog item's allocation sums to its original range. | **40–82** |

Feasibility estimates describe first investigation effort already included in responsible backlog items: FEAS-001/002 in BLD-003, FEAS-003 in BLD-004, FEAS-004 in BLD-005, FEAS-005/006 in BLD-012, FEAS-007 in BLD-008, and FEAS-008 in BLD-006. Do not add the experiment ranges to the backlog. They are stand-alone estimates and may overrun the related item envelope. Discovery of such an overrun triggers replanning at the daily gate. The BLD-016 allocation is for the consolidated checkpoint, with incremental smoke checks during related component work counted there only once as part of each component's local check.

Illustrative capacity is **30 hours** at six focused hours per day, **40 hours** at eight, or **50 hours** at ten. These are scenarios, with no owner-confirmed availability or overtime authorization. Thirty hours falls 10 hours below even the low estimate; 40 covers only that low bound; 50 covers it with 10 hours left but falls 32 hours short of the high estimate. The Build calendar is **high risk**. Estimates exclude unexpected browser behavior, failed experiments and retries, rework, owner review/approval waiting, formal Stage 04 acceptance and subsequent stages. Keep the daily go/no-go gates and escalate schedule changes separately.

| Day | Objective and items | Prerequisites and estimated effort | Evidence checkpoint and exit | Contingency, deferral and owner decision |
|---|---|---|---|---|
| Dec 17 | Authorize entry, minimal shell, exact scope and cutoff, start initial attribution. BLD-001–004 | Separate Build authorization, approved exact baseline, tool approval. 7–17 h allocated including initial lineage | Scope and event-boundary evidence, failure timeline, no unexplained earlier/later counts; owner decides shared path viability | If inconclusive, block dependent capture, allow only independently authorized pure planning/work and defer shell polish. Owner decides time/scope. |
| Dec 18 | Prove iframe/redirect and worker integrity, start pure parsing and native view foundation. BLD-004–006, BLD-008, BLD-014 | Day 1 viable gates for dependent browser work. 10–20 h | Selected-tab/lineage and worker-gap results, no false complete/restart, domain/provenance table and first bound checks | Shared failure stops later integrated work. Parser/license unresolved blocks transfer; defer visual polish only. |
| Dec 19 | Finalization, strict transfer, explicit save/delete; fixture and receipt UI slices only when ready. BLD-007–011, BLD-014, BLD-015 | Bounded core, accepted parser candidate, safe checkpoints. 10–19 h | Safe incomplete/error on capacity, boundary and hostile-input results, round trip and delete-after-reload | If shared safety fails, owner sees no-go; defer comparison integration until verified. Preserve approved data contract. |
| Dec 20 | Establish marker/timing and valid pairing; integrate stable views. BLD-011–013, BLD-015 | Versioned fixture and receipt path, shared gates viable. 7–14 h | Reduced cue/clock records, no added attempts, candidate oracle and invalid-arm outcomes | Hold comparison on a controlled-only fault; propose separate owner review of fallback only if independently validated. |
| Dec 21 | Complete UI, verify privacy, local regression, package and hand off. BLD-015–017 | Earlier slices landed; shared safety results current. 6–12 h | Package identity, scope and privacy outcomes, regression and evidence bundle, runnable candidate or explicit no-go | Do not compress shared checks; owner chooses schedule change or separately approved narrower validated path. Defer presentation polish only. |

## 9.9 Codex session and capability strategy

All sessions below are proposed after Stage 02D / Session 012 and separate Build authorization. GPT-6.2 Sol is a recommendation if available. Log actual settings, reason and provenance for each; no settings claimed here.

| Proposed session | Objective and dependencies | Suggested model effort and rationale | Candidate capabilities, evidence and owner gate |
|---|---|---|---|
| 013-build-browser-feasibility | BLD-001–004; gate approved baseline and permissions | GPT-6.2 Sol High, clock/permission/ordering complexity | Inspection, bounded edits, local synthetic experiments and Git review. Keep sanitized feasibility records; owner decides continue or no-go. |
| 014-build-capture-core | BLD-004–006, BLD-014 foundation; accepted shared initial evidence | GPT-6.2 Sol High, lineage and continuity | Code edit/reducer verification and Chrome debugging after authorization; retain safe state/hop assertions; review capture integrity. |
| 015-build-receipts-transfer | BLD-007–010; approved parser, domain and coordinator boundaries | GPT-6.2 Sol High, hostile inputs and storage races | Static inspection, code edits, bounded corpus/IO checks; keep round-trip and deletion outcomes; owner reviews privacy gates. |
| 016-build-controlled-comparison | BLD-011–013; fixture and shared receipt prerequisites | GPT-6.2 Sol High, marker timing and failure classification | Fixture planning/implementation after approval, ordinal checks and manual operator evidence; owner resolves controlled feasibility. |
| 017-build-ux-package-handoff | BLD-015–017; stable shared and controlled paths or approved contingency | GPT-6.2 Sol Medium, bounded UI and packaging; elevate effort for unresolved shared regression | Targeted edits, accessibility smoke, diff/package review and evidence handoff; owner independently authorizes formal Test. |

## 9.10 Proposed Git and integration strategy

Verify exact approved local/live baseline and clean index before each future work package. A short-lived codex/ feature branch is proposed for isolation of experimental scaffolding and easier diff review, subject to owner preference. The existing solo main workflow has lower overhead after review, but makes experimental work harder to isolate. Do not push experiments or change branch logic without instruction. Future coherent commits might separate shared capture, safe receipts/storage, controlled comparison, and UI/package handoff. Inspect exact staged files, verification and sensitive evidence first. Keep honest failure history, no secrets, real browsing traces or unrelated artifacts. Prefer a reviewed correction commit if a published revision must be fixed; avoid history rewriting. Commit, push and any rollback need authorization at the relevant gate.

## 9.11 Implementation definition of done

Each item requires approved scope, architecture and privacy boundaries preserved, applicable local checks with actual results, record of limitations/failures, reproducible evidence, pinned reviewed dependencies and notices where relevant, coherent diff and human sign-off at required gates. Distinguish code complete, implementation-local verified, formal Stage 04 accepted, Review complete and release approved. No transition can be inferred from a completed backlog row.

## 9.12 Failure handling and fallback strategy

| Detection | Impacted items / MVP | Boundary and immediate action | Owner decision, retest and release consequence |
|---|---|---|---|
| FEAS-001 cannot establish cutoff / defensible completeness | BLD-003/005, MVP-01/04 | Shared. Stop dependent integration and mark incomplete/inconclusive. | Review alternate evidence/design within frozen scope, rerun boundary and sentinel cases. Block distribution. |
| FEAS-002 grant/scope infeasible | BLD-002/003, MVP-05/10 | Shared if consent/scope disclosure fails; comparison-only if only required fixture coverage unavailable. | Approve any material grant redesign; rerun grant/loss and isolation checks. Block affected capability; no automatic broader grants. |
| FEAS-003 unrelated or ambiguous attribution | BLD-004, MVP-02/03/06 | Shared if isolation or ordinary lineage fails. Exclude unresolved events, mark known gap incomplete. | Review unresolved join choices, rerun Chrome attribution and matching counts. Fixture-only known gap blocks pairing. |
| FEAS-004 worker or terminal integrity failure | BLD-005/009, MVP-04/07/10 | Shared. Gate closed, no actual recovery claim. | Record incomplete/error; fix and rerun interruption/reload and stale state. Block shared release. |
| PRIV-001 raw leak or PRIV-003 unauthorized command | BLD-002/004/014/016, MVP-01/02/10 | Shared. Stop collection, quarantine affected artifact/evidence, retain only benign failure summary. | Owner security triage; retest all affected sinks and sender boundaries. Block distribution. |
| FEAS-007/PRIV-004 parser or import unsafe | BLD-007/008/010, MVP-07/08/10 | Shared. Disable affected path, no partial mutation. | Review safe parser/validation and retest hostile corpus plus round trip. Block distribution. |
| INT-002 storage or deletion fails | BLD-005/009, MVP-04/10 | Shared. Do not claim durable success or deletion. | Retest quota, corrupt/partial writes and delete/reload races. Block distribution. |
| PRIV-002 unexpected outbound | BLD-010/015/016, MVP-08/10 | Shared. Halt distribution and identify initiator using safe evidence. | Approve correction, verify all extension contexts during tested operations. Block release. |
| FEAS-005/006 bridge or controlled timing fails | BLD-011/012, MVP-06/09 | Comparison-only if shared cutoffs and attribution remain valid. Suppress diff. | Review scope and method, rerun marker/timing cases. Standalone only per independent shared acceptance and owner approval. |
| E2E-001 oracle or UNIT-005 eligibility fails | BLD-011–013, MVP-06/09 | Comparison unless failure exposes shared counting/privacy. No misleading comparison. | Re-run both pairs and negatives after diagnosis. No weakened oracle or scope. |
| REL-001/002 packaging failure | BLD-017, relevant release scope | Shared package gate. Keep candidate internal. | Verify reviewed bundle/licensing and clean-profile install after correction. Block Ship. |
| Work exceeds Dec 21 | Affected critical chain, all dependent MVP | Record status and evidence, avoid silent cuts. | Owner decides schedule or authorized fallback. Rerun affected gate; no forced release. |

## 9.13 Stage 04 handoff plan

Future Build provides an exact runnable candidate SHA and package/image/digest or reproducible installation steps, approved dependency and license inventory, versioned fixture/schema/protocol IDs and known restrictions. Attach Build-local evidence, FEAS outcomes, unresolved defects, environment requirements and the acceptance/privacy matrices and operator procedure in the [test strategy](test-strategy.md). Include expected results separately from actual results, reproduction instructions and explicit owner approval request. If there is no approved candidate, hand over a no-go record, not a runnable claim. Stage 04 remains a separate authorization and systematic acceptance gate.

## 9.14 Implementation traceability

Each backlog row names its tests and Build-day target. The following reverse indexes cover frozen requirements, decisions, privacy, and major experiments. Ranges are inclusive.

| MVP | Backlog | ADR |
|---|---|---|
| MVP-01 | BLD-002–005, BLD-007, BLD-014, BLD-016–017 | ADR-002–004 |
| MVP-02 | BLD-002–004, BLD-011, BLD-016–017 | ADR-002/003 |
| MVP-03 | BLD-004, BLD-006/007, BLD-011, BLD-016–017 | ADR-003/005 |
| MVP-04 | BLD-005, BLD-007/009, BLD-016–017 | ADR-004/006 |
| MVP-05 | BLD-001–003, BLD-005, BLD-012, BLD-014–017 | ADR-001/002/007 |
| MVP-06 | BLD-006/007, BLD-011–013, BLD-015–017 | ADR-005/007/008 |
| MVP-07 | BLD-005–008, BLD-010/013–017 | ADR-001/005/006/008 |
| MVP-08 | BLD-007/008/010, BLD-015–017 | ADR-006 |
| MVP-09 | BLD-010, BLD-012/013, BLD-015–017 | ADR-007/008 |
| MVP-10 | BLD-001/002/004, BLD-007–010, BLD-014–017 | ADR-003/006 |

| ADR | Primary backlog |
|---|---|
| ADR-001 | BLD-001/002, BLD-014/015, BLD-017 |
| ADR-002 | BLD-002/003, BLD-014/016 |
| ADR-003 | BLD-002/004, BLD-016 |
| ADR-004 | BLD-003/005/007/009 |
| ADR-005 | BLD-001/006/011 |
| ADR-006 | BLD-007–010, BLD-015/017 |
| ADR-007 | BLD-011/012 |
| ADR-008 | BLD-013/015 |

| Threat IDs / invariants | Backlog control and evidence |
|---|---|
| THR-001, THR-002 / INV-01, INV-02 | BLD-002/004/014/016; remove data at ingress, validate commands and safe diagnostics. |
| THR-003, THR-004, THR-005, THR-006, THR-007, THR-009 / INV-03, INV-08 | BLD-003–005, BLD-012/016; exact grants, attribution, boundary and revocation. |
| THR-008, THR-025 / INV-09 | BLD-005/007/009/016; continuity, terminal integrity and quota failure. |
| THR-010, THR-015, THR-016, THR-022, THR-023 / INV-10 | BLD-006/011–013/015/016; exact synthetic labels, scoped cues and honest pairing/claims. |
| THR-011, THR-012, THR-013, THR-014 / INV-06 | BLD-007/008/010/016; bounded parser and inert transfer. |
| THR-017 / INV-02, INV-08 | BLD-014/016; sender role, scope and generations. |
| THR-018, THR-019 / INV-05, INV-07 | BLD-009/010/015/016; explicit saves and race-safe deletion. |
| THR-020, THR-024 / INV-04 | BLD-010/015/016; local-only operation and safe export limits. |
| THR-021 | BLD-001/006/008/016/017; pinned artifact, offline operation and rights/notices. |

| Experiments | Backlog decision point |
|---|---|
| FEAS-001, FEAS-002 | F-05 and F-06. BLD-003 gates shared capture and host permission strategy. |
| FEAS-003 | F-06. BLD-004 gates initial, iframe and redirect lineage. |
| FEAS-004 | F-06. BLD-005 gates recovery, incomplete state and terminal semantics. |
| FEAS-005, FEAS-006 | F-07. BLD-012 gates scoped timing/bridge before pairing. |
| FEAS-007 | F-08. BLD-008 gates strict local parser and transfer. |
| FEAS-008 | F-08. BLD-006 gates PSL/rule and approved local artifacts. |

No orphan MVP or unassigned mandatory backlog exit was identified in planning. The experiment results and implementation acceptance remain unverified.

## 9.15 Outstanding decisions and owner gates

| Decision and status | Evidence needed and decision point | Responsible party, consequence and conservative default |
|---|---|---|
| Browser delivery and permission feasibility open | FEAS-001/002 before BLD-004 | Operator/developer gather evidence; owner decides continue. Delays block shared capture. Unknown becomes incomplete, no broadened grants. |
| Document attribution and continuity open | FEAS-003/004 before BLD-007 | Developer provides matched timelines and gap results; owner evaluates scope. Exclude unresolved events, never assume replay. |
| Fixture bridge open | FEAS-005/006 before BLD-013 | Operator runs manual cues, developer provides bounded observations; owner confirms plan if design changes. Suppress comparison meanwhile. |
| Parser and PSL approval open | FEAS-007/008 before dependency commitment and distribution | Developer reviews candidates and rights; owner approves pinned selection. No unreviewed bundle or external lookup. |
| Toolchain and harness approval open | Environment, lifecycle impact, versions, reproducibility and licenses before BLD-002 | Owner approves proposed tools, developer documents setup. Alternatives require review and may delay experiments. |
| Schedule feasibility open | Real effort and results at Dec 17–21 checkpoints | Owner decides extension/replan/fallback. No weakened criteria and no automatic stage transition. |
| Official competition procedures and cutoff open | Organizer confirmation before any submission decision | Owner verifies, internal target Dec 27 stays separate. Expected Dec 28 cutoff remains unverified. |

Stage 02C planning is owner-approved and awaits independent publication verification and formal closure acknowledgment. Stage 02D / Session 012 and Stage 03 Build require separate authorization.
