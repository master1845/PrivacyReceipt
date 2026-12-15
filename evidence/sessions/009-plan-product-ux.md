# Stage 02A — Product Requirements and UX

- **Session ID:** 009-plan-product-ux
- **Date and time (include time zone):** 15 December 2026, Asia/Kolkata (UTC+05:30). Exact session start time is unrecorded.
- **Lifecycle stage:** 02 — Plan.
- **Work package:** 02A — Product Requirements and UX.
- **Task objective:** Translate the frozen scope and approved consent protocol into a traceable PRD and low-fidelity UX, and reconcile project tracking and evidence.
- **Authorization scope:** The owner authorized Stage 02 and limited this session to 02A planning, documentation updates, the approved schedule change, a historical metadata correction and static checks. Build requires separate authorization. Remaining Plan packages are pending.
- **Starting repository state:** `E:/privacyreceipt/PrivacyReceipt`, branch `main`, fetch and push remote `https://github.com/master1845/PrivacyReceipt.git`. HEAD and local `origin/main` both resolved to `d531ade65a83c657c426ddf6aea12a50b24baff9`, the approved baseline. Git identified the object as a commit and the ancestry check returned 0. Worktree and index were clean. Current live remote HEAD was outside this local preflight.
- **Recommended settings:** GPT-6.2 Sol and Medium, supplied by the owner for this work package.
- **Actual model used in original planning:** GPT-6.2 Sol.
- **Actual reasoning effort in original planning:** Medium.
- **Settings provenance and justification:** Actual settings were unverified during original execution. The participant confirmed them on 15 December 2026. Actual selection rationale was not recorded. The recommendation comes from the owner prompt. Medium was a plausible recommendation for reconciling approved requirements, methodology, UX states and failure paths within a documentation-only package. This was a planning rationale.
- **Prompt (verbatim or linked record):** [Owner's original Stage 02A planning prompt](../prompts/009-plan-product-ux.md), preserved verbatim from the Codex conversation transcript.
- **Codex capabilities used:** Local PowerShell, Git and ripgrep for repository inspection and documentation checks, Markdown patch editing for the planning and tracking artifacts, and an inline Python static checker for Markdown and repository traceability.
- **Screenshot references:** None captured.
- **Associated Git commit:** Unrecorded — verify. No commit or push occurred during the original planning execution. See the finalization continuation below.

## Documents reviewed

Read `AGENTS.md`, `PROJECT_PLAN.md`, `README.md`, `docs/00-master-plan.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, and `docs/CONTEST_REQUIREMENTS.md`. Read all five files in `docs/01-understand/` (discovery, technical feasibility, consent methodology, frozen MVP requirements and closure), plus `evidence/evidence-pack.md`, `evidence/model-usage.md`, `evidence/SESSION_TEMPLATE.md` and the Session 008 record. The requested progress, decision and competition records are located under `docs/`.

The original plan and Stage 00 proposals contain broader features and earlier dates. The frozen MVP and revised roadmap govern. The checkout's README still described Stage 01 as unstarted, while the roadmap, progress, evidence index and project instructions still referred to a pending Stage 02 authorization. Those current status statements were reconciled with the owner request. The Stage 01 closure now labels its authorization statement as historical and points to the later decision. Stage 00 and Stage 01 decision entries and the original project plan retain their historical context.

## Work and files

| Action | Files and purpose |
|---|---|
| Created | [Product requirements](../../docs/02-plan/product-requirements.md) maps the ten frozen checks to journeys, states, failure responses and future verification. |
| Created | [UX wireframes](../../docs/02-plan/ux-wireframes.md) proposes 18 ASCII views and accessible control, error and limitation copy. |
| Created | This evidence record documents the actual session and review gate. |
| Modified | [Roadmap](../../docs/00-master-plan.md), [decisions](../../docs/DECISIONS.md) and [progress](../../docs/PROGRESS.md) record the authorization, dates, proposed UX and remaining work packages. |
| Modified | [Project instructions](../../AGENTS.md), [README](../../README.md) and [Stage 01 closure](../../docs/01-understand/closure.md) clarify current versus historical authorization. |
| Modified | [Evidence index](../evidence-pack.md), [model usage](../model-usage.md) and [Session 008](008-understand-final-publication.md) record this session and the participant-confirmed metadata correction. |

The proposed UX uses the popup for scope and capture, with larger extension-owned views for receipts, file transfer and pairing, pending 02B architecture review. It treats receipt origin, persistence and completeness as independent properties, and keeps a usable standalone receipt when pairing fails. The controlled path uses the existing timing windows, four fresh profiles in two opposite-order pairs and the expected synthetic oracle. Runtime outcomes remain unverified.

## Owner decisions and metadata correction

The owner approved Plan for 15–16 December and Build for 17–21 December 2026 on 15 December. Test, Review, Document, Ship and Automate stay on 22, 23, 24, 25 and 26 December respectively. Internal submission stays 27 December, and the expected 28 December competition deadline remains unverified. All exit criteria, engineering quality, privacy safeguards, evidence integrity and frozen MVP criteria still govern. Build requires separate explicit authorization.

The owner confirmed that Session 008 used GPT-6.2 Sol at Medium effort. Both records now label these as participant-reported, retain the historical recommendation separately and leave actual selection rationale unrecorded. Session 008 execution and results are preserved.

## Commands and static verification

| Command or check | Observed outcome |
|---|---|
| `Get-Location`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD`, `git rev-parse refs/remotes/origin/main`, `git branch -vv` | Verified root, `main`, configured remote and matching local branch/tracking refs at the approved SHA. |
| `git cat-file -t d531ade65a83c657c426ddf6aea12a50b24baff9`, `git merge-base --is-ancestor d531ade65a83c657c426ddf6aea12a50b24baff9 HEAD` | Type `commit`. Ancestry check exited 0. |
| `git status --short --branch --untracked-files=all`, `git diff --no-ext-diff --name-status`, `git diff --cached --no-ext-diff --name-status` | Initial tree and index clean. Final status has nine tracked Markdown modifications, three untracked Markdown additions and no staged changes. |
| `rg --files --hidden -g '!.git' -g '*.md' -g '!node_modules'`, `rg --files --hidden -g AGENTS.md -g '!.git'`, `Get-Content -Raw -Encoding utf8 -LiteralPath $file` | Located the requested docs and applicable root instructions and read the sources above. |
| `git --no-pager diff --no-ext-diff`, `git diff --stat`, `git diff --numstat`, `git diff --check`, `git ls-files --eol` (scoped to tracked files under review) | Reviewed the tracked diff. Whitespace check passed with exit 0. Git reported existing LF working-copy line endings for Stage 01 closure and Session 008 that a future Git checkout may convert to CRLF. The work preserved those files' current line-ending style. |
| `git diff --exit-code -- docs/01-understand/mvp-requirements.md docs/01-understand/consent-methodology.md`, plus `git show HEAD:<path>` via the checker | Exit 0, no diff. Both files matched their baseline blobs after line-ending normalization. |
| `rg -n '^## \|^\\| MVP-\|^\\| (Baseline\|Post-choice\|Total)' docs/02-plan` and `rg -n 'allowlist\|incomplete\|worker\|permission\|outbound\|scope\|standalone\|fixture' docs/02-plan/product-requirements.md docs/02-plan/ux-wireframes.md` | Inspected the plan headings, coverage, status wording and expected fixture data. |
| `Get-Command python -ErrorAction SilentlyContinue \| Select-Object -ExpandProperty Source` and PowerShell here-string piped to `python -` | Located installed Python. The inline static checker used `git diff --name-only`, `git ls-files --others --exclude-standard`, `git diff --cached --name-only`, `git rev-parse HEAD`, `git show HEAD:<path>` and `git ls-files -- "*.md"`. The first run found a checker error in the matrix column-count assertion. The corrected check passed all ten exact IDs in the matrix and UX, 18 wireframes with their eight annotations, expected phase/total counts and timing labels, schedule and metadata fields, Markdown whitespace/fences and 145 local links and anchors across 26 Markdown files. |
| `git --no-pager diff --no-index --check -- NUL <new-file>` and `git --no-pager diff --no-index --numstat -- NUL <new-file>` | Checked each of the three new files explicitly. Each command returned 1 for the addition. The check emitted only LF-to-CRLF notices and no whitespace defects. Numstat counted 139, 447 and 64 added lines for the PRD, wireframes and this record respectively. The checker also read all three files directly and passed their whitespace and fence checks. |

Content review confirmed that the planned flows preserve the two-pair protocol, distinguish expected results from measurements, hold the frozen boundary, expose incomplete and limited coverage, and retain standalone receipts when comparison fails. The product scope and authoritative acceptance checks remain the ones approved at Stage 01. No unrelated changes were present at preflight or appeared in the final diff.

## Limitations and human review

The documentation proposes behavior. No application code, dependency changes, runtime tests, measured fixture results, accessibility validation or new user research were part of this work. Official contest eligibility, submission and cutoff remain open. The fixture timing, attribution, permissions, worker recovery, privacy properties, local storage and receipt validation need later architecture decisions and runtime checks. At planning handoff, owner review of the 02A artifacts was pending. Stage 02 remains in progress.

Next proposed package is **02B — Architecture and Privacy Design** after separate explicit owner authorization, followed by **02C — Testing and Implementation Strategy** and **02D — Plan Review and Closure**.

## Finalization continuation — 15 December 2026

- **Review and approval:** The owner reported an independent ChatGPT review of the read-only handoff export (139-line PRD, 447-line UX, 64-line evidence record and 215-line tracked diff). It found no blocking defect and identified F-01 through F-03. The reviewer inspected the export and diff without running the local Git or Python checks. This was a documentation artifact review. Runtime, security and accessibility validation remain outstanding.
- **Owner authorization:** On 15 December 2026 the owner explicitly approved 02A, findings F-01 through F-03 and corresponding records, one documentation commit and an ordinary push to GitHub main after successful checks. Stage 02 remains in progress. 02B requires separate explicit authorization, 02C and 02D are pending, and Stage 03 is unauthorized.
- **Continuation settings:** Recommended GPT-6.2 Sol and Medium. Actual model and reasoning effort are unrecorded and pending participant confirmation. Actual model selection rationale was not recorded. The participant confirmation above applies to the original planning execution.
- **Finalization files:** Updated project instructions, README, roadmap, decisions, progress, the PRD and wireframe approval status, evidence index, model log and this session record. Created the verbatim prompt evidence file. The reviewed Stage 01 closure reconciliation and Session 008 metadata correction remain intact.
- **Capabilities used:** Local Git, PowerShell, ripgrep, Python checks and documentation editing. The GitHub connector resolved the live branch SHA. Codex desktop conversation read retrieved only the original prompt for preservation. The prior review export stayed outside the repository.

| Finding | Disposition |
|---|---|
| F-01 | Recorded original GPT-6.2 Sol and Medium as participant-confirmed on 15 December 2026, and kept the original proposed rationale and unrecorded actual rationale separate. |
| F-02 | Removed current roadmap wording that implied optional Stage 03 features. The frozen MVP retains local receipt save/delete and standalone fallback. Broader history, scoring, PDF and other features beyond the freeze remain outside the current implementation scope. |
| F-03 | Preserved the original owner prompt verbatim, including the original Markdown escaping, in [prompt evidence](../prompts/009-plan-product-ux.md). Source is the original user message in this Codex thread, retrieved through the desktop conversation reader. Reviewed it for sensitive data before preservation. |

### Continuation verification

- Local preflight used `Get-Location`, `git rev-parse --show-toplevel`, `git branch --show-current`, `git remote -v`, `git rev-parse HEAD refs/remotes/origin/main`, `git --no-optional-locks status --short --branch --untracked-files=all` and `git diff --cached --name-status`. Local HEAD and tracking ref matched the approved starting SHA. The nine tracked modifications and three untracked additions matched the review export byte-for-byte, and the index was empty.
- `git ls-remote origin refs/heads/main` failed in the default sandbox with `getaddrinfo() thread failed to start`. GitHub connector branch search found `main`, and the connector commit lookup using ref `main` confirmed the live baseline SHA `d531ade65a83c657c426ddf6aea12a50b24baff9`.
- The first attempt to run the combined editing command failed at the Windows sandbox launcher. A smaller PowerShell/Python edit and separate prompt patch completed the intended edits.
- `git status --short --branch --untracked-files=all`, `git diff --name-status`, `git diff --stat`, `git diff --check`, `git diff --cached --name-status` and the scoped `git diff --exit-code` for the frozen MVP and consent protocol confirmed documentation-only scope, clean whitespace and unchanged frozen files. `git --no-pager diff --no-index --check -- NUL <new-file>` checked each new Markdown file. The no-index checks returned 1 for additions, with line-ending notices and no reported whitespace defects.
- The inline Python static check compared the PRD and wireframes to the reviewed export, verified all ten IDs, 18 wireframes and the expected oracle, checked governing files and preserved historical diffs, and resolved 152 local links/anchors across 27 Markdown files. It checked Markdown fences, whitespace, the exact transcript checksum, owner and model records, schedule and authorization gates. Git's LF-to-CRLF notices applied to the reviewed LF files and new Markdown files. The line-ending-insensitive diff showed no unrelated changes.
- The initial protected-index staging request was denied by automatic review because it referenced the earlier read-only handoff. A later request pointed to the current user-supplied attachment and its explicit staging and publication authorization. The exact-path `git add -- <13 authorized Markdown paths>` succeeded. `git diff --cached --name-status`, `git diff --cached --stat`, `git diff --cached --check`, `git --no-pager diff --cached`, scoped frozen-file diffs and `git --no-optional-locks status --short --branch --untracked-files=all` confirmed the staged allowlist, clean whitespace, and the frozen files absent from the diff. The static checker also passed against the staged set.

**Publication gate.** Authorized for one documentation commit on `main` and a normal push to `origin/main` after verification. Actual Git publication is pending at the time of this evidence record. The execution report will carry the resulting SHA and remote result.

**Next pending package.** `010-plan-architecture-privacy` requires separate explicit owner authorization.
