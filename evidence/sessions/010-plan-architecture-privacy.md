# Stage 02B — Architecture and privacy design

- **Session ID:** 010-plan-architecture-privacy.
- **Date and time:** 15 December 2026, 21:51:20 Asia/Kolkata (UTC+05:30) at the preflight clock check.
- **Lifecycle stage and work package:** 02 — Plan, 02B — Architecture and Privacy Design.
- **Objective:** Propose a minimal Chrome MV3 architecture, bounded local receipt contract and threat model that preserve the approved product behavior.
- **Authorization:** The owner approved the independently ChatGPT-verified 02A publication as the baseline and authorized repository inspection, authoritative documentation research, architecture/privacy/data-contract proposals, tracking and evidence edits, and static documentation verification. Implementation, dependency changes, runtime experiments, staging, commits, pushes and later packages/stages are outside this authorization.
- **Starting repository:** `E:/privacyreceipt/PrivacyReceipt` on `main`, configured fetch and push origin `https://github.com/master1845/PrivacyReceipt.git`. HEAD and local origin/main were `e1748651f8fc93eeee309f55b09109dd217a9fa1`. The GitHub connector resolved live main to the same SHA. Index and worktree started clean.
- **Recommended settings:** GPT-6.2 Sol with High reasoning effort. Recommended effort reflects Chrome permission interactions, attribution and ordering, worker recovery, privacy boundaries, strict schema/hostile input handling and cross-document threat modeling.
- **Actual model and reasoning effort:** Unrecorded — pending participant confirmation. The owner recommendation is the only settings provenance for this session.
- **Actual selection rationale:** Unrecorded. Session 009 continuation metadata is unchanged.
- **Prompt:** [Original participant-provided Stage 02B request](../prompts/010-plan-architecture-privacy.md). The attached text was checked for sensitive information and copied byte-for-byte inside a Markdown fence.
- **Screenshots / associated commit:** None captured. No commit authorized.

## Documents and external sources

Rechecked project instructions, the original project plan, README, working roadmap, Progress, Decisions and contest requirements. Rechecked Stage 01 discovery, technical feasibility, consent methodology, frozen MVP and closure. Reviewed the approved Stage 02A PRD and wireframes, evidence index, model usage, session template, Sessions 006, 008 and 009 and the Session 009 original prompt. The root AGENTS.md was the only applicable instructions file found. The original broader project plan and old lifecycle statements in historical records do not supersede the frozen scope or current authorization.

The [architecture source ledger](../../docs/02-plan/architecture.md#source-ledger) identifies the authoritative Chrome API, worker, scripting, permissions, CSP, content script and related docs consulted, plus the Public Suffix List and license, tldts upstream and MDN anchor behavior. Sources were accessed 15 December 2026. A guessed Chrome CSP API URL and a Chrome messaging tutorial URL were inaccessible. The official CSP manifest reference and runtime API reference supplied the relevant policy and sender/message material instead. Source review did not establish a runtime delivery envelope or permission behavior on a particular Chrome install.

## Proposed design and alternatives

Compared plain JavaScript/no-build with small TypeScript/local packaging, native UI with a framework, narrow browser grants with broader or activeTab-only access, document lineage with unsafe tab-only association, and a scoped local fixture bridge with network-derived or operator-only markers. The artifacts propose a serial worker, minimal grants, reduction at callback ingress, PSL/private suffix parsing, epoch-bound checkpoints, strict versioned receipt validation and fail-closed pair eligibility. Each choice remains proposed. The risk register separates whole-extension blockers from controlled-only risks and requires independently verified privacy and capture gates for standalone fallback.

Two feasibility risks merit owner attention: Chrome does not document cross-stream event ordering needed to assume attribution and exact cutoffs, and worker checkpoints cannot establish continuity by themselves. A bounded timing/association strategy is proposed, with incomplete or ineligible outcomes if later evidence cannot justify it. The conditional bridge must be proven not to affect the oracle. No change to the approved PRD, wireframes or methodology was made.

## Files and capabilities

- Created [architecture](../../docs/02-plan/architecture.md), [receipt schema](../../docs/02-plan/receipt-schema.md), [threat model](../../docs/02-plan/threat-model.md), the [prompt record](../prompts/010-plan-architecture-privacy.md) and this session record.
- Updated `AGENTS.md`, `README.md`, `docs/00-master-plan.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, `evidence/evidence-pack.md` and `evidence/model-usage.md`.
- Used PowerShell, ripgrep and read-only Git for repository inspection and diff verification, the GitHub connector for live SHA verification, web research for authoritative API constraints, Markdown patch editing, and inline Python for bytewise prompt preservation and static checks. No test program, browser extension experiment or dependency installation was run.

## Commands and static verification

| Command / check | Observed outcome |
|---|---|
| `Get-Location`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD refs/remotes/origin/main`, `git log -1 --oneline` | Root, branch, remote, local refs and baseline commit verified. GitHub connector commit lookup for ref `main` separately verified the live SHA. |
| `git --no-optional-locks status --short --branch --untracked-files=all`, `git diff --name-status`, `git diff --cached --name-status` | Clean start. Final status shows seven unstaged Markdown modifications and five new Markdown files. Index empty throughout. |
| `rg --files -g '*.md'`, `rg --files --hidden -g AGENTS.md -g '!.git'`, `Get-Content -Raw -Encoding utf8 -LiteralPath <path>`, `Get-Date -Format 'yyyy-MM-dd HH:mm:ss K'` | Located/read the participant request and project records and recorded the preflight time. The initial combined output was truncated in the tool display; a targeted attachment read recovered the missing sections before design. |
| `git diff --stat`, `git diff --check`, `git --no-pager diff --no-ext-diff`, `git diff --ignore-space-at-eol --name-only` | Tracked diff reviewed, whitespace check exited 0, and the ignored-EOL comparison showed the same seven paths. |
| `git diff --exit-code -- docs/01-understand/mvp-requirements.md docs/01-understand/consent-methodology.md docs/02-plan/product-requirements.md docs/02-plan/ux-wireframes.md`, `git rev-parse HEAD` | Exit 0 for the protected docs. HEAD remained at the approved baseline. |
| `git --no-pager diff --no-index --check -- NUL <new-file>` | Ran on each of the five untracked Markdown files. Each returned 1 for its addition and printed an LF-to-CRLF notice, with no whitespace defect output. |
| PowerShell here-string piped to `python -` | Prompt inspection preserved 59,796 attachment bytes. Final static checks checked the exact file allowlist, six protected source files against HEAD, all ten IDs across three traceability maps, 19/12/11 requested sections, eight ADRs, 25 threats, ten invariants, five illustrative JSON receipts including oracle and domain consistency, 189 local links/anchors across 32 Markdown files, schedule, whitespace and fences. No checker failure occurred. |

## Review and stopping point

The owner review covers ADRs, permission scope, proposed parsing/PSL obligations, marker design and clock gates, schema bounds and threat release criteria. Runtime feasibility, controlled oracle execution, dependency artifacts/licenses and official competition details remain unverified. Stage 02 remains in progress; 02B is pending owner review. The next possible session is `011-plan-testing-implementation-strategy` after owner review and separate authorization. Stop after this documentation-only handoff.

## Finalization continuation — 15 December 2026

- **Preflight time:** 22:14:51 Asia/Kolkata (UTC+05:30). Local HEAD, local origin/main and live GitHub main matched the approved parent e1748651f8fc93eeee309f55b09109dd217a9fa1. The index was empty. All five source payloads and the seven-file tracked diff matched the 179,175-byte, 3,204-line review export byte-for-byte.
- **Independent review:** Conditional pass. It examined the architecture/eight ADRs, schema/five illustrative JSON examples, 25 threats, ten invariants, three MVP maps, session and prompt evidence, and the complete tracked diff. All five examples were reported parsed and all ten IDs represented. The reviewer did not rerun the full checker, authenticate the original prompt bytes, demonstrate Chrome feasibility, or establish runtime acceptance.
- **Authorization:** On 15 December 2026 the owner approved the planning specifications, subject to F-01–F-04 and preservation of F-05–F-08. Authorized scope is bounded documentation finalization, static verification, exact-path staging, one documentation-only commit and ordinary push to origin/main after successful checks. Independent post-publication verification and owner acknowledgment are separate. Stage 02C, Stage 02D and Build are unauthorized.
- **Original metadata confirmation:** The original execution initially recorded actual settings as unknown. On 15 December 2026 the participant confirmed GPT-6.2 Sol with High effort. Original actual selection rationale was unrecorded. The original recommended rationale remains as documented above. Session 009 continuation metadata remains unchanged.
- **Continuation metadata:** Recommended GPT-6.2 Sol with Medium effort for bounded documentation corrections, consistency checks and controlled publication after independent review. Actual model, effort and selection rationale are unrecorded. The recommendation is owner-supplied and does not verify actual settings.

| Finding | Disposition |
|---|---|
| F-01 | Shared finalizer/import/export contract validates the actual UTF-8 file and all reviewed limits. Bounded incomplete or safe non-exportable failure on exhaustion. |
| F-02 | Exact-host classification at reduction, reduced rule/domain/revision compatibility and reported imported provenance without replay or authentication. |
| F-03 | Observed local versus imported reported grants, separate operator claims and runtime evidence. Import requests no permissions. Incompatible or unknown required scope blocks pairing. |
| F-04 | Subsequent participant confirmation recorded separately from continuation metadata and original recommended rationale. |
| F-05 | Open. Establish capture boundaries, clock/delivery bounds, sentinels and idempotent Stop without assuming a timer proves completeness. |
| F-06 | Open. Verify tab/document/frame/redirect lineage, worker interruption and checkpoint/terminal continuity without assuming replay or atomicity. |
| F-07 | Open. Validate scoped bridge, cue evidence, timing and unchanged fixture oracle; suppress pairing if controlled evidence fails. |
| F-08 | Open. Verify bounded duplicate-aware parsing, inert rendering, local PSL behavior, versions and packaging/rights. No dependency installed or selected in this continuation. |

Used local PowerShell, ripgrep and Git for inspection, GitHub connector for live main lookup, Python for byte comparison and documentation checks, and targeted Markdown edits. The ten frozen checks retain their separate runtime evidence obligations.

### Continuation static verification

- `Get-Date -Format 'yyyy-MM-dd HH:mm:ss K'`, `Get-Location`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD refs/remotes/origin/main`, `git --no-optional-locks status --short --branch --untracked-files=all` and `git diff --cached --name-status` confirmed starting context and scope. GitHub connector lookup of commit ref `main` confirmed the live baseline. A byte comparison used the review export and complete output of `git --no-pager diff --no-ext-diff --no-color`.
- `git diff --check`, `git diff --name-status`, `git diff --stat`, the scoped `git diff --exit-code` for the frozen requirements, methodology, closure, PRD and wireframes, and line-ending-insensitive name checks confirmed documentation-only changes. Each of the five untracked Markdown files was inspected with `git --no-pager diff --no-index --check -- NUL <path>`. Those comparisons exited 1 for additions and reported only LF-to-CRLF notices.
- The inline Python checker confirmed the twelve-path allowlist, seven protected files, both exact prompt payloads, original session record, schedule, 19/12/11 numbered sections, three ten-ID maps, eight ADRs, 25 threats, ten invariants, and unchanged capture, permission, worker-recovery and marker sections. An initial assertion used schema wording to check the architecture export invariant and failed; matching the equivalent architecture wording fixed the check.
- On the corrected pass, all five unchanged illustrative JSON samples parsed with duplicate-key rejection and passed documented count and limit checks. Maxima across the five examples were 2,003 UTF-8 bytes, depth 5, 293 lexical tokens, five rows, five attempts and three hosts. Oracle, empty/unknown distinctions and synthetic classification were cross-checked. These were documentation examples, not production parser or browser tests. The checker resolved 192 local links and anchors across 32 Markdown files and passed fence/whitespace checks.

Publication is authorized and pending Git operations. The final report carries the actual commit and live result. Next proposed session is `011-plan-testing-implementation-strategy`, which requires independent publication verification, owner acknowledgment and separate authorization.

### Verbatim continuation prompt

Source: owner-supplied text attachment in this continuation.

`````text
# Session 010 — Architecture and Privacy Design: Owner-Approved Finalization and Publication

## 1. Session identity

Project: PrivacyReceipt

Competition: Build with Codex One-Month Challenge

Lifecycle stage: Stage 02 — Plan

Work package: 02B — Architecture and Privacy Design

Session ID: `010-plan-architecture-privacy`

Activity: Owner-approved documentation finalization, verification and publication.

Continue the existing Session 010. Do not create a new numbered lifecycle session.

Recommended continuation model: GPT-6.2 Sol.

Recommended continuation reasoning effort: Medium.

Recommended selection rationale: The architecture and privacy design have already undergone independent review. The remaining activity consists of bounded documentation corrections, cross-document consistency verification and controlled Git publication.

Do not infer the actual continuation model, reasoning effort or actual selection rationale from these recommendations. Record actual settings only if reliably available. Otherwise record them as unrecorded.

## 2. Explicit owner authorization

The owner has provided the following authorization:

> I explicitly approve Stage 02B — Architecture and Privacy Design, Session 010, subject to documentation finalization of F-01 through F-04 and preservation of F-05 through F-08 as unresolved verification obligations. I approve the reviewed architecture, eight ADRs, receipt schema and threat model as planning specifications, not runtime-validated implementations. I authorize the corresponding approval records, one documentation-only commit and an ordinary push to GitHub main after successful verification. The frozen MVP and release gates must remain unchanged. Stage 02C, Stage 02D and Stage 03 Build remain unauthorized. Give me the complete Codex Session 010 finalization and publication prompt.

Treat this authorization as the governing scope for the continuation.

The previous read-only review handoff has concluded. This new authorization permits the specific documentation edits, staging, single commit and ordinary push described below.

Authorized:

- Documentation corrections F-01 through F-04.
- Preservation and explicit tracking of F-05 through F-08.
- Recording the independent review and conditional owner approval.
- Relevant documentation status updates.
- Static documentation verification.
- Staging only the approved documentation files.
- Exactly one documentation-only commit.
- An ordinary push to `origin/main`.
- Read-only post-publication verification.

Not authorized:

- Application implementation.
- Runnable extension scaffolding.
- Creating or modifying an actual manifest.
- Creating production schemas, source files or fixture implementation.
- Dependency installation or changes.
- Package manifests or lockfile changes.
- Runtime experiments or application tests.
- Changes to frozen MVP acceptance criteria.
- Changes to the approved consent methodology.
- Changes to the approved PRD or UX wireframes.
- Weakening privacy, attribution, comparison or release gates.
- Beginning Stage 02C.
- Beginning Stage 02D.
- Beginning Stage 03 Build.
- Force-pushing, rebasing, amending or rewriting history.
- Creating unrelated branches or tags.
- Making additional commits.

Stop on any unexpected condition requiring authorization beyond this scope.

## 3. Repository preflight

Expected repository root:

`E:\privacyreceipt\PrivacyReceipt`

Expected branch:

`main`

Expected remote:

`https://github.com/master1845/PrivacyReceipt.git`

Expected approved baseline:

`e1748651f8fc93eeee309f55b09109dd217a9fa1`

Verify:

1. Current date, time and timezone.
2. Repository root.
3. Current branch.
4. Fetch and push remote URLs.
5. Local HEAD.
6. Local `origin/main`.
7. Live GitHub `main` reference.
8. Complete tracked and untracked status.
9. Empty staging index.
10. Applicable repository instructions, including `AGENTS.md`.

Use appropriate read-only Git commands and the GitHub connector where useful.

The expected starting worktree is:

```text
## main...origin/main
 M AGENTS.md
 M README.md
 M docs/00-master-plan.md
 M docs/DECISIONS.md
 M docs/PROGRESS.md
 M evidence/evidence-pack.md
 M evidence/model-usage.md
?? docs/02-plan/architecture.md
?? docs/02-plan/receipt-schema.md
?? docs/02-plan/threat-model.md
?? evidence/prompts/010-plan-architecture-privacy.md
?? evidence/sessions/010-plan-architecture-privacy.md
```

Expected:

- Seven tracked Markdown modifications.
- Five untracked Markdown additions.
- Empty index.
- No application files.
- No dependency or lockfile changes.
- No unexpected modifications.

Do not expect a clean worktree at the beginning of this continuation. The twelve pending documentation paths are the reviewed Session 010 deliverables and tracking changes.

Verify that the current artifacts still correspond to the independently reviewed Session 010 export.

If the external review export remains accessible, compare its five verbatim source-file payloads and seven-file tracked diff with the current repository state.

The reviewed export was:

`session-010-owner-review-artifacts.md`

Reported size: 179,175 bytes.

Reported line count: 3,204.

If the export is inaccessible, report that limitation and verify the current files and diff against the Session 010 execution and handoff records. Do not claim byte-level verification that was not performed.

If HEAD, the live remote, index, reviewed artifacts or expected worktree scope differ unexpectedly, stop and report the discrepancy before making edits.

Do not automatically merge, pull, stash, reset, rebase or overwrite user changes.

## 4. Read governing documents

Read the applicable repository instructions and planning artifacts, including:

- `AGENTS.md`
- `README.md`
- `PROJECT_PLAN.md`, if present.
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- The competition requirements document.
- Stage 01 frozen MVP requirements.
- Stage 01 approved consent methodology.
- Stage 01 browser and dataset feasibility findings.
- Stage 01 closure record.
- `docs/02-plan/product-requirements.md`
- `docs/02-plan/ux-wireframes.md`
- `docs/02-plan/architecture.md`
- `docs/02-plan/receipt-schema.md`
- `docs/02-plan/threat-model.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- The evidence session template.
- Session 009 evidence.
- `evidence/prompts/010-plan-architecture-privacy.md`
- `evidence/sessions/010-plan-architecture-privacy.md`

Resolve existing paths through repository inspection rather than creating duplicate documents if a referenced filename differs.

The frozen Stage 01 requirements and approved Stage 02A documents remain authoritative.

Historical proposals do not override the frozen MVP.

## 5. Independent review disposition

Record the following review outcome accurately:

Stage 02B received a conditional independent review pass.

The review examined:

- The architecture and eight proposed ADRs.
- The versioned receipt schema.
- All five illustrative JSON examples.
- All 25 threat entries.
- All ten privacy invariants.
- The three MVP traceability maps.
- Session evidence.
- Preserved original prompt evidence.
- The complete seven-file tracked diff.

The five illustrative JSON examples were independently reported as syntactically parsed.

All ten frozen MVP requirements were represented in the planning traceability maps.

The independent review did not establish runtime acceptance of any MVP requirement.

The independent reviewer did not rerun the complete Codex static checker, independently authenticate the original prompt attachment bytes or demonstrate Chrome runtime feasibility.

The owner subsequently approved the reviewed architecture, eight ADRs, receipt schema and threat model as planning specifications, subject to F-01 through F-04 and preservation of F-05 through F-08.

Do not describe this approval as:

- Runtime validation.
- A passed browser feasibility experiment.
- Implementation acceptance.
- Security certification.
- Permission to begin the next work package.
- Permission to weaken the frozen release gates.

## 6. Resolve F-01 — Export/import limit compatibility

Finding:

The individual receipt limits do not automatically guarantee that every finalized exportable receipt satisfies the complete import contract.

Make targeted corrections to the architecture and receipt schema.

Review the existing documented constraints, including:

- Maximum import size: 64 KiB.
- Maximum nesting depth: 8.
- Maximum parser tokens: 4,096.
- Maximum aggregate rows: 128.
- Maximum request attempts: 10,000.
- Maximum effective hosts: 16.

Preserve the reviewed limits unless an inconsistency makes the correction impossible without changing them.

If such a conflict exists, stop and request owner guidance rather than silently changing a reviewed limit.

Explicitly specify that:

1. Active capture state must remain bounded.
2. Finalization must construct only allowlisted receipt fields.
3. The finalizer and exporter must enforce the same structural and semantic contract as the importer.
4. Export eligibility includes actual serialized UTF-8 byte size, depth, token limits and collection limits.
5. Every successfully exported receipt must be accepted by the same supported-version import contract, assuming the file remains unmodified.
6. Capacity exhaustion must not produce a falsely complete receipt.
7. Capacity exhaustion must produce either a valid bounded incomplete receipt or a safe non-exportable error state.
8. An invalid or oversized receipt must not be silently truncated into an apparently valid complete receipt.
9. Invalid serialization must not mutate saved state or leak prohibited fields.
10. No invalid receipt file may be presented as a successful export.

Preserve the distinction between unavailable observations and zero observed attempts.

Clarify how the proposed bounded finalization policy relates to MVP-07, MVP-08 and MVP-10.

Update relevant threat-model references where needed, without introducing unnecessary new mechanisms.

Do not implement a parser, exporter, finalizer or runtime capacity test.

## 7. Resolve F-02 — Synthetic classification provenance

Finding:

Exact-host synthetic classification during capture cannot necessarily be independently repeated after only reduced registrable-domain aggregates and rule provenance have been exported.

Clarify the architecture, receipt schema and relevant threat-model entries.

Explicitly distinguish:

### Locally captured observations

- Exact-host classification is performed at the authorized reduction boundary using the intended synthetic fixture rules.
- Rule matching must not be broadened to unrelated subdomains, suffix lookalikes or unrelated registrable domains.
- Unmatched observations remain unclassified.
- Original raw URLs must not be retained to support later classification verification.
- The reduced receipt retains only the approved classification and provenance fields.

### Imported observations

- Imported synthetic classification is reported classification.
- The importer validates the allowed classification values, rule identifiers, registrable domains, fixture revision and structural compatibility.
- The importer must reject unsupported or inconsistent classification claims.
- Structural compatibility does not authenticate the original exact-host observation.
- The importer must not claim to have independently repeated the original hostname match when the necessary original evidence is absent.
- Imported classification must not be presented as proof of tracking, data collection or legal noncompliance.

Preserve the existing synthetic-only classification policy.

Do not add raw hostnames, raw URLs or additional sensitive evidence to the export merely to make imported classification independently reproducible.

Do not introduce an external tracker dataset.

Preserve the expected controlled fixture oracle.

## 8. Resolve F-03 — Imported permission evidence

Finding:

An imported receipt may report effective host permissions, but it cannot independently prove the grants present in the originating Chrome profile.

Clarify the architecture, schema, comparison eligibility contract and relevant threat-model entries.

Explicitly distinguish:

1. Effective permission scope observed locally by the extension.
2. Effective permission scope reported by an imported receipt.
3. Structural compatibility between the two arms.
4. Operator-confirmed protocol conditions.
5. Independently measured runtime verification of the controlled fixture protocol.

Specify that:

- Locally observed scope is limited to what the extension can establish using the approved Chrome APIs and design.
- Imported scope remains a reported claim.
- Importing a receipt must not request or grant browser permissions.
- Comparison may evaluate compatible reported conditions under the approved cross-profile workflow.
- Compatibility is not authentication of the originating browser state.
- Missing, inconsistent or incompatible required scope must make a controlled pair ineligible.
- Unknown permission coverage must not be represented as complete coverage.
- The comparison interface must preserve the distinction between locally observed and imported reported conditions.
- A structurally valid imported receipt must not be described as independently authenticated.

Do not weaken the existing denial, revocation, required-host, capture completeness or comparison eligibility gates.

Do not invalidate the approved cross-profile workflow merely because imported evidence is not cryptographically authenticated.

Do not introduce signing infrastructure, cloud verification, accounts or new permissions.

If clarification requires a material schema redesign rather than a bounded documentation correction, stop and request owner approval.

## 9. Resolve F-04 — Session 010 model evidence

The owner has explicitly confirmed:

> For Session 010, I confirm the actual model was GPT-6.2 Sol and actual reasoning effort was High. Model selection rationale: Not recorded. Provenance: participant-reported confirmation.

Record:

- Original Session 010 recommended model: GPT-6.2 Sol.
- Original Session 010 recommended effort: High.
- Original Session 010 actual model: GPT-6.2 Sol.
- Original Session 010 actual effort: High.
- Original Session 010 actual selection rationale: Unrecorded.
- Provenance: Participant-reported confirmation.
- Confirmation date: December 15, 2026.

Update:

- `evidence/sessions/010-plan-architecture-privacy.md`
- `evidence/model-usage.md`

Update other existing references only where necessary for consistency.

Preserve the original recommendation and its documented rationale separately from the actual selection rationale.

Record this finalization continuation separately within Session 010.

For the continuation:

- Recommended model: GPT-6.2 Sol.
- Recommended effort: Medium.
- Recommended rationale: Bounded documentation corrections and controlled publication following independent architecture review.
- Actual model: Record only if reliably available.
- Actual effort: Record only if reliably available.
- Actual selection rationale: Record only if reliably available.
- Provenance: Identify the actual source.

Do not fabricate actual model settings or reasoning-effort metadata.

Do not retroactively attribute the recommended rationale to the participant.

Do not modify the unresolved Session 009 continuation metadata.

Do not rewrite historical session evidence to conceal previously unrecorded fields. Preserve the fact that confirmation was supplied subsequently.

## 10. Preserve F-05 through F-08 as unresolved obligations

These findings are accepted planning risks and verification obligations, not resolved implementation issues.

### F-05 — Capture boundary and delivery feasibility

Preserve the requirement to establish:

- Authoritative Start and Stop admission boundaries.
- Event occurrence versus callback delivery behavior.
- Clock-domain uncertainty.
- Late event handling.
- Before-Start and after-Stop sentinel exclusion.
- Idempotent and concurrent Stop behavior.
- A defensible basis for complete capture status.

A quiet queue, arbitrary grace period or elapsed timer must not be treated as proof of complete event delivery.

Uncertain capture boundaries must not produce a falsely complete receipt.

This is a critical shared capture-integrity gate.

### F-06 — Document attribution and worker continuity

Preserve verification obligations for:

- Initial document navigation.
- Selected-tab isolation.
- Iframe ancestry.
- Redirect-hop correlation.
- Unordered event streams.
- Ambiguous and unresolved document attribution.
- Tab closure and replacement.
- Worker suspension and wake.
- Deliberate continuity gaps.
- Browser restart.
- Stale, corrupt or partially written checkpoints.
- Terminal state integrity.

Do not assume event replay or atomic multi-operation storage behavior without evidence.

Unrelated-tab capture and false completeness remain shared release blockers.

### F-07 — Fixture bridge integrity and timing

Preserve verification obligations for:

- Conditional scripting permission.
- Exact fixture scope.
- Readiness and manual-choice marker provenance.
- Sender and document binding.
- Page-controlled DOM limitations.
- Timing uncertainty.
- Marker delivery.
- Zero additional eligible network attempts introduced by the marker mechanism.
- Preservation of the deterministic fixture oracle.
- Comparison suppression when required evidence is missing.

An isolated execution environment must not be described as authenticating arbitrary page-controlled content.

A controlled-only failure may block comparison while leaving a separately validated standalone mode possible.

Shared privacy or attribution failures must not be bypassed using standalone fallback.

### F-08 — Parser, PSL dependency and licensing

Preserve verification obligations for:

- Duplicate-aware JSON parsing.
- Resource-bounded parsing.
- Strict schema and semantic validation.
- Prototype pollution resistance.
- Inert rendering of imported values.
- Parser version and licensing.
- PSL parser and data version.
- Private and multi-label suffix handling.
- IDN, IP and localhost handling.
- Lookalike domains.
- Local-only dependency operation.
- Distribution notices and license compatibility.

No dependency selection, installation or implementation is authorized during this continuation.

Record F-05 through F-08 in the relevant planning and evidence documents as unresolved.

Include a concise handoff identifying what Stage 02C must plan to verify after separate authorization.

Do not create the detailed Stage 02C test matrix, implementation backlog or experiment scripts.

## 11. Preserve frozen product and privacy scope

Confirm that finalization preserves:

- Chrome Manifest V3.
- Explicit Start and Stop.
- Selected-tab capture.
- First-party and third-party registrable-domain relationships.
- Synthetic fixture-only tracker classification.
- Local receipts.
- Explicit save and deletion.
- Sanitized local JSON import/export.
- Controlled manual Accept versus Reject comparison.
- Fresh normal Chrome profiles.
- Deterministic controlled fixture.
- Clear coverage and completeness limitations.
- No misleading privacy or legal conclusions.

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
- Broader history collection.

Preserve the expected, unmeasured controlled fixture oracle:

| Arm | Baseline attempts | Post-choice attempts | Total attempts |
|---|---:|---:|---:|
| Accept | 2 | 3 | 5 |
| Reject | 2 | 2 | 4 |

Expected:

- One Accept-only synthetic tracker domain.
- Zero Reject-only domains.
- Matched baseline observations.
- Neutral third-party observations remain unclassified.
- Two counterbalanced pairs using four fresh profiles.

Do not describe these expected values as measured results.

Preserve the approved readiness, manual-choice, observation-window, timing-tolerance and matching-condition requirements.

Preserve all ten frozen MVP acceptance criteria without modification.

## 12. Preserve release gates

The owner has not authorized any weakening of the release policy.

Whole-extension release must remain blocked by unresolved failures involving applicable shared safeguards, including:

- Prohibited raw-data leakage.
- Unrelated-tab capture.
- Unreliable shared capture boundaries.
- Incorrect shared attribution.
- False completeness.
- Unsafe imported-content execution.
- Unauthorized messages.
- Unintended outbound transmission.
- Unreliable deletion.
- Other applicable shared privacy and storage-integrity failures.

Controlled comparison must remain blocked by failures involving:

- Fixture marker integrity.
- Controlled timing.
- Required fixture coverage.
- Comparison eligibility.
- Required matching conditions.
- Deterministic fixture acceptance.

Standalone fallback is not automatically approved.

It remains conditional on independent validation of applicable shared safeguards, applicable frozen MVP criteria and subsequent owner review.

No runtime release decision is being made in Session 010.

## 13. Record owner approval and package status

Update the existing relevant documentation to reflect:

- Stage 02A remains completed and published.
- Stage 02B received independent conditional review.
- The owner approved the reviewed planning specifications.
- F-01 through F-04 were resolved through authorized documentation finalization, only if successfully completed.
- F-05 through F-08 remain unresolved verification obligations.
- All eight ADRs are approved as planning decisions, subject to their documented validation dependencies.
- No runtime feasibility claim has been established.
- Stage 02B is finalized for publication once static verification succeeds.
- Independent post-publication verification remains a separate gate.
- Stage 02 remains in progress.
- Stage 02C is proposed but not authorized.
- Stage 02D is not authorized.
- Stage 03 Build is not authorized.

Update relevant sections of:

- `AGENTS.md`
- `README.md`
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- `evidence/sessions/010-plan-architecture-privacy.md`

Use existing decision-log and progress conventions.

Do not invent new historical decision identifiers if existing conventions provide the next identifier.

Record actual dates accurately.

Preserve the approved accelerated schedule:

- Plan: December 15–16.
- Build: December 17–21.
- Test: December 22.
- Review: December 23.
- Document: December 24.
- Ship: December 25.
- Automate: December 26.
- Internal submission target: December 27.

The possible official December 28 cutoff remains unverified.

Do not describe the internal submission target as the official competition deadline.

## 14. Preserve prompt and review evidence

Preserve the original prompt file:

`evidence/prompts/010-plan-architecture-privacy.md`

Do not replace the original Session 010 prompt with this continuation prompt.

If the exact continuation prompt is reliably accessible, preserve it verbatim within the existing Session 010 evidence record or its existing prompt-record convention without modifying the original prompt payload.

Do not create an additional evidence file outside the expected twelve-path publication scope without owner approval.

If exact continuation-prompt preservation is unavailable, record that limitation and preserve the authorization, findings, continuation scope and verification results accurately.

Record:

- Original Session 010 execution context.
- Independent review outcome.
- Explicit owner approval.
- F-01 through F-08 dispositions.
- Original and continuation model metadata separately.
- Actual tools and capabilities used.
- Actual commands and outcomes.
- Failed or blocked attempts.
- Static verification results.
- Remaining limitations.
- Publication authorization.
- Proposed next session.

Do not invent commands, results, timestamps, source access or tool usage.

Do not claim a future commit or push has already succeeded inside pre-publication evidence.

Do not attempt to embed a commit's own SHA into files contained in that same commit.

The final execution report will carry the actual commit SHA and post-push verification results.

## 15. Authorized file scope

The expected publication consists of these twelve Markdown paths:

1. `AGENTS.md`
2. `README.md`
3. `docs/00-master-plan.md`
4. `docs/DECISIONS.md`
5. `docs/PROGRESS.md`
6. `docs/02-plan/architecture.md`
7. `docs/02-plan/receipt-schema.md`
8. `docs/02-plan/threat-model.md`
9. `evidence/evidence-pack.md`
10. `evidence/model-usage.md`
11. `evidence/prompts/010-plan-architecture-privacy.md`
12. `evidence/sessions/010-plan-architecture-privacy.md`

Do not modify other paths.

Do not add temporary verification scripts to the repository.

Use inline static verification where necessary.

If a correction requires an additional file, stop and request authorization before creating it.

## 16. Mandatory static verification before staging

Run and record appropriate static checks.

### A. Authorization and scope

1. Confirm repository root and branch.
2. Confirm HEAD remains the approved baseline.
3. Confirm the live remote has not advanced unexpectedly.
4. Confirm the staging index remains empty.
5. Confirm only the twelve authorized Markdown paths are affected.
6. Confirm no application, fixture, manifest, package or lockfile changes.
7. Confirm no unexpected unrelated changes.

### B. Frozen documents

Verify the following files remain unchanged relative to the approved baseline:

- `docs/01-understand/mvp-requirements.md`
- `docs/01-understand/consent-methodology.md`
- `docs/02-plan/product-requirements.md`
- `docs/02-plan/ux-wireframes.md`

Use `git diff --exit-code` or equivalent exact verification.

Verify the Stage 01 closure and other frozen documents have not been modified.

### C. Architecture

Verify:

- All 19 required architecture sections remain present.
- All eight ADRs remain present.
- All ten MVP traceability entries remain present.
- F-01 through F-03 are addressed consistently.
- F-05 through F-08 remain unresolved.
- Permission scope has not been broadened.
- Raw-data reduction remains at the earliest authorized boundary.
- Worker uncertainty still prevents false completeness.
- Fixture marker limitations remain explicit.
- No runtime assumption has been converted into a validated claim.

### D. Receipt schema

Verify:

- All required schema sections remain present.
- All five illustrative JSON receipts remain present.
- All five parse successfully.
- Duplicate keys are checked in the illustrative examples using an appropriate duplicate-aware static check.
- Example field values remain consistent with the documented allowlist.
- Aggregate counts and phase totals remain consistent.
- The controlled examples preserve the expected 5/4 total and 2/2 baseline oracle.
- Empty and incomplete receipts preserve their intended distinctions.
- The illustrative examples fit the documented byte, depth, token, row, attempt and host limits under the documented counting definitions.
- The export/import compatibility correction is explicit.
- Synthetic classification provenance is correctly distinguished.
- Imported permission scope is correctly distinguished.
- Invalid comparisons remain suppressed.
- All ten MVP traceability entries remain present.

If the token-counting definition is insufficiently precise to support a meaningful static check, document the limitation and clarify it within the authorized F-01 correction without changing the approved numeric limit.

Do not present illustrative JSON parsing as a production-validator test.

### E. Threat model

Verify:

- All 25 existing threat identifiers remain present and unique.
- All ten privacy invariants remain present and unique.
- All ten MVP traceability entries remain present.
- Relevant threat entries reflect F-01 through F-03.
- Existing release blockers remain intact.
- Shared failures cannot be bypassed using standalone fallback.
- Residual risks remain explicitly documented.
- No proposed mitigation is presented as runtime-proven.

### F. Evidence and metadata

Verify:

- Original Session 010 model and effort match the participant confirmation.
- Original actual selection rationale remains unrecorded.
- Recommended rationale is distinguished from actual rationale.
- Continuation metadata is truthful.
- Session 009 continuation metadata remains unchanged.
- Original prompt evidence is preserved.
- Review findings F-01 through F-08 are correctly recorded.
- Owner approval and publication authorization are accurately recorded.
- Stage 02C, Stage 02D and Build remain unauthorized.
- The approved schedule remains unchanged.
- Official competition requirements and cutoff remain unverified.

### G. Documentation integrity

Verify:

- Local Markdown links and anchors.
- Cross-document terminology.
- Decision references.
- Evidence index references.
- Expected fixture counts.
- Markdown table and code-fence integrity.
- Whitespace defects.
- Unexpected line-ending-only changes.

Inspect both tracked modifications and untracked additions.

Use `git diff --check` and appropriate checks for new files.

LF-to-CRLF conversion notices are not automatically whitespace defects. Record the affected paths and verify that no unrelated line-ending-only changes have been introduced.

Report actual check counts and outcomes. Do not copy the previous 189-link result unless the new verification independently produces that count.

Do not run application code, browser experiments or runtime tests.

If any required check fails, correct it only if the correction is within the authorized scope.

If a failure cannot be resolved within scope, stop without staging, committing or pushing.

## 17. Controlled staging and commit

Proceed only after all mandatory static verification passes.

Recheck:

- Current branch.
- HEAD.
- Live remote baseline.
- Worktree scope.
- Empty index.
- Authorization.

Stage only the twelve explicitly authorized Markdown paths.

Use explicit path staging rather than `git add .` or unrestricted staging.

After staging, inspect:

- `git diff --cached --name-status`
- `git diff --cached --stat`
- `git diff --cached --check`
- Complete staged diff.
- Remaining unstaged changes.
- Remaining untracked files.

Confirm:

- Exactly the expected twelve documentation paths are staged.
- No unauthorized file is staged.
- No implementation or dependency changes are present.
- No frozen document changes are present.
- No unrelated changes remain.

Create exactly one commit using:

```text
docs(plan): finalize approved architecture and privacy design
```

Do not amend earlier commits.

Do not create a separate evidence commit.

After committing, verify:

- New commit SHA.
- Commit message.
- Parent commit SHA.
- Commit file list.
- Commit statistics.
- Clean worktree.
- Empty index.

The parent must be:

`e1748651f8fc93eeee309f55b09109dd217a9fa1`

If the parent differs or the commit contains unexpected paths, stop before pushing.

Do not automatically reset or amend the commit.

## 18. Ordinary publication and post-push verification

Immediately before publication, verify that live GitHub `main` still points to the approved parent baseline.

If the remote has advanced unexpectedly, stop without pushing.

If the remote baseline cannot be verified through an authorized method, report the limitation and stop before publication.

Publish using an ordinary push to:

`origin main`

Do not use force or force-with-lease.

Do not push another branch or tag.

Do not automatically merge, pull or rebase if the push is rejected.

After a successful push, independently verify from the available repository tools:

- Local HEAD.
- Local `origin/main`.
- Live GitHub `main`.
- Published commit SHA.
- Published commit parent.
- Published commit message.
- Published commit file list.
- Clean worktree.
- Empty index.
- No untracked files.
- No additional commits.

Use the GitHub connector and/or read-only remote Git verification where appropriate.

Clearly distinguish:

- A successful local commit.
- A successful push command.
- A verified live GitHub branch reference.

If a commit succeeds but a push fails, report the actual state and stop. Do not create another commit.

If a push succeeds but live verification is unavailable, report publication as reported successful but live verification pending.

Do not claim independent ChatGPT verification has occurred. That will be performed separately after the final execution report is returned.

## 19. Competition evidence discipline

Preserve the evidence needed to demonstrate:

- Lifecycle coverage and depth.
- Appropriate Codex capability use.
- Model and reasoning-effort discipline.
- Engineering craft.
- A problem worth solving.

Record the actual use and purpose of relevant capabilities, such as:

- Repository inspection.
- Git operations.
- GitHub connector.
- Documentation editing.
- Static verification.
- Structured evidence preservation.

Do not fabricate contest scores.

Do not claim that a documentation-only architecture session proves a working application.

Do not claim official competition eligibility or submission requirements have been fully verified.

## 20. Final execution report

Return a complete report with the following sections.

### A. Session and authorization

- Session identity.
- Continuation scope.
- Actual date, time and timezone.
- Owner approval.
- Recommended and actual model metadata, with provenance.

### B. Repository preflight

- Repository root.
- Branch.
- Remotes.
- Local and live baseline.
- Initial worktree status.
- Review-export comparison result.
- Any preflight limitation.

### C. Findings resolution

Provide a table with:

- Finding ID.
- Finding description.
- Files and sections updated.
- Correction made.
- Verification result.
- Final disposition.

Include F-01 through F-08.

F-05 through F-08 must remain unresolved verification obligations.

### D. Finalized architecture decisions

Summarize all eight ADRs and their retained validation dependencies.

Confirm that approval applies to planning specifications only.

### E. Receipt schema verification

Report:

- Five illustrative JSON examples.
- Syntax and duplicate-key check results.
- Semantic consistency checks.
- Documented limit checks.
- Export/import compatibility correction.
- Synthetic classification provenance correction.
- Imported permission scope correction.

### F. Threat model and release gates

Report:

- Threat count.
- Privacy invariant count.
- Relevant updated threat entries.
- Retained shared release blockers.
- Retained comparison gates.
- Standalone fallback restrictions.

### G. Frozen MVP traceability

Report all ten MVP IDs.

Distinguish planning coverage from outstanding runtime acceptance.

### H. Evidence and model metadata

Report:

- Original Session 010 actual model and effort.
- Participant confirmation provenance.
- Original actual rationale status.
- Continuation recommended settings.
- Continuation actual settings, if known.
- Prompt preservation status.
- Evidence files updated.
- Session 009 metadata preservation.

### I. Static verification

List actual commands, checks and outcomes.

Include failures, retries, limitations and final results.

Report actual link and document counts.

### J. Commit

Report:

- Commit SHA.
- Parent SHA.
- Commit message.
- Exact committed file list.
- File count.
- Insertions and deletions.
- Staged verification results.

### K. Publication

Report:

- Exact push outcome.
- Live GitHub branch verification.
- Published commit verification.
- Any connector or remote verification limitation.

### L. Final Git state

Provide the exact final status.

Confirm whether:

- Worktree is clean.
- Index is empty.
- Local HEAD equals local `origin/main`.
- Local HEAD equals verified live GitHub `main`.

### M. Outstanding risks

Preserve F-05 through F-08.

Preserve all other relevant documented browser, dependency, privacy and competition uncertainties.

Do not claim runtime validation.

### N. Final gate

State whether the authorized Stage 02B documentation finalization and publication succeeded.

If successful, identify the new proposed repository baseline pending independent ChatGPT verification and owner acknowledgment.

Proposed next session:

`011-plan-testing-implementation-strategy`

Proposed next work package:

Stage 02C — Testing and Implementation Strategy.

Explicitly state that the next session remains unauthorized.

Stop.

Do not begin Stage 02C, Stage 02D or Stage 03 Build.

Do not perform additional edits, commits or pushes after the authorized publication.

If any part of the process fails, report the actual state rather than presenting an incomplete operation as successful.
`````


## Subsequent metadata confirmation and closure — 16 December 2026

The participant confirmed on 16 December 2026 that the Session 010 finalization continuation used GPT-6.2 Sol at Medium reasoning effort. Actual selection rationale is unrecorded. This supplements the previously unrecorded actual settings above, with participant-reported provenance. The recommended GPT-6.2 Sol and Medium effort and its planning rationale remain separate. Original Session 010 actual settings remain GPT-6.2 Sol and High, participant-confirmed on 15 December 2026, with unrecorded actual rationale.

The owner acknowledged prior independent ChatGPT publication verification of commit 7781aecc9c1c856ca845df5678bbaeda133b26bc on 16 December 2026 and approved formal 02B closure. The verification covered main, parent, message, twelve Markdown paths, 4,209 insertions and 10 deletions, and a single new commit. F-01–F-04 were resolved in documentation and F-05–F-08 remain unresolved verification obligations. The eight ADRs remain approved planning decisions. No runtime acceptance was established. Session 011 was separately authorized for documentation-only 02C. See [Session 011](011-plan-testing-implementation-strategy.md).
