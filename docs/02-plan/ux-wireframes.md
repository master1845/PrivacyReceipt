# PrivacyReceipt UX wireframes

Stage 02A proposal · 15 December 2026 · Owner-approved UX proposal

The compact popup handles consent to capture, mode, scope and live status. Receipt tables, saved receipt actions, JSON transfer and comparison use an approved UX proposal for a larger extension-owned view, with technical feasibility pending 02B architecture review. The fixture's consent controls belong to the fixture page. Capture status and guidance must remain recoverable if the popup closes during manual fixture interaction. See the [product requirements and state models](product-requirements.md), [frozen MVP checks](../01-understand/mvp-requirements.md#acceptance-checks) and [approved protocol](../01-understand/consent-methodology.md).

Square brackets indicate controls or labelled placeholders. All domain names are synthetic illustrations. Fixture counts are from the approved oracle and are illustrative planning data. No test or measurement produced these numbers.

## 01 — Idle

**Surface** · Popup

```text
PrivacyReceipt
Selected tab: example.test
Mode: (o) Standalone  ( ) Controlled fixture
Observe permitted request attempts in this tab.
Processing and receipts stay in this browser.
[Review permissions]   [Saved receipts]   [Import JSON]
```

- **Purpose** · Choose the job and understand the capture boundary.
- **Primary action** · Review permissions
- **Secondary actions** · Change mode, open saved receipts, import JSON or close the popup.
- **Displayed information** · Selected-tab registrable domain when available, mode, local handling and scope summary.
- **Requirements** · MVP-01, MVP-05, MVP-08, MVP-10
- **Transitions** · Idle → preflight. Saved receipts and import open the proposed larger view.
- **Error or limitation copy** · Opening the extension does not start capture. If the tab is unavailable, explain how to select an eligible tab.
- **Accessibility** · Label the mode choices and put the explanation before the permission action in reading order.

## 02 — Permission preflight

**Surface** · Popup

```text
Review capture permissions
Selected tab: blank tab  |  Mode: Controlled fixture
Required scope: fixture.test, neutral.test, tracker.test
Effective grants: fixture.test, tracker.test
Chrome needs access to destinations and request initiators.
Capture applies to the selected tab after you start.
[Grant required scope]  [Back]
[Start capture] (available after scope is confirmed)
```

- **Purpose** · Explain the browser prompt and confirm effective scope.
- **Primary action** · Grant required scope, then explicitly Start capture
- **Secondary actions** · Back, or review retained grants and where to revoke them.
- **Displayed information** · Required and effective host scope, mode, safe tab context and the effect of granting access. Domains are illustrative.
- **Requirements** · MVP-01, MVP-05, MVP-10
- **Transitions** · Preflight → ready after successful confirmation → active on explicit Start. Denial → 03.
- **Error or limitation copy** · Browser-level access can reach beyond one tab. PrivacyReceipt limits capture to the selected tab.
- **Accessibility** · Restore focus after the browser prompt, announce the grant result and explain why Start is unavailable.

## 03 — Permission denied or insufficient coverage

**Surface** · Popup

```text
Required access is missing
Missing scope: neutral.test
This fixture arm needs all required hosts.
[Review permissions]   [Back]
[Review limited standalone capture] (when available)
```

- **Purpose** · Explain why the fixture cannot start and expose a bounded fallback when possible.
- **Primary action** · Review permissions
- **Secondary actions** · Back, or review limited standalone scope if meaningful coverage is available.
- **Displayed information** · Missing host scope, fixture eligibility and fallback availability.
- **Requirements** · MVP-01, MVP-05, MVP-07
- **Transitions** · Preflight denial → retry, Idle or standalone preflight. No fixture arm is created.
- **Error or limitation copy** · Limited coverage. Some requests may be outside the permissions you granted.
- **Accessibility** · Announce the denial in text, with recovery adjacent to the reason.

## 04 — Active standalone capture

**Surface** · Popup

```text
Capturing request attempts
Selected tab: example.test  |  Mode: Standalone
Effective scope: example.test, neutral.test
Coverage: permitted and attributable requests only
[Stop capture]
```

- **Purpose** · Show that observation is active in the original selected tab.
- **Primary action** · Stop capture
- **Secondary actions** · Close and reopen the popup to review the same run.
- **Displayed information** · Mode, safe tab context, effective grants and limited coverage.
- **Requirements** · MVP-01, MVP-02, MVP-04, MVP-05
- **Transitions** · Ready → active → Finalizing. Tab closure, replacement, unexpected navigation, grant loss or an uncertain gap can terminate capture.
- **Error or limitation copy** · Switching tabs does not move capture. If scope is revoked, show an incomplete result where usable.
- **Accessibility** · Announce active status once and keep Stop visible and keyboard reachable.

## 05 — Controlled baseline observation

**Surface** · Popup guidance paired with manual fixture actions

```text
Controlled fixture | Baseline
Selected tab: fixture.test  |  Required scope confirmed
Initial fixture load counts toward baseline.
Wait for readiness. Choose 10 seconds after the cue.
Readiness-to-choice target: 10 s (+/- 1 s)
[Stop capture] (stopping early makes this arm incomplete)
```

- **Purpose** · Guide the operator from pre-navigation capture into the baseline.
- **Primary action** · Navigate manually in the selected blank tab after Start, then wait for the fixture cue.
- **Secondary actions** · Stop capture if readiness or the banner is missing. Begin again in a fresh profile.
- **Displayed information** · Mode, safe tab context, effective-scope status and readiness/timing guidance.
- **Requirements** · MVP-01, MVP-02, MVP-05, MVP-06, MVP-09
- **Transitions** · Active → Baseline on expected fixture navigation. Valid choice marker → Post-choice. Failed load or missing cue → incomplete or incomparable.
- **Error or limitation copy** · If the fixture or banner does not load, stop this run and repeat in a fresh profile.
- **Accessibility** · Expose phase changes through text announcements. Keep instructions available if the popup closes.

## 06 — Manual consent choice and post-choice observation

**Surface** · Fixture action with popup guidance

```text
FIXTURE TAB (manual choice)
[Accept optional cookies]   [Reject optional cookies]
---------------------------------------------------
PRIVACYRECEIPT | Post-choice
Choice marker: Accept  |  Observation window: 10 s
Keep this tab open and wait for the window to close.
[Stop capture]
```

- **Purpose** · Record the fixture's manual choice and guide the post-choice window.
- **Primary action** · Choose once on the fixture at the target time. Explicitly Stop after the post-choice window.
- **Secondary actions** · Review phase status or stop early with an incomplete result.
- **Displayed information** · Observed choice if established, phase duration, same-tab guidance and window-closed status when applicable.
- **Requirements** · MVP-01, MVP-06, MVP-09
- **Transitions** · Baseline → Post-choice on the marker → Finalizing on Stop. Deadline closes the window without replacing explicit Stop.
- **Error or limitation copy** · Early Stop makes the arm incomplete. A late Stop does not add post-deadline events. A missed or ambiguous choice prevents comparison.
- **Accessibility** · Keep fixture and extension actions distinct. Announce the choice, phase and deadline once.

## 07 — Capture finalization

**Surface** · Popup

```text
Finalizing receipt
Capture stopped. Preparing the request summary...
[Stop capture] (unavailable)
```

- **Purpose** · Confirm the observation boundary has closed and reflect finalization.
- **Primary action** · Open the receipt when ready.
- **Secondary actions** · Close and reopen the popup to recover the same status or outcome.
- **Displayed information** · Stopped status and accessible progress feedback.
- **Requirements** · MVP-01, MVP-02, MVP-04, MVP-05
- **Transitions** · Stopping → Complete, Incomplete or Error. Repeated Stop has no effect.
- **Error or limitation copy** · If finalization cannot produce a usable receipt, explain the failure and offer a new run through preflight.
- **Accessibility** · Announce finalization and move focus to the receipt heading or the recovery message.

## 08 — Complete receipt

**Surface** · Receipt view

```text
Complete | Controlled fixture | Locally generated
Fixture revision: [revision]  |  Observed choice: Accept
Expected synthetic fixture data (illustrative)
Attempts: Baseline 2 | Post-choice 3 | Total 5
Domain        Relationship  Classification          Base  Post
fixture.test  First-party   -                          1     1
neutral.test  Third-party   Unclassified               1     1
tracker.test  Third-party   Synthetic fixture match    0     1
Label source: independently authored rule [revision]
Effective scope: fixture.test, neutral.test, tracker.test
Coverage: permitted, attributable attempts only
[Save locally]  [Export JSON]  [Compare receipts]
```

- **Purpose** · Make scope, counts and classification interpretable.
- **Primary action** · Review the observation phases and domain rows.
- **Secondary actions** · Save locally, export JSON, or select this controlled arm for comparison.
- **Displayed information** · Completeness, origin, mode, choice, fixture revision, phase counts, domain relationships, label provenance, scope and coverage. Standalone shows one capture phase and omits choice.
- **Requirements** · MVP-03, MVP-06, MVP-07, MVP-08, MVP-09, MVP-10
- **Transitions** · Complete → explicit save, export or comparison selection. Completeness alone does not establish eligibility.
- **Error or limitation copy** · Synthetic fixture match. This label comes from a fixture rule. Request attempts alone cannot establish delivery or tracking.
- **Accessibility** · Use a descriptive caption and associated headers. Put the scope summary before the table and make provenance readable without hover.

## 09 — Empty receipt

**Surface** · Receipt view

```text
Complete | No attempts observed
Standalone | Locally generated
Capture phase: 0 observed request attempts
Effective scope: example.test
No domain rows within this capture's observed scope.
Some requests may be outside Chrome's visibility.
[Save locally]  [Export JSON]
```

- **Purpose** · Explain a zero count within a completed capture's declared scope.
- **Primary action** · Review scope and the zero count.
- **Secondary actions** · Save locally, export JSON or return.
- **Displayed information** · Mode, origin, completeness, phase count, no rows and effective scope.
- **Requirements** · MVP-05, MVP-07, MVP-08, MVP-10
- **Transitions** · Complete with zero observed attempts → same standalone receipt actions.
- **Error or limitation copy** · No request attempts were observed within this capture's scope. Activity outside that scope may be invisible.
- **Accessibility** · State the empty result in plain text. Avoid an unlabelled empty table.

## 10 — Incomplete receipt

**Surface** · Receipt view

```text
Incomplete | Controlled fixture | Locally generated
Fixture: [identifier and revision]  |  Choice: unavailable
Capture interrupted. Continuity could not be confirmed.
Partial attempts: Baseline [count] | Post-choice unavailable
[Permitted domain summaries and provenance where available]
Effective scope before interruption: [granted hosts]
Comparison unavailable for this capture.
[Save locally]  [Export JSON]  [Back]
```

- **Purpose** · Make partial evidence usable without implying complete coverage.
- **Primary action** · Review the cause and usable observations.
- **Secondary actions** · Save or export a safe partial receipt, or return to start a fresh run.
- **Displayed information** · Completeness, origin, mode, phase availability, domain summaries, provenance, last effective scope and any known choice.
- **Requirements** · MVP-02, MVP-03, MVP-04, MVP-05, MVP-07, MVP-08, MVP-09, MVP-10
- **Transitions** · Finalizing → Incomplete. Saving or importing never makes the run comparable.
- **Error or limitation copy** · Capture interrupted. These observations cover only part of the run. Show the specific known cause, such as permission loss or tab closure.
- **Accessibility** · Put the warning before counts and use text for unavailable values.

## 11 — Saved receipt management

**Surface** · Receipt view

```text
Saved receipts | Stored in this browser
Receipt         Mode        Completeness  Origin
example.test    Standalone  Complete      Locally generated
Fixture arm     Controlled  Incomplete    Imported
[Open selected receipt]  [Delete selected receipt]  [Import JSON]
```

- **Purpose** · Find and manage explicitly saved local receipts.
- **Primary action** · Open the selected receipt.
- **Secondary actions** · Open the delete confirmation, import JSON or return to the popup.
- **Displayed information** · Safe receipt labels, mode, completeness and origin. Empty list text when there are no saved records.
- **Requirements** · MVP-07, MVP-08, MVP-10
- **Transitions** · Saved record → Open or deletion confirmation. Import remains unsaved until explicit Save.
- **Error or limitation copy** · Exported JSON files are managed separately.
- **Accessibility** · Give row actions the target receipt name in their accessible labels and announce the updated list after deletion.

## 12 — JSON export

**Surface** · Receipt view

```text
Export sanitized JSON
Receipt: [safe label]  |  Status: [completeness]
Includes domain summaries, counts and allowed run conditions.
Domain names may reveal browsing context.
[Download JSON]  [Cancel]
```

- **Purpose** · Make transfer explicit and show what the exported file contains.
- **Primary action** · Download JSON
- **Secondary actions** · Cancel or return to the receipt.
- **Displayed information** · Safe receipt label, preserved capture status and included data categories.
- **Requirements** · MVP-08, MVP-10
- **Transitions** · Receipt → explicit local export → return. Export does not save a local extension record.
- **Error or limitation copy** · If download fails, explain the failure and keep the source receipt available.
- **Accessibility** · Identify filename and format safely when available, announce success or failure, and restore focus after cancel.

## 13 — JSON import

**Surface** · Receipt view

```text
Import sanitized JSON
Choose a PrivacyReceipt JSON file to validate on this device.
Imported conditions are reported by the source receipt.
[Choose JSON file]  [Cancel]
After validation: [Open receipt]  [Use in comparison]
```

- **Purpose** · Bring an arm from another profile or open a standalone receipt locally.
- **Primary action** · Choose a JSON file and review after validation.
- **Secondary actions** · Cancel, use the validated receipt in comparison when appropriate, or explicitly save from the receipt.
- **Displayed information** · Local validation and unsaved import status, source provenance and preserved capture completeness.
- **Requirements** · MVP-08, MVP-09, MVP-10
- **Transitions** · Choose → validate → imported unsaved receipt or pairing selection. Rejected file → 14.
- **Error or limitation copy** · Import cannot establish profile freshness. Saving requires a separate action.
- **Accessibility** · Use a labelled file picker and announce validation result without reading file content.

## 14 — Invalid import

**Surface** · Receipt view

```text
Import failed
This file uses an unsupported receipt version.
Your current receipts and selection are unchanged.
[Choose another file]  [Back]
```

- **Purpose** · Explain rejection safely and let the operator recover.
- **Primary action** · Choose another file
- **Secondary actions** · Return to the previous state.
- **Displayed information** · Safe reason for malformed, unsupported-version, oversized, schema-invalid or unsafe input.
- **Requirements** · MVP-08, MVP-09, MVP-10
- **Transitions** · Import validation → error. No receipt, saved record or comparison arm is created.
- **Error or limitation copy** · This file could not be imported. Choose a supported PrivacyReceipt JSON file. Never echo rejected fields.
- **Accessibility** · Focus the error heading and expose the reason and recovery as readable text.

## 15 — Awaiting second receipt

**Surface** · Comparison view

```text
Select the opposite-choice receipt
Selected: Accept | Complete | Locally generated
Expected: Reject in a fresh, matched normal Chrome profile
[Import JSON]  [Choose saved receipt]  [Open Accept receipt]
[Clear selection]
```

- **Purpose** · Guide the second-arm selection and explain its eligibility requirements.
- **Primary action** · Import or select the other arm.
- **Secondary actions** · Inspect or clear the first selection.
- **Displayed information** · First arm, choice, completeness and origin. Give protocol guidance and distinguish reported conditions.
- **Requirements** · MVP-06, MVP-08, MVP-09
- **Transitions** · No receipt → one selected → validating both. Invalid import preserves the first selection.
- **Error or limitation copy** · A complete receipt may still be incompatible. Both arms must qualify before a diff is shown.
- **Accessibility** · Label actions with the relevant arm and announce when both are ready for validation.

## 16 — Eligible Accept versus Reject comparison

**Surface** · Comparison view

```text
Eligible within declared coverage | Controlled fixture
Expected synthetic fixture data (illustrative)
Phase                            Accept   Reject
Baseline                              2        2
Post-choice                           3        2
Total                                 5        4

                              BASELINE A/R   POST-CHOICE A/R
fixture.test | First-party         1 / 1          1 / 1
neutral.test | Third-party         1 / 1          1 / 1
tracker.test | Third-party         0 / 0          1 / 0
Accept-only: tracker.test  |  Reject-only domains: 0
neutral.test: shared, unclassified
tracker.test: synthetic fixture match [rule revision]

Both arms: Complete | Matched effective host scope and baseline
Accept: Locally generated | Reject: Imported (conditions reported)
Captured fields: [grants, fixture revision, timing and marker]
Operator confirmations: [freshness and matched settings]
Coverage: eligible attempts observed within each arm's scope
[Open Accept receipt]  [Open Reject receipt]  [Change selection]
```

- **Purpose** · Compare the two eligible arms with baseline and post-choice observations visible.
- **Primary action** · Review per-phase and domain-level differences.
- **Secondary actions** · Open either receipt or change the selected pair.
- **Displayed information** · Complete statuses, choices, counts, relationships, source labels, permission scope and per-arm coverage. Show individual scope values and each condition's evidence source in details.
- **Requirements** · MVP-03, MVP-06, MVP-07, MVP-08, MVP-09
- **Transitions** · Validating → Eligible within declared coverage. Changed selection requires validation again.
- **Error or limitation copy** · Expected synthetic fixture results. A request attempt alone does not establish delivery, tracking, data collection or compliance.
- **Accessibility** · Use table captions and explicit Accept and Reject header associations for both phases. Identify shared and choice-only domains in text.

## 17 — Invalid or ineligible comparison

**Surface** · Comparison view

```text
Comparison unavailable
These receipts have different effective permission scopes.
No paired difference is available.
[Open first receipt]  [Open second receipt]
[Change selection]   [Review fresh-profile protocol]
```

- **Purpose** · Explain why the pair is unusable while preserving valid receipt access.
- **Primary action** · Review reasons and choose another arm if available.
- **Secondary actions** · Open each usable receipt or review the protocol. Offer retry if validation could not finish.
- **Displayed information** · Concrete reason and affected arm or condition. Include eligibility classes from the product requirements.
- **Requirements** · MVP-05, MVP-06, MVP-08, MVP-09
- **Transitions** · Validating → Ineligible or Validation error → replacement, retry where appropriate, or standalone viewing.
- **Error or limitation copy** · These receipts cannot be compared under the controlled protocol. Give specific reasons and suppress the diff.
- **Accessibility** · Announce status, present reasons as a readable list, and give each receipt action a distinct name.

## 18 — Receipt deletion confirmation

**Surface** · Receipt view

```text
Delete saved receipt?
Receipt: [safe receipt label]
This removes the saved copy from this browser.
Exported JSON files will remain.
[Cancel]  [Delete saved receipt]
```

- **Purpose** · Prevent accidental removal and show what the deletion affects.
- **Primary action** · Delete saved receipt explicitly.
- **Secondary actions** · Cancel and return to the receipt.
- **Displayed information** · Target record, local removal scope and exported-file limit.
- **Requirements** · MVP-10
- **Transitions** · Saved → Confirmation → Deleted on successful removal, or back to Saved on cancel or failure.
- **Error or limitation copy** · After success announce deletion. If removal fails, explain that failure and keep the record available.
- **Accessibility** · Focus Cancel on entry and the next meaningful list item or heading after deletion. Use a clearly labelled destructive control.

## Controlled run and illustrative results

Start in a blank selected tab before fixture navigation, under verified exact scope for page, initiators and destinations. Use separate fresh, unused, unsigned-in normal Chrome profiles and match Chrome and extension versions, fixture revision, starting page, device, locale, cookie/cache settings, enabled extensions and network conditions. Show operator confirmations apart from directly observed conditions and label imported conditions as reported. Keep the fixture URL in operator instructions only.

Wait **10 seconds from readiness** before the manual choice, with **±1 second** tolerance. Navigation-to-choice durations must differ by **at most 1 second** across arms. Keep the same tab open for **10 seconds after the choice**, without other interaction by default. Any approved scripted interaction must match and be recorded for both arms. Stop explicitly after the window closes. An early Stop is incomplete, and late Stop cannot extend the comparison window. The verification order is **Accept → Reject**, then **Reject → Accept**, across **four fresh profiles**. Report repeats and failures alongside any valid results.

| Expected synthetic fixture attempts | Accept | Reject |
|---|---:|---:|
| Baseline | 2 | 2 |
| Post-choice | 3 | 2 |
| Total | 5 | 4 |

The oracle expects matched baselines, one Accept-only synthetic tracker domain, zero Reject-only domains and a shared unclassified neutral third party. Keep phase counts, domain relationship, classification and per-arm coverage visible. Suppress the diff when validation fails and preserve standalone access to usable receipts.

## Microcopy

| Context | Proposed wording |
|---|---|
| Start | **Start capture**. Observe permitted request attempts in this tab until capture stops. |
| Stop | **Stop capture**. Finish this run and open the receipt. |
| Permissions | Chrome needs access to the request destination and the site that initiated it. PrivacyReceipt captures only in the selected tab. |
| Limited coverage | Some requests may be outside the granted scope or Chrome's visibility. |
| Interrupted | Capture interrupted. Continuity could not be confirmed. |
| Empty | No request attempts were observed within this capture's scope. Activity outside the scope may be invisible. |
| Incomplete | This receipt contains partial observations. It cannot be used for a controlled comparison. |
| Invalid import | This file could not be imported. Choose a supported PrivacyReceipt JSON file. |
| Invalid comparison | These receipts cannot be compared under the controlled protocol. Open either usable receipt to review its observations. |
| Delete | Delete this saved receipt from this browser? Exported JSON files will remain. |
| Synthetic provenance | Synthetic fixture match. This label comes from the fixture rule set and applies to the controlled demonstration. |
