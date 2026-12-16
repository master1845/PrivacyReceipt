# Stage 02C — Test strategy

16 December 2026 · Owner-approved planning specification · Documentation only

## 8.1 Purpose and verification status

Operationalize the [frozen acceptance checks](../01-understand/mvp-requirements.md#acceptance-checks), [approved consent protocol](../01-understand/consent-methodology.md), [PRD](product-requirements.md), [wireframes](ux-wireframes.md), [architecture](architecture.md), [receipt contract](receipt-schema.md) and [threat model](threat-model.md). The design is traceable and all proposed tests and experiments are **Not Run**. Build-local verification may inform implementation after approval. Separately authorized Stage 04 owns systematic acceptance and regression. Review assesses security, accessibility and evidence. Ship repeats clean-profile verification on the actual package. No runtime acceptance, implementation or browser experiment exists from Session 011.

## 8.2 Test objectives and quality attributes

Mandatory objectives are zero out-of-scope, duplicate or post-cutoff counts; verifiable document and hop lineage; exact agreed PSL and synthetic labels; fail-closed continuity and grants; exact controlled fixture counts; immutable valid receipts; exact allowed-data transfer; invalid comparison suppression; zero prohibited leakage and extension-origin outbound connections in tested operations; explicit local writes and deletion that survives reload. Verify visible states, reproducible environment/package identity, and usable keyboard/accessibility affordances. Measure offline paths on a controlled local fixture with external access absent. Automation breadth, faster runtime and visual polish are desirable improvements only after the shared gates.

## 8.3 Verification layers

Each stage requires separate owner authorization. Proposed tools are provisional and require approval before installation or use.

| Layer | Purpose, component and environment | Proposed tooling and evidence | Execution stage and limitation |
|---|---|---|---|
| Static source and manifest | Boundary, grants and package review offline | Git/source inspection; permission and dependency inventory | Build/Test/Review; source inspection cannot establish runtime isolation |
| Pure functions | Domain/classification, reducer, projection, validation, diff, synthetic input without Chrome | Built-in Node test runner candidate; input/expected/actual table | Build/Test; simulated inputs do not establish real event order |
| Component integration | Checkpoint, persistence, schema and IO boundaries under injected conditions | Deterministic adapters and fixed fixtures; state snapshots | Build/Test; storage faults injected here are not proof of Chrome behavior |
| Chrome integration | Events, grants, worker lifecycle, UI and store behavior in target Chrome | Manual first; limited approved Puppeteer or Playwright harness, recorder of reduced events | Build/Test; debugger attachment can change worker behavior, repeat relevant cases manually |
| Controlled fixture and manual | Counterbalanced profiles and approved journeys | Human-operated normal Chrome, sanitized receipts and condition checklist | Formal Stage 04; fixture results do not establish live-site behavior |
| Privacy/security | Data sinks, sender boundaries and outbound observations | Offline source review plus local targeted trace; sanitized counts | Build smoke, Test and Review; recorder evidence must establish attribution and coverage |
| Accessibility/usability | Keyboard/focus/announcements, state and limitation comprehension | Manual keyboard and platform screen reader, contrast review | Test/Review; a checklist does not establish universal accessibility |
| Packaging/release | Bundle contents and reproducible load | Local packager and clean normal Chrome, package identity and smoke results | Build-local preparation, Test/Review and Ship repeat; rehearsal packages are not released |

## 8.4 Test environment and reproducibility

Record Chrome version/channel and OS/version, extension revision/commit and package digest, fixture/protocol/parser/PSL and dependency revisions, harness version, safe effective scope and session date/time zone. Observe versions and granted scope where APIs or package evidence can establish them. Have the operator confirm fresh unused unsigned-in normal profiles (exclude incognito), matching starting page/device/locale, network, cookie/cache and other extension state and relevant site-access settings. Mark unavailable conditions unknown; an imported receipt reports originating conditions and cannot prove them. Use an evidence-local environment label and fixture identifiers. Avoid real browser identifiers, account names, profile paths, precise browsing timestamps, device fingerprints and raw browsing/traffic data.

## 8.5 Stable test identification and test-case format

IDs FEAS, UNIT, INT, E2E, PRIV, UX and REL name experiment or test families. Expand each semicolon-separated input or named variant as a separate result within that ID. Variants use the referenced setup, compare the stated outcome and record the discriminating evidence. **Each row and variant is Not Run.** P0 gates dependent implementation or release, P1 protects formal acceptance, P2 improves process only. Define outcome **Fail** whenever the row's expected criterion is contradicted, **Blocked** for missing prerequisites and **Inconclusive** when proof is inadequate. Consequence **B** blocks affected shared acceptance/release, **C** blocks comparison with fallback conditions in §8.19. A row with both follows the affected boundary. Tests UNIT/INT/PRIV are P0 where a shared safety gate applies; E2E/UX/REL are P1 unless they expose such a blocker. Browser capture proofs require real Chrome; unit mocks establish only deterministic code behavior.

### Stable variant identity (02C-F04)

Use <parent-test-id>-V<zero-padded-sequence> for variants assigned during separately authorized Build or Test. For example, FEAS-001-V01, UNIT-004-V01 and UNIT-004-V02 illustrate the convention only. Keep parent IDs unchanged. Give each assigned scenario a stable variant ID that survives retries. Use a separate attempt identifier or timestamp for each execution and link failures or retries to prior attempts. Do not assign an executable inventory or record runtime outcomes during this continuation.

| Record field | Illustrative placeholder |
|---|---|
| Parent and stable variant | UNIT-004 / UNIT-004-V01 |
| Scenario, preconditions and input | Synthetic validation boundary case; candidate and payload reference to be supplied |
| Expected and actual outcomes | Expected result per approved family; actual unrecorded |
| Execution status and evidence | Not Run; no execution evidence |
| Attempt, failure or retry reference | Unassigned; keep attempt IDs separate from variant identity |

## 8.6 Critical feasibility experiments

Future Build estimates are person-hours for bounded first investigations, not guarantees. All observations use synthetic profiles. Keep only reduced IDs/counters/status and bounded relative times. Prohibit raw URLs, event payloads, cookies, headers, bodies, credentials, profile paths and unredacted dumps in retained evidence. Repetitions diagnose variance and do not convert empirical silence into a universal delivery guarantee.

### FEAS-001 — Capture admission and delivery

- **Assumption and refs** · F-05. MVP-01/04 · INV-08/09 · THR-007.
- **Controlled setup and instrumentation** · Known grants, synthetic scheduled attempts, versioned Chrome. Use sanitized relative ordering markers, cutoff bounds and before/after counts from the fixture and worker; correlate occurrence, arrival and reducer admission separately.
- **Procedure** · Inject distinct before-Start, post-Start, pre-Stop and after-Stop sentinels; reorder delivery around both boundaries; repeat and overlap Stop/Start commands; deliver request completion late. Compare valid interval alignment and deliberate uncertainty, including controlled window end.
- **Pass, failure and ambiguity** · Outside-boundary sentinels contribute zero; every eligible pre-Stop attempt counts once, later completions add zero, repeated or racing Stop preserves one terminal result. Require defensible delivery/cutoff evidence before complete; an overlapping uncertainty interval or unexplained missing event is incomplete/inconclusive. Quiet queues or delays never prove completeness. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Baseline and deliberately delayed order, three proposed repeats each; 2–5 h, depends on FEAS-002 grants; retain sanitized ordering and uncertainty summaries. Decide shared capture viability. A shared failure blocks both modes. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-002 — Permission feasibility

- **Assumption and refs** · F-05/F-06. MVP-02/05/10 · INV-03/08 · THR-003/009.
- **Controlled setup and instrumentation** · Synthetic first/third-party hosts and sandboxed normal Chrome, with exact known host grants. Observe Chrome effective scope and reduced grant/capture transitions.
- **Procedure** · Exercise destination-only, initiator-only, both, denied required grant, broader or overlapping grant, restricted surface and mid-run revocation. Compare Chrome grants with selected-tab filtering across two tabs.
- **Pass, failure and ambiguity** · Only allowed scope contributes; missing grant explains the missing arm; scope ambiguity prevents pairing; revoke closes or invalidates the run and admits zero later unauthorized events. A bounded standalone run discloses observed scope. Unknown effective scope is not complete coverage. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Repeat grant/revocation and change-order variants three times; 1–3 h, shell and approved permission model first. Retain sanitized scope/state pairs. Decide whether exact grants are viable; a shared scope or disclosure failure blocks release. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-003 — Initial navigation, frames and hops

- **Assumption and refs** · F-06. MVP-02/03/06 · INV-08/09 · THR-004–006.
- **Controlled setup and instrumentation** · Matched selected/unrelated synthetic tabs and controlled navigations; fixture event IDs and transient document lineage mapped to locally generated, evidence-safe aliases only.
- **Procedure** · Start in blank tab; associate initial request before commit. Exercise simultaneous unrelated activity, same/cross-origin frames, reused frame ID, document and parent correlation, unordered streams, redirect hops, duplicate callbacks, completion/error callbacks, invalid or negative tab ID, closure, replacement and unexpected navigation.
- **Pass, failure and ambiguity** · Initial eligible request is counted once after unique commit; permitted frames and each attributable hop count once; duplicate/end signals add zero; unrelated, closed, replaced or unresolved events add zero. Known observation-affecting ambiguity or unexpected selected-tab lifecycle change yields incomplete where applicable. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Compare normal and out-of-order/lifecycle variants in three proposed repeats; 2–5 h after FEAS-002; retain expected/observed sanitized attempt and lineage table. Decide whether shared attribution and the initial fixture path are viable. Shared isolation or lineage failure blocks release. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-004 — Worker and checkpoint continuity

- **Assumption and refs** · F-06. MVP-01/04/07/10 · INV-07/09 · THR-008/025.
- **Controlled setup and instrumentation** · One bounded synthetic run, forced interruption controls plus a normal uninstrumented lifecycle; observe state transitions and checkpoint generation aliases only.
- **Procedure** · Test suspend/wake before and between eligible events, deliberate loss, stale/corrupt/partial checkpoints, quota failure, Stop overlap and browser restart; reopen the view and retry stale commands.
- **Pass, failure and ambiguity** · Counts and state stay intact only with established continuity; the approved default for recovered active state with uncertain continuity is incomplete. Unknown gap can never produce complete. Terminal state is immutable and browser restart never silently resumes. Fail closed on unusable state. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Three proposed repeats with and without debugger attachment; 2–5 h after FEAS-001/003 shape and authorized controls. Keep redacted lifecycle and checkpoint/status summaries. Decide recovery feasibility; false completeness or incorrect shared state blocks release. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-005 — Fixture bridge identity and effect

- **Assumption and refs** · F-07. MVP-05/06/09 · INV-08–10 · THR-009/010.
- **Controlled setup and instrumentation** · Only approved fixture host, conditional scripting, clean normal profiles. Compare fixture request lists with/without the bridge; retain reduced marker decisions.
- **Procedure** · Check registration/injection ordering, document and sender binding; attempt cues from wrong sender/document, replay, duplicate, conflicting, late and page-controlled cues. Manually choose each option. Revoke access during an arm.
- **Pass, failure and ambiguity** · Approved cues only are accepted, recorded with scoped provenance. Invalid/ambiguous cues and scope loss make the arm incomparable. Zero extra eligible attempts from the bridge. Isolation does not authenticate arbitrary DOM content. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Three proposed runs per valid route and targeted negatives; 2–4 h after FEAS-002/003. Retain reduced marker decisions and attempt deltas. Decide whether conditional bridge is usable. A bridge-only failure blocks comparison. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-006 — Controlled timing

- **Assumption and refs** · F-07. MVP-01/06/09 · INV-09/10 · THR-007/010/015.
- **Controlled setup and instrumentation** · FEAS-001/005 working, matched fixture and profiles. Use same-context duration and validated relative clock-bound evidence only.
- **Procedure** · Run manually timed arms near each approved boundary and beyond. Check early Stop, late Stop, marker latency, intervals spanning tolerance and pair navigation-to-choice skew. Exercise a post-deadline sentinel.
- **Pass, failure and ambiguity** · Readiness-to-choice interval wholly within 9–11 s, navigation-to-choice pair difference ≤1 s, full 10 s post window; early Stop incomplete and later starts excluded even if Stop is late. Unknown ordering or excessive latency suppresses the pair. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Three proposed repetitions of valid and ambiguous timings, separate from formal four-profile oracle; 2–4 h. Record bounds, safe reasons and window counts. Decide controlled path. Shared cutoff failures block both modes. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-007 — Bounded strict parsing and round trip

- **Assumption and refs** · F-08. MVP-07/08/10 · INV-01/04–06 · THR-011–014/021.
- **Controlled setup and instrumentation** · Candidate parser reviewed offline, synthetic boundary fixtures only, no production dependency assumed. Record result codes and before/after state summaries.
- **Procedure** · Apply §8.10, including escape-equivalent duplicate keys, resource bounds, semantic consistency, inert rendering and exact canonical UTF-8 round trip. Exercise exhaustion of active aggregation and finalization capacity. Review candidate provenance and license.
- **Pass, failure and ambiguity** · Compatible data round-trips unchanged. Invalid input/output fails without state mutation, execution, network, grant or unsafe echo. No false completeness or silent truncation. Accept a candidate only when bounds and licensing can be verified. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Repeat each corpus variant deterministically and rerun after artifact changes; 2–4 h independent of Chrome capture, with a later browser rendering check. Retain sanitized corpus manifest and results. Failure blocks affected transfer and shared safety gates. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

### FEAS-008 — Local PSL and synthetic rules

- **Assumption and refs** · F-08. MVP-03/06/07/10 · INV-01/10 · THR-021/022.
- **Controlled setup and instrumentation** · Candidate pinned parser and PSL dataset, documented fixture rules and local offline harness; review package, data, versions, notices and distribution terms.
- **Procedure** · Apply multi-label, private suffix, IDN, case, IP, localhost, unresolved, unsupported and lookalike cases. Exercise exact synthetic host, unrelated subdomain and unmatched inputs. Check bundle requires zero remote dependency/data fetches.
- **Pass, failure and ambiguity** · Approved canonical relationships match table; unresolved/nonregistrable remain unknown; only intended fixture host earns the synthetic rule; unmatched neutral rows stay unclassified. Candidate must have pinned, locally packaged and license-compatible artifacts with notices. A contradictory observation is Fail. Missing or ambiguous evidence is Inconclusive, with the dependent decision blocked.
- **Repetition, dependencies and decision** · Repeat table for every candidate/version; 1–3 h independent of Chrome gates. Retain expected/actual rows and license inventory. If no compliant candidate, block affected packaging/classification and seek owner decision. Stage 03 implementation-local only after approval, followed by distinct Stage 04 verification. P0 · Not Run.

## 8.7 Frozen MVP acceptance matrix

The exact criteria remain authoritative in the [original acceptance table](../01-understand/mvp-requirements.md#acceptance-checks). The measurable checks below retain each acceptance condition. Evidence identifiers refer to the test-family registry in this document. All entries are **Not Run** and Stage 04 owns formal acceptance, with Build-local checks as indicated by each family.

| ID | Observable acceptance conditions | Tests and required evidence | Approved architecture/schema; invariants/threat; failure gate |
|---|---|---|---|
| MVP-01 | Confirm grants and explicit Start for selected tab. Before/after sentinels count zero; each eligible pre-Stop start counts once; later completion adds zero; repeated Stop leaves receipt unchanged. Uncertain boundary is incomplete. | FEAS-001, UNIT-003, INT-001; ordered actions and count snapshots | §8.6–8.8 / §§9.3–9.4; INV-08/09, THR-007; B |
| MVP-02 | Simultaneous second tab contributes zero; permitted iframe and redirect hops count once to correct document/tab; unresolved, negative ID, replaced, closed, unrelated events excluded; unexpected navigation or closure ends with incomplete warning where appropriate. | FEAS-003, UNIT-002, INT-001, E2E-002; matched sanitized routing/count evidence | §8.7 / §9.2; INV-08/09, THR-004–006; B or C for fixture-only gaps |
| MVP-03 | Committed top site compared correctly across agreed multi-label/private, case and lookalike cases; unresolved stays unknown; exact synthetic match carries fixture provenance; unmatched never tracker; imported label reported. | FEAS-008, UNIT-001, E2E-003; expected/actual relation, label and source table | §8.10 / §§9.3,9.9; INV-01/10, THR-021/022; B |
| MVP-04 | Normal suspend/wake either returns exact counts and intact gates or marks incomplete on uncertainty. Deliberate uncertain gap never complete. Finalized run remains stopped, including browser restart. | FEAS-004, UNIT-003, INT-002; lifecycle, sentinels and final status | §8.11 / §9.4; INV-09, THR-008/025; B |
| MVP-05 | Denial explains missing required scope and blocks arm; revocation ends or marks incomplete and excludes later data; neither comparable; limited standalone identifies observed scope and unknown is explicit. | FEAS-002, INT-001, E2E-002, UX-001; effective grants, snapshots and results | §8.5 / §§9.3,9.9–9.10; INV-03/08, THR-003/009; B or C by scope |
| MVP-06 | Four fresh normal profiles, opposite order, both pairs reproduce exact oracle with zero unexpected/missing/duplicated starts. Blocked host or failed/ambiguous choice incomplete or incomparable; maintain timings and conditions. | FEAS-005, FEAS-006, INT-004, E2E-001, E2E-002; fixture/version, receipts and negative runs | §§8.14–8.15 / §§9.3,9.10–9.11; INV-09/10, THR-010/015; C |
| MVP-07 | Complete, empty and incomplete states correct; phase counts, relationship, fixture provenance, permission scope and limits visible. Zero differs from unavailable and does not prove absence of tracking; errors safe. | UNIT-004, E2E-003, UX-001; three sanitized receipt views and status assertions | §§8.12–8.13 / §§9.3–9.4; INV-01/09, THR-022/023; B |
| MVP-08 | Explicit export cross-profile imports locally with exactly allowed data/status preserved. Reject malformed/unsupported/oversized/complex/invalid schema without mutation. No execution, network, silent persistence or upload; successful export meets import contract. | FEAS-007, UNIT-004, INT-003, PRIV-004, UX-002; sanitized JSON and positive/negative outcomes | §8.12 / §§9.7–9.9; INV-04–06, THR-011–014/024; B |
| MVP-09 | Eligible opposite choices produce exact domain diff. Reject same choice, duplicate, incomplete, unconfirmed, scope/timing/baseline or other mismatches; show reasons and usable individual receipts without invalid diff. Imported claims remain reported. | UNIT-005, E2E-001, E2E-002, UX-002; valid pair and one case per invalidity class | §8.15 / §§9.9–9.11; INV-10, THR-015/016; C |
| MVP-10 | Zero prohibited URL/path/query/fragment/cookie/header/body/credential/auth markers across runtime messages, stores, logs, receipts and exports. Reduce in callback before handoff. Reject unsafe imports without echo or retention. Zero extension-origin outbound during capture/import/export. Explicit save/delete, no resurrection on reload. | UNIT-002, UNIT-006, INT-002, PRIV-001–005, E2E-003; per-sink results, network provenance, deletion/reload proof | §§8.9,8.12–8.13 / §§9.2,9.7–9.9; INV-01–08, THR-001/002/017–021/024/025; B |

## 8.8 Controlled fixture and consent experiment plan

Use the approved versioned reserved synthetic hosts and protocol. Expected, **unmeasured**: baseline 2/2 (first-party document plus neutral third-party); post-choice 3/2 (first-party acknowledgement plus neutral third-party in both, one Accept-only synthetic tracker request); total 5/4. Matched baseline, zero Reject-only domains, neutral unclassified. The primary fixture has no redirects, no service worker, no cache or extra assets that obscure the oracle. Redirects are separate. Fixture URL stays out of receipts.

Future E2E-001 procedure: prepare four fresh unused unsigned-in **normal** Chrome profiles with matched conditions (§8.4). In each, use a blank selected tab and confirm exact effective fixture host grants. Start explicitly **before** navigation. Navigate to the fixture and wait for readiness. Manually choose after **10 seconds**, within **±1 second** from readiness; paired navigation-to-choice intervals differ by **at most 1 second**, with bounded uncertainty fully inside the contract. Observe **10 seconds after choice** with no extra interaction by default, then Stop explicitly. Early Stop is incomplete and late Stop excludes post-deadline attempts. Export and import between the two profiles in each pair, compare baselines and post-choice separately, retain safe receipts and outcome. Pair 1 is Accept then Reject. Pair 2 is Reject then Accept. Record every attempt, deviation and failed arm; repeat a failed load or banner case in a fresh profile. Live-site observations are descriptive.

E2E-002 variants: blocked required host → incomplete or incomparable; unavailable readiness or missing/conflicting choice → incomparable; early Stop → incomplete; unexpected navigation or revoke → incomplete or incomparable with no later unauthorized events; unrelated-tab activity → zero inclusion; duplicate event → one per proven hop or incomplete on unsafe deduplication; worker gap → incomplete; baseline mismatch → no diff. Preserve individual usable receipts. Keep the reason and expected versus observed outcome for each.

## 8.9 Unit and component verification

The registry supplies stable references for unit, integration, E2E, privacy, UX and release work. Keep normalization, projection, event/hop deduplication, generation reducer, aggregation, phase accounting, finalization, semantic validation, eligibility and diff callable with synthetic values and no Chrome imports. Exercise actual storage, lifecycle and export at browser boundaries separately. Early pure verification is useful while Chrome feasibility remains unresolved, subject to authorization.

| ID | Objective | Refs | Preconditions and procedure | Expected measurable pass / failure | Layer, stage, evidence and consequence |
|---|---|---|---|---|---|
| UNIT-001 | Domain and labels | MVP-03/07 · ADR-005 · THR-022 | Use committed top-site and domain table from FEAS-008; normalize and classify each row plus an incompatible imported rule. | All agreed same/different/unknown and exact rule cases match expected, no unmatched synthetic label. | Node candidate, Build/Test · domain assertion table · B |
| UNIT-002 | Reduction, attribution and hop logic | MVP-01/02/10 · ADR-003 · INV-01/08 | Feed synthetic adapter events for unrelated, malformed and safe candidates, duplicate starts, frame lineage ambiguity and redirect chains. | Reduced values carry only allowed fields; stable exclusion reasons; one count per eligible unique hop, no completion/error increments. | Pure reducer, Build/Test · projected-key and count deltas · B |
| UNIT-003 | Coordinator and phase accounting | MVP-01/04/06/07 · ADR-004 · INV-09 | Replay generations, repeated/concurrent commands, invalid transitions, invalid clocks, post-deadline late events and zero vs unavailable phase. | Stale commands leave state unchanged; phase totals equal role-specific eligible starts; incomplete cannot become complete without approved evidence; Stop idempotent. | Pure reducer, Build/Test · transition traces · B |
| UNIT-004 | Schema plus finalization bounds | MVP-07/08/10 · ADR-006 · INV-05/06 | Use five examples, semantic mutations and bound cases in §8.10; finalize candidate then validate exact serialized bytes and import. | Allowed data/status identical after round trip; invalid or exhausted output is bounded incomplete or safe error. No truncation into complete. | Pure validation, Build/Test · case results and size/depth/token metrics · B |
| UNIT-005 | Pair eligibility and diff | MVP-06/09 · ADR-008 · INV-10 | Mutate one field at a time per §8.11, then combine invalid conditions and compare an eligible fixture pair. | Documented ordered rejection codes, no invalid diff; equal baselines, phase totals and deterministic sorted difference; then verify per-phase shared/Accept-only/Reject-only set arithmetic on a non-oracle pure calculation input only. | Pure eligibility/calculator, Build/Test · ordered verdict and result assertions · C |
| UNIT-006 | Write ordering and deletion guard | MVP-04/10 · ADR-004/006 · THR-018/025 | Use simulated storage adapter with reordered results and quota/failure injection; save, delete, resolve stale write, reload. | No stale write resurrects a record, no false success, valid surviving data intact, state remains stopped after terminalization. | Component with fake storage, Build/Test · ordering and safe states · B |
| INT-001 | Chrome admission and watch scope | MVP-01/02/05 · ADR-002/003 · INV-08 | Re-run FEAS-001–003 on integrated candidate in selected tab and simultaneous synthetic second tab. | Zero before/after/unrelated increments, no duplicate hops, selected lineage verified, permission-limited states match. | Chrome, Build/Test · sanitized browser/fixture replay summary · B |
| INT-002 | Lifecycle and storage integrity | MVP-04/07/10 · ADR-004/006 · INV-05/07/09 | Apply FEAS-004 with integrated save/delete and reopening; corrupt a checkpoint and saved record separately. | No silent persistence or resume, uncertain runs incomplete or error, terminal record immutable, deleted record absent after reload. | Chrome, Build/Test · lifecycle plus store summary · B |
| INT-003 | Explicit local transfer | MVP-08/09/10 · ADR-006 · INV-04–06 | Export from one synthetic profile; import into another. Repeat after invalid and unsupported file selection and canceled operations. | Allowed data/status preserved exactly, extension does not implicitly save or request grants; invalid input leaves all prior state identical. | Chrome, Build/Test · allowlisted export fingerprints and state comparison · B |
| INT-004 | Control bridge integrated | MVP-05/06/09 · ADR-007 · THR-009/010 | Run FEAS-005–006 against candidate with bridge document, sender, timing and scope variants. | Exactly one valid cue and choice per arm, zero bridge-attributed eligible requests, unsafe or missing evidence blocks pairing. | Chrome, Build/Test · phase and marker summary · C |
| E2E-001 | Formal controlled oracle | MVP-01/02/06–09 · ADR-007/008 · INV-10 | Run §8.8 in two counterbalanced pairs across four fresh profiles on the candidate, export/import each pair and compare. | Accept 2/3/5; Reject 2/2/4 for both pairs, no missing/extra/duplicates, exact domain diff and truthful provenance. | Chrome manual, Stage 04 · four sanitized receipts, pair outcomes and condition checklist · C |
| E2E-002 | Controlled invalidity scenarios | MVP-02/04–06/09 · ADR-007/008 · INV-09/10 | Run separate blocked host, missing cue, missing/conflicting choice, early Stop, unexpected navigation, revoke, unrelated-tab activity, duplicate events, worker gap and baseline mismatch scenarios. | §8.8 expected exclusions/status for each; no invalid diff. Isolation-only distractors contribute zero; duplicates are counted once or leave affected run incomplete when evidence is uncertain. | Chrome manual, Stage 04 · negative matrix and safe reasons · C or B for shared failure |
| E2E-003 | Standalone user journey | MVP-01/03/05/07/08/10 · ADR-001/006 | In fresh normal profile, perform limited-scope complete, empty and interrupted captures; reopen, save, export and delete. | Visible coverage and correct states, explicit storage only, local transfer, deletion survives reload, no unsupported claims. | Chrome manual, Stage 04 · sanitized views and lifecycle · B |
| PRIV-001 | Prohibited-data sinks | MVP-03/08/10 · INV-01/02 · THR-001/002 | Use invented sentinels per §8.12 and inspect ingress, messages, UI, stores, errors, logs, receipt and file outputs. | Zero prohibited markers beyond authorized transient projection; no raw debug or error output. | Source/Chrome, Build smoke/Test/Review · per-sink marker-count table · B |
| PRIV-002 | Network and offline operation | MVP-08/10 · INV-04 · THR-013/020/024 | Attribute connections to extension contexts during capture/import/export; confirm observer with fixture positive control and offline paths. | Zero extension-initiated outbound requests; non-extension traffic identified separately; unsafe file cannot trigger a resource. | Chrome plus bundle inspection, Test/Review · sanitized origin-attribution counts · B |
| PRIV-003 | Sender and command boundaries | MVP-01/02/10 · INV-02/08 · THR-017 | In synthetic harness request operations from approved view, unexpected sender, wrong document and stale/invalid generation handles. | Only allowed sender/role and live handle produce intended effects; all invalid requests preserve state and return safe reasons. | Component/Chrome, Build/Test · command outcome matrix · B |
| PRIV-004 | Untrusted file and inert view | MVP-08/10 · INV-04–06 · THR-011–014 | Apply hostile corpus in §8.10 and observe renderer, storage, selection, grants and network around each attempt. | No invalid payload executes, makes requests, changes grants/state, persists or leaks into an error. Valid data rendered inertly. | Chrome, Test/Review · cases and sanitized before/after outcomes · B |
| PRIV-005 | Manifest, dependencies and distributable | MVP-05/08/10 · ADR-001/002/005/006 · THR-003/021 | Inspect future manifest, CSP, package and dependency inventory against approved grants and local bundle boundaries. | No unjustified permission, remote code, ambient grant broadening or header/body capture; versions, rights and notices traceable. | Static and clean install, Build/Test/Review · manifest/notice checklist · B |
| UX-001 | Capture and receipt wireframes | MVP-01/05/07 · ADR-001 · THR-023 | Walk wireframes 01–11 using approved states and manual checklist §8.15. | All mapped states reachable with correct transition, focus, status, scope and truthful labels, including reopen and recovery. | Manual Chrome, Build smoke/Test/Review · checklist and sanitized screens · B when core state or scope misleading |
| UX-002 | Transfer, comparison and deletion wireframes | MVP-07–10 · ADR-001/006/008 · THR-015/018/023/024 | Walk wireframes 12–18 plus invalid imports and errors; check keyboard and labeled confirmation. | Explicit actions, safe errors, visible imported provenance, no invalid diff and no deleted record after confirmation/reload. | Manual Chrome, Test/Review · checklist and sanitized screens · B or C by impacted gate |
| REL-001 | Package repeatability and inventory | MVP-05/08/10 · ADR-001/006 · THR-021 | On pinned toolchain, package same approved revision twice and inspect contents/manifest/notices and build identity. | Reproducible content manifest and hashes for packaged payload, or explicitly explain approved archive metadata differences; no debug, test or sensitive artifacts. | Build-local/Test/Review, Ship repeat · inventory and checksums · B |
| REL-002 | Clean-profile release smoke | MVP-01/05–10 · ADR-001/006/008 · INV-04/10 | Install reviewed package in fresh normal Chrome; exercise approved scope, standalone and eligible comparison if approved, IO and deletion. | Correct identity, controls and scope in packaged release, no unresolved blocker, results linked to formal Test/Review evidence. | Manual Chrome, Ship · install steps and smoke results · B/C by scope |

## 8.10 Receipt schema and hostile import verification

FEAS-007, UNIT-004, INT-003 and PRIV-004 use [v1 field and wire contracts](receipt-schema.md#93-receipt-field-dictionary). For each applicable bound exercise below/at/above: **64 KiB UTF-8, depth 8** counting root object as 1, **4,096 lexical tokens** counting structural punctuation and each whole scalar/name once, **128 cumulative aggregate rows, 10,000 total attempts, 16 effective hosts**. Also check string grammars/size, host 253 chars and label 63, identifier/version bounds, positive revision ≤65,535, interval endpoints 0–300,000 ms, safe integers and allowed nulls, individual row sizes/counts and collection rules per §§9.3–9.8. Resource gates can exercise syntactically valid but semantically invalid boundary payloads. At/below limits permits further validation; accept only if the entire schema passes. If exact semantic boundaries are unreachable, show the reason and still test the resource cutoff. Round trip all five approved examples plus a valid bounded near-limit case.

| Input class | Required observed outcome |
|---|---|
| Broken JSON, invalid UTF-8, duplicate keys at any depth including decoded-equivalent names, prototype-related keys | Reject early with safe category, no partial object or unsafe echo. |
| Oversized bytes/depth/tokens/arrays/strings, unsupported version, unrecognized members, invalid enum/type | Reject via approved bound or structure/version gate and preserve state. |
| Negative, fractional, unsafe numbers, duplicate rows/hosts, inconsistent rollups, invalid status/reason/phase/timing | Reject impossible semantics. Preserve genuine empty vs unavailable in valid cases. |
| HTML/script-like strings, URL-like or credential-like values, unsupported labels or provenance, invalid fixture metadata | Reject fields outside allowlist, display only inert approved values, no execution/network or state mutation. |
| Inconsistent required scope or comparison conditions | Reject malformed claims; structurally valid but incompatible claims remain reported and cannot pair. No permission request. |
| Capacity exhaustion or invalid export serialization | Bounded valid incomplete or safe non-exportable error, no truncation to complete, no mutation or successful file claim. Every success validates exact UTF-8 bytes against same-version import and re-imports unchanged. |

For every rejection compare receipt, saved-state, selection, grant and network observations before/after. No implicit save, retained hostile payload or output replay. See §8.12 for UI and network checks.

## 8.11 Comparison eligibility verification

UNIT-005 exercises the [ordered contract](receipt-schema.md#910-comparison-eligibility-contract) with base valid arms, one mutation per code, then combined faults to verify deterministic order. E2E-002 verifies the corresponding reachable browser failures. When an earlier gate also applies, assert its precedence rather than forcing late-stage reason codes. For every invalid pair suppress the paired difference and retain usable individual receipts and safe reasons.

| Order / approved codes | Scenario and expected outcome |
|---|---|
| 1 INVALID_RECEIPT / UNSUPPORTED_VERSION | Broken structure, unsupported version or inconsistent rule/provenance; rejected before pairing. |
| 2 DUPLICATE_RUN | Same ID/handle, conflicting same ID or canonical duplicate; no pair. |
| 3 WRONG_MODE / INCOMPLETE | Standalone or incomplete controlled receipt; no pair. |
| 4 CHOICE_MISSING / SAME_CHOICE | Missing observed choice or identical choices; no pair. |
| 5 FIXTURE_MISMATCH / PROTOCOL_MISMATCH / PARSER_MISMATCH | Otherwise interpretable mismatch in identity/revision; reject at the applicable revision gate. |
| 6 SCOPE_UNKNOWN / SCOPE_MISMATCH / REQUIRED_HOST_BLOCKED | Unknown, incompatible or missing host scope; no pair, imported scopes remain reported. |
| 7 CONDITION_UNCONFIRMED / ENVIRONMENT_MISMATCH | Missing affirmation, version/settings or interaction mismatch; no pair. |
| 8 MARKER_INVALID / LATE_START / NAVIGATION_MISMATCH | Missing or ambiguous markers, Start after navigation or unmatched reload; no pair. |
| 9 COVERAGE_GAP | Revocation, attribution ambiguity or uncertain worker continuity; no pair, incomplete where applicable. |
| 10 EARLY_STOP / TIMING_MISMATCH | Early Stop or exceeding/overlapping timing bounds; no pair. Late Stop cannot extend the window. |
| 11 BASELINE_MISMATCH / ORACLE_MISMATCH | Unequal baseline, missing/excess/duplicate eligible activity; no pair. |

E2E-001 checks the valid fixture diff, including zero Reject-only domains, phase-separated counts, reported import provenance and neutral unclassified rows. UNIT-005 handles a Reject-only row as a pure set-calculation example outside eligibility, to preserve the actual oracle. Verify stable ordering and shared/Accept-only/Reject-only sets separately from count changes.

## 8.12 Privacy and security verification

Synthetic probes only, with invented non-secret tokens unique by category: full URL, path, query, fragment, cookie, request/response headers and bodies, credentials, auth markers and other prohibited browser fields. Where data is not exposed by the approved APIs, inspect the subscription/options and boundary; never add privileged instrumentation merely to read it. Inspect messages, session/local storage, receipt objects, JSON, UI, errors, diagnostics and package. Retain per-sink match counts and sanitized examples only. Use minimum transient instrumentation and discard temporary trace artifacts. Network proof combines source/package inspection with attributable extension-context observation over capture/import/export, an expected fixture traffic positive control and browser background separation. A blind or ambiguous trace is Inconclusive; absence of a visible fetch call is insufficient.

| Invariant / boundary | Scenario, method and expected outcome | Evidence / residual risk / gate |
|---|---|---|
| INV-01 ingress/reducer | PRIV-001, UNIT-002; synthetic field probes never reach a prohibited sink. | Sink scan; transient callback remains sensitive; B |
| INV-02 messaging/diagnostics | PRIV-001, PRIV-003, PRIV-004; malformed inputs and unauthorized roles leave only safe diagnostics and no effects. | Codes/counts; debug builds require care; B |
| INV-03 grants | FEAS-002, PRIV-005; exact effective scope disclosed, deny/revoke closes or invalidates run. | Grant/state table; Chrome delivery limits; B |
| INV-04 connections | PRIV-002, PRIV-004; zero extension outbound; no upload/sync. | Attributed counts; unobserved contexts invalidate proof; B |
| INV-05 persistence | INT-002, INT-003; working state session-only, explicit local actions. | Store snapshots; sanitized exports remain sensitive; B |
| INV-06 file/renderer | FEAS-007, PRIV-004; invalid inputs do not execute, mutate or request resources. | Per-case assertions; parser review pending; B |
| INV-07 delete/store | UNIT-006, INT-002; delete, stale writes and reload do not restore. | Store counts/transitions; browser error ordering pending; B |
| INV-08 run admission | FEAS-001–003, PRIV-003; no data outside explicit selected run. | Sentinel/role outcomes; cutoff evidence pending; B |
| INV-09 integrity | FEAS-004, FEAS-006, INT-002; uncertainty never complete and terminal state immutable. | Lifecycle summaries; worker/event guarantees unproven; B/C by scope |
| INV-10 pair/UI | UNIT-005, E2E-001, E2E-002, UX-002; correct verdict, claims labeled, no invalid diff. | Pair outcomes and rendered evidence; source claims unauthenticated; C |

| Threat / boundary | Test and scenario → expected result | Retained evidence / residual risk / gate |
|---|---|---|
| THR-001 ingress B2/B3 | PRIV-001; raw URL probes → no downstream hits | Sink table; callback risk; B |
| THR-002 diagnostics B3/B4 | PRIV-001, PRIV-004; forced errors → safe enums | Redacted codes; debug risk; B |
| THR-003 permissions B1/B2 | FEAS-002, PRIV-005; overlapping/denied grant → no silent broadening | Scope snapshot; browser-wide grant caveat; B |
| THR-004 selected tab B2/B3 | FEAS-003, INT-001; unrelated simultaneous traffic → zero counts | Two-tab totals; target Chrome required; B |
| THR-005 document/iframe B2/B3 | FEAS-003; reused frame/ambiguous initial load → correct lineage or safe exclusion | Lineage summary; missing associations; B or C for fixture-only gap |
| THR-006 redirect B2/B3 | FEAS-003, UNIT-002; redirect/duplicate/end callbacks → one per eligible hop | Hop counts; incomplete streams; B |
| THR-007 races B2/B4 | FEAS-001, UNIT-003; racing commands and callbacks → immutable cutoff | Sanitized order; delivery uncertainty; B |
| THR-008 interruption B5 | FEAS-004; deliberate loss → incomplete without resume | Lifecycle; uncertainty remains possible; B |
| THR-009 revoke B2/B5 | FEAS-002, INT-004; in-flight revoke → no later eligible admission | Scope and cutoff; callback timing; B/C by scope |
| THR-010 fixture cues B9 | FEAS-005, FEAS-006; replay/wrong document → no valid pair | Marker decisions; DOM controlled by page; C |
| THR-011 syntax B6 | PRIV-004; malformed JSON → reject with state unchanged | Input class/state; hostile syntax; B |
| THR-012 resource bounds B6 | FEAS-007, UNIT-004; bounds/capacity → reject or valid incomplete | Bounds and safe status; tokenizer risk; B |
| THR-013 execution B7 | PRIV-004, PRIV-002; script-like input → inert, zero outbound | Execution and network counts; browser trust; B |
| THR-014 unsafe merging B6/B7 | FEAS-007, PRIV-004; escaped duplicates/forbidden keys → reject | Case outcomes; tokenizer correctness; B |
| THR-015 claims B6/B9 | UNIT-005, UX-002; incompatible imported conditions → suppress diff, label reported | Verdict and view; plausible forgery remains; C |
| THR-016 duplicate runs B7 | UNIT-005; same run/handle → reject | Verdict; forged identity not authenticated; C |
| THR-017 commands B4/B9 | PRIV-003; unauthorized role or stale handle → no operation | Safe command outcomes; trusted bundle assumed; B |
| THR-018 stale writes B5 | UNIT-006, INT-002; delete then delayed Save → no restoration | Absence after reload; browser store risk; B |
| THR-019 silent retention B5/B6 | INT-002, INT-003; unsaved/imported candidate → no local record | Session/local counts; bounded session footprint; B |
| THR-020 outbound B2/B7/B8 | PRIV-002, PRIV-005; capture/import/export → zero extension-origin requests | Attributable counts; blind observation unresolved; B |
| THR-021 supply chain B3/B7 | FEAS-007, FEAS-008, PRIV-005, REL-001; bundle/rights review → pin only compliant local assets | Inventory/notices; upstream maintenance; B |
| THR-022 misleading labels B3/B7 | UNIT-001, UX-001; lookalikes, neutral and imported labels → correct qualified provenance | Domain table/screens; readers may overinterpret; block misleading classification |
| THR-023 misleading conclusions B7/B8 | UX-001, UX-002; empty, partial and fixture states → clear coverage and no legal/tracking claims | Copy review; downstream context may be lost; block misleading surface |
| THR-024 external file B8 | INT-003, UX-002; explicit export → minimal file and sharing warning | Safe file inspection; recipients control their copy; B for prohibited leakage |
| THR-025 storage failure B5 | FEAS-004, UNIT-006, INT-002; quota/corruption/partial writes → safe error or incomplete | Transition/store summaries; platform atomicity unproven; B for affected function |

## 8.13 Permissions and manifest verification

FEAS-002 and PRIV-005 inspect the eventual MV3 bundle and actual normal Chrome grants: passive webRequest, initiator and destination access, exact optional scope, denial and revocation, overlaps and restricted surfaces, independent selected-tab filtering, and conditional fixture-only scripting. Check that request body/header options, remote code and unjustified or silently broadened grants are absent. Do not broaden permissions to fix a failing test; record the owner decision needed. Current session creates no manifest.

## 8.14 Storage and lifecycle verification

FEAS-004, UNIT-006 and INT-002 exercise session-only working state versus explicit durable Save, recoverable session reopening and no continuation after browser restart, access boundaries, stale generation, terminal immutability and quota/corrupt/partial write outcomes. Concurrent Save/Delete and stale responses must not resurrect a deleted record. Recheck after popup reopen and browser restart. No reliance on undocumented transactions or event replay.

## 8.15 UI, accessibility and manual workflow verification

Use the [approved wireframes](ux-wireframes.md). Manual checklist: verify keyboard-only path, visible focus, accessible names, status/error announcement, clear recovery text, readable contrast, responsive popup and extension page at constrained width, observed versus reported labels, correct limitations, and no false legal/tracking conclusions. Walk permission → capture → finalize → receipt → transfer → comparison → delete with explicit actions. Retain sanitized views and remarks, never real profile screens.

| Wireframe | Required observable scenario and test |
|---|---|
| WF-01 — Idle | Capture off, Start path and limitation accessible; UX-001 |
| WF-02 — Permission preflight | Exact scope visible; ready only after verified grant; UX-001 |
| WF-03 — Permission denied or insufficient coverage | Clear denial, controlled block and disclosed limited alternative; UX-001 |
| WF-04 — Active standalone capture | Active state, selected scope and Stop; reopen preserves current state; UX-001 |
| WF-05 — Controlled baseline observation | Readiness and baseline cue bound to arm; UX-001 |
| WF-06 — Manual consent choice and post-choice observation | Manual input only, phase progress and safe missing cue message; UX-001 |
| WF-07 — Capture finalization | Stop pending then single terminal state; safe error recovery; UX-001 |
| WF-08 — Complete receipt | Correct scope, phase totals and provenance; UX-001 |
| WF-09 — Empty receipt | Visible zero and limits, no absence-of-tracking claim; UX-001 |
| WF-10 — Incomplete receipt | Explicit incomplete status, unavailable phases and safe reasons; UX-001 |
| WF-11 — Saved receipt management | Explicit Save, durable result, current state after reopening; UX-001 |
| WF-12 — JSON export | Sharing limitation, explicit export and safe cancel/error; UX-002 |
| WF-13 — JSON import | Local explicit file selection, reported origin and no implicit save; UX-002 |
| WF-14 — Invalid import | Comprehensible safe error and no state change; UX-002 |
| WF-15 — Awaiting second receipt | Individual receipt accessible, no premature diff; UX-002 |
| WF-16 — Eligible Accept versus Reject comparison | Expected phase diff, visible provenance and coverage; UX-002 |
| WF-17 — Invalid or ineligible comparison | Reason visible; no diff; usable individual receipts; UX-002 |
| WF-18 — Receipt deletion confirmation | Explicit confirmation/cancel, stale handles invalidated, no restoration; UX-002 |

## 8.16 Regression and test execution strategy

On authorized Build, pin environment and run shared feasibility first. Run pure checks per change, then impacted components, Chrome smoke and approved integrated fixture rehearsals. Stage 04 performs full applicable acceptance and regression against a fixed candidate, including each negative family. After a fix retest failing and adjacent cases, and rerun shared critical paths for boundary changes. Keep every failure, flake and retry with cause/environment. A later success does not erase flakiness; a critical result is Pass only with complete, repeatable expected evidence on the approved candidate. Ambiguous and blocked results stay open.

## 8.17 Defect severity and triage

| Severity | Example and priority | Gate, retest and owner escalation |
|---|---|---|
| Critical shared | Raw leak, cross-tab counts, false completeness | Stop affected work and distribution, notify owner; rerun affected plus shared privacy/ordering suite. |
| High | Required transfer breaks or invalid comparison appears | Prioritize before affected acceptance/release, rerun workflow and negatives; owner if scope/date or fallback decision needed. |
| Medium | Recoverable scope error or accessible navigation regression | Triage before Review, rerun affected journeys; escalate if approved behavior or release gate is affected. |
| Low | Cosmetic issue with no measurement or usability impact | Record and retest targeted fix; owner only if it changes approved scope or gate. |

Severity labels never override approved blockers.

## 8.18 Evidence and result recording

Use a blank common record for each execution or variant: ID · candidate SHA/package · environment ID and revisions · date/time zone · preconditions · reproduce steps · expected · actual · outcome (Not Run/Pass/Fail/Blocked/Inconclusive) · sanitized evidence refs · limitations · retest status · actual tool/model provenance where applicable. Add the following blank fields for each record type:

| Blank template type | Additional fields |
|---|---|
| Feasibility | Assumption, uncertainty envelope, repetitions, owner decision |
| Failed test or defect | First failure, severity, gate, suspected cause vs verified cause, fix SHA, retry history |
| Controlled arm | Pair/order/choice, observed vs operator vs imported conditions, marker/window proof, scope, baseline/post counts, safe receipt reference |
| Counterbalanced pair | Arm IDs, timing parity, phase diffs, invalid reasons, companion reversed pair, protocol deviations |
| Privacy check | Synthetic categories, sink coverage, origin attribution/positive control, observed matches, residual blind spots |
| Release smoke | Package hash, installation identity, fresh environment, applicable scope, prior Test/Review links |

Retain sanitized output, not raw observability dumps. Competition evidence links requirements, actual tools/effort, failed attempts, findings and owner decisions. This supports lifecycle coverage, capability fit, model discipline, engineering craft and the consent-transparency problem interpretation. A working result requires later actual evidence.

## 8.19 Acceptance and release gates

| Gate | Required decision and evidence |
|---|---|
| Feasibility continuation | Shared grants, capture cutoff/accounting, attribution, continuity/privacy assumptions defensibly supported before dependent work. Ambiguity blocks advancement or requires a separately approved safe path. |
| Build completion | Reviewable approved-scope candidate, applicable implementation-local checks, known defects and reproducible Stage 04 handoff, or explicit owner no-go. |
| Stage 04 acceptance | Every applicable frozen condition supported by current candidate evidence, including fully eligible pairs for controlled acceptance. Failed/blocked/inconclusive requirements remain open. |
| Review readiness | Evidence and defect history complete, scope/privacy findings traceable, unresolved critical items surfaced. |
| Ship readiness | Separate approval, accepted Test/Review gates, clean package and environment smoke. Shared leaks, isolation/attribution, cutoffs, false completeness, unsafe import or commands, outbound traffic, and persistence/deletion failures block release. |
| Controlled comparison | Marker integrity, timing, required fixture coverage, matching conditions, eligibility and deterministic acceptance must hold. Any unresolved issue in these gates blocks comparison. |
| Standalone consideration | Only a genuinely comparison-specific failure can qualify, after independent applicable shared safeguards and frozen tests pass, limitations are clear, and the owner separately approves. No fallback for shared safety faults. |

## 8.20 Test strategy traceability and open decisions

MVP index is §8.7, threat and invariant indexes §8.12, full wireframe index §8.15, and F-05 through F-08 experiments §8.6. All proposed checks remain Not Run.

| ADR | Verification references |
|---|---|
| ADR-001 | UX-001, UX-002, REL-001, REL-002 |
| ADR-002 | FEAS-002, INT-001, PRIV-005 |
| ADR-003 | FEAS-003, UNIT-002, PRIV-001 |
| ADR-004 | FEAS-001, FEAS-004, UNIT-003, INT-002 |
| ADR-005 | FEAS-008, UNIT-001, PRIV-005 |
| ADR-006 | FEAS-007, UNIT-004, UNIT-006, INT-003, PRIV-004 |
| ADR-007 | FEAS-005, FEAS-006, INT-004, E2E-001 |
| ADR-008 | UNIT-005, E2E-001, E2E-002, UX-002 |

The following 02C findings and their corresponding 02B F-05 through F-08 obligations remain unresolved:

- **02C-F05** · FEAS-001/002 retain shared cutoff and grant proof. Repetition, quiet queues and absence of observed errors do not establish guaranteed delivery.
- **02C-F06** · FEAS-003/004 retain attribution and continuity checks, including the normal Chrome worker lifecycle.
- **02C-F07** · FEAS-005/006 retain controlled marker and timing proof. Controlled-only failure blocks comparison; independent shared verification and separate approval remain prerequisites for any standalone fallback.
- **02C-F08** · FEAS-007/008 retain parser, PSL and licensing checks. No dependency has been selected or tested.

Open owner decisions include harness, parser/PSL and toolchain approval, sufficiency of evidence at shared and controlled gates, and whether to propose separately validated standalone fallback. Stage 04 receives a fixed package/commit, environment and fixture revisions, results, defects, evidence references, regression plan and approved acceptance matrix after Build closure and explicit authorization. See the [implementation strategy](implementation-strategy.md).

### Targeted authoritative research

Accessed 16 December 2026. [Chrome end-to-end testing guidance](https://developer.chrome.com/docs/extensions/how-to/test/end-to-end-testing) describes loading a built extension and warns that attaching a debugger can prevent normal worker termination in some tools. Plan manual normal-profile and explicit lifecycle checks alongside a provisional harness. Target Chrome and harness behavior remain unverified. [Node Test runner](https://nodejs.org/api/test.html) documents a built-in runner for isolated deterministic tests. Consider it after version/toolchain approval. Its behavior does not validate Chrome adapters. Capture API constraints remain as documented in the [approved architecture source ledger](architecture.md#source-ledger).
