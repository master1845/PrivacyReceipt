# Stage 02B — Privacy and security threat model

15 December 2026 · Owner-approved planning specification · Documentation only

## 10.1 Security and privacy objectives

Keep observation local, reduced and bounded to the explicitly selected run. Require explicit actions for capture, import, export, save and deletion. Enforce least privilege, reliable deletion and safe failures at the component that owns state. Maintain receipt integrity, truthful provenance and limits, and no misleading paired differences. See [architecture](architecture.md) and [receipt schema](receipt-schema.md).

## 10.2 Assets

Transient Chrome events can carry URL secrets and context. Reduced domain aggregates can still disclose browsing relationships and app interactions, especially when scope, fixture choice and conditions are combined. Protect run identity, capture/permission state, phase markers and ordering, validated receipts and local records, hostile imported bytes, exported copies, comparison verdicts and the integrity of evidence. Avoid unnecessary access to browsing data before reduction. Keep diagnostic output and published evidence free of raw browser fields and rejected content.

## 10.3 Actors and assumptions

The user/operator controls Start, Stop, file choices and reported conditions. A site can be buggy, compromised or malicious. Marker sender, local imported file and all UI messages are validated even if the caller appears expected. Browser interruption, developer logging, stale async writes and incompatible or compromised dependencies are independent risks. Trust the installed reviewed extension, normal Chrome profile technologies, local browser APIs and OS for their documented functions. Assume the controlled fixture is intentionally operated and isolated. A fully compromised browser/OS, a malicious local administrator and recipients' reuse of exported files are outside extension protection. Imported data and operator claims are not independent authentication.

## 10.4 Trust boundaries and data flow

```text
website/fixture -- HTTP(S) --> Chrome                          B1
Chrome -- raw callback --> synchronous worker ingress          B2
ingress -- reduced projection --> attribution/coordinator      B3
extension UI <--> worker -- typed commands/safe snapshots      B4
worker <--> session/local storage -- allowed state/receipts     B5
local selected file -- bounded bytes --> validator              B6
validated receipt -- allowed values --> inert UI/worker         B7
extension page -- explicit sanitized Blob --> OS file           B8
fixture DOM -- cue --> isolated bridge --> marker validator     B9
```

Raw browser fields are transient only inside B2. B3 onwards receive reduced values. B6 retains hostile bytes only transiently in the page validator, never stores/replays them, and forwards only reconstructed fields. B9 accepts narrowly typed markers with document binding; arbitrary DOM content and raw URL are excluded. B8 hands off sanitized but sensitive domain information to user-managed storage. Architectural queue/generation controls apply at B3–B5.

## 10.5 Privacy invariants

| ID | Boundary and responsible components | Proposed control and required later evidence | MVP | Consequence if violated |
|---|---|---|---|---|
| INV-01 | B2/B3 ingress, reducer, all downstream | Parse the URL only for the minimum approved projection. Retain no raw URLs, paths, queries, fragments, credentials or auth markers. Never inspect or retain cookie contents, request/response headers or request/response bodies. Verify synthetic sentinels absent from every sink. | MVP-03, MVP-10 | Block whole extension. |
| INV-02 | B3/B4/B7 coordinator, messaging, UI, diagnostics | No sensitive browser fields in messages, logs or errors. Exact types, safe enums, no raw exception echo. Verify unauthorized and malformed input paths and inspect diagnostics. | MVP-08, MVP-10 | Block whole extension. |
| INV-03 | B1/B2 permission manager | Exact verified scope, disclosure of browser grants and independent tab filtering; removal closes gate. Validate overlapping grants, deny/revoke and safe cutoff. | MVP-05, MVP-10 | Block if scope or disclosure cannot be enforced. |
| INV-04 | B4/B6/B7/B8 UI/file operations/bundle | No extension outbound connections during capture, import and export, or automatic upload/sync. Package local code, CSP and no URL binding. Trace extension contexts. | MVP-08, MVP-10 | Block whole extension. |
| INV-05 | B5/B6/B8 repository/file actions | No silent receipt persistence. Explicit Save only. Explicit export with warning and local-only file. Inspect local/session behavior and reload. | MVP-08, MVP-10 | Block if local data lifecycle is unsafe. |
| INV-06 | B6/B7 validator and renderer | No rejected import mutation or execution. Bounded parser, strict rules, fresh construction and only inert rendering. Verify negative payloads, state and outbound invariance. | MVP-08, MVP-10 | Block whole extension. |
| INV-07 | B5 local repository | No restoration of deleted saved records. Serializable worker commands, remove/read-back, invalidated handles and no stale writes. Verify overlap and reload. | MVP-10 | Block whole extension. |
| INV-08 | B2–B5 ingress, attribution, coordinator | Explicit Start/Stop and selected-run isolation with generation, epochs and lineage. Verify sentinels, other tabs and late ordering. | MVP-01, MVP-02, MVP-05, MVP-10 | Block whole extension. |
| INV-09 | B2–B5/B9 coordinator, finalizer and marker validator | Never finalize complete after uncertain continuity or relevant attribution/cutoff gap. Visible failure and immutable terminal state. Verify worker stop/start, clocks and marker ambiguity. | MVP-04, MVP-06, MVP-07, MVP-09 | Block shared capture if false completeness is possible. |
| INV-10 | B7/B9 pair validator and UI | No paired diff on invalid inputs, distinct reporting of observed and imported conditions, no conclusions beyond declared coverage. Verify negative eligibility classes and expected oracle. | MVP-06, MVP-07, MVP-09 | Block misleading comparison; independent receipt only if safe. |

## 10.6 Threat register

Likelihood and impact are planning assessments. Verification columns are future obligations.

| ID and threat | Asset | Entry / boundary | Preconditions | Impact | Inherent likelihood / severity | Proposed mitigation | Residual risk | MVP | Future verification | Release gate |
|---|---|---|---|---|---|---|---|---|---|---|
| THR-001 Raw URL or sensitive event leakage | Transient event data | Chrome ingress | B2/B3 | Selected run event includes sensitive URL fields | Browsing/credential exposure | Possible / Critical | Synchronous projection and data minimization, no raw forwarding (INV-01) | Low if sentinel gates pass; callback remains sensitive | MVP-10 | Seed synthetic field sentinels, inspect every sink | Whole extension |
| THR-002 Sensitive debug log or exception | Browsing data, evidence | Diagnostics/throw path | B3/B4 | Debug path logs event or rejected input | Data exposed through developer output | Possible / Critical | Fixed codes, no stack/URL in UI or production logs, scrub evidence (INV-01/02) | Debug/review hygiene still required | MVP-08, MVP-10 | Trigger parser/browser errors; inspect logs and packaging | Whole extension |
| THR-003 Excessive or misleading grants | Permission state | Manifest and grant prompt | B1/B2 | Broader grants requested or retained | Increased access beyond user expectations | Likely / High | Exact requested hosts, display verified effective scope/revocation; inspect manifest (INV-03/08) | Chrome grants still browser-level | MVP-05, MVP-10 | Inspect grants, denial, overlapping scopes and disclosure | Whole extension if disclosure/control fails |
| THR-004 Unrelated tab contributes attempts | Reduced archive | Request ingress | B2/B3 | Multiple tabs, focus switch or reused tab context | Cross-tab privacy and false receipt | Possible / Critical | Bind one tab epoch, reject unrelated or removed/replaced tab before reduction (INV-08) | API tab attribution still needs verification | MVP-02, MVP-10 | Two-tab synthetic sentinels and replacement | Whole extension |
| THR-005 Incorrect document/iframe attribution | Counts and site identity | Cross-stream event mix | B2/B3 | Pending navigation/frame IDs reused or missing | Wrong site, relationship or misleading pair | Likely / High | Committed lineage, bounded reconciliation and safe exclusion (INV-08/09) | Some Chrome events cannot be safely attributed | MVP-02, MVP-03, MVP-06 | Initial and iframe cases; ambiguous association must be excluded | Whole extension for isolation failure; pair only for fixture-only association gap |
| THR-006 Redirect miscount | Counts | Request lifecycle sequence | B2/B3 | One request identity spans hops | Duplicate or missing attempts | Likely / High | Verify hop transition and attribution, no completion count (INV-09) | Partial streams can become incomplete | MVP-01, MVP-02 | Separate redirects and callbacks; reconcile one count per visible attributable hop | Whole extension if ordinary receipts miscount without warning |
| THR-007 Start/Stop race admits out-of-run event | Run boundary | Popup commands and callbacks | B2/B4 | Async commands or late occurrence delivery | Unexpected capture or mutable finalized result | Likely / Critical | Serial reducer, generation, explicit cutoff, ambiguous boundaries incomplete (INV-08/09) | Cross-clock and delivery proof required | MVP-01, MVP-04 | Sentinels plus repeated/concurrent commands and delayed delivery | Whole extension |
| THR-008 Worker loss falsely presented complete | Run integrity | Worker suspension or restart | B5 | In-progress checkpoint omits interrupted work | Invalid complete receipt or silent resume | Likely / High | Closed-on-wake gate, incomplete recovered active runs, terminal snapshots (INV-09) | More incomplete receipts | MVP-04, MVP-07 | Suspend/wake, corrupt checkpoint, browser restart | Whole extension |
| THR-009 Permission revocation race | Permission state and attempt window | Grant change | B2/B5 | Revocation races pending observations or finalization | Post-loss data admitted or bad pair | Possible / High | Close on signal, recheck scope, mark unresolved ordering incomplete (INV-03/08/09) | Undocumented callback timing | MVP-05, MVP-09 | Revoke while in flight; verify late exclusion | Whole extension if controls fail; pair only if exact parity cannot be proven |
| THR-010 Spoofed, late or ambiguous fixture marker | Marker and phase integrity | Fixture DOM/bridge | B9 | Unexpected page script or delayed message | False choice or shifted phase | Possible / High | Isolated scoped bridge, exact sender/origin/document checks, one marker per phase, conservative clocks (INV-09/10) | Fixture integrity assumed; cue is not authenticated history | MVP-06, MVP-09 | Wrong document/origin, duplicate marker, phase timing and no added requests | Comparison |
| THR-011 Malformed JSON corrupts session | Input/state | File selection | B6 | Bad syntax or structural shape | Broken UI or state mutation | Likely / High | Local strict parse and construct before any receipt creation (INV-05/06) | Hostile syntax remains common | MVP-08, MVP-10 | Invalid syntax and selection/state invariance | Whole extension |
| THR-012 Oversized/deep file exhausts resources | UI/worker availability | File read/parser | B6 | Untrusted huge or deeply nested content | UI hang or worker exhaustion | Likely / High | Shared import/finalizer/export limits, including exact serialized bytes/depth/tokens. Reject invalid output or emit bounded incomplete at capacity (INV-05/06) | Small malformed inputs still require parser review | MVP-08, MVP-10 | Boundary and adversarial-size cases | Whole extension if unbounded |
| THR-013 Imported content executes or requests resources | Extension integrity and file data | Rendering | B7 | Untrusted strings passed to DOM/URL sinks | Execution or outbound exposure | Possible / Critical | Inert text, exact reconstruction, no URL binding, restrictive packaged CSP (INV-04/06) | Browser and packaged code trust remain | MVP-08, MVP-10 | Synthetic strings and blocked execution/resource checks | Whole extension |
| THR-014 Prototype-related keys or unsafe merges | State and validator | Object construction | B6/B7 | Duplicate/unsafe keys or unchecked merge | State or control corruption | Possible / High | Reject decoded duplicate/forbidden keys; allowlist fresh objects and validate again (INV-06) | Tokenizer correctness must be established | MVP-08, MVP-10 | Duplicate and forbidden key cases without state mutation | Whole extension |
| THR-015 Tampered or incompatible comparison condition | Pair verdict | Import/eligibility | B6/B9 | Reported conditions differ or plausible history is forged | Misleading comparison | Likely / High | Versioned checks, phase bounds, local observed versus imported reported scope, operator confirmations and oracle (INV-10) | Plausible forgery and false operator statements remain possible | MVP-06, MVP-09 | Negative match cases and imported-provenance display | Comparison |
| THR-016 Duplicate receipt treated as independent | Run identity | Pair selection | B7 | Repeated import or same run twice | Invalid independent-pair claim | Possible / Medium | Compare distinct identity, canonical duplicate and choices (INV-10) | No authenticity guarantee for a forged new ID | MVP-09 | Same-file/run and conflicting metadata cases | Comparison |
| THR-017 Unauthorized extension message | Capture, local records, grants | Worker messaging | B4/B9 | Page, external sender or bridge sends command | Unauthorized capture/deletion or data exposure | Possible / Critical | Strict schemas, expected sender and role, document binding, command handle (INV-02/08) | Vulnerable packaged code could bypass authority | MVP-01, MVP-02, MVP-10 | Wrong sender, stale/replayed handle, malformed message | Whole extension |
| THR-018 Stale write restores deleted record | Saved receipts | Save/Delete queue or view cache | B5 | Delayed writer or stale reload | Record reappears after deletion | Possible / High | One writer, serialized remove/read-back, create-only saves, stale handle invalidation (INV-07) | Storage API timing remains unverified | MVP-10 | Overlapping save/delete and reload/restart | Whole extension |
| THR-019 Unsaved receipt silently persists | Receipt retention | Checkpoint or import/save path | B5/B6 | Working state written to local area | Unexpected browsing-data retention | Possible / High | Session-only working copies, separate explicit Save, inspect local store (INV-05) | Session copies exist until bounded lifetime | MVP-08, MVP-10 | Inspect storage after capture/import and restart | Whole extension |
| THR-020 Unintended extension outbound traffic | Local browsing data | Network sinks or dependencies | B2/B7/B8 | Remote dependency/update, UI resource or import binding | Browsing information transmitted | Possible / Critical | No network code, local CSP/packaging, inert renderer, no sync/uploads (INV-04) | Verify extension requests separately from fixture traffic | MVP-08, MVP-10 | Trace extension contexts during capture/import/export | Whole extension |
| THR-021 Dependency supply-chain or licensing issue | Packaged code, data and evidence | PSL/parser/build dependency | B3/B7 | Unreviewed binary/package or dataset rights | Malicious functionality or distribution violation | Possible / High | Pin exact artifact, provenance/notice review, inspect packaged local code, no external tracker data | Upstream and tooling maintenance remain | MVP-03, MVP-08, MVP-10 | Review notices, bundle, version and update policy | Whole extension for unsafe/unlicensed bundle |
| THR-022 Synthetic label suggests real-world tracker detection | Classification and provenance | Classifier/rendering | B3/B7 | Rule applied too broadly or label lacks context | Misleading attribution | Possible / High | Exact-host fixture rule at reduction; unclassified fallback and relationship separation. Validate imported rule/domain/revision compatibility and label as reported; do not replay or claim authenticated host match (INV-01/10) | Receipt readers can overinterpret a label | MVP-03, MVP-07 | Lookalikes, unknown suffix, neutral row, accessible wording | Block affected classification or misleading release |
| THR-023 Privacy/legal conclusion from observed data | Receipt credibility | UI/export interpretation | B7/B8 | Counts shown without limits | False claim about safety, tracking or compliance | Possible / High | Show bounded attempts, coverage, completeness and limitations (INV-09/10) | Recipients may remove context | MVP-07, MVP-09 | Review empty/incomplete/live-site/fixture wording | Block misleading surface |
| THR-024 Sanitized export discloses browsing context | Domain info and conditions | Export | B8 | User shares otherwise valid file | Domain activity revealed to recipient | Likely / Medium | Minimize v1, explain residual context and external copies, explicit export (INV-04/05) | Local recipient and OS handling out of scope | MVP-08, MVP-10 | Field scan, filename and user warning review | Whole extension for prohibited leakage; intended bounded sensitivity disclosed |
| THR-025 Quota, corruption or partial write | Saved/checkpoint integrity | Storage | B5 | Limit reached or checkpoint no longer trustworthy | Data lost, false completeness or stale record | Possible / High | Bounds, validate checkpoints, awaited single writer, fail closed and no automatic eviction (INV-07/09) | No API transaction/atomicity guarantee assumed | MVP-04, MVP-10 | Quota/errors, corrupt state and read-back checks | Block affected persistence or capture release |

## 10.7 Risk assessment method

Likelihood is unlikely, possible or likely given documented capability and planned exposure, without assuming measured probabilities. Impact is severe (prohibited disclosure, unauthorized observation/execution), major (integrity/privacy failure of an important workflow), moderate (bounded failure recoverable without data exposure), or minor (isolated inconvenience). Critical is plausible severe impact. High is a major credible failure or severe failure judged unlikely. Medium is moderate impact or narrowly constrained major risk. Low is minor or well-bounded after controls. Inherent ratings are before controls. Residual column identifies remaining exposure conditional on controls and verification. Unknown high/critical control effectiveness is unresolved, not accepted risk.

## 10.8 Secure design controls

- Ingress, permission and attribution isolate the selected generation before hostname handling. Keep grant and document guards independent of public-facing UI status. Restrict optional host requests, verify effective grants, close admission on loss, and use safe reason enums.
- Worker commands validate exact operation/shape and sender role and scope. Ignore external messages, require generation-bound handles, and serialize state transitions. Clip bounded state and record a conservative terminal outcome on uncertainty. The first terminal cutoff wins.
- Local file validation starts with bytes, depth and token caps and duplicate-aware grammar. Reconstruct allowlisted immutable values and revalidate before worker state changes. Display through text nodes, fixed controls and packaged CSP. No imported URLs or remote code/resources. Inspect actual bundle and local dependencies before approval.
- Use explicit user gestures for capture, file actions and local writes. Protect persistence with create-only immutable records, serialized Delete and Save, read-back and stale handle invalidation. Use safe failure codes and no browser exceptions in UI or evidence.
- Comparison uses fixed compatibility checks and reason codes, separate from rendering and raw input. Verify provenance, scope, timing and baseline before calculating. Imported reports remain claims.

Every control above is proposed, with implementation and runtime evidence pending.

## 10.9 Release-blocking conditions

**Entire extension:** prohibit release for any prohibited-field retention or leakage, unauthorized outbound traffic, hostile file execution or invalid import state mutation, unreliable selected-tab isolation, unenforceable explicit boundaries, false completeness after uncertain continuity, resurrection after deletion, or permission behavior materially inconsistent with disclosure. A corrupt or unlicensed bundle also blocks distribution until a reviewed substitute is available.

**Comparison capability:** suppress pairing when required scope, markers, timing windows, fixture oracle, operator conditions or eligibility are unreliable, or comparison misrepresents observations. Standalone can proceed only after separate validation of every applicable privacy, isolation, data lifecycle and receipt-integrity gate. This is a fallback and not an assertion that every frozen requirement has passed. A material incompatibility requires owner review.

**Documentable limitations:** events Chrome does not expose, allowed-scope gaps, unsupported relationship buckets, fixture-only provenance and externally shared copy sensitivity are acceptable to disclose if supported capabilities still meet applicable frozen checks. A known gap affecting a run must be presented as incomplete or ineligible, not explained away as a general limitation.

Standalone fallback requires separately validated shared safeguards, applicable frozen MVP criteria and subsequent owner review. F-05 and F-06 remain shared capture/attribution/continuity gates; F-07 is a controlled bridge and timing gate that cannot waive shared safeguards; F-08 remains a parser, PSL, local supply-chain and licensing gate. Applicable failures in unauthorized messaging, shared attribution or storage integrity block whole-extension release. Required fixture coverage, matching conditions and deterministic acceptance remain comparison gates. No runtime release decision was made.

## 10.10 Residual risks and limitations

Chrome limits visibility through host grants, restricted browser pages, cache and worker reuse. Some attribution cannot be verified. Relationship describes registrable domains and not legal ownership. Synthetic fixture labels are for controlled evidence; unmatched third parties remain unclassified. Imported conditions and operator confirmations do not authenticate provenance or prove freshness. Sanitized exports can disclose browsing context and persist independently of local receipt deletion. The browser profile, OS and approved fixture are trust assumptions. Timing and ordering, worker interrupts, deletion and permission controls need runtime validation.

## 10.11 Threat-to-MVP traceability

| ID | Threats and control family | Future evidence |
|---|---|---|
| MVP-01 | THR-007/009/017, explicit authority and boundary guards | Sentinels, repeated/concurrent Stop and start/loss ordering. |
| MVP-02 | THR-004–006/017, tab/document and sender binding | Two-tab, iframe, navigation and redirect isolation. |
| MVP-03 | THR-005/021/022, conservative PSL and fixture labels | Suffix cases, labels, bundle proof. |
| MVP-04 | THR-007/008/025, fail-closed checkpoints | Worker termination, stale/lost state, no resume. |
| MVP-05 | THR-003/009, scoped grants and revocation | Denial/overlap/removal and limited standalone disclosure. |
| MVP-06 | THR-005/009/010/015, phase and fixture safeguards | Timing/marker/visible oracle and negative fixtures. |
| MVP-07 | THR-008/022/023, completeness and limitations | Complete/empty/incomplete labels and accessibility. |
| MVP-08 | THR-002/011–014/019/020/024, safe local transfer | Round trip, hostile and refused import state checks. |
| MVP-09 | THR-009/010/015/016/023, strict eligibility | All invalid classes and expected diff; reported provenance. |
| MVP-10 | THR-001–004/011–014/017–021/024/025, local boundary and deletion | Synthetic leakage scan, outbound trace, deletion/reload and quota. |


## Session 049 navigation trust boundary

The trusted packaged popup performs exact-target checks locally. The worker validates initiating context, run state, selected tab, origin and document evidence. It cannot independently verify the selected path. A compromised trusted popup could assert a different same-origin document. Sender authentication does not establish code correctness. Identical-target competing navigation can be observationally indistinguishable from the requested navigation. Observable ambiguity fails closed, and native qualification remains pending. The transient document identifier is limited to binding and qualification and is excluded from receipts and persistence.
