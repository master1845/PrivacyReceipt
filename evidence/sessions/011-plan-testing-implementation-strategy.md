# Stage 02C — Testing and implementation strategy

- **Session:** 011-plan-testing-implementation-strategy, Stage 02 — Plan, package 02C.
- **Preflight time:** 16 December 2026, 06:42:36 Asia/Kolkata (UTC+05:30).
- **Objective:** Translate the frozen product and approved architecture into a risk-first feasibility, acceptance, privacy verification and implementation plan.
- **Owner authorization:** The owner acknowledged independent ChatGPT verification of the 02B publication on 16 December 2026, accepted it as the baseline, formally closed 02B and authorized Session 011 for documentation only, including the confirmed prior model metadata update. Application work, dependencies, browser/runtime checks, staging, commit, push, 02D and Build remain unauthorized.
- **Baseline:** `7781aecc9c1c856ca845df5678bbaeda133b26bc` on `main`, parent `e1748651f8fc93eeee309f55b09109dd217a9fa1`, message `docs(plan): finalize approved architecture and privacy design`. Prior independent verification was owner-acknowledged, including live branch/commit, parent, twelve Markdown paths, 4,209 insertions and 10 deletions, and one additional commit. This session separately verified current local refs, clean index/worktree and live main via GitHub connector. Local Git also checked parent, message, change statistics and count.
- **Recommended settings:** GPT-6.2 Sol, High, for reconciling architectural feasibility, privacy invariants, deterministic criteria and schedule.
- **Actual model, reasoning effort and selection rationale:** Unrecorded. Recommendation is participant-supplied. Actual settings have no reliable session confirmation.
- **Prompt:** [Exact owner-supplied Session 011 attachment](../prompts/011-plan-testing-implementation-strategy.md). Preserved verbatim after checking for sensitive material.
- **Screenshots and commit:** None. No commit authorized.

## Governing materials and research

Inspected the root AGENTS.md, README, historical PROJECT_PLAN.md, authoritative roadmap, Decisions, Progress and contest requirements. Rechecked Stage 01 discovery, feasibility, frozen MVP, methodology and closure, 02A PRD and wireframes, 02B architecture, v1 schema and threat model, evidence index, model-usage log, evidence template, Sessions 006/009/010 and the original Session 010 prompt. The broader historical ideas do not govern scope.

Looked up the official Chrome end-to-end testing guidance and Node test runner documentation on 16 December 2026. The [source note](../../docs/02-plan/test-strategy.md#targeted-authoritative-research) records exact URLs and planning implications. In particular, debugger attachment can affect normal worker termination and the Node runner is suitable only for isolated code checks. No target Chrome or tooling was installed or exercised.

## Decisions and deliverables

- Created [test strategy](../../docs/02-plan/test-strategy.md) and [implementation strategy](../../docs/02-plan/implementation-strategy.md). Shared feasibility precedes dependent work. Stage 04 remains separate from Build-local checks. All proposed experiments and tests are Not Run.
- Added the [prompt evidence](../prompts/011-plan-testing-implementation-strategy.md) and this session record. Updated project instructions, README, roadmap, Decisions, Progress, evidence index and model usage to reflect closure and current authorization.
- Appended the subsequent participant confirmation to Session 010. Actual original settings remain GPT-6.2 Sol and High (confirmed 15 December 2026). The finalization continuation was subsequently confirmed as GPT-6.2 Sol and Medium on 16 December 2026. Both actual selection rationales are unrecorded. Original recommendations and Session 009 continuation metadata remain intact.
- Used read-only Git and PowerShell/ripgrep for scope and source inspection, the GitHub connector for live branch lookup, targeted web research for authoritative tooling guidance, Markdown editing and inline Python for exact prompt preservation and documentation verification. No production code, runtime tooling or experimental tests were run.

## Commands and static verification

| Command or check | Actual outcome |
|---|---|
| `Get-Location`, `Get-Date -Format 'yyyy-MM-dd HH:mm:ss K'`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD refs/remotes/origin/main`, `git --no-optional-locks status --short --branch --untracked-files=all` and `git diff --cached --name-status` | Approved root, branch, remotes and refs confirmed. Worktree and index started clean. GitHub connector commit lookup using ref `main` independently confirmed the current live baseline. |
| `git log -1 --format='%H%n%P%n%s'`, `git show --shortstat --format=oneline HEAD`, `git rev-list --count e1748651f8fc93eeee309f55b09109dd217a9fa1..HEAD` | Approved parent, commit message, 12 paths, 4,209 insertions and 10 deletions, and one intervening commit confirmed locally. |
| `Get-Content -Raw -Encoding utf8 -LiteralPath <file>`, `rg --files --hidden -g AGENTS.md -g '!.git'` and `rg -n` | Read the owner attachment and governing record contents, and located the applicable root instructions and exact schema, UX, threat and tracking references. Initial combined attachment output was truncated by the tool display. Targeted ranges recovered omitted sections. |
| `git diff --name-status`, `git diff --stat`, `git diff --check`, `git --no-pager diff --no-ext-diff`, `git diff --ignore-space-at-eol --name-only` and scoped `git diff --exit-code` | Reviewed the complete tracked diff. Whitespace and protected-file diffs returned 0. No unrelated line-ending-only path appeared. Checked all four additions with `git --no-pager diff --no-index --check -- NUL <file>`. Each returned 1 for the addition with LF-to-CRLF notices and no whitespace defect. The tracked Session 010 file also produced a line-ending notice. |
| PowerShell here-string piped to `python -` | Preserved 69,726 original prompt bytes. Static checks confirmed eight modified and four new authorized Markdown files, eleven protected baseline blobs, preserved historical Session 010 bytes and Session 009 metadata, unchanged schedule, 20 test and 15 implementation sections, 8 experiments, 22 test families, and 17 backlog rows with an acyclic dependency graph. Verified all ten MVP IDs, 25 threats, ten invariants, eight ADRs, 18 wireframe mappings, the schema reason codes and oracle/limits. Checked 232 local links including 37 anchor references across 36 Markdown files, 23 planning tables and code fences. |

The first checker pass found that F-05 through F-08 were referenced by experiment IDs but lacked explicit labels in the implementation index. The index now names each finding. Subsequent passes exposed mismatched header and row widths in the backlog and test registries. Both headers were corrected, and the backlog parser was updated to read its additional title column. The corrected checker passed. These were static documentation checks. No planned test, runtime command, browser experiment or application build was executed.

## Owner review and stopping point

Review F-05–F-08 proof requirements, scope gates, parser and PSL approval, proposed tools, evidence sanitization, and the five-day Build schedule. Chrome delivery, document/worker behavior, exact permission and fixture marker feasibility, licensing, and official competition questions remain unresolved. No material architecture correction was made. 02C is ready for independent review after static verification, with approval and publication pending. Stop with all documentation unstaged. The proposed next work package, `012-plan-review-closure`, requires separate authorization.

## Finalization continuation — 16 December 2026

- **Preflight and review export:** 07:10:25 Asia/Kolkata (UTC+05:30). Local HEAD, local origin/main and live GitHub main matched `7781aecc9c1c856ca845df5678bbaeda133b26bc`. Direct parent was `e1748651f8fc93eeee309f55b09109dd217a9fa1`, with message `docs(plan): finalize approved architecture and privacy design`. The eight tracked Markdown modifications and four untracked additions matched the 187,910-byte, 3,300-line review export byte-for-byte, including all four source payloads and the full tracked diff. Eleven protected baseline files matched, with Git line-ending normalization where applicable. The index was empty.
- **Read-only handoff and review:** The prior read-only export preserved those source payloads and tracked diff outside the repository. The owner reported an independent conditional pass and approved the strategies, eight feasibility experiments, 22 test families and 17 backlog items as planning specifications. Ten frozen MVP, 25 threat, ten invariant, eight ADR and 18 wireframe mappings remain. No runtime implementation or acceptance was demonstrated.
- **Authorization and gate:** The owner approved bounded finalization of 02C-F01–F04, preservation of 02C-F05–F08 and associated 02B obligations, static checks, explicit path staging, one documentation-only commit and ordinary push to main after successful checks. This superseded the preceding handoff's read-only restriction for those actions. Independent publication verification and subsequent owner acknowledgment remain required for formal 02C closure. Stage 02D, Session 012 and Build remain unauthorized.
- **Model provenance:** On 16 December 2026 the participant confirmed original Session 011 actual GPT-6.2 Sol with High and review-export actual GPT-6.2 Sol with Medium. Both actual selection rationales are unrecorded. Original actual settings were previously unrecorded, and recommended planning rationale above is separate. Session 010 original GPT-6.2 Sol High and finalization GPT-6.2 Sol Medium retain their 15 and 16 December participant confirmations and unrecorded rationales. Session 009 metadata is unchanged.
- **Current continuation:** Recommended GPT-6.2 Sol Medium for bounded documentation corrections, evidence maintenance, static verification and controlled publication after independent review. Actual model, effort and actual rationale are unrecorded pending confirmation.
- **Original prompt:** Exact reviewed file retained. SHA-256 at preflight and final documentation verification is `270ab8a70876d1849b0bff53dd9dd4529fb90289868c4f545dcecd428890a1cf`. The current owner attachment is included verbatim below.

| Finding | Disposition |
|---|---|
| 02C-F01 | Resolved in documentation. The 17 unchanged backlog rows sum to 40–82 person-hours. The old daily ranges in the strategy sum to 39–76, with multi-day overlaps and no work-item allocation ledger. The new daily item portions sum to the unchanged backlog without duplicates. First feasibility effort is included. Capacity scenarios are illustrative, and the approved calendar remains high risk. |
| 02C-F02 | Resolved with participant confirmation of original and export execution settings and unrecorded rationales. Current continuation actual settings remain unrecorded. |
| 02C-F03 | Resolved in documentation. Each of BLD-001–BLD-017 has Build-local evidence and an explicit block before dependents, plus separately staged formal references. Critical shared feasibility remains early. |
| 02C-F04 | Resolved in documentation. Parent IDs stay unchanged and future Vnn identifiers stay stable across attempts. No executable inventory or results created. |
| 02C-F05 | Unresolved shared capture proof. Uncertain delivery and cutoff cannot produce complete status. |
| 02C-F06 | Unresolved shared attribution and worker continuity, including normal lifecycle verification and fail-closed terminal behavior. |
| 02C-F07 | Unresolved controlled bridge/timing. Comparison is blocked if controlled-only evidence fails; shared failures cannot be bypassed. |
| 02C-F08 | Unresolved parser, PSL, packaging and licensing. No dependency choice was finalized or installed. |

The corresponding Stage 02B F-05–F-08 remain unresolved. Used PowerShell/ripgrep and local Git for inspection, the GitHub connector for live SHA lookup, Markdown editing and inline Python for byte comparisons, schedule reconciliation and static validation. No external technical research, browser work, runtime testing or application implementation occurred during this continuation.

### Continuation verification

- Read-only Git preflight used `Get-Location`, `Get-Date`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD refs/remotes/origin/main`, `git log -1 --format=%P%n%s`, `git status --short --branch --untracked-files=all` and `git diff --cached --name-status`. The GitHub connector looked up commit ref `main` separately. An inline Python check matched the reviewed artifact byte-for-byte against all four current payloads and `git --no-pager diff --no-ext-diff --no-color HEAD`.
- `git diff --check`, `git diff --name-status`, `git diff --stat`, scoped `git diff --exit-code` for the eleven protected paths, and line-ending-insensitive path checks confirmed scope and protected content. Per-file `git --no-pager diff --no-index --check -- NUL <path>` returned 1 for each addition with only LF-to-CRLF notices. The tracked Session 010 file also produced a notification. No unrelated line-ending-only paths were detected.
- Inline Python checked 20 test sections, 15 implementation sections, eight feasibility IDs, 22 family IDs, 17 unchanged backlog rows and their separate stage exits, an acyclic dependency graph, ten MVP mappings, 25 threats, ten invariants, eight ADRs, 18 wireframes, 26 planning tables and fences. It checked 236 local links, including 41 anchor references across 36 Markdown files. The four extra links/anchors and three extra tables arise from the closure/approval links and bounded F-01, F-03 and F-04 additions.
- The first finalization checker found that the open 02C obligations were described as a range without four individual labels. Added the explicit labels without changing the obligations. The rerun passed, preserving protected blobs, exact oracle, reason codes, schema limits, release gates, all prior evidence, original prompt hash, and the exact 40–82 workload through per-item allocations. Neither planning tests nor browser or runtime commands were executed.

The commit and ordinary push are authorized subject to successful checks and pending Git operations at the time of this record. The execution report will carry the verified SHA and remote result. Stop after publication verification.

### Verbatim finalization attachment

Source: the participant-supplied current request. Its artifact location refers to the review export already authorized for this session.

``````text
# PrivacyReceipt — Session 011 Finalization and Publication

## 1. Session identity

Project: PrivacyReceipt

Competition: Build with Codex — One-Month Challenge

Lifecycle stage: Stage 02 — Plan

Planning package: Stage 02C — Testing and Implementation Strategy

Existing session:

`011-plan-testing-implementation-strategy`

Activity: Owner-approved documentation finalization, verification and publication.

Continue the existing Session 011 thread. Do not create a new numbered session.

Recommended model: GPT-6.2 Sol

Recommended reasoning effort: Medium

Recommendation rationale: The substantive planning specifications have already been independently reviewed. This continuation is limited to bounded documentation corrections, evidence maintenance, static verification and controlled Git publication.

Do not record recommended settings as actual settings. Record actual continuation settings only when supported by reliable evidence or participant confirmation.

## 2. Explicit owner authorization

The owner has provided the following explicit approval:

> I explicitly approve Stage 02C — Testing and Implementation Strategy, Session 011, subject to documentation finalization of 02C-F01 through 02C-F04 and preservation of 02C-F05 through 02C-F08 and the existing Stage 02B verification obligations. I approve the reviewed strategies, eight feasibility experiments, 22 test families and 17 backlog items as planning specifications, not runtime-validated results. I confirm original Session 011 used GPT-6.2 Sol High and its review-export continuation used GPT-6.2 Sol Medium. Actual selection rationales are unrecorded; provenance is participant-reported. I authorize the corresponding approval records, exactly one documentation-only commit and an ordinary push to GitHub main after successful verification. Frozen MVP criteria and release gates remain unchanged. Stage 02D, Session 012 and Stage 03 Build remain unauthorized.

Record this approval accurately.

The owner authorizes only:

- Finalization of the reviewed Stage 02C documentation.
- Resolution of documentation findings 02C-F01 through 02C-F04.
- Preservation of unresolved verification obligations 02C-F05 through 02C-F08.
- Corresponding evidence, decisions, progress and approval updates.
- Static documentation verification.
- Exactly one documentation-only Git commit.
- An ordinary push of that commit to GitHub main after successful verification.
- Post-publication verification.

This authorization supersedes the previous read-only handoff restriction only for the explicitly authorized activities above.

It does not authorize application implementation, runtime testing, dependency changes or subsequent lifecycle stages.

## 3. Mandatory repository preflight

Expected repository root:

`E:\privacyreceipt\PrivacyReceipt`

Expected branch:

`main`

Expected remote:

`https://github.com/master1845/PrivacyReceipt.git`

Expected approved baseline:

`7781aecc9c1c856ca845df5678bbaeda133b26bc`

Expected baseline commit message:

`docs(plan): finalize approved architecture and privacy design`

Expected baseline parent:

`e1748651f8fc93eeee309f55b09109dd217a9fa1`

Before editing anything, verify:

1. Actual repository root.
2. Current branch.
3. Fetch and push remote.
4. Local HEAD.
5. Local origin/main.
6. Live GitHub main through a read-only remote query or GitHub connector.
7. Complete tracked and untracked worktree status.
8. Empty staging index.
9. Expected baseline commit identity.
10. All eleven previously verified protected baseline blobs.
11. Exact expected modified and added paths.
12. Absence of unrelated changes.

Record the actual preflight date and time in Asia/Kolkata.

The expected worktree contains eight tracked Markdown modifications:

- `AGENTS.md`
- `README.md`
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- `evidence/sessions/010-plan-architecture-privacy.md`

And four untracked Markdown additions:

- `docs/02-plan/test-strategy.md`
- `docs/02-plan/implementation-strategy.md`
- `evidence/sessions/011-plan-testing-implementation-strategy.md`
- `evidence/prompts/011-plan-testing-implementation-strategy.md`

Total expected affected paths: twelve.

Do not automatically reset, restore, stash, rebase, merge, clean or overwrite unexpected changes.

If the baseline, live remote, protected files or expected worktree differs materially from the reviewed state, report the discrepancy and stop before editing.

## 4. Reviewed artifact integrity

Locate the previously generated external review export:

`session-011-owner-review-artifacts.md`

Previously reported external path:

`C:\Users\Jeevan v\.codex\visualizations\2026\12\15\01a27a5b-0d1b-75c2-a6af-09b0d181ac7a\session-011-owner-review-artifacts.md`

Previously reported size: 187,910 bytes.

Previously reported line count: 3,300.

Expected source sections:

| Source | Export lines |
|---|---|
| Test strategy | 6–337 |
| Implementation strategy | 343–550 |
| Session 011 evidence | 556–595 |
| Original prompt evidence | 601–3140 |
| Complete eight-file tracked diff | 3146–3298 |

Before editing, verify that the four source payloads and complete tracked diff still correspond to the reviewed artifact.

Use byte-level comparison where practical. If checkout line-ending normalization affects comparison, distinguish raw-byte equality from normalized content equality.

Do not silently accept substantive differences.

If the original export cannot be accessed or its contents cannot be reliably matched, report the limitation and stop before publication. Do not reconstruct an allegedly identical review export from memory.

The external review export must remain outside the repository.

## 5. Governing documents and precedence

Read the current governing repository documents, including:

- `AGENTS.md`
- `README.md`
- `docs/00-master-plan.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`
- Existing project planning and competition requirement documents.
- Stage 01 discovery, feasibility and closure records.
- Frozen MVP acceptance criteria.
- Frozen consent-comparison methodology.
- Approved Stage 02A product requirements and UX wireframes.
- Approved Stage 02B architecture, receipt schema and threat model.
- Current Stage 02C test strategy and implementation strategy.
- `evidence/evidence-pack.md`
- `evidence/model-usage.md`
- Session 010 evidence and prompt.
- Session 011 evidence and original prompt.

Use the actual existing repository paths. Do not invent replacement documents.

The owner-approved frozen specifications and release gates take precedence over proposed implementation details.

The finalization must not alter approved requirements merely to simplify implementation or fit the schedule.

If resolving a finding requires changing a protected specification, stop and request separate owner authorization.

## 6. Independent review disposition

The independent Stage 02C review returned a conditional pass.

The owner subsequently approved the reviewed planning specifications subject to four bounded documentation corrections.

Accepted planning inventory:

- Eight feasibility experiments: `FEAS-001` through `FEAS-008`.
- Twenty-two test families.
- Seventeen implementation backlog items: `BLD-001` through `BLD-017`.
- Ten frozen MVP requirements.
- Twenty-five threat mappings.
- Ten privacy invariant mappings.
- Eight ADR verification mappings.
- Eighteen UX wireframe mappings.
- Existing shared release blockers.
- Existing controlled-comparison release restrictions.
- Existing standalone fallback restrictions.

All runtime experiments and formal acceptance tests remain unexecuted.

Do not describe the accepted planning inventory as implemented, tested, proven, shipped or runtime-validated.

## 7. Resolve 02C-F01 — Schedule reconciliation

Priority: High.

The independent review identified a possible discrepancy between:

- Reported backlog estimate: 40–82 person-hours.
- Daily allocation estimate presented during review: 39–76 person-hours.

Do not assume either estimate is arithmetically correct merely because it appeared in a prior report.

### Required actions

1. Independently recalculate the lower and upper effort estimates from all seventeen actual backlog rows.
2. Inspect the actual daily Build allocations.
3. Determine whether the 39–76 figure exists in the reviewed strategy or was an illustrative allocation introduced during independent review.
4. Identify overlapping multi-day work packages, omitted effort, duplicated allocations or inconsistent assumptions.
5. Reconcile the backlog and daily schedule using transparent arithmetic.
6. Ensure work packages spanning multiple days are counted only once in the total effort estimate.
7. Clearly distinguish total estimated effort from calendar allocation and available developer capacity.
8. State whether feasibility-experiment estimates are included in backlog estimates or additional to them.
9. Do not double-count feasibility experiments embedded in backlog items.
10. Preserve the original estimate and explain any necessary correction in the evidence record.

If the actual backlog arithmetic differs from 40–82 hours, correct the documentation transparently and identify the source of the discrepancy.

Do not artificially adjust individual estimates to force agreement with a previously reported total.

### Schedule constraints

Preserve the approved target calendar:

| Date | Target |
|---|---|
| December 16 | Complete Stage 02 Plan, subject to authorization and review |
| December 17–21 | Stage 03 Build |
| December 22 | Stage 04 Test |
| December 23 | Stage 05 Review |
| December 24 | Stage 06 Document |
| December 25 | Stage 07 Ship |
| December 26 | Stage 08 Automate |
| December 27 | Internal submission target |

Official competition eligibility, submission procedures and the possible December 28 cutoff remain unverified.

The calendar is a target, not a delivery guarantee.

### Capacity and risk

Include a concise capacity assessment using illustrative availability assumptions.

At minimum, distinguish:

- Five days at six focused hours per day: 30 hours.
- Five days at eight focused hours per day: 40 hours.
- Five days at ten focused hours per day: 50 hours.

Do not represent these assumptions as confirmed owner availability.

Preserve exclusions for:

- Unexpected browser behavior.
- Failed experiments and retries.
- Rework.
- Owner review and approval waiting.
- Formal Stage 04 acceptance.
- Subsequent lifecycle stages.

Record the Build schedule as high risk unless actual evidence supports a different assessment.

Preserve the existing daily go/no-go checkpoints and escalation policy.

Do not extend the schedule, remove requirements, weaken privacy safeguards, authorize overtime or skip lifecycle stages.

Any schedule change requires separate owner approval.

### Acceptance for this finding

02C-F01 is resolved only when:

- Backlog arithmetic is correct.
- Daily allocations are internally consistent or explicitly distinguished from backlog estimates.
- Overlapping work is not double-counted.
- Availability assumptions are identified as illustrative.
- Schedule risk and excluded effort remain visible.
- The approved calendar remains unchanged.

## 8. Resolve 02C-F02 — Model and reasoning-effort metadata

Priority: Medium.

Record the following participant-reported confirmations.

Confirmation date: December 16, 2026.

| Execution | Actual model | Actual reasoning effort | Actual selection rationale |
|---|---|---|---|
| Session 010 original execution | GPT-6.2 Sol | High | Unrecorded |
| Session 010 finalization continuation | GPT-6.2 Sol | Medium | Unrecorded |
| Session 011 original execution | GPT-6.2 Sol | High | Unrecorded |
| Session 011 review-export continuation | GPT-6.2 Sol | Medium | Unrecorded |

Preserve existing provenance and confirmation dates for Session 010 rather than replacing them with a new historical date.

For Session 011, explicitly distinguish:

- Original planning execution.
- Read-only review-export continuation.
- Current finalization and publication continuation.

The original Session 011 recommended settings were GPT-6.2 Sol with High reasoning effort.

The owner has confirmed that the actual original settings matched that recommendation.

The review-export continuation used GPT-6.2 Sol with Medium reasoning effort.

Actual selection rationales remain unrecorded.

Do not retrospectively convert recommended rationales into actual historical rationales.

Update:

- `evidence/model-usage.md`
- `evidence/sessions/011-plan-testing-implementation-strategy.md`

Preserve the earlier unrecorded state and append or clearly identify the subsequent confirmation.

Preserve the previously authorized Session 010 metadata correction and formal closure record.

Do not change Session 009 continuation metadata.

For the current finalization continuation, record:

- Recommended model and effort.
- Recommendation rationale.
- Actual model, effort and rationale only if reliably established.

Otherwise record actual settings as unrecorded pending participant confirmation.

Do not infer the current continuation settings from the original execution or export continuation.

## 9. Resolve 02C-F03 — Stage-specific exit checks

Priority: Medium.

The implementation strategy must clearly distinguish implementation-local verification from formal lifecycle acceptance.

Review all seventeen backlog items.

For each backlog item, identify or clarify:

1. Build-local deliverable.
2. Build-local exit check.
3. Required evidence before dependent work proceeds.
4. Blocking failure consequence.
5. Later formal verification references.
6. Applicable lifecycle stage for those formal references.

Preserve existing backlog identifiers, dependencies, objectives and frozen acceptance mappings.

### Required distinctions

**Stage 03 — Build**

- Implementation-local checks.
- Authorized feasibility experiments.
- Component and integration development checks.
- Risk-driven go/no-go decisions.
- Candidate readiness.

**Stage 04 — Test**

- Formal execution of applicable acceptance tests.
- Controlled four-profile experiment.
- Recorded expected-versus-actual outcomes.
- Regression and negative-scenario evidence.
- Requirement acceptance or failure disposition.

**Stage 05 — Review**

- Engineering and security review.
- Assessment of unresolved risks and defects.
- Review of evidence completeness.
- Separate owner approval.

**Stage 06 — Document**

- User, developer and limitation documentation.
- Evidence pack preparation.
- Accurate representation of measured results.

**Stage 07 — Ship**

- Final package and release verification.
- Applicable installation and distribution checks.
- Release authorization.

**Stage 08 — Automate**

- Separately authorized automation work and evidence.

A Build-local check may exercise behavior later covered by formal acceptance, but it does not automatically satisfy the later lifecycle gate.

References to E2E, privacy, accessibility or release tests in backlog rows are traceability references unless the relevant execution is explicitly authorized and recorded.

Do not weaken a critical Build-local feasibility gate by moving its necessary evidence to a later stage.

Do not defer shared privacy or attribution feasibility until after dependent implementation.

Do not introduce new lifecycle stages or new backlog items.

## 10. Resolve 02C-F04 — Parameterized scenario identity

Priority: Medium.

The existing strategy groups parameterized cases under experiment and test-family identifiers.

Define a stable variant-identification convention for future executable tests and evidence records.

A suitable convention is:

`<parent-test-id>-V<zero-padded-sequence>`

Illustrative examples:

- `FEAS-001-V01`
- `UNIT-004-V01`
- `UNIT-004-V02`
- `E2E-002-V01`
- `PRIV-004-V01`

These examples describe the convention only. They are not claims that particular runtime tests exist or have executed.

### Required documentation

Define:

- Parent experiment or test-family identifier.
- Stable variant identifier.
- Scenario description.
- Preconditions and input.
- Expected outcome.
- Actual outcome when executed.
- Execution status.
- Evidence reference.
- Failure or retry reference.

Where useful, include a small example evidence-record structure using synthetic placeholder values.

Preserve all eight feasibility experiment IDs and all twenty-two test-family IDs.

Do not expand the approved test scope.

Do not create artificial runtime results.

Do not claim that a variant was executed merely because its identifier was documented.

The complete executable variant inventory may be assigned during separately authorized Build and Test work.

Once assigned, variant IDs must remain stable across retries. Distinguish execution attempts from scenario identity.

Do not renumber existing parent identifiers.

## 11. Preserve 02C-F05 — Browser completeness proof

Status: Unresolved critical verification obligation.

Preserve the corresponding Stage 02B F-05 obligation.

The plan must continue to require defensible evidence for:

- Explicit Start admission.
- Stop and observation cutoffs.
- Event-delivery and ordering limitations.
- One count per eligible request attempt.
- Correct exclusion of before-Start and after-cutoff sentinels.
- Idempotent Stop.
- Correct handling of delayed completion events.
- Conservative treatment of ambiguous delivery.

A quiet queue, arbitrary delay, repeated successful runs or absence of observed errors does not by itself establish guaranteed browser event delivery.

Do not claim that Chrome provides a guarantee unless supported by applicable authoritative documentation and verified implementation assumptions.

If completeness cannot be established under the approved contract, retain incomplete outcomes or block the affected shared capture implementation.

Do not execute FEAS-001 or FEAS-002 in this continuation.

## 12. Preserve 02C-F06 — Attribution and worker continuity

Status: Unresolved critical verification obligation.

Preserve the corresponding Stage 02B F-06 obligation.

Retain verification requirements for:

- Selected-tab isolation.
- Initial document attribution.
- Frame and iframe lineage.
- Redirect-hop attribution.
- Ambiguous or unresolved document handling.
- Tab replacement and closure.
- Unexpected navigation.
- Worker suspension and wake.
- Browser restart.
- Missing or uncertain continuity.
- Terminal capture integrity.
- No silent resumption after finalization.

Normal Chrome lifecycle verification must remain necessary where debugger attachment or test harness behavior could interfere with ordinary worker termination.

Shared isolation, attribution or false-completeness failures block distribution.

Do not execute FEAS-003 or FEAS-004 in this continuation.

## 13. Preserve 02C-F07 — Controlled fixture bridge and timing

Status: Unresolved comparison verification obligation.

Preserve the corresponding Stage 02B F-07 obligation.

Retain requirements for:

- Fixture-scoped marker handling.
- Sender, tab and document binding.
- Replay and conflicting marker rejection.
- Manual consent choice.
- Marker integrity limitations.
- Zero added eligible request attempts from the bridge.
- Approved readiness and choice timing.
- Approved post-choice observation window.
- Correct early and late Stop behavior.
- Counterbalanced controlled comparison.
- Honest handling of timing uncertainty.

An isolated content-script environment does not authenticate all page-origin claims.

Do not represent fixture marker provenance as stronger than the approved architecture permits.

Comparison-specific failure blocks comparison.

Standalone fallback is not automatically authorized.

Do not execute FEAS-005 or FEAS-006 in this continuation.

## 14. Preserve 02C-F08 — Parser, PSL and licensing

Status: Unresolved critical verification obligation.

Preserve the corresponding Stage 02B F-08 obligation.

Retain requirements for:

- Bounded duplicate-aware parsing.
- Rejection of malformed and unsafe inputs.
- Strict schema validation.
- Semantic consistency.
- Resource-limit enforcement.
- Safe inert rendering.
- No mutation on invalid import.
- Compatible export/import limits.
- Correct registrable-domain handling.
- Private and multi-label suffix handling.
- Exact synthetic rule matching.
- Reported imported classification provenance.
- Pinned local artifacts.
- Dependency integrity.
- Applicable licensing and distribution rights.

Native JSON.parse alone must not be represented as sufficient duplicate-key detection.

Specific parser, PSL, toolchain and browser-harness choices remain subject to separate approval.

Do not install, update, vendor or select dependencies as final approved choices in this continuation.

Do not execute FEAS-007 or FEAS-008.

## 15. Preserve frozen MVP and controlled oracle

Do not modify the ten frozen MVP acceptance requirements.

Preserve:

- Explicit Start and Stop.
- Selected-tab and document isolation.
- Domain classification.
- Worker lifecycle integrity.
- Permission denial and revocation handling.
- Deterministic fixture methodology.
- Complete, empty and incomplete receipt states.
- Sanitized local JSON transfer.
- Comparison eligibility before difference calculation.
- Privacy minimization and deletion.

Preserve the approved controlled experiment:

- Four fresh, unsigned-in normal Chrome profiles.
- First pair: Accept followed by Reject.
- Second pair: Reject followed by Accept.
- Matched approved environmental conditions.
- Explicit Start before fixture navigation.
- Manual choice after readiness.
- Ten-second readiness-to-choice target with the approved tolerance.
- Paired navigation-to-choice interval difference no greater than one second.
- Full ten-second post-choice observation.
- No additional unmatched interactions.
- Correct early and late Stop behavior.

Preserve the unmeasured expected oracle:

| Measurement | Accept | Reject |
|---|---:|---:|
| Baseline attempts | 2 | 2 |
| Post-choice attempts | 3 | 2 |
| Total attempts | 5 | 4 |

Expected Accept-only synthetic domains: one.

Expected Reject-only domains: zero.

Preserve the neutral third-party classification and exact synthetic provenance requirements.

The oracle is an expectation, not a measured result.

Do not alter the fixture, methodology or expected counts.

## 16. Preserve privacy and release gates

All existing Stage 02B and Stage 02C privacy requirements remain binding.

In particular:

- Raw URLs, paths, queries, fragments, cookies, headers, bodies, credentials and authentication markers must not escape the approved reduction boundary.
- Prohibited data must not appear in messages, storage, logs, receipts or exports.
- Extension-origin outbound requests during capture, import and export must remain prohibited.
- Imported text must not execute or trigger network activity.
- Persistence must remain explicit.
- Deletion must remain durable under the approved contract.
- Imported claims must not be represented as authenticated originating-browser evidence.
- Imported permission scope must remain distinguished from locally established effective scope.
- Imported synthetic classification must remain reported provenance rather than reconstructed original host-match proof.
- Invalid comparison must not produce a misleading difference.

Preserve the release decision hierarchy.

### Shared failure

A shared privacy, attribution, completeness, transfer, authorization, persistence or deletion failure blocks distribution.

### Controlled-only failure

A failure isolated to controlled comparison blocks comparison.

### Standalone fallback

Standalone fallback is permissible only after:

- Independent verification of applicable shared safeguards.
- Applicable standalone acceptance.
- Explicit limitation documentation.
- Separate owner approval.

Do not claim that fallback satisfies the full controlled-comparison MVP.

No release gate may be relaxed to meet the schedule.

## 17. Update approval and lifecycle records

Update the appropriate existing tracking documents to reflect:

- Stage 02A remains closed.
- Stage 02B remains formally closed.
- Stage 02C received independent conditional planning approval.
- The owner explicitly approved bounded finalization and publication.
- Documentation findings 02C-F01 through 02C-F04 were addressed, subject to successful verification.
- Verification obligations 02C-F05 through 02C-F08 remain unresolved.
- Existing Stage 02B F-05 through F-08 remain unresolved.
- Stage 02C publication awaits independent verification and final owner acknowledgment.
- Stage 02D remains unauthorized.
- Session 012 remains unauthorized.
- Stage 03 Build remains unauthorized.

Do not mark the entire Plan lifecycle stage complete.

Do not mark Stage 02C formally closed before independent publication verification and the subsequent owner acknowledgment.

Do not record a future commit SHA before it exists.

Do not create a second commit merely to insert the SHA of the publication commit into its own evidence record.

The publication SHA will be recorded in the final report and may be incorporated into the next separately authorized documentation session.

## 18. Preserve original prompt and evidence history

The original prompt file:

`evidence/prompts/011-plan-testing-implementation-strategy.md`

was previously reported to contain 69,726 original attachment bytes.

Preserve its exact existing content.

Do not rewrite, summarize, normalize or replace the original prompt.

Verify its hash before and after finalization.

Preserve:

- Original Session 011 activity.
- Original preflight results.
- Initial static-check failures.
- Corrections and successful reruns.
- Original model metadata state.
- Subsequent participant confirmations.
- Read-only export activity.
- Independent review disposition.
- Owner authorization.
- Current finalization activity.

Append the current continuation record to the existing Session 011 evidence file.

If the exact current continuation prompt is available through an attachment or transcript, preserve it verbatim in the existing session evidence record using a safe, clearly identified boundary.

If exact prompt bytes are unavailable, report that limitation. Do not label a reconstructed prompt as verbatim.

Record actual capabilities used, including only activities that occurred.

Do not claim browser testing, dependency installation, implementation, external research or runtime verification that was not performed.

Do not invent model settings, timestamps, test results, performance measurements or competition scores.

## 19. Authorized file scope

The complete publication must remain within these twelve Markdown paths:

### Existing tracked modifications

1. `AGENTS.md`
2. `README.md`
3. `docs/00-master-plan.md`
4. `docs/DECISIONS.md`
5. `docs/PROGRESS.md`
6. `evidence/evidence-pack.md`
7. `evidence/model-usage.md`
8. `evidence/sessions/010-plan-architecture-privacy.md`

### Existing untracked additions

9. `docs/02-plan/test-strategy.md`
10. `docs/02-plan/implementation-strategy.md`
11. `evidence/sessions/011-plan-testing-implementation-strategy.md`
12. `evidence/prompts/011-plan-testing-implementation-strategy.md`

Modify only the files necessary for the authorized finalization.

The original Session 011 prompt file must remain unchanged from its reviewed state.

The Session 010 evidence modification already authorized and reviewed must be preserved. Do not unnecessarily rewrite it.

No additional repository files may be created.

No application code, manifests, dependency manifests, lockfiles, fixtures, test executables, generated packages or configuration files may be created or modified.

If an additional path is genuinely necessary, stop and request authorization.

## 20. Mandatory static verification

After finalization and before staging, run a comprehensive documentation-only verification pass.

### A. Finding resolution

Verify that:

- 02C-F01 is resolved with correct arithmetic and transparent schedule assumptions.
- 02C-F02 is resolved with accurate participant-reported metadata.
- 02C-F03 is resolved across all seventeen backlog items.
- 02C-F04 defines a stable variant identity convention.
- 02C-F05 through 02C-F08 remain unresolved verification obligations.
- Existing Stage 02B F-05 through F-08 remain preserved.

### B. Inventory integrity

Verify exact coverage of:

- Eight feasibility experiments.
- Twenty-two test families.
- Seventeen backlog items.
- Ten MVP IDs.
- Twenty-five threat IDs.
- Ten invariant IDs.
- Eight ADR IDs.
- Eighteen wireframe IDs.

Check for missing, duplicate or unintended new identifiers.

Verify that no experiment or formal acceptance test is marked executed or passed.

### C. Dependency and schedule integrity

Verify:

- All backlog dependency references exist.
- The dependency graph remains acyclic.
- Shared feasibility gates precede dependent implementation.
- Comparison gates precede comparison acceptance.
- Effort totals are correct.
- Daily allocations are correctly interpreted.
- Schedule assumptions and exclusions are explicit.
- Approved dates remain unchanged.
- Proposed future sessions remain unauthorized.

### D. Protected specifications

Verify all eleven protected baseline blobs against the approved baseline using the same protected-file inventory established during Session 011.

At minimum, ensure no changes to:

- Frozen MVP acceptance criteria.
- Frozen consent methodology.
- Stage 01 closure.
- Approved product requirements.
- Approved UX wireframes.
- Approved architecture.
- Approved receipt schema.
- Approved threat model.
- Other protected evidence and planning files in the established inventory.

Use Git blob or normalized content comparison as appropriate.

Do not confuse line-ending conversion with substantive content changes.

### E. Privacy and methodology

Verify preservation of:

- Controlled fixture oracle.
- Four-profile counterbalanced methodology.
- Timing tolerances.
- Comparison rejection conditions.
- Existing rejection reason codes.
- Receipt schema limits.
- Import/export compatibility.
- Shared privacy invariants.
- Release blockers.
- Standalone fallback restrictions.

### F. Documentation integrity

Verify:

- Local Markdown links.
- Anchor references.
- Table structure.
- Section numbering.
- Internal cross-references.
- Consistent terminology.
- Evidence index references.
- Original prompt integrity.
- Model metadata provenance.
- Approval status.
- No unsupported implementation or runtime claims.

Report actual counts after verification.

Do not require previous link or section counts to remain identical if legitimate authorized documentation additions change them.

Explain any count differences.

### G. Git scope and whitespace

Use appropriate read-only Git commands, including:

- `git status --short --branch --untracked-files=all`
- `git diff --check`
- `git diff --name-status`
- `git diff --stat`
- `git diff --cached --name-status`
- `git rev-parse HEAD refs/remotes/origin/main`
- Complete tracked diff inspection.
- Appropriate whitespace checks for all four untracked additions.
- Line-ending-insensitive inspection where necessary.

Check the complete final content of all twelve expected paths.

Verify no unrelated changes.

The staging index must still be empty before the publication step.

If a checker fails:

1. Record the actual failure.
2. Determine whether the document or checker is incorrect.
3. Correct only authorized documentation or the transient verification logic.
4. Rerun the affected check.
5. Record the actual final result.

Do not hide failed checks or alter assertions merely to manufacture a pass.

Do not run application tests, browser experiments or dependency installation.

## 21. Publication go/no-go gate

Publication is authorized only if all the following are true:

- Approved baseline confirmed.
- Live GitHub main still matches the baseline.
- Reviewed artifact integrity established.
- Expected worktree scope confirmed.
- Protected specifications unchanged.
- 02C-F01 through 02C-F04 resolved.
- 02C-F05 through 02C-F08 preserved.
- Existing Stage 02B verification obligations preserved.
- All mandatory static checks passed.
- No unresolved material documentation inconsistency.
- No unauthorized file changes.
- No unsupported runtime claims.
- Original prompt preserved.
- Model evidence accurately recorded.
- Stage 02D and Build remain unauthorized.

If any condition fails, stop before committing.

Do not bypass the gate because the owner has conditionally authorized publication.

Report the blocker and request guidance.

## 22. Stage exactly the authorized paths

After successful verification, stage only the twelve explicitly authorized Markdown paths.

Use explicit path arguments.

Do not use:

- `git add .`
- `git add -A`
- Unrestricted wildcard staging.

After staging, verify:

- Exactly twelve staged paths.
- No unauthorized paths.
- Expected eight modifications and four additions.
- No remaining unintended unstaged differences.
- Original prompt content unchanged from the reviewed artifact.
- Protected baseline blobs unchanged.
- Staged whitespace checks pass.
- Complete staged diff is within the owner-approved scope.

Inspect the complete staged diff.

Run an appropriate staged whitespace check.

If staging is blocked by sandbox restrictions or an approval mechanism, use only the supported approval workflow. Do not bypass restrictions.

## 23. Create exactly one documentation-only commit

After the staged verification succeeds, create one commit with this exact message:

`docs(plan): finalize approved testing and implementation strategy`

Do not create preliminary, fixup or additional commits.

Do not amend an existing commit.

Do not rewrite history.

After committing, verify:

- Full commit SHA.
- Direct parent equals `7781aecc9c1c856ca845df5678bbaeda133b26bc`.
- Exact commit message.
- Exactly one new commit relative to the approved baseline.
- Exactly twelve expected Markdown paths.
- Actual insertion and deletion counts.
- Clean local worktree.
- Empty index.
- Protected files remain unchanged.

If the commit succeeds but verification fails, stop and report the state.

Do not automatically amend, reset or create another commit.

## 24. Ordinary GitHub publication

Before pushing, confirm live GitHub main still points to the approved baseline.

If the remote has advanced, stop.

Do not pull, merge, rebase or force-push.

Perform an ordinary push to the configured origin main branch.

Do not use:

- Force push.
- Force-with-lease.
- History rewriting.
- Branch protection bypass.
- Unrelated branch updates.
- Tag creation.
- Release creation.

If the push fails, report the actual failure and local commit state.

A local commit is not successful publication.

Do not create a replacement commit merely because a push failed.

## 25. Post-publication verification

After a successful push, independently verify the resulting remote state using a read-only Git remote query and, where available, the GitHub connector.

Confirm:

1. Local HEAD equals the new commit SHA.
2. Local origin/main equals the new commit SHA.
3. Live GitHub main equals the new commit SHA.
4. The published commit has the expected direct parent.
5. The published commit message matches.
6. The published commit contains the twelve expected paths.
7. The local worktree is clean.
8. The index is empty.
9. No additional commits were created.
10. No unauthorized implementation or dependency changes occurred.

Provide the actual GitHub commit URL.

If independent live verification is unavailable, distinguish a successful push from independently verified publication.

Do not claim a remote verification result that was not obtained.

The separate ChatGPT owner-review thread will independently verify the published commit before formal Stage 02C closure.

## 26. Required final execution report

Return a complete structured report using the following sections.

### A. Session and authorization

- Session identifier.
- Actual continuation date and time.
- Explicit owner approval.
- Authorized activities.
- Recommended model and effort.
- Actual model, effort and rationale, or unrecorded status.

### B. Repository preflight

- Repository root.
- Branch.
- Remote.
- Local HEAD.
- Local origin/main.
- Live GitHub baseline.
- Expected worktree inventory.
- Empty index.
- Protected-file verification.

### C. Reviewed artifact integrity

- Export availability.
- Export size and line count.
- Four source payload comparisons.
- Eight-file tracked-diff comparison.
- Raw-byte or normalized comparison method.
- Any limitations.

### D. 02C-F01 schedule reconciliation

- Actual individual backlog estimate totals.
- Actual daily allocation totals or interpretation.
- Explanation of the previously reported discrepancy.
- Feasibility-experiment effort accounting.
- Illustrative capacity assessment.
- Preserved dates.
- Remaining schedule risk.

### E. 02C-F02 metadata resolution

- Session 010 original and continuation settings.
- Session 011 original and export-continuation settings.
- Participant-reported provenance.
- Current continuation settings.
- Preservation of unrecorded actual rationales.

### F. 02C-F03 exit-check clarification

- All seventeen backlog IDs reviewed.
- Build-local exit distinctions.
- Formal Test and Ship verification distinctions.
- Preserved critical feasibility gates.

### G. 02C-F04 scenario identity

- Stable variant convention.
- Evidence-record convention.
- Preservation of existing parent identifiers.
- No runtime execution.

### H. Unresolved verification obligations

Report 02C-F05 through 02C-F08 individually.

Confirm corresponding Stage 02B F-05 through F-08 remain unresolved.

Describe their failure consequences and release implications.

### I. Frozen specification and traceability verification

Report:

- Eight feasibility experiments.
- Twenty-two test families.
- Seventeen backlog items.
- Ten MVP mappings.
- Twenty-five threats.
- Ten invariants.
- Eight ADRs.
- Eighteen wireframes.
- Preserved controlled oracle.
- Preserved schema limits and rejection codes.
- Preserved release gates.

### J. Evidence and approval updates

- Updated evidence records.
- Original prompt preservation.
- Original and final prompt hashes.
- Current continuation prompt preservation status.
- Accurate capability-use record.
- Owner approval record.
- Historical checker failures preserved.

### K. Static verification

- Commands and checks actually performed.
- Actual section, table, link and anchor counts.
- Dependency graph result.
- Whitespace verification.
- Protected-file verification.
- Initial failures and corrections.
- Final verification result.

### L. Final file inventory

List all twelve paths and their purposes.

Confirm no additional paths.

### M. Commit

- Full SHA.
- Direct parent.
- Exact message.
- File count.
- Actual insertion and deletion counts.
- Exactly one new commit.
- Clean worktree and empty index.

### N. Push and live verification

- Actual push result.
- Local HEAD.
- Local origin/main.
- Live GitHub main.
- Published commit verification.
- GitHub commit URL.
- Any verification limitations.

### O. Remaining risks and owner decisions

- Browser feasibility.
- Attribution and worker continuity.
- Controlled marker and timing feasibility.
- Parser and PSL approval.
- Licensing.
- Toolchain and harness approval.
- Build capacity.
- Official competition requirements and cutoff.
- Other unresolved risks discovered during finalization.

### P. Final lifecycle status

State accurately:

- Stage 02A: Closed.
- Stage 02B: Closed.
- Stage 02C: Owner-approved and published if publication succeeded; awaiting independent publication verification and formal closure acknowledgment.
- Stage 02D: Unauthorized.
- Session 012: Unauthorized.
- Stage 03 Build: Unauthorized.
- Runtime acceptance: Not established.

If publication did not succeed, report the actual partial state rather than using the successful-publication wording.

## 27. Mandatory stop condition

Stop after the authorized Session 011 finalization, publication and verification report.

Do not:

- Begin Stage 02D.
- Create Session 012.
- Begin Stage 03 Build.
- Implement application code.
- Create executable tests or fixtures.
- Run browser experiments.
- Run runtime tests.
- Install or modify dependencies.
- Select unapproved dependencies as final.
- Change frozen MVP requirements.
- Change the approved consent methodology.
- Relax privacy or release gates.
- Change the approved lifecycle calendar.
- Create additional commits.
- Create tags or releases.
- Claim full Stage 02 completion.
- Claim runtime acceptance.

Await independent ChatGPT publication verification and the next explicit owner authorization.
``````


## Subsequent model confirmation and 02C closure — 16 December 2026

The participant confirmed that the Session 011 finalization/publication continuation used GPT-6.2 Sol with Medium reasoning effort on 16 December 2026. This supplements the previously unrecorded actual settings above. Provenance is participant-reported and the actual selection rationale is unrecorded. The original planning confirmation remains GPT-6.2 Sol High, and the read-only export confirmation remains GPT-6.2 Sol Medium. Their actual rationales and all prior recommendations remain as recorded.

The owner acknowledged independent ChatGPT publication verification and formally closed Stage 02C on 16 December 2026. Verified publication was `944a872baa0c36fdf88e5b277164035ec5efbbdf` on main, direct and sole parent `7781aecc9c1c856ca845df5678bbaeda133b26bc`, message `docs(plan): finalize approved testing and implementation strategy`. The independent review confirmed the twelve authorized Markdown paths, eight modifications and four additions, with 4,482 insertions and 12 deletions and no implementation/dependency paths. It did not independently reproduce every static check, prompt hash, or Windows worktree inspection. The owner approved this new baseline and authorized documentation-only 02D. Existing verification obligations and runtime status are unchanged. See [Session 012](012-plan-review-closure.md).
