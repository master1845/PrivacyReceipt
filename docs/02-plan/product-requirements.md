# PrivacyReceipt product requirements

Stage 02A UX proposal · 15 December 2026 · Owner-approved UX proposal

## Product overview

PrivacyReceipt is a proposed Chrome Manifest V3 extension for inspecting eligible HTTP(S) request attempts Chrome exposes for one explicitly selected tab. A local receipt puts those observations in context. A controlled comparison lets a QA operator compare manual Accept and Reject choices across matched fresh normal Chrome profiles when both receipts qualify.

Manual Chrome QA testers and web developers are the owner-approved initial audience. They may need to explain which external domains appeared, whether that changed across choices, and what the observation supports. A guided run and a compact receipt with scope, limitations and provenance could make that work easier to reproduce and hand off.

| Basis | What it supports |
|---|---|
| Documented Stage 01 evidence | Primary-source competitor review identified substantial workflow overlap, including readable reports, local inspection and isolated consent comparisons. The Chrome feasibility review was based on documentation. Neither review exercised software. |
| Participant-reported evidence | Three retained de-identified questionnaire summaries describe some browser inspection experience. One describes difficulty interpreting network activity, and one reports comparing choices without a method or concrete finding. The convenience sample was small and technically skewed. Original responses and consent records were not independently verified. Outreach is closed. |
| Unvalidated assumptions | Recurring demand, a tool gap, adoption and willingness to grant permissions remain open. Usability and product uniqueness have not been established. |
| Product hypothesis | A guided local workflow with explicit coverage may reduce the effort of preparing and interpreting a comparable pair. It assumes effective grants and attribution, recoverable or detectably incomplete capture, interpretable receipts, and repeatable fixture conditions. |

See [Stage 01 discovery](../01-understand/discovery.md), [feasibility](../01-understand/technical-feasibility.md) and [closure](../01-understand/closure.md).

**Success criteria.** Future evidence must satisfy all ten [frozen checks](../01-understand/mvp-requirements.md#acceptance-checks), including both exact synthetic fixture pairs and the negative paths. A useful receipt explains observed scope and completeness and allows inspection, explicit export, optional local save and deletion. A credible comparison shows separately validated baseline and post-choice observations. Preserve bounded standalone receipts when comparison reliability cannot be demonstrated. An unmet acceptance check remains unverified or failed according to the available evidence.

**Boundaries and non-goals.** Scope is explicit Start and Stop, tab-scoped observation, registrable-domain relationships, independently authored synthetic fixture labels, local receipts, controlled manual comparison, sanitized JSON transfer and deletion. Excluded from this plan are cookie-content inspection, raw URL retention, request or response bodies, headers or credentials, automated consent interaction, tracker relationship graphs, Incognito, cloud services or sync, and unverified external tracker datasets. Comprehensive tracking detection, website safety, and legal compliance or violation claims are outside the product's measurement purpose.

## User personas and use cases

These personas are planning constructs. Neither represents a verified research participant.

| Persona | Use case | Information or action needed |
|---|---|---|
| Manual Chrome QA tester | Run a controlled Accept/Reject comparison and transfer a sanitized arm between profiles. | Prepare matching profiles, verify grants, follow timed phases, export and import, and see why an arm can or cannot be compared. |
| Web developer | Inspect observable requests and produce a standalone receipt for a selected tab. | See eligible attempts by registrable domain, relationship and provenance, with visible coverage. Export locally when a file is needed. |
| Both | Interpret empty, incomplete or invalid results and delete locally saved records. | Understand what was observed and why a result is limited, recover through independent receipts where usable, and remove a saved receipt explicitly. |

## Functional requirements and traceability

The [frozen acceptance table](../01-understand/mvp-requirements.md#acceptance-checks) is authoritative for the exact criteria. The table below maps those checks to the proposed journeys, surfaces and future verification. Wireframe numbers refer to the [UX wireframes](ux-wireframes.md).

| ID | Requirement and acceptance coverage | Journey and UI | User-visible behavior and fallback | Planned verification | Architecture dependency |
|---|---|---|---|---|---|
| MVP-01 | Start after confirmed grants for the selected tab. Exclude before-Start and after-Stop sentinels. Count eligible pre-Stop attempts once, with no new count on completion. Repeated Stop preserves the receipt. | Both captures. Popup 01, 02, 04, 05, 06, 07. | Explicit Start and Stop, clear selected-tab status, one finalized result. A repeated Start does not fork or retarget the run. | Ordered fixture timeline and counter snapshots, including sentinels, late completion and repeated Stop. | Authoritative start/stop cutoffs and action serialization. |
| MVP-02 | Zero contribution from a second tab. Attribute permitted iframe attempts and eligible redirect hops once to the right tab and document. Exclude unresolved attribution, tab ID `-1`, and replaced, closed or unrelated tabs. | Both captures. Popup 04–07 and receipt 10. | Attribute only to the selected run. Closure or unexpected navigation ends observation and shows an incomplete warning where appropriate. | Two-tab timeline with iframe, redirects, unresolved attribution, unexpected navigation, replacement and closure. | Committed document identity, navigation policy and per-hop routing. |
| MVP-03 | Use the committed top-level site and registrable-domain relationships, including multi-label/private suffixes, case and suffix lookalikes. Unknown stays unknown. Match only the intended synthetic domain with provenance. | Receipt interpretation, 08–10 and 16. | Show relationship and classification separately, with an unknown category and explicit provenance for synthetic matches. Unmatched third parties remain unclassified. | Agreed domain cases and rule matches with expected and observed relationship, label and source. | Local suffix data, normalization, rule semantics and revisions. |
| MVP-04 | Suspend and wake the worker. Counts and Start/Stop state survive intact or the run is incomplete. An uncertain gap cannot be complete. Finalized capture stays stopped and browser restart cannot silently resume it. | Both captures. Popup 04–07 and receipt 10. | Reflect recovered state only if continuity is established. Show interruption and partial observations where usable. | Worker lifecycle timeline with normal wake, uncertain gap, stop, restart and count sentinels. | Durable cutoff, checkpoints, recovery integrity and race ordering. |
| MVP-05 | Missing required grants block the fixture arm. Revocation ends or marks capture incomplete and excludes later events. Neither arm can qualify. Limited standalone capture identifies observed scope. | Preflight and interruption, 02, 03, 07, 10, 17. | Explain the missing scope and optional standalone path if bounded coverage is available. On loss, show which scope changed and end capture with an incomplete warning if the run is usable. | Deny a required grant and revoke it during an arm. Compare grants, UI states, later events and receipt eligibility. | Effective initiator/destination grants and revocation detection. |
| MVP-06 | Both counterbalanced pairs match the oracle exactly, with zero missing, duplicate or unexpected eligible attempts. A blocked required host or failed choice yields an incomplete or incomparable arm. | Controlled comparison 05–08 and 16–17. | Report baseline and post-choice separately. Failed load, readiness or choice prevents a valid comparison. | Versioned oracle and assertions, all four sanitized receipts, blocked-host and failed-choice cases. | Fixture hosts, stable request schedule and attribution, readiness/choice markers and phase clock. |
| MVP-07 | Completed, empty and incomplete runs show the correct state, phase counts, relationships, applicable synthetic provenance, permission scope and coverage limits. | Receipt 08–10. | Display attempt counts and reason for gaps. A zero count only describes what was observed. | Three synthetic receipt views or equivalent outputs checked for expected fields and warnings. | Safe receipt fields, coverage and interruption reasons. |
| MVP-08 | Explicit local export/import preserves allowed data and status exactly. Reject malformed, unsupported-version, oversized and schema-invalid files without state mutation. Imported text cannot execute or request resources. No silent persistence or upload. | File transfer 12–14 and receipt 15. | Confirm export, review a validated import locally, or show a safe error. The current selection and saved receipts survive a rejected file. | Cross-profile round trip, allowed-field equality and negative file/payload cases, including inert rendering. | Versioned allowlist, size bounds and safe parsing/rendering. |
| MVP-09 | Valid opposite-choice diff. Reject same choice, duplicate, incomplete, unconfirmed and mismatched pairs, including grants, timing and baseline. Preserve individual usable receipts and reasons. Imported conditions are reported. | Pairing and validation 15–17. | Only an eligible pair has a diff. Show separate baselines, post-choice results and per-arm coverage. Ineligible pairs show reasons and individual receipts. | Canonical expected diff and one case per invalidity class. | Run identity, condition provenance and compatibility rules. |
| MVP-10 | Zero raw URLs, paths, queries, fragments, cookies, headers, bodies, credentials or auth markers across messages, storage, logs, receipts and exports. Reduce in memory before component handoff. Allowlist and reject unsafe input without echo or retention. Zero extension-initiated outbound connections during capture/import/export. Deletion survives reload. | Scope, receipts and local management, 01–03, 08–14 and 18. | Domain-level output, explicit local actions, safe errors, persistent deletion of the app-held copy and clear exported-file limits. | Synthetic marker scan, storage inspection, outbound trace and delete/reload check. | Reduction boundary, bounded storage, safe import, and delete/write ordering. |

## Standalone receipt journey

1. Open the popup for the selected tab, choose Standalone and review what the extension can observe, the local handling and the limits. Opening the popup does not capture.
2. Review effective permissions before invoking any browser grant prompt. If a requested grant is denied, show the missing scope. Where meaningful bounded observation is possible, let the user review that smaller scope and opt into standalone capture. Otherwise keep Start unavailable.
3. Select **Start capture** explicitly. Bind the run to the selected tab and show that tab's safe context, effective scope and active status. Switching focus must not move the run. Reopening the popup shows the current run.
4. Select **Stop capture**. Freeze the observation boundary and show Finalizing, then a receipt as soon as available. Count eligible attempts that started before Stop once. A second Stop cannot alter the result.
5. Inspect completeness, request attempts, permitted scope, domain relationships, synthetic provenance and limits. A known-complete run with no observations shows an empty receipt. A tab closure, unexpected navigation or replacement, grant loss, or interruption with uncertain continuity ends the run with a specific incomplete warning when observations remain usable. If a receipt cannot be produced safely, show an error and a fresh-start path.
6. Optionally save the receipt locally or export sanitized JSON through separate explicit actions. From Saved receipts, review and confirm removal of the selected local record. Exported files remain outside the extension's deletion control.

## Controlled consent comparison journey

The [approved protocol](../01-understand/consent-methodology.md) governs this journey. Its timing and validity rules apply in full.

1. Prepare two fresh, unused, unsigned-in normal Chrome profiles, one per arm. Match Chrome and extension versions, device, locale, fixture revision, starting page, cookie and cache settings, enabled extensions and network conditions. Leave browser data as is. Verify the exact same effective HTTP(S) host scope for fixture page, request initiators and destinations in both profiles.
2. Open a blank selected tab, explicitly Start with grants confirmed, then navigate to the fixture. The initial load is baseline. Wait for the fixture readiness cue. If the page fails to load or the banner is absent, stop and repeat in a fresh profile. The fixture is versioned, uses controlled first- and third-party hosts, schedules requests deterministically and uses uncached responses without a fixture worker. The fixture URL belongs only in operator instructions.
3. Wait **10 seconds after readiness**, then manually choose **Accept optional cookies** or **Reject optional cookies** on the fixture. Use the distinct choice marker to record the observed choice and elapsed time. Keep click contents and full URLs out of the receipt. The readiness-to-choice target is **10 seconds ±1 second**. The two navigation-to-choice intervals can differ by **at most 1 second**.
4. Stay on the same tab for **10 seconds after the choice**, with no additional interaction by default. If scripted fixture interaction is used under the protocol, record it identically in both arms or mark them unmatched. Stop explicitly after the window closes. An early Stop is incomplete. A late Stop leaves events after the deadline outside the comparison window.
5. Export one sanitized receipt and import it locally in the other profile. Validate before rendering phase and per-domain comparisons, including Accept-only, Reject-only and shared domains. Show each arm's coverage and both phases separately. On failure, retain access to usable individual receipts.
6. For deterministic verification, run pair one **Accept then Reject**, and pair two **Reject then Accept**, using **four fresh profiles**. Both valid pairs must match the oracle exactly. Report repeats and failures together. Two pairs do not estimate variation on public websites.

**Evidence for comparison conditions.** Show effective grants, fixture identifier/revision, captured event timeline and readiness/choice markers as directly observed only when the runtime establishes them. Record browser and extension versions and other conditions as structured fields where observable. Profile freshness, being signed out and unused, and other conditions the extension cannot establish require explicit operator confirmation, including matching settings, extensions, device, locale, starting page and network as applicable. Display imported conditions as reported and retain their declared provenance. Import cannot establish profile freshness or independently verify operator confirmations.

**Expected synthetic fixture oracle.** Baseline is 2 attempts per arm (first-party document and neutral third-party resource). Post-choice is 3 for Accept and 2 for Reject (first-party acknowledgement and neutral third-party resource in both, plus one synthetic tracker match for Accept). Totals are 5 and 4. Expect matched baselines, one Accept-only domain and zero Reject-only domains. The neutral third party is unclassified. Count only permitted, attributable attempts that start within each phase. The main oracle has no redirects, with redirects covered separately by MVP-02. These are fixture expectations and no measurement has been performed.

## Capture state model

This is a proposed user-visible model. Active capture includes the two controlled observation phases. Navigation checks, permission and worker events may advance state even if the popup is closed. The state store and event ordering are 02B decisions.

| State | Trigger or next state | Actions and feedback | Dependency or failure |
|---|---|---|---|
| Idle | Open extension or return from a prior run → Permission preflight. | Choose mode and review scope. Start and Stop unavailable. Saved receipts and import are available outside an active run. | Identify eligible selected tab without exposing its raw URL. |
| Permission preflight | Confirm effective grants → Ready. Denial → guidance or Error when no usable path exists. | Review requested and granted scope, invoke the browser prompt, retry, choose a bounded standalone scope where available, or cancel. Start and Stop unavailable. | Scope check must include fixture initiators and destinations. |
| Ready to capture | Explicit Start → Active capture. Grant/tab change → preflight. | Start, change mode or cancel. Stop unavailable. | Revalidate scope and tab at Start. |
| Active capture | Standalone observes until Stop. Controlled run expects its first fixture navigation → Baseline observation. | Show selected-tab status and scope. Allow Stop. Start, retargeting, and changing mode unavailable. | Expected controlled navigation remains part of capture. Unexpected navigation, closure, replacement, grant loss or uncertain continuity ends the run. |
| Baseline observation | Fixture readiness starts the wait. Valid manual choice marker → Post-choice observation. | Show readiness and timing. Operator acts on the fixture. Allow Stop with incomplete outcome when the arm is cut short. Start and mode changes unavailable. | Missing readiness/banner, a missed or ambiguous choice or timing failure makes the arm incomplete or incomparable. |
| Post-choice observation | Choice starts 10-second window. Deadline closes window; explicit Stop → Finalizing. | Show choice and phase status. Stop remains available. Early Stop is incomplete. On late Stop show the closed observation window. Start unavailable. | A reliable marker and clock separate eligible phase events. |
| Stopping or finalizing | First Stop or terminating event fixes the cutoff → Complete, Incomplete or Error. | Show progress. Disable Start and extra Stop actions while retaining idempotent Stop behavior. | Reconcile eligible counts once and exclude later events. |
| Complete | Finalized, with continuity established for declared scope. | View receipt, save/export explicitly, or return to Idle. Stop cannot change receipt. | A complete capture can still fail comparison checks. |
| Incomplete | Finalized with a known gap or unusable required window. | Show reason and usable observations, with standalone viewing and explicit save/export where safe. Pair cannot qualify. Start a new run through preflight. | Uncertain worker continuity always blocks completeness. |
| Error | Preflight, capture or finalization cannot proceed safely. | Show safe reason and remedy, then return to preflight or Idle. No receipt offered unless safe usable observations exist. | Never silently resume after browser restart. A duplicate Start or Stop cannot create a second run or mutate a finalized receipt. |

## Receipt state model

| Dimension | Proposed behavior |
|---|---|
| Completeness | Complete means finalized within declared scope. Incomplete gives a specific reason and shows only usable partial observations. Incomplete never becomes comparable through saving, export or import. |
| Observation count | A complete receipt may be empty. Show zero observed attempts with coverage. If an incomplete run has zero attempts, retain the incomplete warning alongside the count. Neither case supports a conclusion about tracking outside observation. |
| Origin | Locally generated and imported receipts identify their origin. Import preserves allowed data and the original capture status, and displays conditions as reported. The local import origin is distinct from capture status. |
| Persistence | New or imported working receipts remain unsaved until an explicit Save. A locally saved receipt can be opened, exported or deleted. After confirmed deletion, the saved record is gone and reload cannot restore it. Any comparison using the deleted app-held record clears that selection. External copies remain. |
| Invalid import attempt | A failed attempt produces an error, creates no receipt and changes neither saved data nor the selected pair. Offer a new file selection or return. |

## Comparison state model

| State | Trigger and behavior |
|---|---|
| No receipt selected | Offer a usable local or validated imported receipt. Display the fresh-profile protocol entry point. |
| Awaiting second receipt | Show first receipt with choice, provenance and completeness. Select or import the other arm, or open the first receipt. Failed import preserves this state. |
| Validating receipts | Check both arms before showing a comparison. Provide progress and allow return to selection. |
| Eligible comparison | Show separate baseline and post-choice attempt counts and per-domain presence/counts, along with each arm's coverage and condition provenance. Confirm validity within declared coverage. |
| Ineligible comparison | Explain concrete reasons, offer each usable receipt, and allow replacement or a fresh run. Suppress the diff. |
| Validation error | If the check cannot complete, explain the failure and allow retry or another selection. Keep usable receipts available and suppress the diff. |

Reject a same-choice or duplicate pair, non-controlled or incomplete run, unconfirmed required condition, unknown or mismatched grant, blocked required host, mismatched fixture or protocol revision, mismatched environment or interactions, late capture, missing or ambiguous choice/readiness, early Stop, timing outside tolerance, unmatched reload/navigation, permission loss, or attribution ambiguity/uncertain continuity affecting the measurement. An unexplained baseline mismatch prevents a comparable result. A baseline difference requires explicit allowance in the applicable oracle, and the current deterministic oracle requires a matched baseline. Invalid imports cannot supply a comparison arm. If controlled comparison proves unreliable, preserve usable standalone receipts without a diff.

## Privacy and trust requirements

- Explain browser-level grants and effective scope before Start. Processing is tied to the selected tab even if browser permissions have broader reach. Show retained grants and where the user can revoke them. Surface limited coverage and revocation distinctly.
- Keep capture, classification, storage, import and export browser-local. Reduce browser-provided URLs in memory before handing data to another component. Use allowlisted data, no cookie inspection and no retained raw URL, path, query, fragment, header, credential or body data. Treat even sanitized domains and run conditions as potentially sensitive.
- Label counts **observed request attempts**. Explain that an attempt alone cannot establish delivery, data collection, tracking activity or legal violations. Ungranted hosts, browser restrictions, cache, service worker reuse and unresolved attribution can hide activity. Domain relationship describes the registrable-domain relationship and does not establish company ownership.
- Keep synthetic labels tied to the fixture rule and revision. Unmatched domains remain unclassified. Indicate capture interruptions before the count and explain the cause when known.
- Use explicit export of sanitized JSON with a scope preview and sharing caution. Validate import locally before use and offer an explicit Save separately. Show safe import errors without echoing rejected content. Explain that deleting a saved receipt removes the local record and exported copies must be managed separately.

These are planned behaviors. Privacy claims depend on verification of capture, storage, outbound activity and import/export under MVP-08 and MVP-10.

## Accessibility and usability requirements

- Give all actions predictable keyboard order, visible focus and meaningful accessible names. Return focus to the invoking control after cancellation and move it to the relevant heading or error after a view change.
- Announce grant, capture, finalization and validation status with screen-reader-compatible text. Announce phase changes without reading each timer tick. Pair visual states with text or symbols that are independently understandable.
- Use readable, resizable text, sufficient contrast, and layouts that keep actions and warnings usable when zoomed. Use descriptive table captions, associated row and column headers, and a coherent reading order across both arms and phases.
- Explain what happened and the available recovery in plain language. Give deletion a named target, a clear cancel path and explicit confirmation. Validate keyboard use, focus, announcements, contrast, zoom and table navigation later.

## Open questions and dependencies

| Package | Questions to resolve |
|---|---|
| 02B — Architecture and Privacy Design | Minimum effective grants and retained permissions. Tab and document attribution for initial navigation, iframes and redirects. Worker continuity and ordering of Start/Stop, revocation and navigation. Marker trust and clock boundary. Versioned allowlist, provenance, run identity, size limits, local persistence and permission disclosure. Threat model for hostile input, storage and deletion races. Feasibility of popup-to-larger-view handoff. |
| 02C — Testing and Implementation Strategy | Choose test cases and evidence capture for all ten checks, including fixture timing and exact counts, inaccessible hosts, isolation, worker restart, stale writes/deletion, imported payload handling, privacy sentinels, outbound requests and accessibility. Plan Chrome/extension version records, expected versus observed evidence, repeat/failure reporting and a release gate for standalone fallback. |

The [competition checklist](../CONTEST_REQUIREMENTS.md) tracks submission evidence and open official requirements. The 02A planning record is in [Session 009](../../evidence/sessions/009-plan-product-ux.md).
