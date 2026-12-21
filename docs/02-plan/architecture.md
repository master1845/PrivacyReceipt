# Stage 02B — Architecture and privacy design

15 December 2026 · Owner-approved planning specification · Documentation only

## 8.1 Architecture objectives and constraints

Support the [ten frozen MVP checks](../01-understand/mvp-requirements.md#acceptance-checks), [approved comparison protocol](../01-understand/consent-methodology.md), [PRD](product-requirements.md), and [18 approved wireframes](ux-wireframes.md). Observe Chrome-exposed HTTP(S) attempts inside one explicit selected-tab run, reduce data at ingress, and keep work in the browser profile. Preserve usable standalone receipts when only pairing fails. Incomplete, empty, invalid and unavailable remain distinct. Section 8.18 maps architectural responsibilities to the frozen checks.

The owner authorized design work. Component, permission, persistence and clock choices below are approved planning decisions subject to their documented verification dependencies. Source-supported API behavior is distinct from assumptions about event delivery on the target build. No runtime behavior is established. The historical plan contains broader features superseded by the frozen scope. The proposed fixture bridge would need an explicit permission and timing decision before implementation. No PRD or methodology change is proposed.

## 8.2 Technology stack proposal

| Technology | Options and recommendation | Cost, privacy, packaging and licensing |
|---|---|---|
| Language and build | Prefer small TypeScript modules and a lightweight local bundle for worker, UI and isolated fixture bridge. Plain JavaScript modules with checked annotations are the fallback. | Narrow protocol types help distinguish raw, reduced and persisted data. Build only local scripts. No remote code or secrets in build inputs. Candidate TypeScript and bundler package, license, notices, source maps and reproducibility require review before pinning. A handwritten no-build extension is simpler to package but makes dependency assembly and boundary checks more manual. |
| UI | Native HTML forms, tables and minimal DOM modules over a framework. | No framework payload or additional license chain. Render validated text with native DOM text nodes. Use packaged styles and scripts. Keyboard behavior and focus remain explicit obligations. |
| Registrable-domain library | Prefer pinned local tldts with private suffixes enabled. Alternatives include a smaller audited PSL parser or maintaining a PSL parser in-house. | No DNS lookups or update requests. Bundle only needed parser and data. Review the MIT package and separately MPL-2.0 PSL input, exact snapshot, notices and redistribution requirements. Keep parser/PSL revision stable for a pair. Custom parsing adds correctness and maintenance risk. |
| Validation | Prefer narrowly scoped duplicate-aware bounded JSON tokenization plus allowlisted construction and semantic checks. Compare an audited bundled parser against a small reviewed tokenizer. | Native JSON.parse alone loses duplicate keys. A general schema framework adds dependency surface and still does not replace duplicate detection, resource limits or semantic checks. Prefer a separately reviewed parser over an unreviewed handwritten parser if correctness cannot be demonstrated. Review license and bundle impact before selection. |
| Verification compatibility | Keep reducer, normalization, verdict and diff logic deterministic and independent of Chrome adapters. Consider built-in Node unit runner for compiled pure modules and a later browser integration harness. | Pure verification can run offline. Any harness remains outside production bundle, with tooling and license decisions deferred to the authorized planning package. |

## 8.3 System context and component architecture

```text
QA operator -> popup / extension-owned page -> validated worker commands
QA operator -> fixture manually -> Chrome -> passive event ingress
Fixture DOM -> isolated marker bridge -> worker marker validator
Worker -> session checkpoint + local saved-record repository
Local JSON file -> bounded validator -> session receipt -> UI / explicit local JSON export
Two validated receipts -> eligibility -> phase/domain calculator -> comparison UI
```

| Component | Inputs → outputs and responsibility | Boundary, owner, failure and dependency |
|---|---|---|
| Browser ingress and attribution | Chrome request, navigation and tab events → allowlisted candidate or safe exclusion. | Sole raw browser data boundary. Owns ephemeral association and hop book. Ambiguous mapping is excluded, with completeness impact. Needs Chrome events and committed document map. |
| Permission manager | Browser grant snapshot/change and explicit UI gesture → bounded effective scope and status. | Worker owns verified scope; gesture lives in popup/page. Unknown scope blocks fixture. Needs permissions and tab context. |
| Reducer and classifiers | Eligible candidate → canonical registrable domain, relationship and synthetic match → bounded aggregate. | Receives no raw event. Worker owns aggregation. Unsupported host becomes safe unknown bucket; projection failure becomes coverage gap. Needs pinned PSL and independent fixture rules. |
| Coordinator and checkpoint | Valid commands, reduced observations, safe browser lifecycle signals → serial transitions and reduced checkpoint. | Worker sole writer; generation and terminal state gate all writes. Storage failure or uncertain wake seals incomplete or errors. |
| Finalizer and shared validator | Frozen aggregates or hostile file bytes → immutable validated receipt or safe reason. | Finalizer uses only reduced data; file validator constructs a fresh object. Neither writes saved storage implicitly. Needs [receipt contract](receipt-schema.md). |
| Local repository | Explicit validated Save/Delete and opaque record handles → saved summaries or safe errors. | Worker sole durable writer. Serializes creation and removal, bounds quota. UI cache is advisory. |
| File actions | Explicit local selection → bounded file read and validation; explicit export → sanitized blob. | Page handles transient file bytes locally; only reconstructed receipt crosses to worker, where validation repeats. No remote resources. Failure leaves previous selection untouched. |
| Eligibility and comparison | Two immutable approved-contract receipts and local origin flags → verdict/reasons → deterministic phase diff only on success. | Pure functions shared where needed; the extension-owned page presents safe results. Missing conditions keep individual receipts usable. |
| Popup and larger view | User actions and safe status → typed requests and inert rendering. | Popup holds no authoritative tab/run state. Larger view is an extension-owned page. Detach/reopen re-reads trusted worker snapshot. |
| Controlled fixture and isolated bridge | Versioned fixture DOM cues and manual choice → narrow marker with document provenance. | Page is untrusted. Bridge has marker-only authority. No grant, start, stop or storage commands. Missing or conflicting cues invalidate this arm. |

## 8.4 Proposed repository structure

Future Build proposal only. Worker adapters and coordinator can start as a few modules, with boundaries enforced by imports and tests later.

```text
extension/manifest.json        permissions, action, worker registration
extension/worker/              ingress, coordinator, checkpoints, local writes
extension/core/                domain logic, receipt validation, eligibility, diff
extension/ui/                  popup and extension-owned receipt/comparison page
extension/fixture-bridge/      isolated marker adapter for fixture only
fixtures/                      approved synthetic assets and oracle inputs
tests/                         future pure and integration verification
```

## 8.5 Manifest V3 and permissions design

| API or grant | Proposal, scope and user consequence | MVP links and support | Runtime dependency |
|---|---|---|---|
| webRequest | Required, passive HTTP(S) events. Subscribe only to necessary event types and gate by run; no blocking or extra request options. | MVP-01/02/05; S1 | Event coverage and start/redirect envelope. |
| webNavigation | Proposed required for committed frame/document tracking. Ignore unselected tabs before URL parsing. Explain the access in product permission copy. | MVP-02/06; S2 | Document and parent IDs under initial and frame navigations. |
| storage | Required. Session-only working records, trusted local storage for explicit saves. | MVP-04/08/10; S4 | Quota, wake and delete/write ordering. |
| activeTab | Omit initially. It is temporary access related to the invoked tab/main origin and cannot stand in for all needed destination and initiator grants. | MVP-02/05; S7 | Reassess only if a tab context operation genuinely needs it. |
| tabs | Omit this sensitive-field permission. Use tab query for identity and removal/replacement events with no title or URL collection from tabs. Dedicated extension page can use tab creation. | MVP-02/07; S8 | Selection and safe URL-free tab identity. |
| scripting | Conditional, controlled fixture only. Evaluate dynamic isolated registration after fixture grant, before arming. Script host scope is narrow even where API capability is wider. | MVP-06/09; S9 | Injection ordering, revocation, sender document and cue delivery. |
| downloads | Exclude. Try user-initiated blob download in larger page. | MVP-08; S13 | Chrome save behavior and failure feedback. |
| Optional HTTP(S) hosts | Request explicit scheme + exact hosts from a user gesture. Fixture pins page, neutral and synthetic hosts. No wildcard grant in v1. A broader optional pattern declaration can enable requests for individual standalone hosts, but it grants no automatic all-site access. Prefer an initially bounded allowlist if flexible single-host requests cannot be safely explained. | MVP-05/07; S1/S3 | Actual grants, overlapping patterns, restricted hosts, URL scheme and site controls. |
| Other access | Exclude cookies, blocking, request/body/header options, remote code, incognito capture, side panel and content-page storage APIs. | MVP-10 | Inspect actual package permissions later. |

Requested entries are in preflight memory. Effective scope is the verified usable exact scheme/host set, together with a bounded declaration of limits. Chrome's grant is browser-level and will not enforce selected-tab capture. Match both destination and initiator for subresources according to Chrome's rules. Worker filtering is independent. Controlled runs require exact effective fixture scope and provable equivalence. Refuse controlled mode if broader or overlapping grants prevent verification of that exact scope. For standalone, show the limited coverage before Start and allow a new bounded run if adequate for the chosen scope. Never broaden silently.

Recheck at arm, on permission changes, and at Stop before finalization; receipt reflects the initial supported scope and any loss, never claims later coverage. A known removal closes admission immediately and seals incomplete with a safe reason. An unplaceable revocation boundary makes completeness uncertain. Explain retained Chrome grants, offer removal of exact optional grants or guide the operator to Chrome site-access controls, and display the actual outcome. Permissions denied at preflight create no comparable arm.

## 8.6 Capture lifecycle and authoritative state machine

```text
Idle -> Preflight -> Ready -- explicit Start --> Active standalone
                         +-- explicit Start --> Await fixture navigation
Await fixture navigation -> Baseline -> Post-choice -> Closed window
Active standalone / controlled states -- Stop or invalidating event --> Finalizing
Finalizing -> Complete | Incomplete | Error -> Idle / explicit new run
```

The worker's serial coordinator is authoritative for Ready onward. Preflight UI is transient, with a worker-issued tab-bound, single-use generation handle; the worker revalidates effective grants and tab epoch at admission. Active modes, phase markers and terminal cutoff have reduced session checkpoints. In-memory ingress order and clocks are separate from persisted summaries.

| State | Entry, permitted actions and events | Guards, failure and recovery |
|---|---|---|
| Idle / Preflight | Popup obtains safe context, user reviews scope and requests grants or cancels. No capture. | Missing scope may lead to limited standalone preflight; unusable selection shows error. |
| Ready | Confirmed grants and stable tab; allow Start or cancel. | Tab/grant change invalidates handle. One Start consumes handle. |
| Active standalone | Explicit Start binds a committed top document and tab epoch. Eligible attempts and Stop allowed. | Focus changes do nothing; close, replacement or unexpected navigation freezes run. |
| Await fixture navigation | Explicit Start on selected blank tab, then manual fixture navigation; Stop allowed. | Accept one projected fixture initial load. Foreign, repeated or ambiguous navigation invalidates arm. |
| Baseline | Observe initial load from navigation start and accept readiness then manual choice. | Marker ordering/context verified; invalid or absent cue prevents eligibility. |
| Post-choice | Bound to admitted choice and 10-second window, Stop allowed. | Early Stop incomplete; identity and grant checks still apply. |
| Closed window | Window end is fixed, no later attempts admitted to phases; user Stops explicitly. | No automatic restart or implicit Stop; pending known pre-window events may reconcile only under ordering rules. |
| Finalizing | First Stop or terminating event closes admission. Disable Start and extra Stop in UI; repeat Stop returns same result or pending acknowledgment. | Seal before any await that could admit events. Only already-reduced and provably eligible work may be drained. |
| Complete / Incomplete / Error | Durable session terminal status, or safe error when no receipt can be supported. View and explicit save/export where usable. | No resume. Fresh Start needs new preflight. Reopening popup reads state. |

Ingress assigns a sequence synchronously to reduced observations and commands. Commands include expected generation. Repeated Start with the active handle never retargets; competing commands serialize, and a stopped generation cannot be reopened by a queued Start. Stop against stale generation is harmless. Tab removal/replacement seals rather than transferring a run. Treat same-document or full navigation outside the versioned fixture script/declared run as a boundary if it can affect attribution; selected tab switching alone is harmless. Browser restart returns to Idle and saved receipts only. Worker wake is specified in 8.11.

## 8.7 Request event observation and attribution

Candidate attempt is a passive onBeforeRequest occurrence. Chrome webNavigation gives committed document and frame ancestry, and no guaranteed ordering relative to webRequest. Use tab epoch plus document ID, parent document chain and lifecycle where supplied. Frame ID alone can be reused; never resolve an event using just the frame currently visible after delivery. Initially buffer only reduced candidates in a bounded pending set. Tie the one expected blank-to-fixture main-frame chain to the first unique matching commit using tab, frame, compatible document metadata and allowlisted target identity; reject ambiguity. Initial request counts in baseline even before commit once binding succeeds. For a frame document request, use the verified parent chain and reconcile to the child navigation; future subresource observations require the committed frame within the bound top document. No raw URL joins.

| Event | Inclusion and count | State, completeness and limitation |
|---|---|---|
| Selected top-document subresource | One eligible HTTP(S) onBeforeRequest per attributable hop, within phase and scope. | Unknown relationship is safe when attribution is proven; outside declared scope is not included. |
| Initial controlled navigation | Single pending main-frame chain qualifies after unique expected fixture commit. | No allowlisted commit/ambiguous competing candidate → incomplete. No guessed document identity. |
| Iframe document / subresource | Require verified parent chain and frame/document correlation; count once per eligible hop. | Unsafe attribution excluded; known gap affecting receipt marks incomplete. |
| Redirect | Refine ephemeral request ID with hop index only where actual redirect transition and next start can be correlated; include each visible, attributable hop. | Repeated or ambiguous lifecycle cannot double-count. Separate redirect scenario; oracle has no redirects. |
| Completion/error | Never adds count; may retire hop bookkeeping once a safe duplicate horizon is demonstrated. An eligible failed start remains an attempt. | No response fields recorded. Dropped or out-of-order sequences that could change count → incomplete. |
| Tab ID -1, other/replaced/closed tab, nonactive docs, unsupported scheme | Ignore or invalidate selected run on confirmed lifecycle boundary. | Exclusion never increases counts. Relevant unresolved attribution lowers completeness; unrelated events require no warning. |
| Cache, worker and restricted traffic | Count eligible start only when Chrome exposed it; do not infer missing starts. | Memory cache, service-worker reuse, restricted pages and missing grants can hide events. A complete receipt is bounded by declared coverage. |

## 8.8 Start, Stop and event ordering

Start confirms grants and binds tab/document (or approved blank context), commits the session opening record, then acknowledges the boundary. The operator navigates only after acknowledgment. Ingress checks run generation and phase before reduction and again when processing. Stop closes admission synchronously on receipt of the valid command; cutoff and resulting state are recorded once. Revoke/close closes admission equivalently, with incomplete status. Ingress ordering governs commands and state, but is insufficient to decide whether a delayed event occurred before Start or before Stop.

Use the webRequest epoch-based signal timestamp as the candidate occurrence time (S1), synchronous ingress sequence as delivery order, and worker-local performance.now as a monotonic duration measurement within that worker (S14). Same-document monotonic deltas can support cue-to-choice timing. Navigation timestamps have a documented skew warning relative to extension clocks (S2). Do not subtract webNavigation timestamps from worker or webRequest clocks directly. Evaluate bounded mapping: bracket bridge timestamps with local worker send/receive times through the fixture-only extension channel and test whether a browser event timestamp can be placed on that timeline with a defensible error bound. Cross-context calibration does not establish one-way delivery or a bound on all Chrome callbacks. Detect drift, epoch change or uncertainty. Navigation-to-choice needs a separate justified mapping to the initial navigation, and the whole uncertainty interval must meet protocol bounds.

Any event that could straddle Start, Stop, grant loss, choice or deadline makes the affected measurement incomplete. After Stop, no new aggregate candidate is admitted. Previously reduced candidates may be drained if within the proven cutoff. Before sealing Complete, require evidence supporting that the admissible delivery window was exhausted or that a sufficient ordering barrier exists; a quiet queue or timer alone is insufficient. If that gate cannot be demonstrated, seal Incomplete rather than guessing that all pre-Stop events arrived. Late callbacks cannot mutate a sealed receipt.

```text
UI -> worker: Start(generation)
worker -> session: opening checkpoint, fixed run and gate
worker -> UI: started
Chrome -> worker: reduced eligible hop -> once-only aggregate
UI -> worker: Stop(run) -> close gate -> finalize eligible reduced work
Chrome -> worker: completion / post-cutoff start -> no increment
UI -> worker: repeated Stop(run) -> same terminal result
Race: before-start occurrence delivered after Start -> reject by occurrence evidence
Race: revoke or Stop vs late callback -> no new admission; if a pre-cutoff
      observation may have been missed, completeness guard rejects the claim
```

## 8.9 URL reduction and privacy boundary

The synchronous Chrome callback is the only raw data context. Reject non-active runs, unrelated tab IDs, disallowed event kinds and stale generations before touching any URL. For relevant candidates parse the HTTP(S) hostname and minimal initiator/origin and fixture identity predicates in place. Discard the URL, initiator text, URL parse object and source envelope before async handoff. Fixture equality can project a boolean inside the callback; no retained fixture path, query or raw URL. Projection and attribution may interleave only on reduced metadata. Use scoped transient tab/frame/document/parent IDs, request ID and hop state, sequence and timing intervals in worker bookkeeping. Never persist browser IDs/raw event times in a receipt or transmit them to the UI. Exclude uncertain candidates instead of widening the raw boundary.

No raw URL, path, query, fragment, credential, cookies, header, body, raw event, token or authentication marker reaches messages, storage, UI, errors, logs, telemetry, exports or debug output. Do not register options that read request/response headers or bodies, and exclude cookie APIs. Project known error enums without browser exception text or rejected values. Hard cap pending candidates and clear per run at termination.

## 8.10 Domain relationship and synthetic classification

Normalize host to lowercase ASCII/IDNA, strip an allowed terminal dot and strictly validate label boundaries. Use pinned PSL including private rules. Compare resolved registrable domains to the committed top site. Equal means first-party, different means third-party; unresolved or unsupported host, IP, localhost and bare suffix map to unknown. Use conservative unknown policy for unrecognized suffixes, with explicitly versioned, reserved synthetic fixture names. Known names with unknown top relationship can retain a safe canonical destination. Never guess the last two labels. Cases, lookalike suffixes and private multi-tenant suffixes require later verification.

Apply independently written exact canonical-host rules only to a verified controlled fixture scope. Store revisioned synthetic rule ID, distinct from relationship and optional unknown state. Unmatched third-party activity is unclassified. Classify before aggregation to preserve the exact host decision while keeping only registrable-domain or unknown output. Aggregate by phase, domain, relationship and rule label, so mixed matches are not conflated. Domain relationship does not establish corporate ownership. No external tracker data is needed.

Exact-host matching occurs only at the authorized reduction/classification boundary against the intended versioned fixture rules. Subdomains, lookalikes and unrelated registrable domains do not inherit a rule. Downstream receipts keep only the approved reduced classification and provenance. Imports validate rule/domain/revision compatibility and report the source claim. They cannot independently replay the exact-host match from reduced aggregates, and the contract adds no original hostname or URL evidence for that purpose (F-02).

## 8.11 Service worker lifecycle and recovery

Register listeners synchronously at worker top level. Initialization closes admission while reading one versioned reduced checkpoint. No raw callback buffering. Bind active state to run UUID, worker epoch and serial gate generation. Store one bounded record with revision, sequence watermark, generation, state, aggregates, gate/phase summary and integrity invariants. In-memory hop state is bounded; overflow in coverage-affecting data seals incomplete. Do not claim storage atomicity or event replay. Validate loaded state and detect stale generation or mismatched counts. One writer awaits each mutation, stops accepting commands on uncertainty, and gives no complete receipt until terminal persistence is acknowledged. Coalescing must not cross a close or reorder mutations.

Default on any recovered active checkpoint after worker reinitialization is incomplete, with only safe validated checkpoint aggregates. A future proof of continuity could justify intact recovery only after demonstrating event delivery and deduplication across initialization, state loss and interruption. Missing/corrupt checkpoint with no trustworthy partial state produces Error. Browser restart clears session state and never restores active capture from local saved records. Terminal checkpoints on wake expose the same sealed receipt. If terminal storage fails, immediately close the in-memory gate, report failure and never resume a recovered active checkpoint.

```text
worker A -> session: active checkpoint (run, generation, reduced totals)
worker A ends; Chrome may deliver new events to worker B
worker B starts with gate closed -> checks checkpoint
active checkpoint + unknown gap -> seal incomplete -> UI sees warning
terminal checkpoint -> return same result; absent session after restart -> Idle
```

## 8.12 Storage and local receipt lifecycle

| Area | Allowed material and owner | Lifetime and failure |
|---|---|---|
| Memory | Worker gate, document/redirect bookkeeping and bounded reduced pending events. UI holds safe view state and transient file read. | Clear per run/view; no raw browser data after callback, no file bytes sent through messages. |
| storage.session | Worker reduced active/terminal checkpoints, bounded unsaved final/import receipts and ephemeral comparison handles. | Proposed maximum two comparison arms plus current run/receipt, within 512 KiB session app budget. No silent copy into local; reload in same browser can re-read a valid checkpoint. Browser restart clears unsaved records. |
| storage.local | Worker-owned explicit saved immutable records only, with opaque local ID and local import-origin flag. No settings unless proven necessary; ask Chrome for live grants. | Propose 20 saved records, 1.5 MiB app budget. Restricted access. Reject further saves when full, without eviction. Fail closed for corruption or quota issues. |

Explicit Save validates the current immutable receipt. Deduplicate on same run and equal canonical contents, flag conflicting same-run content; imports remain unsaved until Save. Delete requires user confirmation against the local record handle. Serialize Save and Delete in worker order; new Save is create-only with fresh valid command handle, never update/upsert from stale view. Await writes, remove, read back, clear dependent selection and invalidate handles before acknowledging deletion. On failure show safe state and re-read; never report success if restoration is possible. After wake, do not replay commands or reconstruct a missing record from view cache or a checkpoint. Browser restarts restore only surviving saved records. External exports live outside this repository and deletion does not recall them.

### Bounded finalization and transfer (F-01)

Cap active aggregates and bookkeeping. Construct an allowlisted receipt and apply the same structural, semantic and serialized UTF-8 limits used by import, both at finalization and before export. The finalizer uses the actual canonical representation to check bytes, depth, tokens and collection limits. A successful same-version export must re-import unchanged. On exhaustion, produce a valid bounded incomplete receipt with unavailable phases clearly distinguished from zero, or a safe non-exportable error. Never silently trim into complete status, write a rejected serialization to saved state, or present a rejected file as exported. These are MVP-07, MVP-08 and MVP-10 obligations.

## 8.13 Popup and extension-owned view

Native popup handles scope and Start/Stop; larger extension-owned page handles guidance, receipt and comparison, save/delete and file actions. Open with packaged route and opaque selection handle, never receipt material in a URL. Worker owns tab binding across popup focus changes; larger page uses existing run handle. Opening either reads updated state. Fixture page presents readiness and manual buttons; persistent guidance lives in the larger view, independent of popup lifetime.

| Message group | Allowed input → safe response |
|---|---|
| Context / permissions | GetContext → safe mode/scope/status and nonce-like ephemeral preflight handle. Explicit user gesture invokes browser request; worker verifies actual results, not page claims. |
| Start / Stop | Start(preflight handle, mode, bounded confirmations), Stop(active run handle) → acknowledgment or safe error. Worker chooses tab identity; no caller-supplied tab ID or URL. |
| Receipt actions | Get / Save / Delete(opaque handle plus confirmation for delete) → validated summary and safe status. No direct UI writes. |
| Import / export / pair | Import validated reconstructed candidate (revalidated), export validated receipt on explicit action, compare two handles → safe outcome. |
| Fixture only | Marker(kind, bounded timing/evidence fields, fixture revision) → acknowledgment. Worker validates browser sender tab/document, top-frame context, allowed fixture origin, run phase, order and uniqueness. No lifecycle or storage authority. |

Require own extension sender ID and expected packaged page origin/path for UI commands, reject fixture senders there and ignore external messaging. A fixture bridge sender must match the active tab/document and source/origin rules; never trust arbitrary page data. Fixed enum errors and capped replies. The page's CSP should restrict scripts/styles to packaged resources and connections to none; prohibit unsafe rendering, dynamic execution and imported URL navigation. Confirm focus, accessible status and table usability later.

## 8.14 Controlled fixture architecture

Propose fixture ID consent-demo, revision 1, protocol revision 1. Map reserved fixture.test, neutral.test and tracker.test only inside a controlled local environment. Known exact hosts are granted and verified. Use uncached responses, no fixture service worker, redirects absent from main oracle, and no extra eligible assets or background requests. Browser-generated artifacts such as icons must be excluded by controlled setup or proven absent, not subtracted post hoc. A separate allowed scenario evaluates redirect attribution.

Prefer a fixture-only isolated bridge with fixed readiness and manual choice markers, exact first-party DOM/source checks and bound document metadata, using local extension messages and no network requests. Respect readiness being visible after the initial resources. One manual choice marker emitted by the fixture maps to Accept/Reject; competing markers invalidate the arm. Compare with network-derived markers (no extra permissions if embedded in existing observable requests, but path-sensitive correlation or an extra request would threaten privacy/oracle), and operator-only timestamps (cannot establish required observed markers). No marker may generate an eligible request. A bounded local acknowledgement before fixture schedules existing post-choice assets can avoid phase ambiguity if validated; deadline remains aligned to the actual manual choice, with an abort if delivery or the timing bound fails. Page DOM cues can be forged by code in the fixture origin; the bridge binds document and cue version, not a cryptographic proof. Controlled environment integrity and observable choice are required.

```text
blank tab -> Start acknowledged -> fixture document (first-party)
                                 -> neutral resource (third-party)
                                 -> readiness cue (no network)
+10 seconds from readiness      -> manual choice / distinct marker (no network)
                                 -> first-party acknowledgement
                                 -> neutral resource
                                 -> synthetic tracker request only for Accept
+10 seconds from choice         -> window closed -> explicit Stop
```

Expected only, unmeasured: baseline Accept/Reject 2/2; post-choice 3/2; totals 5/4. One Accept-only domain, zero Reject-only, both include neutral unclassified activity. Timing target is 10 seconds ±1 second from readiness; navigation-to-choice difference at most 1 second; 10 seconds after choice. Test order later is Accept then Reject, then Reject then Accept, using four fresh profiles. If markers require a different observable request sequence or timing, block comparison and seek a separate owner decision.

## 8.15 Controlled comparison architecture

Completeness comes from the capture coordinator and does not imply eligibility. Receipt validity comes from the strict validator. Eligibility takes two freshly validated receipts, provenance and versioned fixture expectations. Calculation and rendering only receive an eligible verdict and those same immutable receipts. Navigation, effective grants, markers and timing are observed only where established. Fresh unused unsigned-in normal profiles, matched device/locale, extensions, starting page and settings/network are operator-confirmed. Use matched Chrome and extension versions. An imported receipt is reported evidence, not authenticated history.

```text
validate both -> reject invalid or duplicate
check controlled, complete, opposite choice and exact fixture/protocol/scope
check observed windows/markers, matched confirmed environment and baseline
if ineligible -> reasons + usable individual receipts, no paired difference
if eligible -> compute each phase separately -> show scope and provenance
```

| Check outcome | Behavior |
|---|---|
| Parse or state validation error | No comparison. Preserve previous usable selections on import rejection. |
| Same arm, missing proof, timing/coverage mismatch, drift or baseline discrepancy | Explain safe reasons; individual usable records remain. |
| Both qualify | Side-by-side baseline and post-choice attempt counts. Late Stop never extends deadline. Early Stop incomplete. |

Local scope is observed only to the extent Chrome and this design can establish it. Imported scope is a reported claim; import never requests or grants access. The pair validator checks the approved required and matching scope, including compatible reported values, while the UI distinguishes locally observed conditions, imported claims and operator confirmations. Compatibility is neither authentication of originating grants nor independent runtime verification. Missing, unknown or incompatible required scope suppresses the pair, with no claim of complete coverage (F-03).

See [eligibility and comparison contract](receipt-schema.md#910-comparison-eligibility-contract) for ordered reason codes. Run order for verification is as approved above; a pair result does not stand for prevalence or legal compliance.

## 8.16 Failure handling and fallback architecture

| Detection | Transition and feedback | Data, eligibility and recovery | MVP |
|---|---|---|---|
| Required permission denied / fixture host blocked | Preflight blocks or active run seals incomplete when expected host attempts are missing. | No comparable arm. Regrant in fresh preflight or choose limited standalone. | 05, 06 |
| Permission revoked | Close gate, show scope loss, end incomplete. | Safe pre-loss aggregates only; discard ambiguous/later events. New explicit run after grant review. | 01, 05 |
| Tab closed, replaced or unexpected navigation | End incomplete and explain tab/document changed. | Keep proven subset; selected tab never transfers. New run only. | 02 |
| Unresolved attribution / dedup | Exclude candidate, flag incomplete if a known gap affects observations. | No pair where measurement affected; show independently attributable subset. | 02, 04 |
| Missing readiness, ambiguous/missing choice, timing outside tolerance | Controlled arm incomplete if required window cannot be observed, otherwise ineligible. | Safe independent receipt only; retry in fresh profile. | 06, 09 |
| Worker continuity uncertain, quota or storage failure | Close gate, seal validated checkpoint incomplete or show Error. | Unknown data discarded; no automatic resume or implicit save. | 04, 10 |
| Malformed, oversized, unsupported or unsafe import | Reject with safe category and unchanged UI state. | Discard bytes; choose another file. | 08, 10 |
| Duplicate or ineligible pair | Show reason and no diff. | Keep individual receipts, select different arm. | 09 |
| Finalization failure | Error; last trusted subset may be independently presented only as incomplete. | No completion claim, no resurrection; start again explicitly. | 01, 04, 07 |
| Delete failure | Show failure and refresh legitimate repository state. | No success claim until read-back; clear stale handles, retry explicit removal. | 10 |

A standalone fallback depends on validated capture boundaries, attribution, privacy and local data lifecycle. Shared invariant failure blocks distribution. Controlled-only timing, fixture or pairing failures block the comparison capability even where standalone can be independently validated. See [release gates](threat-model.md#109-release-blocking-conditions).

## 8.17 Architecture decision records

Every row is **owner-approved as a planning decision, subject to its documented validation dependencies**. Numbers in the MVP column refer to the frozen IDs. Evidence codes resolve below.

| ADR | Context and proposed decision | Alternatives and rationale | Trade-off / privacy | MVP / evidence | Runtime validation and fallback |
|---|---|---|---|---|---|
| ADR-001 Minimal stack and UI | TS, small local bundle, native popup + dedicated page. | JS/no-build or framework; retain type boundaries and small UI. | Build complexity; local scripts, no page assets. | 07,08,10 / S6,S8,S13 | Confirm UX affordances and safe packaging; use checked JS if simpler. |
| ADR-002 Grants | Exact host opt-ins and passive capture, conditional fixture scripting. | Broad grants or activeTab only; prefer explicit bounded visibility. | Lower standalone coverage; retained browser grants disclosed. | 02,05,06 / S1,S3,S7,S9 | Exact scope and revocation timing; restrict to fixture/known grants or block. |
| ADR-003 Attribution and reduction | Project at ingress then associate by tab epoch/document/parent and unique hop. | Tab/frame alone or raw URL joins are unsafe. | More ambiguity → fewer complete receipts, no raw persistence. | 01,02,03,10 / S1,S2 | Initial load, frame/redirect binding; fail closed, no broadened capture. |
| ADR-004 Ordering and recovery | Serial worker authority, immutable terminal record, invalidate uncertain wake. | UI owner or production reliance on session replay; reject unsafe assumptions. | Potential incomplete runs; no persistent activity state. | 01,04,05,06 / S1,S2,S4,S5 | Bound timestamp/delivery uncertainty, reload and races; block unsupported capture mode. |
| ADR-005 Domain and labels | Pinned PSL with private suffixes and exact authored fixture rules. | Naive suffixes or broad third-party lists risk errors/rights issues. | Local bundle and notices; unknown/unclassified retained. | 03,06,07 / S11,S12 | Verify parsing, licensing and oracle; change parser only under review. |
| ADR-006 Persistence and transfer | Explicit local create/delete, session working copies, duplicate-aware validation and blob export. | Auto-save, permissive parse and downloads permission add risk. | Smaller bounds, hostile-input safeguards. | 07,08,10 / S4,S6,S13 | Quota, stale writes, strict parsing, inert rendering; block affected distribution if unsafe. |
| ADR-007 Markers | Fixture-only isolated bridge, no additional network events. | Network cues risk oracle changes; operator-only timing lacks observed evidence. | Conditional scripting + untrusted page marker; require scope and timing validation. | 05,06,09 / S6,S9,S10 | Missing or untrustworthy marker disables pairing; no methodology change without approval. |
| ADR-008 Eligibility | Strict pair validator before calculation, report origin and coverage. | Always diff obscures incompatibility. | Imported data only reported, narrower eligible cases. | 06,07,08,09 / approved protocol | Check phase and condition parity and mismatch outcomes; preserve individual receipts. |

## 8.18 Architecture traceability

| ID | Components / ADR | Contract and privacy invariant / threats | Failure and future validation |
|---|---|---|---|
| MVP-01 | Coordinator, ADR-004 | Boundary/phase; INV-08; THR-007 | Reject stale Start/Stop; sentinels and late race. |
| MVP-02 | Attribution, ADR-003 | No browser IDs in receipts; INV-08; THR-004–006 | Exclude ambiguity; validate initial, frame and redirect cases. |
| MVP-03 | Classifier, ADR-005 | domain/relationship/rule; INV-01; THR-022 | Unknown/unclassified; validate PSL and rules. |
| MVP-04 | Worker checkpoints, ADR-004 | completeness/reason; INV-09; THR-008/025 | Seal incomplete on wake; test lifecycle and failure. |
| MVP-05 | Permission manager, ADR-002/004 | effective scope/coverage; INV-08; THR-003/009 | Denial/loss; verify grants and revocation boundary. |
| MVP-06 | Fixture + marker validator, ADR-007/008 | controlled timings/oracle; INV-09; THR-010/015 | Invalid pair on missing evidence; prove both fixture pairs. |
| MVP-07 | Finalizer and UI, ADR-001/005 | counts/coverage/provenance; INV-01/09; THR-022/023 | Empty or partial warning; verify rendering/accessibility. |
| MVP-08 | File validator/export, ADR-006 | strict v1 and local origin; INV-04/06; THR-011–014/024 | Reject without mutation; cross-profile and negative cases. |
| MVP-09 | Eligibility/diff, ADR-008 | reasons/strict environment; INV-09/10; THR-015/016 | Suppress invalid diff; validate classes and oracle. |
| MVP-10 | All boundaries, ADR-003/006 | allowlist/local records; INV-01–08; THR-001/002/017–021/024/025 | Fail closed; privacy, outbound and deletion/reload evidence. |

## 8.19 Open architecture questions

| Question | Evidence / affected checks | Conservative default, validation and decision |
|---|---|---|
| Can clocks and delivery support exact Start/Stop/choice cutoffs? | S1/S2 and no cross-stream ordering, MVP-01/02/04/06/09. | Incomplete when proof is missing. Requires controlled runtime boundary/latency evidence. If unachievable, block affected mode and obtain owner decision on feasibility. |
| Can projected initial commit, iframe and redirect joins preserve all required attempts? | IDs are supplied where available, MVP-02/06. | Do not guess. Later targeted validation; failure blocks affected release. |
| Are least-privilege grants and fixture-only script registration viable under retained grant/site controls? | S1/S3/S9, MVP-05/06/09. | Exact scope or no fixture; need owner review of conditional scripting and later browser verification. |
| Can a trusted-enough cue preserve request schedule and the observed protocol? | S6/S9/S10, MVP-06/09. | No new eligible attempts, reject ambiguous marker. Owner decision if methodology or UX change becomes necessary. |
| Can a PSL build and duplicate-aware parser be pinned with acceptable size and obligations? | S11/S12 and documented contract, MVP-03/08/10. | Review dependency/PSL data licenses and parser behavior at planning/build gates. A compliant alternative requires owner review where materially different. |
| Can restart, quota and concurrent deletion enforce local-only semantics? | S4/S5, MVP-04/10. | No uncertain recovery; serialized writes and read-back. Runtime must establish deletion and whole-extension privacy gates. |

### Unresolved verification obligations

- **F-05 — Shared capture integrity.** Establish Start/Stop admission, occurrence versus callback delivery, clock uncertainty, late events, before/after sentinels, idempotent/concurrent Stop and defensible completeness. A quiet queue, arbitrary grace period or timer cannot establish delivery.
- **F-06 — Document attribution and continuity.** Verify initial navigation, tab isolation, iframe ancestry, redirect hops, unordered or ambiguous streams, closure and replacement, worker wake and deliberate gaps, browser restart, stale/corrupt/partial checkpoints and terminal integrity. Assume neither replay nor atomic multi-operation storage. Cross-tab capture and false completeness block release.
- **F-07 — Controlled bridge.** Verify conditional scripting, exact fixture scope, observed readiness and manual-choice markers, sender/document binding, page-controlled DOM limitations, delivery and timing, no additional eligible requests and intact oracle. Isolated execution does not authenticate page content. Missing evidence suppresses comparison.
- **F-08 — Parser and PSL.** Verify duplicate-aware bounded parsing, strict structure and semantics, prototype resistance and inert rendering; review parser/PSL versions, private/multi-label suffixes, IDN, IP, localhost and lookalikes, local packaging, license compatibility and distribution notices. Dependency selection remains for a later authorized gate.

## Stage 02C handoff

After independent publication verification, owner acknowledgment and separate authorization, Stage 02C should cover effective permissions/revocation, restricted and permission-limited visibility, initial uncommitted navigation, document/iframe and redirect identity, start/stop races and late callbacks, worker termination/restart, cue integrity and bounded clocks, PSL fixtures and synthetic provenance, strict schema and hostile import, quota/state corruption and delete races, outbound/sensitive-marker absence, accessible popup and receipt states, controlled oracle and isolated standalone release gates. Detailed test cases and implementation strategy belong to 02C.

## Source ledger

Accessed 15 December 2026. These are documented claims and design consequences; API shape does not prove event completeness or reproducibility.

| Ref | Source and documented behavior | Consequence and uncertainty |
|---|---|---|
| S1 | [Chrome webRequest](https://developer.chrome.com/docs/extensions/reference/api/webRequest) — subresource access requires URL and initiator host grants; lifecycle events expose metadata and epoch-based signal timestamps; visibility has restrictions. | Passive start projection; verify hops, clock relation, cache cases and delivery. |
| S2 | [Chrome webNavigation](https://developer.chrome.com/docs/extensions/reference/api/webNavigation) — document/frame metadata, timing skew and undefined request/navigation ordering. | Bounded reconciliation; verify chosen API/version and clock mapping. |
| S3 | [Chrome permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions) and [declare permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) — optional requests, effective checks and grant-removal events. | Recheck grants and invalidate affected runs; precise revocation race remains open. |
| S4 | [Chrome storage](https://developer.chrome.com/docs/extensions/reference/api/storage) — session vs local lifetimes, quota, access levels and asynchronous operations. | Bound reduced state and restrict local access; no transaction or continuity inferred. |
| S5 | [Chrome worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) and [worker events](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/events) — termination and top-level listener registration. | Closed gate during initialization; validate wake and unflushed update handling. |
| S6 | [Chrome runtime](https://developer.chrome.com/docs/extensions/reference/api/runtime) and [extension CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy) — messages include sender metadata; policies apply to extension pages. | Validate sender and restrict execution/connection paths. Runtime isolation and rendering still need evidence. |
| S7 | [Chrome activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) — temporary access under user invocation. | Insufficient alone for designated third-party observation. |
| S8 | [Chrome tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs) — permission controls sensitive properties; identity/events and tab creation are separate capabilities. | Avoid title/URL collection and use ordinary packaged page. Confirm selection lifecycle. |
| S9 | [Chrome scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) — script registration/injection requires scripting and host access. | Opt-in fixture-only isolated bridge; validate registration timing and scope. |
| S10 | [Chrome content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) — isolated execution worlds share DOM with page. | Treat DOM markers as untrusted and prove bounded route; document integrity assumption. |
| S11 | [Public Suffix List](https://publicsuffix.org/list/) and [PSL license](https://github.com/publicsuffix/list/blob/main/LICENSE) — list snapshots and MPL-2.0 terms. | Package a reviewed pinned snapshot and notices; no runtime fetch. |
| S12 | [tldts upstream](https://github.com/remusao/tldts) — parser supports private suffix opt-in, IDNA and IP handling, and upstream identifies MIT licensing. | Pin exact packaged version/data, verify notices and correctness. |
| S13 | [MDN anchor download](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a) — local blob URLs can use download attribute, with browser behavior caveats. | Candidate explicit export without downloads grant; verify Chrome UX. |
| S14 | [MDN Performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) — monotonic time relative to a time origin, with resolution and platform caveats. | Use for elapsed measurements within a context. Any bridge/worker/browser mapping and delivery bound needs evidence. |


## Session 049 approved standalone navigation handoff

The initiating packaged popup owns the temporary raw target, creates the dedicated inert tab and calls the navigation API after worker readiness. It checks exact observed start, commit and current URL equality. The worker receives exact origin patterns and a bounded transient document ID for binding and qualification. It corroborates the selected tab and current document independently and retains sole admission authority. It cannot independently verify exact-path equality. Observable ambiguity closes admission. Command-to-commit causation remains unproven and native qualification remains pending. See the Session 049 decision in [DECISIONS](../DECISIONS.md).
