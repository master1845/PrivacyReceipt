# Session 010 — Original architecture planning prompt

Source: participant-provided Stage 02B text attachment for Session 010. This fenced block preserves the attached request verbatim.

````text
# PrivacyReceipt — Stage 02B: Architecture and Privacy Design

## 1. Project and session context

- Project: PrivacyReceipt
- Competition: GeeksforGeeks Build with Codex One-Month Challenge
- Workshop date: November 28, 2026
- Lifecycle stage: 02 — Plan
- Work package: 02B — Architecture and Privacy Design
- Session ID: `010-plan-architecture-privacy`
- Codex thread: `02 — Plan | PrivacyReceipt`
- Workspace: `E:\privacyreceipt\PrivacyReceipt`
- GitHub repository: `https://github.com/master1845/PrivacyReceipt`
- Branch: `main`
- Approved starting commit: `e1748651f8fc93eeee309f55b09109dd217a9fa1`
- Recommended model: GPT-6.2 Sol
- Recommended reasoning effort: High

Stage 00 Foundation and Stage 01 Understand are complete, owner-approved, published and independently verified.

Stage 02A Product Requirements and UX is complete, owner-approved, finalized, published and independently verified.

The approved Stage 02A publication commit is:

`e1748651f8fc93eeee309f55b09109dd217a9fa1`

Commit message:

`docs(plan): finalize approved product requirements and UX`

Parent:

`d531ade65a83c657c426ddf6aea12a50b24baff9`

The project now advances to architecture and privacy planning only.

## 2. Explicit owner authorization

The owner provided the following authorization:

> I acknowledge the independent publication verification and approve commit e1748651f8fc93eeee309f55b09109dd217a9fa1 as the new repository baseline.
>
> I explicitly authorize Stage 02B — Architecture and Privacy Design, Session 010-plan-architecture-privacy, for documentation-only planning.
>
> I approve the proposed deliverables and recommend GPT-6.2 Sol with High reasoning effort.
>
> Application implementation, dependency changes, runtime tests, Git commits, pushes, Stage 02C, Stage 02D and Stage 03 Build remain unauthorized unless separately approved.

This session authorizes:

- Repository inspection.
- Review of existing requirements, methodology, feasibility and UX documentation.
- Architecture research using authoritative sources where necessary.
- Documentation-only architecture design.
- Technical decision proposals and alternatives.
- Receipt data-contract and validation planning.
- Privacy and security threat modeling.
- Architecture-to-requirement traceability.
- Static documentation verification.
- Updating corresponding project tracking and evidence records.

This session does NOT authorize:

- Application implementation.
- Creating application scaffolding.
- Creating an actual extension manifest.
- Creating executable JavaScript or TypeScript application files.
- Creating executable JSON Schema files.
- Creating runnable fixtures.
- Installing, upgrading or modifying dependencies.
- Creating lockfiles.
- Running Chrome extension experiments or runtime tests.
- Running application builds.
- Executing proof-of-concept implementations.
- Modifying the frozen MVP acceptance criteria.
- Modifying the approved consent methodology.
- Expanding the product scope.
- Beginning Stage 02C.
- Beginning Stage 02D.
- Beginning Stage 03 Build.
- Staging files.
- Creating Git commits.
- Pushing to GitHub.
- Rewriting Git history.
- Fabricating evidence.

Illustrative pseudocode, proposed manifest excerpts, JSON examples, state diagrams, data contracts and algorithm descriptions are permitted inside Markdown planning documents only.

Do not confuse architecture proposals with implemented behavior.

## 3. Repository preflight

Before modifying any files:

1. Verify the working directory and repository root.
2. Verify the current branch.
3. Verify the configured fetch and push remote.
4. Verify the current HEAD.
5. Verify the local origin/main tracking reference.
6. Verify the working tree and staging area.
7. Verify applicable AGENTS.md instructions.
8. Verify live GitHub main through an available authorized method.

Expected baseline:

```text
Repository: https://github.com/master1845/PrivacyReceipt
Branch: main
HEAD: e1748651f8fc93eeee309f55b09109dd217a9fa1
Working tree: clean
Index: empty
```

Use appropriate read-only Git commands, including:

```powershell
Get-Location
git rev-parse --show-toplevel
git branch --show-current
git remote -v
git rev-parse HEAD
git rev-parse refs/remotes/origin/main
git status --short --branch --untracked-files=all
git diff --name-status
git diff --cached --name-status
git log -1 --oneline
```

Use the GitHub connector or live remote Git inspection where available.

If the live remote has advanced unexpectedly, the working tree is dirty, the index is nonempty, or the approved baseline does not match, stop before editing and report the discrepancy.

Do not automatically merge, rebase, reset, stash, discard or overwrite changes.

If live remote verification is unavailable, distinguish that limitation from successful local verification. Report the limitation before proceeding with edits and await clarification if the approved baseline cannot be adequately established.

## 4. Read the governing project documents

Read the complete relevant contents of:

- `AGENTS.md`
- `PROJECT_PLAN.md`
- `README.md`
- `docs/00-master-plan.md`
- `docs/PROGRESS.md`
- `docs/DECISIONS.md`
- `docs/CONTEST_REQUIREMENTS.md`
- `docs/01-understand/discovery.md`
- `docs/01-understand/technical-feasibility.md`
- `docs/01-understand/consent-methodology.md`
- `docs/01-understand/mvp-requirements.md`
- `docs/01-understand/closure.md`
- `docs/02-plan/product-requirements.md`
- `docs/02-plan/ux-wireframes.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- `evidence/SESSION_TEMPLATE.md`
- `evidence/sessions/006-understand-browser-dataset-feasibility.md`
- `evidence/sessions/008-understand-final-publication.md`
- `evidence/sessions/009-plan-product-ux.md`
- `evidence/prompts/009-plan-product-ux.md`

Locate additional applicable instructions if present.

The authoritative product requirements are the frozen Stage 01 MVP criteria and approved consent methodology.

The approved Stage 02A PRD and UX wireframes govern the intended product behavior.

The current master roadmap and decision log govern authorization and schedule.

PROJECT_PLAN.md contains historical proposals. Do not restore excluded historical features.

Identify and report any material conflicts rather than silently changing approved requirements.

## 5. Record the Stage 02B authorization and publication baseline

Record the owner's explicit Stage 02B authorization in the appropriate project tracking and evidence documents.

Record that:

- Stage 02A is complete and owner-approved.
- Stage 02A publication was independently verified in ChatGPT.
- The verified publication commit is `e1748651f8fc93eeee309f55b09109dd217a9fa1`.
- The owner approved that commit as the Session 010 baseline.
- Stage 02B is authorized for documentation-only planning.
- Stage 02C and 02D remain pending.
- Stage 03 Build remains unauthorized.
- Git staging, commits and pushes remain unauthorized for this session.

Do not mark Stage 02B complete before owner review.

Do not mark Stage 02 Plan complete.

The previous Session 009 continuation's actual model, effort and selection rationale remain unrecorded unless a genuine new participant confirmation is supplied.

Do not infer its settings from the original Session 009 planning execution.

## 6. Preserve the frozen product boundary

PrivacyReceipt is a proposed Chrome Manifest V3 extension for observing eligible HTTP(S) request attempts exposed by Chrome for one explicitly selected tab.

The approved MVP includes:

- Explicit Start and Stop.
- Selected-tab capture.
- First-party and third-party registrable-domain relationships.
- Unknown attribution or relationship handling where applicable.
- Independently authored synthetic fixture classifications.
- Local receipt generation.
- Explicit local saving and deletion.
- Sanitized JSON export and import.
- Controlled manual Accept versus Reject comparison.
- Fresh normal Chrome profiles.
- Deterministic controlled fixture verification.
- Explicit coverage and limitations.
- Standalone receipt fallback.

The MVP excludes:

- Cookie-content inspection.
- Request or response body inspection.
- Header or credential inspection.
- Retention of raw URLs, paths, queries or fragments.
- Automated consent interaction.
- Tracker relationship graphs.
- Incognito support.
- Cloud storage, synchronization or analytics.
- Unverified external tracker datasets.
- Privacy scoring.
- PDF generation.
- Broader history functionality beyond approved local receipt management.
- Claims of comprehensive tracking detection.
- Claims of website safety or legal compliance.

Do not introduce a feature merely because it might simplify architecture.

If a frozen requirement appears infeasible, document the evidence, affected requirement, alternatives, limitations and required owner decision. Do not silently weaken the requirement.

## 7. Architecture research and evidence discipline

Use existing Stage 01 feasibility research as the starting point.

Where architectural decisions depend on browser behavior, verify relevant claims against current authoritative documentation where available.

Prefer:

- Official Chrome Extensions documentation.
- Official Chrome API references.
- Official Manifest V3 documentation.
- Public Suffix List documentation and licensing information.
- Authoritative documentation for any proposed library or dependency.

Investigate relevant behavior for:

- `chrome.webRequest`
- `chrome.webNavigation`
- `chrome.permissions`
- `chrome.storage`
- Extension service workers.
- Extension messaging.
- Optional host permissions.
- Extension content security policy.
- Extension-owned UI surfaces.
- Browser restrictions and event visibility.
- Public suffix and registrable-domain handling.

For each material external technical claim, record:

- Source title.
- URL.
- Access date.
- Relevant documented behavior.
- Design consequence.
- Remaining uncertainty.

Do not invent citations.

Do not present a documentation-supported assumption as a verified runtime observation.

If authoritative documentation cannot establish a behavior, mark it as requiring runtime validation.

If a required capability is unsupported or uncertain, propose a conservative design or explicit fallback.

Do not execute runtime experiments during this session.

## 8. Create architecture.md

Create:

`docs/02-plan/architecture.md`

The document must contain the following sections.

### 8.1 Architecture objectives and constraints

Explain how the architecture supports:

- All ten frozen MVP requirements.
- Approved user journeys.
- Privacy by data minimization.
- Browser-local operation.
- Explicit capture control.
- Conservative attribution.
- Deterministic verification.
- Failure visibility.
- Small, maintainable implementation suitable for the competition timeline.

Clearly distinguish architectural decisions, proposals, assumptions and unresolved runtime questions.

### 8.2 Technology stack proposal

Recommend a minimal implementation stack.

Evaluate relevant alternatives for:

- Plain JavaScript versus TypeScript.
- Minimal native browser UI versus a frontend framework.
- Build tooling versus a no-build or lightweight build approach.
- Local registrable-domain parsing.
- Schema validation.
- Unit and integration testing compatibility.

For each proposed dependency or technology, document:

- Purpose.
- Alternatives.
- Benefit.
- Complexity.
- Privacy implications.
- Licensing considerations.
- Packaging implications.
- Reason for selection or deferral.

Prefer the smallest defensible stack.

Do not install dependencies or create package manifests.

Do not claim that a proposed dependency has been approved, installed or tested.

For Public Suffix List handling, assess how the selected approach would support:

- Multi-label public suffixes.
- Private suffixes.
- Case normalization.
- Internationalized domain names.
- IP addresses.
- Localhost and nonregistrable hosts.
- Unknown and unsupported cases.
- Suffix lookalikes.
- Local-only operation.
- Data version and provenance.
- Licensing and attribution.

Do not substitute naive last-two-label parsing for registrable-domain logic.

### 8.3 System context and component architecture

Provide a system context diagram and component diagram using Mermaid or clear Markdown-compatible ASCII.

Identify proposed components and responsibilities for:

- Chrome browser event sources.
- Extension service worker.
- Capture coordinator.
- Permission manager.
- Tab/document attribution.
- URL reduction and normalization.
- Domain relationship classifier.
- Synthetic fixture classifier.
- Capture state and aggregate storage.
- Receipt finalizer.
- Receipt validator.
- Local receipt repository.
- JSON import/export.
- Comparison eligibility validator.
- Comparison engine.
- Popup.
- Larger extension-owned receipt and comparison view.
- Controlled fixture integration.

For every component, describe:

- Responsibility.
- Allowed inputs.
- Allowed outputs.
- Trust boundary.
- State ownership.
- Failure behavior.
- Dependencies.

Identify the smallest practical set of components.

Avoid unnecessary architectural abstraction.

### 8.4 Proposed repository structure

Provide an illustrative future repository tree.

Map planned modules to their architectural responsibilities.

Keep application structure clearly labeled as proposed for Stage 03.

Do not create directories, implementation files, configuration files or scaffolding merely to match the proposed tree.

### 8.5 Manifest V3 and permissions design

Design a proposed minimal MV3 permission model.

Include a permission matrix with:

- API or permission.
- Required, optional, conditional or excluded status.
- Purpose.
- User-facing consequence.
- Scope.
- Associated MVP requirement.
- Documentation support.
- Runtime validation dependency.

Explicitly evaluate:

- `webRequest`
- `webNavigation`
- `storage`
- `activeTab`
- `tabs`
- `scripting`
- `downloads`
- Optional HTTP(S) host permissions.
- Any additional proposed permission.

Do not assume all listed permissions are required.

Prefer minimal permissions and native local mechanisms.

Explain:

- Why activeTab alone may be insufficient for arbitrary third-party request observation.
- Destination and initiator host permission requirements.
- Browser-level host permission scope versus application-level selected-tab filtering.
- Fixture-specific grants.
- Whether broader optional grants are necessary for meaningful standalone observation.
- How requested and effective permissions are represented.
- How denial is handled.
- How revocation is detected.
- How capture terminates or becomes incomplete after revocation.
- How retained grants are disclosed.
- How users can revoke permissions.

If broad optional host access is proposed, justify it explicitly and document the least-privilege alternatives.

Do not silently request permanent all-site access.

Do not use blocking webRequest behavior, request modification or declarative blocking unless separately approved in the future.

Provide a proposed manifest excerpt in a Markdown code fence if useful.

Do not create an actual manifest file.

### 8.6 Capture lifecycle and authoritative state machine

Translate the approved UX state model into a technical state machine.

Cover:

- Idle.
- Permission preflight.
- Ready.
- Active standalone capture.
- Active controlled capture before fixture navigation.
- Baseline observation.
- Post-choice observation.
- Closed comparison observation window.
- Stopping/finalizing.
- Complete.
- Incomplete.
- Error.

For each state, define:

- Entry conditions.
- Allowed events.
- Allowed user actions.
- Authoritative state owner.
- Persistent or transient state.
- Transition guards.
- Failure transitions.
- Recovery behavior.

Provide a state transition diagram.

Define explicit rules for:

- Repeated Start.
- Repeated Stop.
- Concurrent Start and Stop messages.
- Popup closure and reopening.
- Switching focused tabs.
- Closing the selected tab.
- Replacing the selected tab.
- Expected initial fixture navigation.
- Unexpected navigation.
- Permission changes.
- Service worker suspension and wake.
- Browser restart.
- Late events.
- Finalization failures.

Define an authoritative ordering model.

Explain how the proposed design prevents a stopped run from silently resuming.

### 8.7 Request event observation and attribution

Specify the proposed browser event sources and event-handling strategy.

Evaluate which event establishes an eligible request attempt.

Define:

- Selected-tab binding.
- Run identity.
- Document identity.
- Committed top-level site identity.
- Initial document handling.
- Frame and iframe attribution.
- Initiator handling.
- Redirect hop handling.
- Request completion handling.
- Request failure handling.
- Unknown attribution.
- Tab ID `-1`.
- Replaced or closed tabs.
- Browser-internal and unsupported schemes.
- Cached responses.
- Service worker visibility limitations.
- Permission-limited visibility.

Provide a decision table for eligible and excluded events.

For each event type, specify:

- Inclusion or exclusion.
- Attribution conditions.
- Counting behavior.
- State impact.
- Completeness impact.
- Applicable limitation.

Define how initial navigation is handled when capture starts in a blank tab before the fixture document commits.

Address the lack of guaranteed ordering between relevant browser event streams.

Do not assume that a tab ID alone establishes document attribution.

Do not assume that all request events are observable.

Do not retain raw URLs to solve attribution ambiguity.

Where a safe association cannot be established, exclude the event and apply the appropriate completeness or comparison limitation.

### 8.8 Start, Stop and event ordering

Specify an authoritative Start boundary and Stop boundary.

Explain how:

- Before-Start sentinels are excluded.
- After-Stop sentinels are excluded.
- Eligible attempts beginning before Stop count exactly once.
- Completion events do not create additional attempts.
- Redirect hops are counted correctly.
- Repeated Stop cannot mutate the finalized receipt.
- Asynchronous writes cannot reopen a stopped run.
- Permission revocation cannot allow later events into a completed capture.
- Late event delivery is handled conservatively.

Distinguish event occurrence time, event delivery time and processing time.

Evaluate the documented properties of candidate clock sources.

Do not assume different API timestamps are interchangeable without evidence.

Describe ordering and deduplication limitations requiring runtime validation.

Include a sequence diagram for a normal capture and a race-condition example.

### 8.9 URL reduction and privacy boundary

Design the earliest practical data reduction boundary.

Raw browser-provided URL values may exist only transiently in the minimum necessary event-handling context.

Specify the proposed transformation:

1. Receive the eligible browser event.
2. Determine whether it belongs to the selected run.
3. Extract only the minimum necessary normalized domain information.
4. Reduce or discard raw browser-provided data before passing information to other components.
5. Classify domain relationship.
6. Apply independently authored synthetic classification where appropriate.
7. Update allowed aggregates.

Address cases where attribution and URL reduction ordering require careful design.

Explicitly prohibit raw URL propagation through:

- Extension messages.
- UI state.
- Storage.
- Logs.
- Error messages.
- Receipt objects.
- Exported JSON.
- Debug output.
- Telemetry.

Do not request or inspect cookie contents, request headers, response headers, request bodies, response bodies or credentials.

Define safe error handling.

Do not echo malformed input or sensitive browser event details.

Specify what transient identifiers may be needed and where they may exist.

Distinguish ephemeral internal state from persistent receipt fields.

Define how registrable-domain information remains potentially sensitive despite sanitization.

### 8.10 Domain relationship and synthetic classification

Specify the classification model.

Keep these dimensions separate:

- Registrable-domain relationship.
- Synthetic fixture classification.
- Classification provenance.
- Unknown or unclassified state.

Define the relationship algorithm for:

- Same registrable domain.
- Different registrable domain.
- Unresolved registrable domain.
- Invalid or unsupported host.
- Multi-label suffixes.
- Private suffixes.
- Case differences.
- Internationalized names.
- Lookalike suffixes.

Define independently authored synthetic fixture matching.

Explain:

- Exact intended matching semantics.
- Rule identifiers and revisions.
- Provenance.
- No external dataset requirement.
- No classification of unmatched third parties as trackers.
- No inference of company ownership from domain relationship.

Document whether classification occurs before aggregation or during finalization, and justify the choice.

### 8.11 Service worker lifecycle and recovery

Design for Chrome MV3 service worker suspension and restart.

Evaluate:

- Synchronous top-level listener registration.
- In-memory state limitations.
- `chrome.storage.session`.
- `chrome.storage.local`.
- State checkpoints.
- Initialization races.
- Event arrival before asynchronous state recovery.
- Pending writes.
- Worker termination during updates.
- Finalization races.
- Browser restart.
- Storage failure.
- Storage quota.
- State corruption.

Specify:

- Authoritative capture state.
- State versioning.
- Recovery procedure.
- Run identity and generation handling.
- Checkpoint integrity.
- Duplicate-event prevention.
- Bounded transient bookkeeping.
- Conditions under which continuity can be established.
- Conditions requiring incomplete status.

Do not assume that storage.session alone proves uninterrupted capture.

Do not assume that Chrome replays every missed event.

Do not claim transactional or atomic behavior that the chosen storage API does not document.

If reliable recovery cannot be established, the run must become incomplete rather than falsely complete.

Define how finalized capture remains stopped after worker wake or browser restart.

Include a worker interruption and recovery sequence diagram.

### 8.12 Storage and local receipt lifecycle

Define storage responsibilities for:

- Active capture state.
- Transient event bookkeeping.
- Unsaved finalized receipt.
- Imported unsaved receipt.
- Explicitly saved receipt.
- Comparison selection.
- Settings or permission-related metadata where necessary.

Evaluate which data belongs in memory, storage.session or storage.local.

Use the minimum persistence needed.

Define:

- Explicit Save.
- Local record identity.
- Local record retrieval.
- Deletion.
- Deletion confirmation.
- Clearing affected comparison selections.
- Handling stale asynchronous writes.
- Handling duplicate saves.
- Storage limits.
- Error behavior.
- Browser reload and restart behavior.

Ensure deletion cannot be silently reversed by a stale write or cached state.

Distinguish deletion of the extension-held record from deletion of exported files.

Do not introduce broader history functionality.

### 8.13 Popup and extension-owned view

Resolve the architecture proposal from Stage 02A.

Design how the compact popup and larger extension-owned view would communicate with the service worker and local receipt repository.

Cover:

- Opening and closing the popup.
- Selected-tab identity.
- Recovering current capture state.
- Explicit Start and Stop messages.
- Permission prompts.
- Receipt view navigation.
- Unsaved receipt access.
- Import/export actions.
- Saved receipt management.
- Comparison selection.
- Error and progress messages.

Specify proposed message contracts at a documentation level.

Treat messages as untrusted input until validated.

Do not accept arbitrary tab IDs, raw URLs or unvalidated state-changing commands from a UI message.

Explain sender validation and command authorization.

Address how controlled fixture guidance remains available when the popup closes during manual consent interaction.

Evaluate whether a dedicated extension page is sufficient without introducing additional UI permissions.

Preserve the approved 18 UX wireframes.

If a material UX change is necessary, document it as a proposal requiring owner approval rather than silently modifying the approved wireframes.

### 8.14 Controlled fixture architecture

Design the controlled fixture conceptually.

Use reserved synthetic domains and a controlled local environment consistent with the approved methodology.

Do not create a runnable fixture.

Specify:

- Fixture identifier and revision.
- First-party fixture host.
- Neutral third-party host.
- Synthetic tracker host.
- Initial document request.
- Baseline neutral request.
- Readiness cue.
- Manual Accept and Reject controls.
- Choice marker.
- Post-choice acknowledgement request.
- Post-choice neutral request.
- Accept-only synthetic tracker request.
- Uncached response requirements.
- No fixture service worker.
- Main oracle without redirects.
- Separate redirect attribution scenario.

Evaluate candidate readiness and choice marker mechanisms.

Consider:

- Marker authenticity.
- Origin and document binding.
- Timing accuracy.
- Spoofing or ambiguity.
- Additional permission requirements.
- Raw data exposure.
- Whether the marker itself creates an observable request attempt.
- Whether additional requests would change the approved fixture oracle.

Do not silently add marker-generated requests to the expected counts.

Any marker mechanism must preserve the approved oracle or be explicitly identified as requiring a future owner-approved methodology change.

The approved expected counts are:

| Phase | Accept | Reject |
|---|---:|---:|
| Baseline | 2 | 2 |
| Post-choice | 3 | 2 |
| Total | 5 | 4 |

Expected domain difference:

- One Accept-only synthetic tracker domain.
- Zero Reject-only domains.
- Shared unclassified neutral third-party activity.
- Matched baselines.

These are expectations, not measured results.

Document the expected request sequence and timing diagram.

Leave detailed fixture implementation and test-case development for later authorized work.

### 8.15 Controlled comparison architecture

Describe the proposed separation between:

- Capture completeness.
- Receipt validity.
- Comparison eligibility.
- Comparison calculation.
- Comparison presentation.

Preserve the approved protocol:

- Separate fresh, unused, unsigned-in normal Chrome profiles.
- Matched browser and extension versions.
- Matched fixture revision.
- Matched environment and settings.
- Exact matched effective host grants.
- Start before fixture navigation.
- Readiness-to-choice target of 10 seconds ±1 second.
- Navigation-to-choice difference no greater than 1 second.
- Manual choice.
- Ten-second post-choice window.
- Explicit Stop.
- Early Stop produces incomplete status.
- Late Stop excludes post-deadline attempts.
- Accept then Reject.
- Reject then Accept.
- Four fresh profiles for deterministic verification.

Distinguish runtime-observed conditions from operator-confirmed conditions.

Imported conditions must be treated as reported.

Do not claim that importing a receipt proves profile freshness or authenticates its history.

Define the architecture-level comparison eligibility flow.

Provide a decision table and illustrative pseudocode.

The detailed data contract belongs in receipt-schema.md.

### 8.16 Failure handling and fallback architecture

Create a failure-handling matrix covering at least:

- Required permission denied.
- Permission revoked.
- Selected tab closed.
- Selected tab replaced.
- Unexpected navigation.
- Unresolved attribution.
- Missing readiness marker.
- Missing or ambiguous choice marker.
- Blocked required fixture host.
- Timing outside tolerance.
- Worker continuity uncertainty.
- Storage failure.
- Malformed import.
- Unsupported receipt version.
- Oversized import.
- Unsafe imported fields.
- Duplicate receipt.
- Ineligible comparison.
- Finalization failure.
- Deletion failure.

For each, specify:

- Detection.
- State transition.
- User-visible behavior.
- Data retained or discarded.
- Completeness impact.
- Comparison eligibility impact.
- Recovery.
- Relevant MVP requirement.

Define when a safe standalone receipt may be retained.

If privacy or attribution integrity cannot be established, do not produce a misleading receipt merely to preserve functionality.

Define conditions that block distribution.

### 8.17 Architecture decision records

Include concise proposed architecture decision records for major choices.

Use identifiers such as ADR-001, ADR-002 and so on.

Each ADR must contain:

- Decision title.
- Context.
- Options considered.
- Proposed decision.
- Rationale.
- Trade-offs.
- Privacy implications.
- Affected MVP requirements.
- Documentation evidence.
- Runtime assumptions.
- Reversal or fallback conditions.
- Status: Proposed, pending owner review.

Cover at least:

- Minimal technology stack.
- Permission strategy.
- Event attribution.
- URL reduction boundary.
- Capture state ownership.
- Worker recovery.
- Domain parsing.
- Synthetic classification.
- Local receipt persistence.
- UI surface selection.
- Import/export validation.
- Controlled marker strategy.
- Comparison eligibility.

Combine overlapping decisions where appropriate.

Do not create artificial ADRs merely to increase document length.

### 8.18 Architecture traceability

Map all ten frozen MVP requirements to:

- Responsible components.
- Architectural decisions.
- Data contracts.
- Privacy invariants.
- Failure behavior.
- Outstanding runtime validation.
- Related threat model entries.

Use the exact frozen requirement IDs.

Do not replace the authoritative acceptance criteria with weaker architectural summaries.

### 8.19 Open architecture questions

List unresolved decisions and runtime uncertainties.

For each, record:

- Question.
- Why it matters.
- Affected requirements.
- Current evidence.
- Proposed conservative default.
- Required validation.
- Consequence if validation fails.
- Whether owner approval is needed.

Separate questions that can be resolved through documentation from questions that require later runtime validation.

## 9. Create receipt-schema.md

Create:

`docs/02-plan/receipt-schema.md`

This is a documentation-only data-contract specification.

Do not create an executable schema file.

Include the following sections.

### 9.1 Schema objectives

Define:

- Versioned local receipt format.
- Explicit field allowlist.
- Minimal data retention.
- Deterministic interpretation.
- Safe transfer between profiles.
- Preservation of completeness and provenance.
- Strict rejection of unsafe or unsupported inputs.

### 9.2 Data model and trust boundaries

Distinguish:

- Raw browser event data.
- Reduced internal event representation.
- Active capture state.
- Finalized receipt.
- Saved local record.
- Exported receipt.
- Imported receipt.
- Local import-origin metadata.
- Comparison result.

Do not assume that every internal field belongs in the exported receipt.

Define which data crosses each component boundary.

### 9.3 Receipt field dictionary

Provide a complete proposed field dictionary.

For each field, specify:

- Field name.
- Type.
- Required or optional.
- Allowed values.
- Length or numeric bounds.
- Source.
- Validation rule.
- Privacy rationale.
- Export eligibility.
- Associated MVP requirement.

Cover the minimum necessary information for:

- Schema version.
- Run identity.
- Capture mode.
- Capture completeness.
- Interruption or limitation reason.
- Domain relationship.
- Domain aggregates.
- Phase counts.
- Synthetic classification.
- Classification provenance.
- Effective permission scope.
- Coverage.
- Fixture identifier and revision.
- Protocol revision.
- Observed choice.
- Timing information.
- Browser and extension version.
- Required comparison conditions.
- Condition provenance.
- Operator confirmations.

Avoid unnecessary identifiers, precise browsing timestamps or environmental details.

Where a field is needed for comparison, justify why it is necessary.

Prefer bounded structured values over arbitrary free text.

Do not retain profile paths, account identifiers, device fingerprints or raw URLs.

Represent matched environment conditions without collecting unnecessary personal information.

Define which fields are local metadata rather than exported receipt content.

### 9.4 Data invariants

Specify invariants including:

- Nonnegative integer counts.
- Valid bounded numeric values.
- No duplicate aggregate keys.
- Consistent totals.
- Valid phase relationships.
- Valid capture mode and choice combinations.
- Completeness and interruption consistency.
- Valid synthetic classification provenance.
- Valid permission scope representation.
- Valid timing relationships.
- Valid fixture and protocol revisions.
- No unsafe or unknown fields.
- No raw URL or sensitive payload retention.

Define how unknown and unavailable values differ from zero.

Define how incomplete receipts represent unavailable phases without fabricating observations.

### 9.5 Schema versioning

Define a proposed initial schema version.

Explain:

- Supported versions.
- Unsupported-version rejection.
- Compatibility policy.
- Future migration policy.
- Whether migrations are in the MVP.

Do not introduce unnecessary migration complexity.

Unsupported formats must fail safely.

### 9.6 Illustrative receipt examples

Provide complete, internally consistent illustrative JSON examples inside Markdown code fences for:

1. Complete controlled Accept receipt.
2. Complete controlled Reject receipt.
3. Complete standalone receipt.
4. Complete empty standalone receipt.
5. Incomplete receipt.

Use only synthetic domains and invented nonpersonal identifiers.

The controlled examples must match the approved fixture oracle.

Clearly label every example as illustrative and unmeasured.

Do not create actual JSON files.

### 9.7 Import validation contract

Define a fail-closed import pipeline.

Cover:

1. Explicit file selection.
2. File size validation before parsing.
3. Safe local reading.
4. JSON syntax validation.
5. Supported-version validation.
6. Strict structural validation.
7. Unknown-field rejection.
8. Field type and value validation.
9. String and collection bounds.
10. Numeric bounds.
11. Semantic invariant checks.
12. Sensitive-data rejection.
13. Safe construction of the internal receipt.
14. Inert rendering.
15. Explicit user action before saving.

Evaluate handling of:

- Malformed JSON.
- Duplicate JSON keys.
- Deeply nested structures.
- Oversized arrays.
- Oversized strings.
- Excessive aggregate counts.
- Unsafe integers.
- Unexpected fields.
- Prototype-pollution-related keys.
- HTML and script-like content.
- URL-like payloads.
- Credential-like payloads.
- Invalid domain names.
- Invalid provenance.
- Inconsistent totals.
- Unsupported schema versions.
- Tampered comparison conditions.

Define concrete proposed limits and justify them.

Do not choose arbitrary large limits without considering memory and UI constraints.

If the proposed parser cannot detect a relevant invalid structure, identify the limitation and propose a safe alternative.

Rejected imports must:

- Create no receipt.
- Change no saved data.
- Change no current comparison selection.
- Trigger no network request.
- Execute no imported content.
- Echo no rejected sensitive data.
- Persist no rejected payload.

Document safe error categories.

### 9.8 Export contract

Define the explicit local export flow.

Specify:

- Allowed exported fields.
- Excluded internal fields.
- Canonical or deterministic serialization where useful.
- Safe filename construction.
- Local file generation.
- User confirmation and sharing caution.
- Export failure behavior.
- No silent save.
- No outbound transmission.

Evaluate whether a browser-native local download mechanism can avoid unnecessary extension permissions.

Do not implement it.

### 9.9 Import origin and provenance

Define how the product distinguishes:

- Locally generated receipt.
- Imported receipt.
- Original capture completeness.
- Local persistence status.
- Runtime-observed conditions.
- Operator-confirmed conditions.
- Imported reported conditions.

A receipt imported from another profile must not become locally observed evidence merely because it passed schema validation.

Do not claim cryptographic authenticity unless a real authentication mechanism is designed and separately approved.

Do not introduce signing infrastructure, accounts or cloud verification into the MVP.

### 9.10 Comparison eligibility contract

Define an explicit ordered eligibility validation algorithm.

Include rejection or ineligibility conditions for:

- Invalid receipt.
- Unsupported version.
- Duplicate receipt or run identity.
- Same consent choice.
- Non-controlled capture.
- Incomplete capture.
- Missing required confirmation.
- Unknown or mismatched effective permissions.
- Blocked required host.
- Mismatched fixture revision.
- Mismatched protocol revision.
- Mismatched required environment conditions.
- Missing or ambiguous readiness marker.
- Missing or ambiguous choice marker.
- Capture beginning too late.
- Early Stop.
- Timing outside approved tolerance.
- Unmatched reload or navigation.
- Permission loss.
- Attribution ambiguity affecting measurement.
- Uncertain continuity.
- Unexplained baseline mismatch.

Define how late Stop is handled without extending the observation window.

Define stable safe reason codes and corresponding user-visible explanations.

Do not return a paired difference for an ineligible comparison.

Retain usable individual receipts.

### 9.11 Comparison calculation contract

For eligible pairs, define:

- Baseline domain sets.
- Post-choice domain sets.
- Shared domains.
- Accept-only domains.
- Reject-only domains.
- Per-domain attempt counts.
- Phase totals.
- Relationship and classification provenance.
- Per-arm coverage.

Specify how aggregation keys are compared.

Distinguish domain presence from request-attempt count.

Do not equate request differences with confirmed tracking, data collection or consent-law violations.

Provide the expected comparison output for the synthetic fixture examples.

### 9.12 Schema-to-MVP traceability

Map relevant fields, validation rules and invariants to all affected MVP requirements.

Identify unresolved schema questions and future validation dependencies.

## 10. Create threat-model.md

Create:

`docs/02-plan/threat-model.md`

Use a proportionate threat-modeling approach appropriate for a local Chrome extension.

The model should be technically meaningful without unnecessary enterprise complexity.

### 10.1 Security and privacy objectives

Define objectives for:

- Data minimization.
- Local-only processing.
- Capture isolation.
- Receipt integrity.
- Safe import/export.
- Accurate limitations.
- Explicit user control.
- Reliable deletion.
- Least privilege.
- Fail-closed behavior.

### 10.2 Assets

Identify assets including:

- Transient browser event data.
- Reduced domain observations.
- Capture state.
- Permission state.
- Run identity.
- Fixture markers.
- Receipt contents.
- Saved receipts.
- Imported data.
- Exported files.
- Comparison results.
- Evidence integrity.

Explain why sanitized domain information can still be sensitive.

### 10.3 Actors and assumptions

Identify relevant actors and sources of risk:

- Normal user or QA operator.
- Website under observation.
- Malicious or compromised website.
- Malformed or malicious imported receipt.
- Untrusted extension message sender.
- Browser lifecycle interruption.
- Accidental developer logging.
- Stale asynchronous operations.
- Compromised or inappropriate dependency.
- Local access to browser-held data.

State the assumed trust model.

Distinguish threats the extension can mitigate from threats outside its practical control.

Do not claim protection against a fully compromised operating system or browser.

### 10.4 Trust boundaries and data flow

Provide a threat-model data-flow diagram.

Identify boundaries between:

- Website and browser.
- Browser events and extension service worker.
- Raw event handling and reduced internal data.
- Service worker and extension UI.
- Extension and local storage.
- Imported file and validator.
- Validated receipt and renderer.
- Extension and exported file.
- Fixture markers and comparison logic.

Label the data crossing each boundary.

Identify where raw data is permitted transiently and where it is prohibited.

### 10.5 Privacy invariants

Define explicit, testable privacy invariants.

Include at least:

- No raw URLs retained.
- No paths, queries or fragments retained.
- No cookie contents inspected or retained.
- No request or response headers inspected or retained.
- No request or response bodies inspected or retained.
- No credentials or authentication markers retained.
- No sensitive browser data propagated through messages.
- No sensitive data emitted in logs or errors.
- No extension-initiated outbound connections during capture, import or export.
- No automatic upload or synchronization.
- No silent receipt persistence.
- No invalid import mutation.
- No execution of imported content.
- No automatic restoration of deleted saved records.
- No capture outside the explicitly selected run.
- No falsely complete receipt after uncertain continuity.

For each invariant, identify:

- Enforcement boundary.
- Proposed architectural control.
- Affected components.
- Associated MVP requirement.
- Future verification requirement.
- Consequence if violated.

### 10.6 Threat register

Create a structured threat register.

Use stable identifiers such as THR-001.

For each threat, include:

- Threat description.
- Affected asset.
- Entry point.
- Trust boundary.
- Preconditions.
- Impact.
- Likelihood assessment.
- Severity.
- Proposed mitigation.
- Residual risk.
- Affected MVP requirement.
- Future verification.
- Release-gate consequence.

Cover at least:

1. Raw URL leakage through event handling.
2. Sensitive information in debug logs.
3. Excessive browser permissions.
4. Capture from an unrelated tab.
5. Incorrect document or iframe attribution.
6. Redirect miscounting.
7. Start/Stop race conditions.
8. Worker interruption producing false completeness.
9. Permission revocation race.
10. Fixture marker spoofing or ambiguity.
11. Malformed JSON import.
12. Oversized or deeply nested JSON.
13. Unsafe imported text rendering.
14. Prototype pollution or unsafe object merging.
15. Invalid or tampered comparison conditions.
16. Duplicate receipt comparison.
17. Unauthorized extension messages.
18. Stale writes restoring deleted records.
19. Accidental persistence of unsaved receipts.
20. Unintended extension-initiated network activity.
21. Dependency supply-chain or licensing risk.
22. Misleading tracker classification.
23. Misleading privacy or compliance conclusions.
24. Disclosure through exported sanitized receipts.
25. Storage corruption or quota failure.

Add other material threats discovered during the review.

Do not inflate the register with duplicate threats.

### 10.7 Risk assessment method

Define a simple qualitative likelihood and impact method.

Explain the meaning of:

- Critical.
- High.
- Medium.
- Low.

Distinguish inherent risk from residual risk after proposed mitigations.

Do not present qualitative planning judgments as measured probabilities.

### 10.8 Secure design controls

Describe proposed controls for:

- Minimal permissions.
- Safe event filtering.
- Data reduction.
- Strict message validation.
- Sender validation.
- State transition guards.
- Bounded storage.
- Safe parsing.
- Allowlisted object construction.
- Inert text rendering.
- Extension content security policy.
- Local-only dependencies.
- No remote code.
- Explicit user actions.
- Safe error reporting.
- Race-resistant deletion.
- Conservative comparison eligibility.

Explain why each control is needed and where it is enforced.

Do not claim a control is implemented or effective before validation.

### 10.9 Release-blocking conditions

Identify conditions that must prevent release or distribution until resolved.

At minimum, address:

- Retention or leakage of prohibited sensitive data.
- Unintended outbound transmission.
- Unsafe imported content execution.
- Invalid import mutating saved state.
- Unreliable selected-tab isolation.
- False completeness after uncertain capture continuity.
- Inability to enforce explicit capture boundaries.
- Deletion failures that restore removed records.
- Misleading comparison results.
- Permission behavior inconsistent with user disclosure.

Distinguish:

- Risks that block the entire extension.
- Risks that block controlled comparison but may permit a separately validated standalone fallback.
- Limitations that can be documented without violating frozen acceptance criteria.

Do not treat standalone fallback as permission to bypass critical privacy requirements.

### 10.10 Residual risks and limitations

Document limitations including:

- Browser API visibility.
- Cache and service worker reuse.
- Ungranted hosts.
- Restricted browser pages.
- Domain relationship not establishing ownership.
- Synthetic labels not establishing real-world tracking.
- Imported conditions not independently authenticated.
- Operator-confirmed profile conditions.
- Exported-file sensitivity.
- Local browser and operating-system trust assumptions.

### 10.11 Threat-to-MVP traceability

Map threats and mitigations to the ten frozen requirements.

Identify future verification obligations.

Detailed test implementation and execution remain outside this session.

## 11. Cross-document consistency review

Review architecture.md, receipt-schema.md and threat-model.md together.

Verify that:

- Component responsibilities agree across documents.
- State ownership is consistent.
- Permission assumptions are consistent.
- Data flows match the field allowlist.
- No prohibited data appears in an internal or exported contract.
- Capture timing rules match the approved methodology.
- Fixture markers do not silently alter the oracle.
- Receipt examples satisfy proposed schema invariants.
- Comparison eligibility matches the approved PRD.
- Threat mitigations map to real proposed components.
- Deletion semantics are consistent.
- Failure handling is conservative.
- Standalone fallback preserves privacy safeguards.
- Architecture decisions remain proposals pending owner review.

Do not leave contradictory decisions across the three documents.

Where a genuine unresolved trade-off remains, document it explicitly.

## 12. Prepare the Stage 02C handoff without beginning Stage 02C

Create a concise handoff section within the architecture document.

Identify the architectural assumptions and verification obligations that Stage 02C must address.

Include:

- Permission behavior.
- Request visibility.
- Tab/document attribution.
- Initial fixture navigation.
- Iframe and redirect behavior.
- Start/Stop races.
- Worker interruption and recovery.
- Marker integrity and timing.
- Domain parsing.
- Synthetic classification.
- Schema validation.
- Hostile imports.
- Local storage.
- Deletion races.
- Outbound connection checks.
- Privacy sentinel checks.
- Accessibility implications.
- Standalone fallback release gates.

Do not create the detailed Stage 02C test plan.

Do not create test files or test scripts.

Do not begin implementation backlog development beyond architecture-level dependencies and handoff notes.

## 13. Preserve the approved schedule

The approved schedule remains:

| Stage | Dates |
|---|---|
| 02 — Plan | December 15–16, 2026 |
| 03 — Build | December 17–21, 2026 |
| 04 — Test | December 22, 2026 |
| 05 — Review | December 23, 2026 |
| 06 — Document | December 24, 2026 |
| 07 — Ship | December 25, 2026 |
| 08 — Automate | December 26, 2026 |
| Internal submission | December 27, 2026 |
| Expected competition deadline | December 28, 2026 — unverified |

Do not change these dates.

Do not weaken acceptance criteria to meet the schedule.

The approved Build window does not authorize Build.

Official competition eligibility, submission procedures, deadline and cutoff remain unverified.

## 14. Create Session 010 evidence

Create:

`evidence/sessions/010-plan-architecture-privacy.md`

Follow the existing evidence template and conventions.

Record:

- Session ID.
- Actual date and time, with timezone where available.
- Lifecycle stage.
- Work package.
- Objective.
- Exact authorization scope.
- Approved starting commit.
- Repository preflight.
- Recommended model.
- Recommended reasoning effort.
- Actual model, if reliably known.
- Actual reasoning effort, if reliably known.
- Actual selection rationale, if recorded.
- Model and effort provenance.
- Prompt reference.
- Documents reviewed.
- Authoritative external sources actually consulted.
- Codex capabilities genuinely used.
- Architectural alternatives considered.
- Proposed decisions.
- Privacy and security findings.
- Files created and modified.
- Commands actually executed.
- Actual static verification results.
- Failed attempts and corrective actions.
- Unresolved assumptions.
- Runtime validation dependencies.
- Human review requirements.
- Final Git state.
- Explicit stopping condition.

The recommended settings are GPT-6.2 Sol with High reasoning effort.

The planning rationale for recommending High is the complexity of:

- Chrome MV3 permission interactions.
- Asynchronous event attribution.
- Capture state and ordering.
- Worker recovery.
- Privacy boundaries.
- Receipt schema invariants.
- Hostile input handling.
- Threat modeling.
- Cross-document architectural consistency.

This is a recommended-settings rationale.

Do not present it as the participant's actual selection rationale unless explicitly confirmed.

If actual model or effort cannot be reliably established, mark it unrecorded and pending participant confirmation.

Do not infer actual settings from the recommendation.

If the exact current owner prompt can be retrieved reliably and safely, preserve it using the existing prompt evidence convention.

Suggested path:

`evidence/prompts/010-plan-architecture-privacy.md`

Preserve the original wording and provenance.

Check for sensitive or unrelated personal information before creating any repository-local prompt artifact.

If unavailable, retain an honest prompt reference.

Do not fabricate a verbatim prompt record.

Do not invent screenshots or execution evidence.

No Git commit is authorized in this session.

## 15. Update project tracking

Update only the relevant current records:

- `AGENTS.md`, if necessary to reconcile authorization.
- `README.md`, if necessary to reconcile current status.
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`

Record:

- Stage 02A publication verification and approved baseline.
- Stage 02B authorization.
- Proposed architecture decisions.
- Architecture and privacy artifacts.
- Unresolved runtime gates.
- Session 010 evidence.
- Stage 02B owner review pending.
- Stage 02C and 02D pending.
- Stage 03 Build unauthorized.

Do not alter historical decisions merely to make them appear consistent with new proposals.

Record superseding decisions explicitly where necessary.

Do not mark proposed architecture decisions owner-approved.

Do not modify the approved Stage 02A PRD or wireframes without separate authorization.

If an architectural conflict requires a change to those approved documents, report it as a proposed owner decision.

## 16. Documentation-only verification

Perform static checks appropriate to the actual documentation.

Verify at minimum:

1. All required architecture sections are present.
2. All required schema sections are present.
3. All required threat-model sections are present.
4. All ten frozen MVP IDs remain traceable.
5. The frozen acceptance criteria are unchanged.
6. The approved consent methodology is unchanged.
7. The approved Stage 02A PRD is unchanged.
8. The approved Stage 02A wireframes are unchanged.
9. The architecture remains within the frozen MVP.
10. Permission proposals are justified.
11. Browser-level permissions and selected-tab filtering are distinguished.
12. Raw-data reduction boundaries are explicit.
13. Worker recovery does not assume guaranteed continuity.
14. Start/Stop ordering is addressed.
15. Fixture marker proposals preserve the approved oracle.
16. Receipt examples are valid JSON where applicable.
17. Illustrative receipt counts and totals are internally consistent.
18. Proposed schema invariants are internally consistent.
19. Import rejection behavior is fail-closed.
20. Comparison eligibility matches the approved protocol.
21. Privacy invariants map to components and threats.
22. Release-blocking risks are explicit.
23. Standalone fallback is conservative.
24. External technical claims have appropriate source references or uncertainty labels.
25. Proposed decisions are distinguished from owner-approved decisions.
26. Runtime assumptions are not presented as verified behavior.
27. Schedule and authorization statements remain consistent.
28. Session evidence accurately records actual work.
29. Markdown formatting and code fences are valid.
30. Repository-local links and anchors are valid.
31. No application files were created or modified.
32. No dependency or lockfiles were created or modified.
33. No files were staged.
34. No Git commits or pushes occurred.
35. No unrelated files changed.

Use read-only Git checks and static documentation analysis.

An inline Python checker may be used to inspect Markdown, parse illustrative JSON examples and verify document consistency.

Such checks must remain documentation-only.

Do not create a permanent checker or application test suite during this session.

Run appropriate commands, including:

```powershell
git status --short --branch --untracked-files=all
git diff --name-status
git diff --stat
git diff --check
git diff --cached --name-status
git diff --exit-code -- docs/01-understand/mvp-requirements.md docs/01-understand/consent-methodology.md docs/02-plan/product-requirements.md docs/02-plan/ux-wireframes.md
git rev-parse HEAD
```

Inspect new untracked Markdown files explicitly.

Record actual commands and results.

If a checker fails, record the failure and correction.

Do not suppress failed attempts from the evidence.

If a substantive architecture conflict remains, report it rather than weakening the requirement.

Do not run application runtime tests.

## 17. Competition evidence discipline

The competition judging weights are:

- Lifecycle Coverage and Depth: 30.
- Codex Capability Use and Fit: 25.
- Model and Reasoning-Effort Discipline: 20.
- Working Result and Engineering Craft: 15.
- Problem Worth Solving: 10.

Use Codex capabilities where they genuinely improve architecture planning and verification.

Do not use a capability merely to increase the number of recorded tools.

Record the actual capability, its purpose, outcome and limitation.

Preserve the distinction between:

- Research.
- Planning.
- Proposed architecture.
- Static documentation verification.
- Runtime verification.
- Owner approval.
- Git publication.

The competition submission will eventually require:

- Public GitHub repository.
- Meaningful commit history.
- AGENTS.md.
- Codex Evidence Pack.
- Live URL or runnable release.

Do not claim those submission requirements are fully satisfied at Stage 02B.

Do not assign unsupported competition scores or claim judge approval.

## 18. Required final execution report

Return a complete structured report with the following sections.

### A. Session and authorization

- Session ID.
- Date and time.
- Lifecycle stage and work package.
- Authorized scope.
- Recommended model and effort.
- Actual model and effort, if known.
- Actual selection rationale or unrecorded status.
- Provenance.

### B. Repository preflight

- Repository root.
- Branch.
- Remote.
- Starting HEAD.
- Local tracking reference.
- Live remote verification.
- Starting working tree and index.
- Unexpected changes, if any.

### C. Documents and sources reviewed

- Governing repository documents.
- External authoritative sources consulted.
- Material technical findings.
- Documentation-supported claims.
- Unresolved runtime assumptions.

### D. Files created and modified

Provide exact paths and purposes.

Distinguish new architecture artifacts from project tracking updates.

### E. Proposed architecture summary

Explain:

- Recommended technology stack.
- Main components.
- Permission strategy.
- Capture state ownership.
- Event attribution.
- URL reduction boundary.
- Domain parsing and classification.
- Worker recovery.
- Storage design.
- UI surface design.
- Controlled fixture marker strategy.
- Comparison architecture.

### F. Architecture decisions

Provide a table:

| ADR | Proposed decision | Alternatives | Rationale | Trade-off | Validation dependency |
|---|---|---|---|---|---|

Identify decisions requiring owner attention.

### G. Receipt schema and comparison contract

Summarize:

- Schema version.
- Major field groups.
- Data allowlist.
- Proposed bounds.
- Import validation.
- Export behavior.
- Provenance.
- Comparison eligibility.
- Expected synthetic comparison.

### H. Threat model and privacy safeguards

Summarize:

- Trust boundaries.
- Privacy invariants.
- Critical and high-risk threats.
- Proposed mitigations.
- Residual risks.
- Release-blocking conditions.
- Standalone fallback boundaries.

Do not claim the mitigations have been implemented or validated.

### I. Frozen MVP traceability

Provide a table:

| MVP ID | Architecture coverage | Data-contract coverage | Threat coverage | Outstanding validation |
|---|---|---|---|---|

Include all ten IDs.

### J. Static verification

List:

- Exact commands.
- Actual outcomes.
- Failed attempts.
- Corrections.
- Warnings.
- Unresolved documentation issues.

### K. Evidence and Codex capabilities

Describe:

- Actual capabilities used.
- Why each was appropriate.
- Evidence files created or updated.
- Model metadata status.
- Prompt evidence status.
- Evidence limitations.

### L. Open questions and risks

Identify:

- Architecture questions requiring owner decisions.
- Runtime assumptions.
- Browser behavior requiring later verification.
- Dependency or licensing questions.
- Potential scope conflicts.
- Schedule risks.
- Official competition requirement uncertainties.

### M. Final Git state

Provide exact final Git status.

Confirm:

- HEAD remains `e1748651f8fc93eeee309f55b09109dd217a9fa1`.
- Index is empty.
- Changes are documentation-only.
- No implementation files changed.
- No dependencies changed.
- No runtime tests ran.
- No commit occurred.
- No push occurred.

### N. Human review and next gate

State whether Stage 02B artifacts are ready for owner review.

Identify any blocking finding.

Recommend the next work package only after owner review and separate authorization.

The proposed next session is:

`011-plan-testing-implementation-strategy`

Do not begin it.

## 19. Mandatory stopping condition

Stop after completing the authorized Stage 02B architecture and privacy planning artifacts, static documentation verification and execution report.

Do not stage files.

Do not commit.

Do not push.

Do not begin Stage 02C.

Do not begin Stage 02D.

Do not begin Stage 03 Build.

Await independent artifact review and explicit owner approval.

Begin with repository preflight verification.
````
