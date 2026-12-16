# Session 011 original planning prompt

Source: participant-supplied Session 011 text attachment. The following fenced block preserves the request verbatim.

`````text
# Session 011 — Testing and Implementation Strategy

## 1. Session identity

Project: PrivacyReceipt

Competition: Build with Codex One-Month Challenge

Lifecycle stage: Stage 02 — Plan

Work package: 02C — Testing and Implementation Strategy

Session ID: `011-plan-testing-implementation-strategy`

Recommended model: GPT-6.2 Sol.

Recommended reasoning effort: High.

Recommended selection rationale: This session requires careful reconciliation of frozen product requirements, browser feasibility risks, privacy invariants, architectural dependencies, deterministic acceptance criteria and a compressed implementation schedule. High reasoning effort is appropriate for producing a coherent, risk-first engineering and verification strategy.

Record actual model, reasoning effort and actual selection rationale only when reliably available.

Do not infer actual settings from the recommendation.

If unavailable, record them as unrecorded.

## 2. Explicit owner authorization

The owner has provided the following authorization:

> I acknowledge the independent publication verification and approve commit 7781aecc9c1c856ca845df5678bbaeda133b26bc as the new repository baseline. I approve formal closure of Stage 02B. I explicitly authorize Stage 02C — Testing and Implementation Strategy, Session 011-plan-testing-implementation-strategy, for documentation-only planning, including the confirmed Session 010 continuation metadata update. I approve the proposed deliverables and recommend GPT-6.2 Sol with High reasoning effort. Application implementation, dependency changes, runtime tests, Git commits, pushes, Stage 02D and Stage 03 Build remain unauthorized unless separately approved. Give me the complete Codex Session 011 prompt.

Treat this authorization as the governing scope.

Authorized:

- Read-only repository inspection.
- Relevant authoritative technical research where necessary.
- Documentation-only test strategy.
- Documentation-only implementation strategy.
- Proposed feasibility experiment specifications.
- Proposed test cases, fixture scenarios and acceptance matrices.
- Proposed implementation backlog and dependency ordering.
- Proposed Build milestones and exit criteria.
- Static verification of planning documents.
- Session 011 evidence records.
- Relevant decision, progress and evidence-index updates.
- Confirmed Session 010 continuation metadata correction.
- Recording independent publication verification and formal closure of Stage 02B.

Not authorized:

- Application implementation.
- Extension scaffolding.
- Creating actual manifest files.
- Creating executable fixture assets.
- Creating actual test files, test harnesses or experiment scripts.
- Installing or changing dependencies.
- Changing package manifests or lockfiles.
- Running application code.
- Running browser experiments.
- Running runtime tests.
- Creating or modifying production source files.
- Changing frozen MVP requirements.
- Changing approved consent methodology.
- Changing approved PRD or UX wireframes.
- Changing approved architecture, receipt schema or threat model.
- Weakening privacy, attribution, completeness or release gates.
- Git staging.
- Git commits.
- Git pushes.
- Beginning Stage 02D.
- Beginning Stage 03 Build.

Illustrative pseudocode, command examples, test data and directory proposals may appear inside Markdown planning documents only.

Do not execute proposed runtime commands.

If a material architecture correction is discovered, document the issue and request separate owner guidance. Do not silently revise approved Stage 02B specifications.

## 3. Repository preflight

Expected repository root:

`E:\privacyreceipt\PrivacyReceipt`

Expected branch:

`main`

Expected remote:

`https://github.com/master1845/PrivacyReceipt.git`

Expected approved baseline:

`7781aecc9c1c856ca845df5678bbaeda133b26bc`

Expected parent:

`e1748651f8fc93eeee309f55b09109dd217a9fa1`

Expected baseline commit message:

`docs(plan): finalize approved architecture and privacy design`

Verify and record:

1. Current date, time and timezone.
2. Repository root.
3. Current branch.
4. Fetch and push remote URLs.
5. Local HEAD.
6. Local `origin/main`.
7. Live GitHub `main` reference.
8. Complete tracked and untracked worktree status.
9. Empty staging index.
10. Applicable repository instructions, including `AGENTS.md`.

Expected initial status:

```text
## main...origin/main
```

The worktree must be clean.

Use read-only Git operations and the GitHub connector where appropriate.

The owner has acknowledged independent ChatGPT verification of the published baseline, including:

- Live branch SHA.
- Commit SHA.
- Parent SHA.
- Commit message.
- Twelve committed Markdown paths.
- 4,209 insertions and 10 deletions.
- Exactly one new commit from the previous approved baseline.

Record this as prior independent publication verification, not as a new check performed by this session.

Perform your own current preflight verification.

If the repository state differs unexpectedly, stop before editing.

If live GitHub verification is unavailable, report the limitation and stop before edits pending owner guidance.

Do not automatically pull, merge, reset, stash, rebase or overwrite user changes.

## 4. Read governing project documents

Read all applicable instructions and authoritative planning documents, including:

- `AGENTS.md`
- `README.md`
- `PROJECT_PLAN.md`, if present.
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- Competition requirements document.
- Stage 01 problem and user research documents.
- Stage 01 browser and dataset feasibility findings.
- Stage 01 frozen MVP requirements.
- Stage 01 approved consent methodology.
- Stage 01 closure record.
- `docs/02-plan/product-requirements.md`
- `docs/02-plan/ux-wireframes.md`
- `docs/02-plan/architecture.md`
- `docs/02-plan/receipt-schema.md`
- `docs/02-plan/threat-model.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- Existing session evidence template.
- Relevant Stage 01 feasibility evidence.
- Session 009 evidence.
- `evidence/sessions/010-plan-architecture-privacy.md`
- `evidence/prompts/010-plan-architecture-privacy.md`

Resolve existing paths through repository inspection rather than inventing duplicate filenames.

Treat the frozen MVP, approved consent methodology, approved Stage 02A specifications and approved Stage 02B specifications as authoritative.

Historical broader roadmap proposals are subordinate to these approved specifications.

The new documents must operationalize existing requirements, not redefine them.

## 5. Project scope and planning constraints

Preserve the approved MVP:

- Chrome Manifest V3.
- Explicit user-controlled Start and Stop.
- Capture limited to one selected tab and authorized observation scope.
- First-party and third-party registrable-domain relationships.
- Synthetic fixture-only tracker classification.
- Local receipt generation.
- Complete, empty, incomplete and error states.
- Explicit local Save and Delete.
- Sanitized JSON import/export.
- Controlled manual Accept versus Reject comparison.
- Fresh normal Chrome profiles.
- Deterministic controlled fixture.
- Clear permission, coverage and completeness limitations.
- No misleading privacy, tracking or legal conclusions.

Remain outside scope:

- Cookie inspection.
- Raw request bodies or headers.
- Raw URL retention.
- Tracker graphs.
- Automated consent interaction.
- Incognito support.
- Cloud services.
- External unverified tracker datasets.
- Privacy scoring.
- PDF receipts.
- Broader browsing-history collection.

Preserve all ten frozen MVP acceptance criteria exactly.

Preserve the approved privacy and release gates.

Preserve the distinction between:

- Proposed behavior.
- Source-supported API behavior.
- Expected fixture results.
- Actual measured results.
- Operator-confirmed conditions.
- Locally observed evidence.
- Imported reported claims.
- Independently verified runtime acceptance.

No runtime acceptance has been established.

## 6. Approved schedule

Preserve the accelerated roadmap:

| Stage | Target |
|---|---|
| Plan | December 15–16 |
| Build | December 17–21 |
| Test | December 22 |
| Review | December 23 |
| Document | December 24 |
| Ship | December 25 |
| Automate | December 26 |
| Internal submission | December 27 |

The possible official December 28 cutoff remains unverified.

Official eligibility, submission procedures and final cutoff remain unresolved.

Do not represent the internal submission target as an official deadline.

The five-day Build window is a planning constraint, not a guarantee of successful implementation.

Do not weaken acceptance criteria to make the schedule appear achievable.

If the approved MVP cannot realistically fit the schedule, document the critical path, uncertainty and owner decision required.

## 7. Planning objectives

Produce a practical engineering strategy that answers:

1. What must be proven before substantial implementation begins?
2. Which browser assumptions are highest risk?
3. What is the minimum implementation sequence that respects the approved architecture?
4. Which components can be developed and verified independently?
5. How will every frozen MVP criterion be measured?
6. How will every applicable privacy invariant and threat mitigation be verified?
7. What evidence will be retained for competition judging?
8. What conditions block the entire extension?
9. What conditions block controlled comparison only?
10. When may a standalone fallback be considered?
11. What must be completed before Stage 03, Stage 04 and eventual release gates can pass?
12. How will the owner retain explicit control over lifecycle transitions?

Use a risk-first approach.

Do not prioritize visual polish over unresolved shared privacy or capture-integrity assumptions.

## 8. Deliverable A — Test strategy

Create:

`docs/02-plan/test-strategy.md`

Use a clear, numbered document structure.

Include all sections below.

### 8.1 Purpose and verification status

Explain:

- Scope of the test strategy.
- Relationship to the frozen MVP and approved specifications.
- Difference between test design and test execution.
- Current absence of runtime evidence.
- Intended verification responsibilities across Build, Test, Review and Ship.

All proposed tests must initially have an explicit Not Run or equivalent status.

Do not record hypothetical passing results.

### 8.2 Test objectives and quality attributes

Define measurable objectives for:

- Capture boundary correctness.
- Tab and document attribution.
- Domain normalization.
- Synthetic classification.
- Worker continuity.
- Permission correctness.
- Deterministic fixture behavior.
- Receipt validity.
- Import/export integrity.
- Comparison eligibility.
- Privacy and data minimization.
- Storage and deletion integrity.
- UI usability and accessibility.
- Offline operation.
- Release reproducibility.

Distinguish mandatory acceptance from desirable quality improvements.

### 8.3 Verification layers

Propose an appropriate layered strategy covering:

- Static source and manifest inspection.
- Pure-function unit tests.
- State-machine and reducer tests.
- Schema and parser tests.
- Component-level integration tests.
- Chrome extension integration tests.
- Controlled fixture tests.
- Manual browser verification.
- Privacy and security verification.
- Accessibility and usability checks.
- Packaging and release smoke tests.

For each layer specify:

- Purpose.
- Target components.
- Proposed tooling.
- Environment.
- Evidence produced.
- Execution stage.
- Limitations.
- Required authorization.

Keep tooling choices provisional where dependencies remain unapproved.

Consider built-in Node testing capabilities and a suitable Chrome integration harness.

Do not install, configure or execute any runtime tooling.

Distinguish what can be tested deterministically without Chrome from what requires real Chrome behavior.

### 8.4 Test environment and reproducibility

Specify the future test environment contract.

Include:

- Chrome version and channel.
- Operating system and version.
- Extension revision and package identity.
- Fixture revision.
- Parser and PSL revision.
- Relevant dependency versions.
- Profile freshness.
- Sign-in state.
- Incognito exclusion.
- Cookie and cache settings.
- Other extension state.
- Locale.
- Device and network conditions.
- Effective host grants.
- Relevant Chrome site-access settings.
- Test harness version.
- Test date and timezone.

Distinguish:

- Automatically observable environment values.
- Operator-confirmed conditions.
- Imported reported values.
- Conditions that cannot be independently established.

Avoid retaining unnecessary personal information.

Define how future evidence identifies an environment without exporting sensitive browser identifiers or prohibited data.

Do not fabricate actual environment measurements.

### 8.5 Stable test identification and test-case format

Define stable test IDs.

A suitable proposed convention is:

- `FEAS-###` for feasibility experiments.
- `UNIT-###` for pure-function tests.
- `INT-###` for integration tests.
- `E2E-###` for end-to-end fixture and workflow tests.
- `PRIV-###` for privacy and security verification.
- `UX-###` for usability and accessibility.
- `REL-###` for packaging and release checks.

Use a consistent convention throughout both deliverables.

Every required test case or parameterized test family must specify:

- Stable ID.
- Objective.
- Requirement and threat/invariant references.
- Preconditions.
- Input or scenario.
- Execution steps.
- Expected result.
- Measurable pass criterion.
- Failure criterion.
- Evidence to retain.
- Proposed execution layer and stage.
- Priority.
- Failure consequence.
- Current status.

Do not rely on vague expectations such as works correctly or behaves securely.

Parameterized families are acceptable when each mandatory scenario has an explicit expected outcome.

### 8.6 Critical feasibility experiments

Translate F-05 through F-08 into concrete experiment specifications.

For every experiment include:

- Question or hypothesis.
- Architectural assumption under examination.
- Controlled setup.
- Proposed instrumentation.
- Allowed and prohibited evidence.
- Procedure.
- Expected observations.
- Success criteria.
- Failure criteria.
- Ambiguous-result handling.
- Repetition strategy.
- Estimated effort.
- Dependency on other experiments.
- Decision enabled by the result.
- Release consequence.
- Proposed fallback, if applicable.

The experiments are specifications only.

Do not execute them.

#### F-05 — Capture boundary and delivery feasibility

Plan experiments covering:

- Explicit Start admission boundary.
- Explicit Stop admission boundary.
- Request occurrence time versus callback delivery time.
- Clock-domain compatibility and uncertainty.
- Event ordering.
- Before-Start sentinel exclusion.
- After-Stop sentinel exclusion.
- Late delivery of potentially eligible events.
- Repeated Stop.
- Concurrent Stop.
- Start/Stop races.
- Controlled observation-window cutoff.
- Defensible completeness determination.

The test strategy must not assume that a quiet event queue, arbitrary delay or elapsed timer proves complete delivery.

If available Chrome behavior cannot establish the required completeness contract, define the result as unresolved or incomplete.

Do not weaken the frozen capture boundary requirements.

#### F-06 — Attribution and worker continuity

Plan experiments covering:

- Initial blank-tab to fixture navigation.
- Main-frame initial request before navigation commit.
- Selected-tab isolation.
- Unrelated-tab activity.
- Same-origin and cross-origin iframe lineage.
- Frame ID reuse.
- Document ID and parent document correlation.
- Redirect-hop counting.
- Duplicate event prevention.
- Completion and failure events not becoming additional attempts.
- Ambiguous attribution.
- Unresolved and negative tab identifiers.
- Tab closure.
- Tab replacement.
- Unexpected navigation.
- Worker suspension and wake.
- Worker interruption during active capture.
- Deliberate continuity gaps.
- Browser restart.
- Stale checkpoints.
- Corrupt checkpoints.
- Partial writes.
- Terminal state preservation.

Specify expected safe exclusions and incomplete-state behavior.

Do not assume event replay, guaranteed cross-stream ordering or atomic multi-operation storage behavior.

Shared attribution or continuity failures remain release blockers.

#### F-07 — Fixture bridge and timing

Plan experiments covering:

- Conditional scripting permission.
- Fixture-only host scope.
- Isolated bridge injection and registration timing.
- Readiness marker provenance.
- Manual choice marker provenance.
- Sender validation.
- Document binding.
- Replayed, duplicated or conflicting markers.
- Page-controlled DOM limitations.
- Choice timing.
- Marker delivery latency.
- Early Stop.
- Late Stop.
- Permission revocation during a controlled arm.
- Zero additional eligible network attempts introduced by the bridge.
- Preservation of the deterministic fixture oracle.

Do not treat isolated execution as authentication of arbitrary page-controlled content.

If required timing or marker evidence cannot be established, the controlled arm must not become comparable.

#### F-08 — Parser, PSL and licensing

Plan verification for:

- Duplicate JSON keys.
- Bounded parsing.
- Size, depth and token limits.
- Strict allowlist validation.
- Semantic consistency.
- Prototype pollution resistance.
- Inert rendering.
- Export/import compatibility.
- Multi-label public suffixes.
- Private suffixes.
- IDN normalization.
- Case normalization.
- IP addresses.
- Localhost.
- Unsupported and unresolved hosts.
- Suffix lookalikes.
- Exact-host synthetic matching.
- Parser and PSL version pinning.
- Local-only operation.
- Package and data licensing.
- Required distribution notices.

Define selection criteria for candidate dependencies.

Do not select or install an unapproved production dependency.

If the approved architecture already identifies a preferred candidate, preserve its proposed status and validation dependencies.

### 8.7 Frozen MVP acceptance matrix

Create a complete matrix covering all ten frozen MVP requirements.

Read their exact approved wording before constructing the matrix.

Do not paraphrase away acceptance conditions.

For every MVP ID include:

- Exact authoritative requirement reference.
- Individual acceptance conditions.
- Required test IDs.
- Expected measurable result.
- Required evidence.
- Applicable architecture sections.
- Applicable schema sections.
- Applicable privacy invariants and threats.
- Proposed execution stage.
- Failure consequence.
- Current status.

Cover at minimum the following obligations.

#### MVP-01 — Start and Stop

- Before-Start sentinel excluded.
- After-Stop sentinel excluded.
- Eligible pre-Stop attempts counted exactly once.
- Completion events do not create additional attempts.
- Repeated Stop is idempotent.
- Boundary uncertainty cannot produce false completeness.

#### MVP-02 — Tab isolation and attribution

- Zero unrelated-tab observations.
- Correct selected-tab and document binding.
- Permitted iframe requests attributed correctly.
- Redirect hops counted once each.
- Ambiguous, unresolved and unrelated observations excluded.
- Closure, replacement and unexpected navigation handled safely.

#### MVP-03 — Domain relationship and classification

- Correct registrable-domain relationships.
- Multi-label and private suffix handling.
- Case and lookalike handling.
- Unresolved relationships remain unknown.
- Exact synthetic fixture rule matching.
- Unmatched observations remain unclassified.
- Imported classification provenance remains reported rather than authenticated.

#### MVP-04 — Worker lifecycle

- Correct normal worker suspension and wake behavior.
- No duplicated observations.
- Uncertain continuity becomes incomplete.
- Deliberate continuity gaps cannot produce complete receipts.
- Stopped generations cannot resume.
- Browser restart cannot silently resume capture.

#### MVP-05 — Permissions

- Required grant denial prevents controlled comparison.
- Permission limitations are visible.
- Revocation terminates or invalidates capture appropriately.
- Later unauthorized observations are excluded.
- Incomplete or unknown required scope prevents pairing.
- Standalone coverage limitations are explicit.

#### MVP-06 — Controlled fixture

- Two counterbalanced pairs.
- Four fresh normal profiles.
- Exact expected fixture counts.
- Zero missing, extra or duplicated eligible attempts.
- Required host failure prevents valid comparison.
- Failed or ambiguous choice prevents valid comparison.
- Timing and matching conditions preserved.

#### MVP-07 — Receipt presentation

- Complete receipt.
- Empty receipt.
- Incomplete receipt.
- Correct phase counts.
- Relationship and classification provenance.
- Effective permission scope and coverage limitations.
- Unavailable observations distinguished from zero.
- Empty receipt not presented as proof of no tracking.

#### MVP-08 — Import and export

- Explicit sanitized export.
- Local cross-profile import.
- Exact preservation of allowed data and status.
- Malformed input rejection.
- Unsupported version rejection.
- Oversized and over-complex input rejection.
- Invalid schema rejection.
- No mutation after invalid import.
- No execution of imported content.
- No silent persistence.
- No outbound transfer.
- Successfully exported receipts satisfy the supported import contract.

#### MVP-09 — Comparison

- Expected domain difference for eligible opposite-choice receipts.
- Same-choice rejection.
- Duplicate-receipt rejection.
- Incomplete receipt rejection.
- Missing confirmation rejection.
- Mismatched scope rejection.
- Timing and baseline mismatch rejection.
- Individual receipts remain usable where appropriate.
- No invalid paired diff.
- Imported conditions remain reported claims.

#### MVP-10 — Privacy and deletion

- Zero prohibited raw-data leakage.
- URL reduction before data reaches unauthorized components.
- No prohibited raw fields in messages, storage, logs, receipts or exports.
- Unsafe imports rejected without echoing or retaining unsafe values.
- Zero extension-initiated outbound traffic during capture, import and export.
- Explicit save only.
- Explicit deletion.
- Deleted saved receipts cannot be restored through stale writes or reload.

If the frozen documents contain additional conditions, include them.

The matrix must achieve complete planning traceability without claiming runtime acceptance.

### 8.8 Controlled fixture and consent experiment plan

Preserve the approved controlled fixture methodology.

Specify the future fixture test design using the reserved synthetic domains and approved architecture.

Do not create fixture source files.

Preserve the expected, unmeasured oracle:

| Arm | Baseline | Post-choice | Total |
|---|---:|---:|---:|
| Accept | 2 | 3 | 5 |
| Reject | 2 | 2 | 4 |

Expected baseline in both arms:

- One first-party document attempt.
- One neutral third-party attempt.

Expected post-choice in both arms:

- One first-party acknowledgement attempt.
- One neutral third-party attempt.

Accept-only additional observation:

- One intended synthetic tracker attempt.

Expected comparison:

- Matched baseline observations.
- One Accept-only synthetic tracker domain.
- Zero Reject-only domains.
- Neutral third-party activity remains unclassified.

Preserve:

- Initial document inclusion.
- No redirects in the primary oracle.
- Separate redirect scenarios.
- No service-worker or cache behavior that obscures the primary fixture oracle.
- Versioned fixture identity.
- No raw fixture URL retention in receipts.

Plan the complete future operator procedure.

Use the exact approved consent methodology for:

- Fresh unsigned-in normal Chrome profiles.
- Identical relevant environment conditions.
- Exact effective grants.
- Blank-tab preflight.
- Explicit Start before fixture navigation.
- Readiness cue.
- Ten-second pre-choice wait.
- Manual Accept or Reject interaction.
- Approved timing tolerance.
- Ten-second post-choice observation.
- Early Stop behavior.
- Late Stop exclusion.
- Explicit export.
- Cross-profile import.
- Comparison.
- Evidence recording.

Preserve the approved counterbalanced order:

- Pair 1: Accept then Reject.
- Pair 2: Reject then Accept.

Use four fresh profiles.

Do not invent additional protocol tolerances or silently change approved timing.

Specify how deviations are recorded and how they affect eligibility.

Plan separate negative fixture scenarios for:

- Required host blocked.
- Missing readiness marker.
- Missing or conflicting choice marker.
- Early Stop.
- Unexpected navigation.
- Permission revocation.
- Unrelated-tab activity.
- Duplicate events.
- Worker interruption.
- Baseline mismatch.

Clearly distinguish the fixture oracle from descriptive live-site observations.

A live website must not substitute for deterministic acceptance.

### 8.9 Unit and component verification

Plan deterministic tests for:

- Domain normalization.
- PSL handling.
- First-party and third-party relationship classification.
- Synthetic exact-host matching.
- Reduced event construction.
- Safe exclusion reasons.
- Redirect-hop bookkeeping.
- Generation and state-machine transitions.
- Aggregation.
- Phase accounting.
- Finalization.
- Receipt schema validation.
- Receipt invariants.
- Export/import round-trip.
- Comparison eligibility.
- Stable rejection reasons.
- Domain-difference calculation.
- Storage write ordering.
- Deletion guards.

Include boundary values, malformed inputs and relevant negative cases.

Specify which pure functions should remain independent of Chrome APIs.

Do not write the actual test implementation.

### 8.10 Receipt schema and hostile import verification

Use the approved v1 receipt schema.

Preserve its documented limits, including:

- 64 KiB file size.
- Maximum depth 8.
- Maximum parser tokens 4,096.
- Maximum aggregate rows 128.
- Maximum attempts 10,000.
- Maximum effective hosts 16.

Use the approved counting definitions.

If the approved schema specifies additional limits, include them.

Plan boundary tests immediately below, at and above applicable limits.

Cover:

- Malformed JSON.
- Duplicate keys.
- Unknown fields.
- Unsupported versions.
- Invalid field types.
- Negative counts.
- Unsafe integers.
- Inconsistent totals.
- Duplicate aggregate rows.
- Excessive nesting.
- Excessive token count.
- Oversized strings.
- Oversized files.
- Prototype pollution keys.
- HTML and script-like values.
- URL-like and credential-like values prohibited by the schema.
- Unsupported classification claims.
- Invalid provenance combinations.
- Incompatible permission claims.
- Invalid completeness and phase combinations.
- Invalid fixture metadata.
- Tampered comparison conditions.

Verify the future importer must:

- Fail safely.
- Avoid unsafe echoing.
- Avoid mutation of existing state.
- Avoid implicit save.
- Avoid permission requests.
- Avoid network access.
- Avoid content execution.
- Construct only approved allowlisted data.

Plan validation of all five existing illustrative JSON receipts.

Plan valid boundary-sized round-trip cases.

Plan capacity-exhaustion cases.

Every successfully exported receipt must satisfy the supported-version import contract.

A bounded incomplete receipt or safe non-exportable error is preferable to a falsely complete or silently truncated receipt.

Do not add new schema fields.

### 8.11 Comparison eligibility verification

Create a table mapping each approved comparison rejection condition to one or more tests.

Use the actual ordered rejection rules and stable reason codes in the approved receipt schema.

Cover:

- Duplicate receipt.
- Same choice.
- Non-controlled mode.
- Incomplete status.
- Missing required confirmation.
- Fixture identity or revision mismatch.
- Protocol mismatch.
- Effective permission scope mismatch.
- Unknown required coverage.
- Environment mismatch.
- Missing readiness or choice evidence.
- Timing mismatch.
- Early Stop.
- Revocation.
- Unexpected navigation.
- Attribution ambiguity.
- Worker continuity uncertainty.
- Baseline mismatch.
- Unsupported classification or provenance claims.

Where the approved schema distinguishes additional conditions, include them.

For every invalid pair verify the future product must suppress the paired diff.

Preserve individual receipt usability where safe.

Plan valid-pair tests covering:

- Shared domains.
- Accept-only domains.
- Reject-only domains.
- Phase-separated counts.
- Deterministic ordering.
- Neutral unclassified observations.
- Imported reported conditions.

Do not treat imported claims as independently authenticated evidence.

### 8.12 Privacy and security verification

Create a privacy verification matrix covering all ten approved privacy invariants.

Create a threat-to-test mapping covering all 25 existing threat identifiers.

Use exact threat IDs and their approved meanings.

For each invariant and threat specify:

- Relevant component or boundary.
- Verification method.
- Required positive or negative scenario.
- Expected result.
- Evidence to retain.
- Residual risk.
- Failure consequence.
- Release gate.

Cover prohibited data categories:

- Raw URLs.
- URL paths.
- Query strings.
- Fragments.
- Cookies.
- Request headers.
- Response headers.
- Request bodies.
- Response bodies.
- Credentials.
- Authentication markers.
- Other prohibited raw browser data.

Plan controlled synthetic sentinel values for leakage detection.

Use invented non-secret values only.

Inspect applicable future surfaces:

- Extension messages.
- Session storage.
- Local storage.
- Receipt objects.
- Exported JSON.
- UI rendering.
- Error messages.
- Diagnostic logs.
- Packaged source.
- Network activity.

The verification process itself must not introduce persistent raw-data collection.

Do not propose retaining unredacted browser traffic dumps or real browsing history as evidence.

Plan how to demonstrate zero extension-initiated outbound requests within the defined tested operations.

Distinguish extension-origin traffic from expected fixture page traffic and unrelated browser background traffic.

Do not infer zero outbound traffic merely from the absence of an obvious fetch call.

Plan both static inspection and appropriate future runtime observation.

Include:

- Unauthorized extension messages.
- Unexpected sender contexts.
- Invalid generation handles.
- Unsafe imported text.
- Stale Save/Delete races.
- Quota exhaustion.
- Corrupt saved records.
- Partial checkpoint writes.
- Implicit persistence prevention.
- Explicit deletion verification.
- Dependency and remote-code inspection.

### 8.13 Permissions and manifest verification

Plan future static and runtime checks for:

- Passive webRequest use.
- Required destination and initiator host grants.
- Exact optional grants.
- Effective scope determination.
- Denial.
- Revocation.
- Overlapping or broader grants.
- Restricted browser surfaces.
- Selected-tab filtering independent of browser-level grants.
- Conditional fixture scripting.
- Absence of unnecessary permissions.
- No request-body or header capture options.
- No remote code.
- No silent grant broadening.

Preserve the approved architecture's permission decisions.

Do not create an actual manifest.

If an experiment indicates a permission decision may need revision, record the required owner decision rather than broadening scope automatically.

### 8.14 Storage and lifecycle verification

Plan tests covering:

- Session-only working state.
- Explicit durable save.
- Explicit deletion.
- Storage access boundaries.
- Worker suspension and recovery.
- Browser restart.
- Terminal receipt immutability.
- Repeated commands.
- Stale generation handling.
- Quota failure.
- Corrupt state.
- Partial writes.
- Concurrent save/delete operations.
- Deleted record resurrection prevention.
- Unsaved receipt persistence restrictions.
- Safe error states.

Distinguish expected session survival from browser-restart behavior.

Do not assume Chrome storage provides transactional semantics beyond documented behavior.

### 8.15 UI, accessibility and manual workflow verification

Map all 18 approved wireframes to future verification scenarios.

Cover:

- Preflight.
- Permission explanation.
- Denied or limited coverage.
- Ready state.
- Active capture.
- Stop and finalization.
- Complete receipt.
- Empty receipt.
- Incomplete receipt.
- Error states.
- Explicit save.
- Explicit deletion.
- Import.
- Export.
- Eligible comparison.
- Ineligible comparison.
- Limitations.
- Recovery and reopening behavior.

Use the actual wireframe inventory rather than inventing replacements.

Plan checks for:

- Keyboard navigation.
- Visible focus.
- Accessible names.
- Status announcements.
- Error comprehension.
- Readable contrast.
- Responsive popup and extension-owned page behavior.
- Clear permission scope.
- Clear observed versus reported provenance.
- No misleading tracking or privacy claims.

Include a concise future manual QA checklist.

Do not redesign the approved UX.

### 8.16 Regression and test execution strategy

Define:

- Proposed test execution order.
- Fast feedback checks during Build.
- Full regression scope for Stage 04.
- Retesting after defect fixes.
- Critical-path smoke tests.
- Reproducibility requirements.
- Handling of flaky tests.
- Handling of ambiguous results.
- Handling of blocked tests.
- Criteria for accepting a test result.

Do not classify a failed or flaky critical test as passed because it succeeds on a later retry.

Retain failed attempts and explain corrective actions.

Specify that Build may include implementation-local verification only after Build authorization.

Stage 04 remains a distinct systematic acceptance and regression stage.

Do not collapse lifecycle stages into a single activity.

### 8.17 Defect severity and triage

Propose a consistent severity model.

At minimum distinguish:

- Critical shared privacy or capture-integrity failure.
- High-severity core functional or comparison failure.
- Medium-severity usability or recoverable functional defect.
- Low-severity cosmetic or documentation defect.

For each severity define:

- Example.
- Triage priority.
- Release consequence.
- Retest requirement.
- Owner escalation condition.

Severity must not override the approved release gates.

A shared privacy failure remains a release blocker regardless of schedule.

### 8.18 Evidence and result recording

Define future evidence templates for:

- Test execution.
- Feasibility experiment result.
- Failed test and defect.
- Controlled fixture arm.
- Counterbalanced pair.
- Privacy verification.
- Release smoke test.

Each template should include:

- Stable test or experiment ID.
- Relevant commit SHA.
- Environment identity.
- Actual date and timezone.
- Preconditions.
- Actual execution steps.
- Expected result.
- Actual result.
- Pass, Fail, Blocked, Inconclusive or Not Run.
- Sanitized evidence references.
- Known limitations.
- Retest status.
- Actual model and tool provenance where relevant.

Do not create fake completed evidence.

Provide blank or explicitly illustrative templates only.

Plan evidence retention sufficient for competition judging without retaining prohibited sensitive data.

### 8.19 Acceptance and release gates

Define separate gates for:

- Feasibility continuation.
- Build completion.
- Stage 04 acceptance.
- Review readiness.
- Ship readiness.
- Controlled comparison eligibility.
- Standalone fallback consideration.

Preserve all approved shared release blockers.

Include explicit no-go conditions for:

- Raw-data leakage.
- Unrelated-tab capture.
- Unreliable shared capture boundaries.
- Incorrect shared attribution.
- False completeness.
- Unsafe imported-content execution.
- Unauthorized extension commands.
- Unintended outbound traffic.
- Unreliable deletion.
- Other applicable shared privacy and storage failures.

Controlled comparison must remain blocked by unresolved failures in:

- Fixture marker integrity.
- Timing.
- Required coverage.
- Matching conditions.
- Eligibility.
- Deterministic fixture acceptance.

Standalone fallback may be considered only when:

- Applicable shared safeguards have independently passed.
- Applicable frozen acceptance criteria have passed.
- The failure is genuinely limited to controlled comparison.
- The owner separately approves the fallback.
- Limitations are clearly documented.

Do not automatically declare a standalone release acceptable.

### 8.20 Test strategy traceability and open decisions

Include:

- Complete MVP-to-test index.
- Complete threat-to-test index.
- Complete privacy-invariant-to-test index.
- ADR-to-verification index.
- Wireframe-to-test index.
- F-05 through F-08 experiment index.
- Outstanding decisions.
- Required future owner approvals.
- Proposed Stage 04 handoff.

Ensure all references resolve.

No required criterion may be left without a proposed verification method.

## 9. Deliverable B — Implementation strategy

Create:

`docs/02-plan/implementation-strategy.md`

Use a clear, numbered document structure.

Include all sections below.

### 9.1 Purpose and implementation status

Explain:

- This is a proposed implementation strategy.
- No application code exists as a result of Session 011.
- Stage 03 Build remains unauthorized.
- Approved architecture and product requirements govern the backlog.
- Implementation priorities are risk-driven.

### 9.2 Engineering principles

Preserve:

- Small, understandable modules.
- Local-only operation.
- Minimal permissions.
- Early raw-data reduction.
- Explicit trust boundaries.
- Deterministic pure logic where practical.
- Fail-closed validation.
- Conservative completeness.
- Explicit user actions.
- Minimal dependency surface.
- Evidence-driven decisions.
- Incremental integration.
- Reproducible verification.

Avoid speculative infrastructure, premature optimization and unnecessary frameworks.

### 9.3 Critical path and dependency graph

Create a dependency graph showing the proposed order of work.

Include:

- Authorized Build preflight.
- Toolchain and dependency approval.
- Browser feasibility experiments.
- Capture boundary feasibility.
- Permission feasibility.
- Attribution and continuity.
- Core reduced data model.
- Domain classification.
- State coordinator.
- Receipt finalization.
- Persistence.
- Import/export.
- Controlled fixture.
- Fixture bridge.
- Comparison eligibility.
- Comparison calculation.
- UI integration.
- Privacy verification.
- Packaging.
- Build handoff.

Identify which tasks can proceed independently.

Identify which tasks must not proceed until a critical assumption has been resolved.

Do not present all work as safely parallelizable.

Use Markdown-compatible diagrams or Mermaid where appropriate.

### 9.4 Risk-first implementation sequence

Propose an implementation sequence based on these priorities:

1. Establish browser capture and permission feasibility.
2. Establish selected-tab and document attribution.
3. Establish worker continuity and safe incomplete behavior.
4. Establish privacy-safe reduced data and receipt core.
5. Establish strict transfer and explicit persistence.
6. Establish deterministic controlled fixture.
7. Establish fixture marker integrity and comparison.
8. Integrate the approved UI.
9. Run applicable implementation-local verification.
10. Prepare the Stage 04 Test handoff.

Evaluate this sequence against the approved architecture.

Adjust ordering where genuine dependencies require it, and explain the rationale.

Do not silently change architectural decisions.

### 9.5 Implementation backlog

Create a prioritized backlog with stable IDs, such as `BLD-001`.

For every work item include:

- Stable ID.
- Title.
- Objective.
- Proposed scope.
- Dependencies.
- Target component or future paths.
- Relevant MVP IDs.
- Relevant ADRs.
- Relevant threat or invariant IDs.
- Relevant test or experiment IDs.
- Acceptance or exit condition.
- Estimated effort range.
- Risk level.
- Proposed day or milestone.
- Required authorization.
- Failure consequence.

Use manageable work packages.

Avoid one oversized task such as implement the extension.

Include explicit tasks for:

- Build environment and toolchain.
- Dependency review and approval.
- Minimal extension shell.
- Browser feasibility harness.
- Permission manager.
- Raw-data reduction boundary.
- Tab and document attribution.
- Redirect-hop bookkeeping.
- Capture coordinator.
- Worker checkpoint and recovery.
- Domain normalization.
- Synthetic classification.
- Aggregation.
- Receipt finalization.
- Bounded schema validation.
- Strict parser.
- Local persistence.
- Save and Delete.
- Import and export.
- Controlled fixture.
- Marker bridge.
- Comparison eligibility.
- Difference calculation.
- Popup.
- Extension-owned receipt page.
- Approved UX states.
- Accessibility.
- Privacy checks.
- Build-local regression.
- Packaging.
- Build evidence and handoff.

Consolidate related items where appropriate.

Ensure the backlog covers all approved MVP functionality without adding out-of-scope features.

### 9.6 Proposed module and interface contracts

Translate the approved architecture into a practical module responsibility plan.

For each proposed module specify:

- Responsibility.
- Allowed inputs.
- Allowed outputs.
- Dependencies.
- State ownership.
- Trust boundary.
- Failure behavior.
- Verification approach.

Include proposed boundaries for:

- Browser adapters.
- Raw ingress.
- Permission manager.
- Attribution.
- Domain normalization.
- Synthetic classification.
- Capture coordinator.
- Aggregation.
- Checkpoint storage.
- Finalization.
- Schema validation.
- Local repository.
- File transfer.
- Comparison eligibility.
- Comparison calculation.
- UI messaging.
- Fixture marker bridge.

Use conceptual types or pseudocode inside Markdown only.

Do not create actual source interfaces.

Ensure raw browser data cannot enter unauthorized downstream modules.

### 9.7 Dependency and tooling decision plan

Preserve approved ADRs.

Document the future approval and verification process for:

- TypeScript.
- Local bundling.
- PSL parser and data.
- Duplicate-aware bounded JSON parser.
- Unit-test tooling.
- Chrome integration tooling.
- Fixture-serving tooling.
- Packaging tools.

For each candidate category specify:

- Need.
- Minimal viable option.
- Alternatives.
- Selection criteria.
- License obligations.
- Offline behavior.
- Security and maintenance considerations.
- Version pinning.
- Build reproducibility.
- Approval dependency.

Do not install dependencies.

Do not invent verified package versions or licenses.

Where authoritative research is necessary, record the source and access date.

The preferred architecture candidate is not automatically an approved installed dependency.

### 9.8 Five-day Build plan

Produce a realistic proposed plan for December 17–21.

Use the following as an initial planning framework, not a mandatory allocation if dependencies indicate a better sequence.

#### Day 1 — December 17

Primary objective: Establish the highest-risk browser feasibility assumptions.

Proposed activities:

- Authorized Build preflight.
- Minimal toolchain and dependency decisions.
- Minimal extension shell if authorized.
- Capture and permission feasibility.
- Start/Stop boundary experiments.
- Selected-tab isolation experiments.
- Initial attribution feasibility.

Exit gate:

- Sufficient evidence to justify continuing the shared capture architecture, or an explicit blocker and owner decision.

#### Day 2 — December 18

Primary objective: Establish shared capture integrity.

Proposed activities:

- Document and iframe attribution.
- Redirect-hop handling.
- Early raw-data reduction.
- Capture coordinator.
- Worker lifecycle.
- Bounded aggregation.
- Domain normalization.

Exit gate:

- Shared capture core has defensible behavior for the implemented scenarios, with unresolved issues explicitly tracked.

#### Day 3 — December 19

Primary objective: Establish privacy-safe receipts and transfer.

Proposed activities:

- Finalization.
- Strict schema validation.
- Parser.
- Complete, empty and incomplete states.
- Explicit persistence.
- Save and Delete.
- Sanitized import/export.
- Relevant hostile-input checks.

Exit gate:

- Receipt core and transfer behavior satisfy applicable implementation-local checks.

#### Day 4 — December 20

Primary objective: Establish deterministic controlled comparison.

Proposed activities:

- Controlled fixture.
- Fixture bridge.
- Readiness and manual-choice markers.
- Timing.
- Comparison eligibility.
- Domain-difference calculation.
- Integration with the receipt core.

Exit gate:

- Controlled workflow is ready for formal Stage 04 verification, or comparison-specific blockers are explicitly documented.

#### Day 5 — December 21

Primary objective: Integrate the approved user experience and prepare the Test handoff.

Proposed activities:

- Popup.
- Extension-owned receipt and comparison page.
- Approved UI states.
- Accessibility.
- Integration fixes.
- Applicable privacy smoke checks.
- Packaging.
- Build-local regression.
- Build evidence and handoff.

Exit gate:

- Runnable Build candidate, or explicit no-go status with remaining blockers.

Assess this allocation realistically.

Do not guarantee completion.

If the plan overloads the final day, propose earlier incremental UI integration or other dependency-safe adjustments.

For each day include:

- Primary objective.
- Backlog IDs.
- Prerequisites.
- Estimated effort range.
- Required evidence.
- Checkpoint.
- Exit criteria.
- Contingency.
- Deferred work.
- Owner decision if blocked.

Identify the critical path and schedule uncertainty.

Do not assume a particular number of available working hours without identifying it as a planning assumption.

Do not sacrifice privacy verification or frozen acceptance criteria to fit the calendar.

### 9.9 Codex session and capability strategy

Propose a manageable sequence of future Build sessions.

Use stable proposed session identifiers beginning after the expected Stage 02D Session 012.

Do not treat those identifiers as already authorized.

For each proposed session include:

- Work package.
- Objective.
- Dependencies.
- Expected deliverables.
- Recommended model.
- Recommended reasoning effort.
- Selection rationale.
- Proposed Codex capabilities.
- Evidence to retain.
- Human review gate.

Match reasoning effort to task complexity.

Use higher effort for:

- Browser feasibility.
- Concurrency.
- Attribution.
- Privacy boundaries.
- Parser and security decisions.

Use lower or medium effort where appropriate for:

- Bounded implementation tasks.
- Straightforward UI integration.
- Documentation.
- Routine verification.

Do not recommend model variation merely to manufacture competition evidence.

Do not invent available model capabilities or actual model usage.

Identify suitable future uses of Codex capabilities such as:

- Repository inspection.
- Code editing.
- Command execution.
- Git.
- GitHub connector.
- Test execution.
- Debugging.
- Structured review.
- Documentation generation.

Only describe capabilities as actually used when they have genuinely been used.

### 9.10 Proposed Git and integration strategy

Define a future controlled integration strategy.

Include:

- Approved baseline verification.
- Small coherent work packages.
- Meaningful commit boundaries.
- Explicit staging.
- Scope review.
- Appropriate verification before commits.
- Evidence linkage.
- Preservation of historical decisions.
- No secret or sensitive data in commits.
- No unrelated generated artifacts.
- Clear rollback or correction policy.
- Separate owner authorization gates.

Propose whether the existing main-branch workflow or a feature-branch workflow is appropriate for a solo project.

Explain tradeoffs.

Do not change branches, stage, commit or push.

Do not assume future Git authorization.

### 9.11 Implementation definition of done

Define a work-item completion contract.

A future implementation work item should not be considered complete merely because code was written.

Include:

- Approved scope implemented.
- Relevant architecture preserved.
- Applicable local checks executed.
- Expected behavior demonstrated where required.
- Privacy boundaries inspected.
- Known failures documented.
- Relevant evidence retained.
- No unauthorized scope expansion.
- Dependencies and licenses recorded where applicable.
- Reviewable diff.
- Human approval where required.

Distinguish:

- Implementation complete.
- Implementation-local verification complete.
- Formal Stage 04 acceptance complete.
- Review complete.
- Release approved.

### 9.12 Failure handling and fallback strategy

Create a decision table covering:

- Capture boundary infeasibility.
- Permission model infeasibility.
- Unreliable selected-tab isolation.
- Ambiguous document attribution.
- Worker continuity failure.
- Raw-data leakage.
- Parser or import safety failure.
- Storage integrity failure.
- Deletion failure.
- Unintended outbound traffic.
- Fixture bridge failure.
- Controlled timing failure.
- Deterministic oracle failure.
- Comparison eligibility failure.
- Packaging failure.
- Schedule overrun.

For each case specify:

- Detection method.
- Affected backlog items.
- Affected MVP requirements.
- Shared versus comparison-only impact.
- Immediate action.
- Required owner decision.
- Retest requirement.
- Release consequence.

Shared privacy or capture-integrity failures must block distribution.

Standalone fallback cannot bypass shared failures.

A comparison-specific failure may justify proposing standalone fallback only after applicable independent validation and owner approval.

Do not reduce scope silently.

Do not propose releasing a misleading or falsely complete receipt.

### 9.13 Stage 04 handoff plan

Define what the future Build stage must hand to Test.

Include:

- Runnable candidate identity.
- Commit SHA.
- Package or installation instructions.
- Dependency and license inventory.
- Fixture identity.
- Known limitations.
- Implementation-local verification evidence.
- Outstanding defects.
- Applicable feasibility results.
- Test environment requirements.
- Formal acceptance matrix.
- Privacy verification plan.
- Controlled experiment procedure.
- Reproducibility instructions.

Do not claim these artifacts currently exist.

Stage 04 must remain a distinct authorized lifecycle stage.

### 9.14 Implementation traceability

Provide:

- MVP-to-backlog mapping.
- ADR-to-backlog mapping.
- Threat and privacy-invariant-to-backlog mapping.
- Feasibility-experiment-to-backlog mapping.
- Backlog-to-test mapping.
- Backlog-to-Build-day mapping.

Ensure all referenced IDs exist.

Identify any orphan requirement, unverified architectural assumption or backlog item without an acceptance condition.

Resolve documentation gaps within the authorized scope.

### 9.15 Outstanding decisions and owner gates

List unresolved decisions, including:

- Browser capture feasibility.
- Permission feasibility.
- Document attribution.
- Worker continuity.
- Fixture marker mechanism.
- Parser choice.
- PSL dependency and data licensing.
- Toolchain approval.
- Test harness approval.
- Schedule feasibility.
- Official competition requirements.

For each decision specify:

- Current status.
- Evidence required.
- Proposed decision point.
- Responsible party.
- Consequence of delay.
- Conservative default.

Do not treat a proposal as owner approval.

## 10. Cross-document consistency

Ensure the test strategy and implementation strategy agree on:

- Test IDs.
- Experiment IDs.
- Backlog IDs.
- MVP mappings.
- ADR references.
- Threat and privacy invariant references.
- Component responsibilities.
- Dependency ordering.
- Expected fixture counts.
- Permission constraints.
- Receipt schema limits.
- Comparison rejection conditions.
- Evidence requirements.
- Build schedule.
- Failure consequences.
- Release gates.
- Standalone fallback restrictions.

Every critical experiment must have a corresponding proposed implementation decision point.

Every mandatory backlog item must have an acceptance condition and corresponding verification reference.

Every frozen MVP criterion must map to proposed implementation and verification work.

Every threat and privacy invariant must have a verification disposition.

Do not add unnecessary duplicate matrices if cross-references provide equivalent complete coverage.

Prefer actionable detail over document length.

## 11. Authoritative research

Perform targeted research only where needed to clarify test design or implementation feasibility.

Prefer authoritative sources, including:

- Chrome Extensions documentation.
- Chrome API reference.
- Official Chrome testing guidance.
- Official Chrome security guidance.
- Official Node.js documentation where relevant.
- Public Suffix List documentation.
- Official candidate dependency documentation and licensing sources.

Use existing Stage 01 and Stage 02B sources where sufficient.

For newly consulted sources record:

- Source title.
- Exact URL.
- Access date.
- Relevant documented behavior.
- Planning implication.
- Remaining uncertainty.

Do not claim that documentation proves target-environment runtime behavior.

Do not invent source access, package versions, licensing facts or browser guarantees.

If a source is inaccessible, record the limitation.

Do not install or execute research tooling.

## 12. Record Stage 02B closure

Record the owner's acknowledgment of the verified baseline:

`7781aecc9c1c856ca845df5678bbaeda133b26bc`

Record:

- Stage 02B publication independently verified on December 16, 2026.
- Owner acknowledged the new baseline.
- Owner approved formal Stage 02B closure.
- F-01 through F-04 resolved through documentation finalization.
- F-05 through F-08 remain unresolved verification obligations.
- All eight ADRs remain approved planning decisions.
- No runtime acceptance established.
- Stage 02C separately authorized for documentation only.

Do not modify the published architecture, receipt schema or threat model.

Use appropriate existing progress, decision and evidence records.

## 13. Confirmed Session 010 continuation metadata update

The owner supplied the following confirmation on December 16, 2026:

> For the Session 010 finalization continuation, I confirm the actual model was GPT-6.2 Sol, actual reasoning effort was Medium, and actual selection rationale was Unrecorded. Provenance: participant-reported confirmation.

Update:

- `evidence/sessions/010-plan-architecture-privacy.md`
- `evidence/model-usage.md`

Record:

- Original Session 010 actual model: GPT-6.2 Sol.
- Original Session 010 actual effort: High.
- Original actual selection rationale: Unrecorded.
- Original confirmation date: December 15, 2026.
- Finalization continuation actual model: GPT-6.2 Sol.
- Finalization continuation actual effort: Medium.
- Finalization continuation actual selection rationale: Unrecorded.
- Continuation confirmation date: December 16, 2026.
- Provenance: Participant-reported confirmation.

Preserve the original and continuation recommendations separately.

Preserve the fact that actual continuation metadata was previously unrecorded and subsequently confirmed.

Do not rewrite historical evidence to conceal that sequence.

Do not infer an actual selection rationale from the recommended rationale.

Do not modify Session 009 continuation metadata.

Do not create a standalone metadata commit.

No commit is authorized in this session.

## 14. Session 011 evidence

Create:

`evidence/sessions/011-plan-testing-implementation-strategy.md`

Follow the existing session evidence convention.

Record:

- Session identity.
- Actual date and timezone.
- Explicit authorization.
- Approved baseline.
- Preflight commands and results.
- Governing documents inspected.
- Actual research performed.
- Actual capabilities used.
- Deliverables created.
- Material planning decisions.
- Recommended model and effort.
- Actual model and effort, if reliably available.
- Actual selection rationale, if reliably available.
- Verification commands and results.
- Failed or blocked attempts.
- Open questions.
- Remaining risks.
- Scope compliance.
- Human review requirement.
- Proposed next session.

If the exact Session 011 prompt is reliably accessible, preserve it verbatim in:

`evidence/prompts/011-plan-testing-implementation-strategy.md`

Do not reconstruct an allegedly verbatim prompt from memory.

If exact prompt preservation is unavailable, record the limitation.

Do not invent model settings, timestamps, tool usage or execution results.

Do not record planned tests as executed.

Do not claim any runtime acceptance.

## 15. Tracking and decision updates

Update relevant sections of:

- `AGENTS.md`
- `README.md`
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`

Use existing repository conventions.

Record:

- Stage 02A completed.
- Stage 02B formally closed.
- Stage 02C authorized for documentation-only planning.
- Session 011 deliverables prepared for owner review.
- Stage 02C not yet approved or published.
- Stage 02D remains unauthorized.
- Stage 03 Build remains unauthorized.
- Approved accelerated schedule unchanged.
- Official competition cutoff remains unverified.

Record material Session 011 decisions as proposals pending owner review.

Do not mark proposed backlog, tooling or test decisions as implemented or runtime-validated.

Do not rewrite unrelated historical records.

## 16. Expected file scope

Expected new Markdown files:

1. `docs/02-plan/test-strategy.md`
2. `docs/02-plan/implementation-strategy.md`
3. `evidence/sessions/011-plan-testing-implementation-strategy.md`
4. `evidence/prompts/011-plan-testing-implementation-strategy.md`, only if exact prompt preservation is available.

Expected existing Markdown modifications:

1. `AGENTS.md`
2. `README.md`
3. `docs/00-master-plan.md`
4. `docs/DECISIONS.md`
5. `docs/PROGRESS.md`
6. `evidence/evidence-pack.md`
7. `evidence/model-usage.md`
8. `evidence/sessions/010-plan-architecture-privacy.md`

Maximum expected scope:

- Four new Markdown files.
- Eight modified Markdown files.
- Twelve total affected paths.

Do not modify a file merely to satisfy the expected count.

Explain any unnecessary or omitted tracking update.

Do not modify other files without explicit owner approval.

Do not create permanent verification scripts, application files, test files or fixture assets.

## 17. Mandatory static verification

Before returning the final report, perform appropriate documentation-only checks.

### A. Repository and scope

Verify:

1. Repository root is correct.
2. Branch is main.
3. HEAD remains the approved baseline.
4. Index remains empty.
5. Only authorized Markdown paths are affected.
6. No application files exist as new Session 011 changes.
7. No fixture implementation changes.
8. No test implementation changes.
9. No dependency or lockfile changes.
10. No unrelated changes.

### B. Protected specifications

Verify unchanged relative to the approved baseline:

- Frozen MVP requirements.
- Approved consent methodology.
- Stage 01 closure.
- Approved PRD.
- Approved UX wireframes.
- Approved architecture.
- Approved receipt schema.
- Approved threat model.
- Original Session 010 prompt evidence.

Use exact scoped Git comparison.

Do not silently correct protected specifications.

### C. Test strategy

Verify:

- All required test strategy sections are present.
- All ten frozen MVP IDs are covered.
- All individual mandatory acceptance conditions are represented.
- All 25 threat IDs are mapped.
- All ten privacy invariants are mapped.
- All eight ADRs have verification coverage.
- All 18 wireframes have verification coverage.
- F-05 through F-08 have concrete experiment specifications.
- Test and experiment IDs are unique.
- References resolve.
- Mandatory tests have measurable expected results.
- Failure consequences are explicit.
- All proposed tests remain Not Run or equivalent.
- No hypothetical runtime pass results appear.

### D. Fixture and protocol

Verify:

- Baseline oracle remains 2/2.
- Post-choice oracle remains 3/2.
- Total oracle remains 5/4.
- One Accept-only synthetic domain.
- Zero Reject-only domains.
- Neutral activity remains unclassified.
- Two counterbalanced pairs.
- Four fresh profiles.
- Approved timing and tolerance unchanged.
- Expected values clearly distinguished from measured values.
- No automated consent interaction introduced.

### E. Schema and privacy

Verify:

- Approved schema limits preserved.
- Export/import compatibility covered.
- Duplicate-key rejection covered.
- Hostile import coverage complete.
- Synthetic provenance distinction preserved.
- Imported permission provenance distinction preserved.
- No prohibited data retention proposed.
- Privacy verification does not introduce unsafe evidence collection.
- Outbound traffic verification is meaningful.
- Explicit save and deletion covered.
- Shared release gates unchanged.
- Standalone fallback restrictions unchanged.

### F. Implementation strategy

Verify:

- All required implementation strategy sections are present.
- Backlog IDs are unique.
- Dependencies reference existing items.
- Dependency ordering is coherent.
- Critical path is identified.
- No unexplained circular dependencies.
- Every mandatory backlog item has acceptance criteria.
- Every frozen MVP maps to implementation work.
- Critical feasibility gates precede dependent implementation.
- Build plan covers December 17–21.
- Effort estimates are identified as estimates.
- Schedule uncertainty is explicit.
- No out-of-scope features introduced.
- No architecture decisions silently changed.
- Proposed future sessions remain unauthorized.

### G. Cross-document consistency

Verify:

- Test IDs resolve from backlog references.
- Experiment IDs resolve.
- Backlog IDs resolve.
- MVP references match the frozen documents.
- ADR references match the approved architecture.
- Threat references match the approved threat model.
- Privacy invariant references match the approved threat model.
- Wireframe references match the approved UX inventory.
- Release gate terminology is consistent.
- Fixture counts are consistent.
- Schema limits are consistent.
- No mandatory requirement is orphaned.

### H. Evidence and metadata

Verify:

- Session 010 continuation metadata matches participant confirmation.
- Original Session 010 metadata preserved.
- Actual selection rationales remain unrecorded.
- Session 009 continuation metadata unchanged.
- Session 011 recommended and actual settings distinguished.
- Stage 02B closure recorded.
- Session 011 authorization recorded.
- Prompt preservation status truthful.
- Actual capability usage recorded.
- Failed checks and retries recorded.
- No fabricated runtime evidence.
- Stage 02C remains pending review.
- Stage 02D and Build remain unauthorized.

### I. Documentation integrity

Verify:

- Local Markdown links.
- Local anchors.
- Cross-references.
- Markdown tables.
- Code fences.
- Diagram syntax where statically inspectable.
- Whitespace defects.
- Unexpected line-ending-only changes.

Use appropriate read-only Git commands, including:

- `git status --short --branch --untracked-files=all`
- `git diff --name-status`
- `git diff --stat`
- `git diff --check`
- `git diff --cached --name-status`
- Scoped `git diff --exit-code` for protected files.

Inspect new untracked Markdown files separately.

Inline Python or equivalent static documentation checking is permitted.

Do not create permanent checker scripts.

Do not run application code or runtime tests.

Report actual check counts.

Do not reuse Session 010 verification counts as if newly measured.

If a check fails, correct it only within authorized documentation scope.

If correction requires protected specification changes or implementation, stop and request owner guidance.

## 18. Competition evidence alignment

Explain how the proposed strategy supports the competition judging dimensions:

- Lifecycle Coverage and Depth.
- Codex Capability Use and Fit.
- Model and Reasoning-Effort Discipline.
- Working Result and Engineering Craft.
- Problem Worth Solving.

Preserve evidence that demonstrates:

- Risk-first planning.
- Measurable acceptance.
- Deliberate model recommendations.
- Appropriate capability selection.
- Explicit owner gates.
- Engineering traceability.
- Honest failure handling.
- Privacy safeguards.
- Reproducible verification.

Do not fabricate contest scores.

Do not claim the project is eligible without verified official requirements.

Do not claim planning artifacts demonstrate a working result.

## 19. Final execution report

Return a complete report with the following sections.

### A. Session and authorization

Report:

- Session ID.
- Date, time and timezone.
- Authorized scope.
- Recommended model and effort.
- Actual model and effort, if known.
- Actual selection rationale and provenance.

### B. Repository preflight

Report:

- Root.
- Branch.
- Remotes.
- Approved baseline.
- Local HEAD.
- Local tracking reference.
- Live GitHub reference.
- Initial status.
- Index status.
- Any limitation.

### C. Governing documents and research

Report:

- Documents inspected.
- Authoritative sources consulted.
- Material source-supported conclusions.
- Remaining uncertainties.

### D. Files created and modified

Provide a table with:

- Exact path.
- Added or modified.
- Purpose.
- Authorization basis.

Report total affected paths.

### E. Test strategy summary

Report:

- Verification layers.
- Number of unique proposed test cases or test families.
- Number of feasibility experiments.
- Acceptance matrix coverage.
- Privacy verification strategy.
- Fixture protocol.
- Evidence strategy.
- Release gates.

Distinguish test families from individually enumerated scenarios.

### F. Critical feasibility experiment plan

Provide a table covering F-05 through F-08 with:

- Experiment IDs.
- Question.
- Success criterion.
- Failure consequence.
- Proposed execution stage.
- Decision enabled.

All remain unexecuted.

### G. Frozen MVP traceability

Provide a table covering all ten MVP IDs with:

- Test references.
- Backlog references.
- Planning coverage.
- Outstanding runtime acceptance.

### H. Threat, invariant and ADR traceability

Report:

- All 25 threat mappings.
- All ten privacy invariant mappings.
- All eight ADR verification mappings.
- All 18 wireframe verification mappings.
- Any unresolved coverage gaps.

### I. Implementation strategy

Report:

- Backlog count.
- Priority groups.
- Critical path.
- Dependency structure.
- Proposed module boundaries.
- Tooling and dependency approval needs.

### J. Five-day Build plan

Provide a table for December 17–21 with:

- Day.
- Objective.
- Main backlog items.
- Exit gate.
- Risk or contingency.

Report schedule assumptions and feasibility concerns.

### K. Proposed Codex session strategy

Report:

- Proposed future Build sessions.
- Recommended models and reasoning efforts.
- Selection rationales.
- Proposed capability use.
- Human review gates.

Do not describe these sessions as authorized.

### L. Evidence and metadata

Report:

- Session 011 evidence.
- Prompt preservation.
- Actual capability usage.
- Session 010 continuation metadata correction.
- Stage 02B closure recording.
- Session 009 metadata preservation.

### M. Static verification

Report actual:

- Commands.
- Check counts.
- Results.
- Failures.
- Retries.
- Link and anchor counts.
- Traceability results.
- Protected-file verification.

Do not claim runtime tests were executed.

### N. Outstanding risks and decisions

Report:

- F-05 through F-08.
- Browser feasibility risks.
- Dependency and licensing decisions.
- Schedule risks.
- Any discovered architecture inconsistency.
- Official competition uncertainties.
- Required owner decisions.

### O. Final repository state

Provide:

- Exact `git status --short --branch --untracked-files=all`.
- Exact affected file list.
- HEAD SHA.
- Index status.
- Protected-file status.

Confirm:

- No staging.
- No commits.
- No pushes.
- No implementation.
- No dependency changes.
- No runtime tests.

### P. Human review gate

State whether Session 011 documentation deliverables are ready for independent owner review.

Identify:

- Recommended review priorities.
- Any blocking issue.
- Any proposed decision requiring approval.
- Any deviation from authorized scope.

Proposed next work package after separate review, approval and publication:

Stage 02D — Plan Review and Closure.

Proposed next session:

`012-plan-review-closure`

Do not begin Session 012.

## 20. Mandatory stopping condition

Stop after producing the Session 011 documentation deliverables, static verification and complete final execution report.

Leave the authorized documentation changes unstaged and uncommitted for independent review.

Do not stage files.

Do not commit.

Do not push.

Do not begin Stage 02D.

Do not begin Stage 03 Build.

Do not run browser experiments or runtime tests.

Do not install dependencies.

Do not silently resolve an issue requiring additional owner authorization.

If the session cannot complete within scope, report the actual partial state, blockers and required owner decision.

The next action belongs to the owner and independent reviewer.
`````
