# Stage 02D — Integrated plan review

16 December 2026 · Documentation review · Pending independent review and owner approval

## 8.1 Purpose and review status

Reviewed the published baseline `944a872baa0c36fdf88e5b277164035ec5efbbdf` across problem, product, UX, architecture, privacy, test and Build planning. For each boundary, compared the frozen outcome to the user state, accountable component, retained data, verification family and backlog gate. Reconciled inventory counts and effort separately. Findings distinguish documented consistency, explicit limitations, unresolved engineering evidence and owner decisions. This review is original Session 012 documentation work, separate from the owner's future independent review. No tests, feasibility probe, release decision or Build authority follows from it.

Source precedence is the [frozen MVP](../01-understand/mvp-requirements.md), [protocol](../01-understand/consent-methodology.md), [approved 02B specifications](architecture.md), [approved PRD/UX](product-requirements.md), [approved 02C strategies](test-strategy.md), future proposals, then historical material. Wherever an excerpt below compresses an approved rule, use the approved text.

## 8.2 Planning package inventory

| Closed package | Approved inventory and publication | Principal decision and dependency |
|---|---|---|
| 02A | [PRD](product-requirements.md), [18 wireframes](ux-wireframes.md), [Session 009](../../evidence/sessions/009-plan-product-ux.md). Commit `e1748651f8fc93eeee309f55b09109dd217a9fa1`. | QA/web developers, explicit capture, local usable receipt and controlled comparison. Needs browser feasibility and usability evidence. |
| 02B | [Architecture](architecture.md), [schema](receipt-schema.md), [threat model](threat-model.md), [Session 010](../../evidence/sessions/010-plan-architecture-privacy.md). Commit `7781aecc9c1c856ca845df5678bbaeda133b26bc`. | Eight endorsed planning ADRs, local transfer, fail-closed capture/comparison and release gates. F-05–F-08 remain open. |
| 02C | [Test strategy](test-strategy.md), [implementation strategy](implementation-strategy.md), [Session 011](../../evidence/sessions/011-plan-testing-implementation-strategy.md). Commit `944a872baa0c36fdf88e5b277164035ec5efbbdf`. | Risk-first sequence, stage-specific exits, stable scenario IDs and countable workload. Owner formally closed 02C on 16 December 2026 after independent publication verification. 02C-F05–F08 remain open. |

## 8.3 Problem and product consistency

The initial users are manual Chrome QA testers and web developers. Their hypothesized problem is understanding which eligible requests a selected run exhibited, comparing controlled consent choices and sharing understandable local evidence. The three retained participant-reported questionnaire summaries were a small convenience sample. There is evidence of browser inspection experience and one reported interpretation difficulty, but recurring demand, uniqueness and willingness to grant access remain unvalidated. Primary-source competitor review documents workflow overlap. The proposed receipt and comparison directly address the hypothesis without suggesting proof about tracking behavior or compliance. A synthetic demo tests deterministic engineering behavior and does not validate market demand. [Stage 01 discovery](../01-understand/discovery.md) · [Product overview](product-requirements.md#product-overview)

## 8.4 Frozen MVP scope audit

Use the [frozen acceptance table](../01-understand/mvp-requirements.md#acceptance-checks) for the exact conditions. Product references resolve to the [PRD matrix](product-requirements.md#functional-requirements-and-traceability) and [wireframes](ux-wireframes.md). Architecture and schema numbers correspond to [Architecture](architecture.md) and [Receipt schema](receipt-schema.md). Cross-check expected results and evidence in [test §8.7](test-strategy.md#87-frozen-mvp-acceptance-matrix) and [Build §9.14](implementation-strategy.md#914-implementation-traceability). Each row says whether planning covers the outcome and whether runtime was run.

| Exact ID | Concise acceptance coverage | Product/UX | Architecture / schema | Tests | Backlog | Open verification | Planning · runtime |
|---|---|---|---|---|---|---|---|
| MVP-01 | Confirm grants and explicit Start for selected tab. Before/after sentinels count zero · each eligible pre-Stop start counts once · later completion adds zero · repeated Stop leaves receipt unchanged. Uncertain boundary is incomplete. | PRD MVP-01, WF-02/04/07 | §§8.6–8.8 / §§9.3–9.4 | FEAS-001, UNIT-003, INT-001 | BLD-002–005, BLD-007, BLD-014, BLD-016–017 | F-05 | Mapped · Not Run |
| MVP-02 | Simultaneous second tab contributes zero · permitted iframe and redirect hops count once to correct document/tab · unresolved, negative ID, replaced, closed, unrelated events excluded · unexpected navigation or closure ends with incomplete warning where appropriate. | PRD MVP-02, WF-04/05/10 | §8.7 / §9.2 | FEAS-003, UNIT-002, INT-001, E2E-002 | BLD-002–004, BLD-011, BLD-016–017 | F-06 | Mapped · Not Run |
| MVP-03 | Committed top site compared correctly across agreed multi-label/private, case and lookalike cases · unresolved stays unknown · exact synthetic match carries fixture provenance · unmatched never tracker · imported label reported. | PRD MVP-03, WF-08/09/10/16 | §8.10 / §§9.3, 9.9 | FEAS-008, UNIT-001, E2E-003 | BLD-004, BLD-006/007, BLD-011, BLD-016–017 | F-08 | Mapped · Not Run |
| MVP-04 | Normal suspend/wake either returns exact counts and intact gates or marks incomplete on uncertainty. Deliberate uncertain gap never complete. Finalized run remains stopped, including browser restart. | PRD MVP-04, WF-07/10 | §8.11 / §9.4 | FEAS-004, UNIT-003, INT-002 | BLD-005, BLD-007/009, BLD-016–017 | F-06 | Mapped · Not Run |
| MVP-05 | Denial explains missing required scope and blocks arm · revocation ends or marks incomplete and excludes later data · neither comparable · limited standalone identifies observed scope and unknown is explicit. | PRD MVP-05, WF-02/03/10/17 | §8.5 / §§9.3, 9.9–9.10 | FEAS-002, INT-001, E2E-002, UX-001 | BLD-001–003, BLD-005, BLD-012, BLD-014–017 | F-05/06, exact grants and revocation | Mapped · Not Run |
| MVP-06 | Four fresh normal profiles, opposite order, both pairs reproduce exact oracle with zero unexpected/missing/duplicated starts. Blocked host or failed/ambiguous choice incomplete or incomparable · maintain timings and conditions. | PRD MVP-06, WF-05/06/08/16 | §§8.14–8.15 / §§9.10–9.11 | FEAS-005, FEAS-006, INT-004, E2E-001, E2E-002 | BLD-006/007, BLD-011–013, BLD-015–017 | F-05–07, deterministic fixture | Mapped · Not Run |
| MVP-07 | Complete, empty and incomplete states correct · phase counts, relationship, fixture provenance, permission scope and limits visible. Zero differs from unavailable and does not prove absence of tracking · errors safe. | PRD MVP-07, WF-08–10 | §§8.12–8.13 / §§9.3–9.4 | UNIT-004, E2E-003, UX-001 | BLD-005–008, BLD-010/013–017 | F-05/06/08, UI rendering | Mapped · Not Run |
| MVP-08 | Explicit export cross-profile imports locally with exactly allowed data/status preserved. Reject malformed/unsupported/oversized/complex/invalid schema without mutation. No execution, network, silent persistence or upload · successful export meets import contract. | PRD MVP-08, WF-12–15 | §8.12 / §§9.7–9.9 | FEAS-007, UNIT-004, INT-003, PRIV-004, UX-002 | BLD-007/008/010, BLD-015–017 | F-08, local cross-profile transfer | Mapped · Not Run |
| MVP-09 | Eligible opposite choices produce exact domain diff. Reject same choice, duplicate, incomplete, unconfirmed, scope/timing/baseline or other mismatches · show reasons and usable individual receipts without invalid diff. Imported claims remain reported. | PRD MVP-09, WF-15–17 | §8.15 / §§9.9–9.11 | UNIT-005, E2E-001, E2E-002, UX-002 | BLD-010, BLD-012/013, BLD-015–017 | F-07/08, mismatch and provenance | Mapped · Not Run |
| MVP-10 | Zero prohibited URL/path/query/fragment/cookie/header/body/credential/auth markers across runtime messages, stores, logs, receipts and exports. Reduce in callback before handoff. Reject unsafe imports without echo or retention. Zero extension-origin outbound during capture/import/export. Explicit save/delete, no resurrection on reload. | PRD MVP-10, WF-01/11–14/18 | §§8.9, 8.12–8.13 / §§9.2, 9.7–9.9 | UNIT-002, UNIT-006, INT-002, PRIV-001–005, E2E-003 | BLD-001/002/004, BLD-007–010, BLD-014–017 | F-05/06/08, sink/network/delete evidence | Mapped · Not Run |

## 8.5 Out-of-scope audit

The Build strategy confines observation to passive HTTP(S) in one selected run with minimal grants, synthetic fixture-only labels, local receipts and explicit Save/Delete and transfer. No cookie inspection, request-body or header inspection, raw URL retention, automated consent choice, broader browsing history, cloud/sync, Incognito, unverified external tracker dataset, privacy score, PDF report, tracker graph or unapproved visualization is in the approved delivery. Explicitly saved receipts are the user-managed local workflow, distinct from background browsing history. Historical graph, scoring or broader feature ideas are superseded. No new scope identified. [Frozen scope](../01-understand/mvp-requirements.md#owner-approved-scope) · [Master plan](../00-master-plan.md)

## 8.6 UX and workflow consistency

The wireframe numbers and titles below follow the [approved UX inventory](ux-wireframes.md); WF prefixes are the [test index](test-strategy.md#815-ui-accessibility-and-manual-workflow-verification) aliases. State/display behavior was checked against the [PRD state model](product-requirements.md#capture-state-model), architecture §§8.5–8.6 and §§8.12–8.16, and schema §§9.2–9.10.

| Wireframe | Consistency check | Verification |
|---|---|---|
| WF-01 — Idle | Popup Idle, worker remains inactive; scope and saved/import navigation only. | UX-001 |
| WF-02 — Permission preflight | Preflight/Ready reflects exact required and effective grants; worker rechecks at Start. | UX-001 |
| WF-03 — Permission denied or insufficient coverage | Missing grants block controlled Start; limited standalone only with disclosed usable scope. | UX-001 |
| WF-04 — Active standalone capture | Worker-held active run stays bound to selected tab/document through focus changes and popup reopening. | UX-001 |
| WF-05 — Controlled baseline observation | Blank selected tab explicitly starts before navigation; approved first load and readiness map to Baseline. | UX-001 |
| WF-06 — Manual consent choice and post-choice observation | Manual fixture action yields bound choice marker and Post-choice phase; early Stop incomplete. | UX-001 |
| WF-07 — Capture finalization | Worker closes gate before async finalization; repeat Stop is idempotent; safe Error remains possible. | UX-001 |
| WF-08 — Complete receipt | Finalized complete receipt shows phase sums, allowed scope and reported vs observed provenance. | UX-001 |
| WF-09 — Empty receipt | Available observation phase with total zero and empty rows; coverage still visible. | UX-001 |
| WF-10 — Incomplete receipt | Status incomplete with valid reason and possibly null phase; only safe partial data shown. | UX-001 |
| WF-11 — Saved receipt management | Explicit local saves via worker repository; origin remains local metadata. | UX-001 |
| WF-12 — JSON export | Validated v1 local file and caution; export does not save implicitly. | UX-002 |
| WF-13 — JSON import | File chooser invokes strict local validation; imported provenance remains reported; comparison use conditional. | UX-002 |
| WF-14 — Invalid import | Rejected input does not execute, echo unsafe values, or mutate receipts/selection. | UX-002 |
| WF-15 — Awaiting second receipt | Selection holds valid individual arm; pairing only with separately validated second arm. | UX-002 |
| WF-16 — Eligible Accept versus Reject comparison | Approved eligibility, expected 2/2 then 3/2, exact domain diff and clear provenance. | UX-002 |
| WF-17 — Invalid or ineligible comparison | Safe fixed rejection, individual receipts remain usable, no misleading paired difference. | UX-002 |
| WF-18 — Receipt deletion confirmation | Explicit confirmed deletion of app-held record via worker; exported copy remains independent. | UX-002 |

A hard capture/finalization error is a UI outcome, not a serialized receipt. A denied initial grant does not need a v1 receipt with fabricated scope. Zero observed attempts and unavailable phases remain distinct. Both can be represented without changing the approved screens or schema. No unrepresentable mandatory workflow identified.

## 8.7 Architecture consistency

All eight [approved ADRs](architecture.md#817-architecture-decision-records) retain their component boundaries and dependencies. Rationale is summarized from the approved alternatives and trade-offs. Each final cell identifies validation or the blocking/fallback condition.

| ADR | Decision and rationale | Boundary / dependent MVP | Verification and backlog | Open evidence / invalidation |
|---|---|---|---|---|
| ADR-001 Minimal stack and UI | TS, small local bundle, native popup + dedicated page. JS/no-build or framework · retain type boundaries and small UI. | Native popup and dedicated view · MVP-07/08/10 | UX-001, UX-002, REL-001, REL-002 · BLD-001/002/014/015/017 | Confirm UX affordances and safe packaging · use checked JS if simpler. |
| ADR-002 Grants | Exact host opt-ins and passive capture, conditional fixture scripting. Broad grants or activeTab only · prefer explicit bounded visibility. | Permission manager, browser adapters · MVP-02/05/06 | FEAS-002, INT-001, PRIV-005 · BLD-002/003/014/016 | Exact scope and revocation timing · restrict to fixture/known grants or block. |
| ADR-003 Attribution and reduction | Project at ingress then associate by tab epoch/document/parent and unique hop. Tab/frame alone or raw URL joins are unsafe. | Synchronous ingress and lineage/hop mapper · MVP-01/02/03/10 | FEAS-003, UNIT-002, PRIV-001 · BLD-002/004/016 | Initial load, frame/redirect binding · fail closed, no broadened capture. |
| ADR-004 Ordering and recovery | Serial worker authority, immutable terminal record, invalidate uncertain wake. UI owner or production reliance on session replay · reject unsafe assumptions. | Worker reducer, session checkpoint · MVP-01/04/05/06 | FEAS-001, FEAS-004, UNIT-003, INT-002 · BLD-003/005/007/009 | Bound timestamp/delivery uncertainty, reload and races · block unsupported capture mode. |
| ADR-005 Domain and labels | Pinned PSL with private suffixes and exact authored fixture rules. Naive suffixes or broad third-party lists risk errors/rights issues. | PSL relationship and fixture labels · MVP-03/06/07 | FEAS-008, UNIT-001, PRIV-005 · BLD-001/006/011 | Verify parsing, licensing and oracle · change parser only under review. |
| ADR-006 Persistence and transfer | Explicit local create/delete, session working copies, duplicate-aware validation and blob export. Auto-save, permissive parse and downloads permission add risk. | Worker store, parser and file adapters · MVP-07/08/10 | FEAS-007, UNIT-004, UNIT-006, INT-003, PRIV-004 · BLD-007–010/015/017 | Quota, stale writes, strict parsing, inert rendering · block affected distribution if unsafe. |
| ADR-007 Markers | Fixture-only isolated bridge, no additional network events. Network cues risk oracle changes · operator-only timing lacks observed evidence. | Scoped fixture bridge and cue validator · MVP-05/06/09 | FEAS-005, FEAS-006, INT-004, E2E-001 · BLD-011/012 | Missing or untrustworthy marker disables pairing · no methodology change without approval. |
| ADR-008 Eligibility | Strict pair validator before calculation, report origin and coverage. Always diff obscures incompatibility. | Eligibility and pure comparison · MVP-06/07/08/09 | UNIT-005, E2E-001, E2E-002, UX-002 · BLD-013/015 | Check phase and condition parity and mismatch outcomes · preserve individual receipts. |

Passive webRequest relies on destination and, for subresources, initiator access. Chrome's host permissions do not enforce application selected-tab isolation. Distinguish projected event identity from committed document/iframe joins and redirect hops. Raw callback data is reduced synchronously, checkpoint state remains bounded, uncertain worker wake fails incomplete, and session working state and explicit durable records remain separate. The fixture bridge binds scope and sender but needs actual evidence to justify attribution/timing.

## 8.8 Receipt schema consistency

The approved [v1 contract](receipt-schema.md#93-receipt-field-dictionary) covers run UUIDv4, controlled or standalone mode, complete/incomplete and reasons, phase and overall counts, canonical domain/party/rule rows, declared scope, fixture/protocol and timing intervals, observed markers and explicit operator confirmations. Origin and persistence are separate locally. Export transmits no raw browser IDs or timestamps, raw URLs, record handles or original host-match proof. Imported values and classification labels are reported; removal of a local copy does not remove exported files.

Approve only the existing bounds: 64 KiB actual UTF-8 bytes per file, depth 8 counting root container as 1, 4,096 lexical tokens (including punctuation and whole keys/scalars), 128 aggregate rows cumulatively and per-array cap 128, 10,000 total attempts, and 1–16 unique effective hosts. Decoded strings are capped at 253 characters, hosts at DNS label length 63, IDs/versions follow their stricter grammars and 32-character bounds where specified, UUID is 36 characters, positive revisions are bounded at 65,535, and elapsed endpoints are safe integers in 0–300,000 ms. See §§9.3–9.8 for exact field restrictions. The finalizer and exporter use the same structural, semantic and serialized limits as import. Capacity exhaustion yields a bounded valid incomplete result or safe non-exportable error, never truncated complete or an unavailable phase represented as zero. Strict validation precedes state changes. Parser effectiveness remains F-08.

## 8.9 Controlled methodology consistency

PRD, UX 05–06 and 16–17, architecture §§8.14–8.15, schema §§9.10–9.11, test §8.8 and Build BLD-011–013 agree on the approved protocol. Each pair uses fresh unused unsigned-in normal Chrome profiles, matched browser/extension/fixture/settings, conditions and exact effective host scope. Use four profiles total, Accept → Reject then Reject → Accept. Start explicitly in the blank selected tab before navigation. Wait for fixture readiness and choose manually at 10 seconds ±1 second. Pair navigation-to-choice difference ≤1 second, then ten full post-choice seconds. Early Stop makes the arm incomplete, and late Stop does not extend the window. No unmatched interactions, cache, fixture worker or redirect changes to the primary oracle. Export/import locally, validate before diff and record deviations. [Frozen protocol](../01-understand/consent-methodology.md)

| Expected and unmeasured attempts | Accept | Reject |
|---|---:|---:|
| Baseline | 2 | 2 |
| Post-choice | 3 | 2 |
| Total | 5 | 4 |

Baseline is the initial document plus neutral third-party, post-choice is first-party acknowledgement and neutral third-party in both, with one synthetic tracker request in Accept only. Matched baselines, one Accept-only domain, zero Reject-only domains, neutral unclassified. Attempts do not establish delivery, tracking, collection, safety or legal compliance.

## 8.10 Comparison eligibility consistency

Schema §9.10 supplies the ordered rule and reason-code authority, and [test §8.11](test-strategy.md#811-comparison-eligibility-verification) maps mutations and precedence. Applicable validity and runtime acceptance remain unverified.

| Order | Approved reason codes | Review of rule and evidence |
|---|---|---|
| 1 | INVALID_RECEIPT / UNSUPPORTED_VERSION | Validate exact shape, semantics, supported version and rule/domain/revision compatibility first. Invalid imports do not enter state. |
| 2 | DUPLICATE_RUN | Distinct IDs and handles; reject canonical duplicates or conflicting same-ID evidence. |
| 3 | WRONG_MODE / INCOMPLETE | Complete controlled arms required. |
| 4 | CHOICE_MISSING / SAME_CHOICE | Observed, opposite manual choices. |
| 5 | FIXTURE_MISMATCH / PROTOCOL_MISMATCH / PARSER_MISMATCH | Supported compatible fixture/protocol/parser rules. Earlier format rejection takes precedence when applicable. |
| 6 | SCOPE_UNKNOWN / SCOPE_MISMATCH / REQUIRED_HOST_BLOCKED | Exact compatible effective entries and required hosts; never claim provenance authentication. |
| 7 | CONDITION_UNCONFIRMED / ENVIRONMENT_MISMATCH | Matched versions/environment and affirmations, approved interaction path. |
| 8 | MARKER_INVALID / LATE_START / NAVIGATION_MISMATCH | Known ordering, markers, and correct document without unmatched reload. |
| 9 | COVERAGE_GAP | Loss, ambiguous observation-affecting lineage or uncertain continuity bars pairing, with incomplete state where applicable. |
| 10 | EARLY_STOP / TIMING_MISMATCH | Proven full post window and intervals fully within approved tolerances. |
| 11 | BASELINE_MISMATCH / ORACLE_MISMATCH | Canonical matching baseline plus expected phase observations. |

Ineligible pairs show safe reasons and preserve independently usable individual receipts without paired differences. Import cannot authenticate originating grants or repeat the original hostname match. Local established scope, operator affirmations and independently measured evidence are separate from imported claims.

## 8.11 Threat-model consistency

Titles, mitigation and release disposition follow [threat register §10.6](threat-model.md#106-threat-register); verification follows [test §8.12](test-strategy.md#812-privacy-and-security-verification). A = architecture section, S = schema section. Backlog is the proposed component ownership mapping for the solo developer. No threat was found without a component and test reference. Runtime mitigation remains unverified for every entry.

| Exact threat ID and title | Mitigation and design source | Verification and backlog | Residual risk and release gate | Runtime evidence |
|---|---|---|---|---|
| THR-001 Raw URL or sensitive event leakage | Synchronous projection and data minimization, no raw forwarding (INV-01) · A8.9 | PRIV-001 · BLD-002/004/016 | Low if sentinel gates pass · callback remains sensitive · Whole extension | Not Run |
| THR-002 Sensitive debug log or exception | Fixed codes, no stack/URL in UI or production logs, scrub evidence (INV-01/02) · A8.9/8.13 | PRIV-001, PRIV-004 · BLD-002/014/016 | Debug/review hygiene still required · Whole extension | Not Run |
| THR-003 Excessive or misleading grants | Exact requested hosts, display verified effective scope/revocation · inspect manifest (INV-03/08) · A8.5 | FEAS-002, PRIV-005 · BLD-002/003/016 | Chrome grants still browser-level · Whole extension if disclosure/control fails | Not Run |
| THR-004 Unrelated tab contributes attempts | Bind one tab epoch, reject unrelated or removed/replaced tab before reduction (INV-08) · A8.7 | FEAS-003, INT-001 · BLD-003/004/016 | API tab attribution still needs verification · Whole extension | Not Run |
| THR-005 Incorrect document/iframe attribution | Committed lineage, bounded reconciliation and safe exclusion (INV-08/09) · A8.7 | FEAS-003 · BLD-004/016 | Some Chrome events cannot be safely attributed · Whole extension for isolation failure; pair only for fixture-only association gap | Not Run |
| THR-006 Redirect miscount | Verify hop transition and attribution, no completion count (INV-09) · A8.7/8.8 | FEAS-003, UNIT-002 · BLD-004/011 | Partial streams can become incomplete · Whole extension if ordinary receipts miscount without warning | Not Run |
| THR-007 Start/Stop race admits out-of-run event | Serial reducer, generation, explicit cutoff, ambiguous boundaries incomplete (INV-08/09) · A8.8 | FEAS-001, UNIT-003 · BLD-003/005 | Cross-clock and delivery proof required · Whole extension | Not Run |
| THR-008 Worker loss falsely presented complete | Closed-on-wake gate, incomplete recovered active runs, terminal snapshots (INV-09) · A8.11 | FEAS-004 · BLD-005/016 | More incomplete receipts · Whole extension | Not Run |
| THR-009 Permission revocation race | Close on signal, recheck scope, mark unresolved ordering incomplete (INV-03/08/09) · A8.5/8.8 | FEAS-002, INT-004 · BLD-003/005/012 | Undocumented callback timing · Whole extension if controls fail; pair only if exact parity cannot be proven | Not Run |
| THR-010 Spoofed, late or ambiguous fixture marker | Isolated scoped bridge, exact sender/origin/document checks, one marker per phase, conservative clocks (INV-09/10) · A8.14/8.15 | FEAS-005, FEAS-006 · BLD-011/012 | Fixture integrity assumed · cue is not authenticated history · Comparison | Not Run |
| THR-011 Malformed JSON corrupts session | Local strict parse and construct before any receipt creation (INV-05/06) · S9.7 | PRIV-004 · BLD-008/010/016 | Hostile syntax remains common · Whole extension | Not Run |
| THR-012 Oversized/deep file exhausts resources | Shared import/finalizer/export limits, including exact serialized bytes/depth/tokens. Reject invalid output or emit bounded incomplete at capacity (INV-05/06) · S9.7/9.8 | FEAS-007, UNIT-004 · BLD-007/008/010 | Small malformed inputs still require parser review · Whole extension if unbounded | Not Run |
| THR-013 Imported content executes or requests resources | Inert text, exact reconstruction, no URL binding, restrictive packaged CSP (INV-04/06) · A8.13/S9.7 | PRIV-004, PRIV-002 · BLD-008/010/016 | Browser and packaged code trust remain · Whole extension | Not Run |
| THR-014 Prototype-related keys or unsafe merges | Reject decoded duplicate/forbidden keys · allowlist fresh objects and validate again (INV-06) · S9.7 | FEAS-007, PRIV-004 · BLD-008/016 | Tokenizer correctness must be established · Whole extension | Not Run |
| THR-015 Tampered or incompatible comparison condition | Versioned checks, phase bounds, local observed versus imported reported scope, operator confirmations and oracle (INV-10) · S9.9/9.10 | UNIT-005, UX-002 · BLD-013/015 | Plausible forgery and false operator statements remain possible · Comparison | Not Run |
| THR-016 Duplicate receipt treated as independent | Compare distinct identity, canonical duplicate and choices (INV-10) · S9.10 | UNIT-005 · BLD-013/015 | No authenticity guarantee for a forged new ID · Comparison | Not Run |
| THR-017 Unauthorized extension message | Strict schemas, expected sender and role, document binding, command handle (INV-02/08) · A8.13 | PRIV-003 · BLD-014/016 | Vulnerable packaged code could bypass authority · Whole extension | Not Run |
| THR-018 Stale write restores deleted record | One writer, serialized remove/read-back, create-only saves, stale handle invalidation (INV-07) · A8.12 | UNIT-006, INT-002 · BLD-009/015 | Storage API timing remains unverified · Whole extension | Not Run |
| THR-019 Unsaved receipt silently persists | Session-only working copies, separate explicit Save, inspect local store (INV-05) · A8.12 | INT-002, INT-003 · BLD-009/010 | Session copies exist until bounded lifetime · Whole extension | Not Run |
| THR-020 Unintended extension outbound traffic | No network code, local CSP/packaging, inert renderer, no sync/uploads (INV-04) · A8.9/8.13 | PRIV-002, PRIV-005 · BLD-010/015/016 | Verify extension requests separately from fixture traffic · Whole extension | Not Run |
| THR-021 Dependency supply-chain or licensing issue | Pin exact artifact, provenance/notice review, inspect packaged local code, no external tracker data · A8.2/8.17 | FEAS-007, FEAS-008, PRIV-005, REL-001 · BLD-001/006/008/016/017 | Upstream and tooling maintenance remain · Whole extension for unsafe/unlicensed bundle | Not Run |
| THR-022 Synthetic label suggests real-world tracker detection | Exact-host fixture rule at reduction · unclassified fallback and relationship separation. Validate imported rule/domain/revision compatibility and label as reported · do not replay or claim authenticated host match (INV-01/10) · A8.10/S9.9 | UNIT-001, UX-001 · BLD-006/011/015 | Receipt readers can overinterpret a label · Block affected classification or misleading release | Not Run |
| THR-023 Privacy/legal conclusion from observed data | Show bounded attempts, coverage, completeness and limitations (INV-09/10) · A8.13/S9.11 | UX-001, UX-002 · BLD-013/015 | Recipients may remove context · Block misleading surface | Not Run |
| THR-024 Sanitized export discloses browsing context | Minimize v1, explain residual context and external copies, explicit export (INV-04/05) · S9.8 | INT-003, UX-002 · BLD-010/015 | Local recipient and OS handling out of scope · Whole extension for prohibited leakage; intended bounded sensitivity disclosed | Not Run |
| THR-025 Quota, corruption or partial write | Bounds, validate checkpoints, awaited single writer, fail closed and no automatic eviction (INV-07/09) · A8.11/8.12 | FEAS-004, UNIT-006, INT-002 · BLD-005/009/016 | No API transaction/atomicity guarantee assumed · Block affected persistence or capture release | Not Run |

## 8.12 Privacy invariant consistency

[Threat invariants](threat-model.md#105-privacy-invariants) supply the governing meanings, with product boundaries in the PRD and planned controls in the architecture/schema. The [test matrix](test-strategy.md#812-privacy-and-security-verification) and [backlog control map](implementation-strategy.md#914-implementation-traceability) cover every row. A = architecture, S = schema. No conflicting allowance for prohibited data was found.

| Exact invariant | Approved meaning and boundary | Control and verification | Consequence / runtime |
|---|---|---|---|
| INV-01 | Parse the URL only for the minimum approved projection. Retain no raw URLs, paths, queries, fragments, credentials or auth markers. Never inspect or retain cookie contents, request/response headers or request/response bodies. Verify synthetic sentinels absent from every sink. | A8.9/S9.2 · PRIV-001, UNIT-002 | Block whole extension. · Not Run |
| INV-02 | No sensitive browser fields in messages, logs or errors. Exact types, safe enums, no raw exception echo. Verify unauthorized and malformed input paths and inspect diagnostics. | A8.9/8.13/S9.7 · PRIV-001, PRIV-003, PRIV-004 | Block whole extension. · Not Run |
| INV-03 | Exact verified scope, disclosure of browser grants and independent tab filtering · removal closes gate. Validate overlapping grants, deny/revoke and safe cutoff. | A8.5/S9.9 · FEAS-002, PRIV-005 | Block if scope or disclosure cannot be enforced. · Not Run |
| INV-04 | No extension outbound connections during capture, import and export, or automatic upload/sync. Package local code, CSP and no URL binding. Trace extension contexts. | A8.13/S9.7–9.8 · PRIV-002, PRIV-004 | Block whole extension. · Not Run |
| INV-05 | No silent receipt persistence. Explicit Save only. Explicit export with warning and local-only file. Inspect local/session behavior and reload. | A8.12/S9.8 · INT-002, INT-003 | Block if local data lifecycle is unsafe. · Not Run |
| INV-06 | No rejected import mutation or execution. Bounded parser, strict rules, fresh construction and only inert rendering. Verify negative payloads, state and outbound invariance. | S9.7 · FEAS-007, PRIV-004 | Block whole extension. · Not Run |
| INV-07 | No restoration of deleted saved records. Serializable worker commands, remove/read-back, invalidated handles and no stale writes. Verify overlap and reload. | A8.12 · UNIT-006, INT-002 | Block whole extension. · Not Run |
| INV-08 | Explicit Start/Stop and selected-run isolation with generation, epochs and lineage. Verify sentinels, other tabs and late ordering. | A8.6–8.9/S9.2 · FEAS-001–003, PRIV-003 | Block whole extension. · Not Run |
| INV-09 | Never finalize complete after uncertain continuity or relevant attribution/cutoff gap. Visible failure and immutable terminal state. Verify worker stop/start, clocks and marker ambiguity. | A8.8/8.11/S9.4 · FEAS-004, FEAS-006, INT-002 | Block shared capture if false completeness is possible. · Not Run |
| INV-10 | No paired diff on invalid inputs, distinct reporting of observed and imported conditions, no conclusions beyond declared coverage. Verify negative eligibility classes and expected oracle. | A8.15/S9.9–9.11 · UNIT-005, E2E-001, E2E-002, UX-002 | Block misleading comparison · independent receipt only if safe. · Not Run |

## 8.13 Test strategy completeness

[Eight FEAS experiments](test-strategy.md#86-critical-feasibility-experiments) cover cutoff/scope, lineage/continuity, bridge/timing and local parser/PSL. The [22-family registry](test-strategy.md#89-unit-and-component-verification) covers deterministic logic, real Chrome integration, E2E, privacy, UX and candidate/release inspection. Cross-checked positive/negative workflows, depth/byte/token boundaries, unsafe imports, denial and revocation, ambiguity and suspend/wake, timers, leakage and outbound-origin attribution, sender authorization, deletion races, offline operation, accessibility and package install. Evidence is reduced and synthetic, with pass, fail, blocked and inconclusive outcomes. No parent ID changed. Future variants use `<parent-test-id>-V<zero-padded-sequence>`, with attempt IDs separate. All 30 experiment/family records are **Not Run**. Formal Stage 04 acceptance and later gates are distinct from Build checks.

## 8.14 Implementation strategy completeness

Checked all 17 [backlog rows and Build-local exits](implementation-strategy.md#95-implementation-backlog), responsible component, dependencies, evidence and stop conditions. All dependency edges resolve and the graph is acyclic. Independently summing min/max estimates gives **40–82 person-hours**. The five day allocations sum to the same totals and split each item once, with first feasibility already included. Parallelizable tasks do not reduce solo effort. The [Build readiness schedule](build-readiness.md#913-build-capacity-and-schedule-assessment) quantifies the risk. Candidate readiness is conditional on shared gates and separately approved tools and capacity.

## 8.15 Cross-document consistency register

These are the actual observations from this review. Protected documents were left unchanged. The planning register assigns follow-up decision points and does not alter approved implementation or acceptance contracts.

| Finding | Sources and observation | Type/severity and affected area | Disposition and owner approval | Plan closure / Build / release impact |
|---|---|---|---|---|
| PLAN-CONS-001 | Frozen MVP-01 requires counting eligible pre-Stop attempts once. Architecture §8.8 closes admission on Stop and permits only previously reduced work to drain. A genuinely pre-Stop occurrence delivered afterward creates an incomplete result unless the proof gate rules out a gap. Test §8.6 FEAS-001 investigates the envelope. | Known engineering uncertainty, critical shared capture. | Establish cutoff and admissible delivery evidence in authorized FEAS-001. Escalate if platform behavior cannot meet the frozen contract. Owner decides continuation or separately approves a revised design. | Carry into Build, no Plan defect. Blocks dependent shared capture if inconclusive and blocks distribution on shared failure. |
| PLAN-CONS-002 | Build §§9.3 and 9.5 gate completion of BLD-015 on BLD-013, but §9.8 allocates receipt/UI slices of BLD-015 before controlled comparison can finish. §9.4 already calls for incremental stable contracts. | Schedule interpretation, medium, BLD-013/015. | Treat early time only as independently ready receipt/transfer/UI work; full integrated exit remains gated. Owner reviews this sequencing and chooses a schedule contingency if the dependency slips. | No protected change needed for Plan closure. Comparison view completion remains blocked until eligible. |
| PLAN-CONS-003 | Schema §§9.5 and 9.10 define one supported v1 and ordered validation, while Test §8.11 includes revision mismatch and coverage-specific reasons. Some malformed or incomplete examples are rejected earlier under the approved order. | Explicit test reachability constraint, medium, MVP-08/09. | Record earliest applicable rejection. Use validated inputs where later reason cases can genuinely be reached. If a later branch cannot be exercised in the supported runtime, document applicability or seek owner approval for a protected change. | No Plan blocker; don't invent accepted revisions. Invalid paired output or unclear reasons still fails affected verification. |
| PLAN-CONS-004 | Approved workload is 40–82 h. The owner confirmed 8 focused h/day on Dec 17–21, or 40 h, covering only the lower estimate. | High schedule risk. | Review daily checkpoints and escalate before dependent work if capacity or proof falls short. Reserve, contingency and any date changes require separate owner approval. | No Plan blocker or delivery commitment. All release gates still apply. |

No material protected-specification contradiction required a rewrite. PLAN-CONS-001 remains unresolved. PLAN-CONS-002 and PLAN-CONS-003 retain the dependency and ordered validation restrictions above. PLAN-CONS-004 records confirmed capacity with delivery risk still open.

Independent ChatGPT artifact review returned **Conditional Pass** on 16 December 2026. The review checked export and original prompt size and hash and inspected the actual documents and tracked-change inventory. It did not independently reproduce every semantic assertion, earlier link and protected-blob checks, all local byte comparisons, a fresh remote query or runtime feasibility. The owner approved the reviewed documents subject to four bounded documentation findings and authorized one documentation commit and ordinary push after static checks. Independent publication verification, owner acknowledgment and formal closure remain pending.

| Finding | Severity | Disposition |
|---|---|---|
| 02D-F01 | High | Addressed in documentation. Confirmed 40 h capacity, high risk, no delivery commitment and an unapproved reserve recommendation. See [capacity](build-readiness.md#913-build-capacity-and-schedule-assessment). |
| 02D-F02 | Medium | Addressed in documentation. Original and export settings confirmed by participant. Current continuation actual settings remain unrecorded. See [model usage](../../evidence/model-usage.md). |
| 02D-F03 | Medium | Addressed in documentation. Proposed decision-only checkpoint and explicit intermediate approval before bounded probe work. See [Session 013 proposal](build-readiness.md#911-proposed-session-013-authorization-boundary). |
| 02D-F04 | Medium | Addressed in documentation. Conditional Pass, review limitations, bounded approval and separate closure gates recorded. See [closure checklist](closure.md#109-stage-02-closure-checklist). |
| 02D-F05 | Critical | Open. 02B F-05 / 02C-F05. Prove capture admission, cutoff, delayed-delivery completeness and exactly-once eligible attempt accounting in FEAS-001. Fail closed on uncertainty. |
| 02D-F06 | Critical | Open. 02B F-06 / 02C-F06. Prove selected-tab attribution, document lineage, redirect handling and worker continuity/recovery. Uncertain results remain incomplete or blocked. |
| 02D-F07 | High | Open. 02B F-07 / 02C-F07. Prove marker integrity, timing, zero additional eligible attempts and controlled eligibility. Suppress comparison when proof fails. |
| 02D-F08 | High | Open. 02B F-08 / 02C-F08. Verify bounded duplicate-aware parsing, safe transfer, PSL behavior, exact artifacts, pinning and licensing. Shared proof is required for release. |
| 02D-F09 | High | Open. Official eligibility, submission format, procedures and cutoff require verification and an owner decision. The internal target and expected cutoff remain distinct. |

## 8.16 Lifecycle and competition alignment

Understand retains bounded problem evidence and source limitations. Plan now specifies product/UX, architecture/privacy, verification and Build gates. Build must produce an evidenced candidate, Test executes formal acceptance, Review assesses engineering and security, Document records user and measurement limitations, Ship performs independent package/release checks, and Automate is separate later work. The [contest checklist](../CONTEST_REQUIREMENTS.md) records public repository and meaningful history, AGENTS.md, Codex Evidence Pack with capability and model history, and eventual live URL or runnable release as reported deliverables. A release is absent.

Recorded judging weights are Lifecycle Coverage and Depth 30, Codex Capability Use and Fit 25, Model and Reasoning-Effort Discipline 20, Working Result and Engineering Craft 15, and Problem Worth Solving 10. These are working information from earlier documentation, not newly verified rules or scores. Official eligibility, submission process, accepted release format and the possible 28 December cutoff remain unverified. Workshop information does not establish contest eligibility.

## 8.17 Integrated planning verdict

**Integrated planning owner-approved after Conditional Pass, subject to bounded finalization and independent publication verification. Formal Plan closure remains pending.** The specifications cover the approved scope, with the explicit limitations above. The project can request authorization for a narrowly scoped feasibility investigation. The investigation remains unauthorized and dependent implementation awaits shared evidence and decisions. Runtime acceptance and release readiness are not established. See [Build readiness](build-readiness.md) and the [proposed closure](closure.md).
