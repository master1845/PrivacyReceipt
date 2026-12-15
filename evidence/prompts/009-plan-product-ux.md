# Session 009 — Original planning prompt

Source: original participant message in the Session 009 Codex conversation, retrieved verbatim during finalization. The fenced block preserves the source text, including literal Markdown escapes.

````text
\# PrivacyReceipt — Stage 02A: Product Requirements and UX Planning\
\
\## 1. Session context\
\
\- Project: PrivacyReceipt\
\- Competition: GeeksforGeeks Build with Codex One-Month Challenge\
\- Workshop date: November 28, 2026\
\- Session ID: \`009-plan-product-ux\`\
\- Lifecycle stage: 02 — Plan\
\- Work package: 02A — Product Requirements and UX\
\- Workspace: \`E:\privacyreceipt\PrivacyReceipt\`\
\- Repository: \`https\://github.com/master1845/PrivacyReceipt\`\
\- Approved baseline commit: \`d531ade65a83c657c426ddf6aea12a50b24baff9\`\
\- Recommended model: GPT-6.2 Sol\
\- Recommended reasoning effort: Medium\
\
Stage 00 Foundation and Stage 01 Understand have been completed, owner-approved, committed, pushed, and independently verified.\
\
The project owner has explicitly authorized Stage 02 Plan. This session is restricted to work package 02A.\
\
\## 2. Authorization and strict boundaries\
\
You are authorized to:\
\
\- Inspect the repository and existing project documentation.\
\- Create Stage 02A product requirements and UX planning documents.\
\- Update relevant planning, progress, decision, and evidence documentation.\
\- Record the approved schedule acceleration.\
\- Correct the historical Session 008 model and reasoning-effort metadata.\
\- Perform documentation-only consistency and traceability checks.\
\
You are NOT authorized to:\
\
\- Begin Stage 03 Build.\
\- Write or modify application implementation code.\
\- Create implementation scaffolding.\
\- Install or modify dependencies.\
\- Implement browser extension functionality.\
\- Execute application runtime tests.\
\- Change the frozen MVP scope or acceptance criteria.\
\- Introduce unapproved features.\
\- Commit or push changes.\
\- Begin work package 02B automatically.\
\- Fabricate evidence, test results, user feedback, model usage, or verification outcomes.\
\
Stop after completing Stage 02A and provide a detailed report for human review.\
\
\## 3. Repository preflight verification\
\
Before making any changes:\
\
1\. Verify the current working directory and repository root.\
2\. Verify the active Git branch.\
3\. Verify the configured Git remote.\
4\. Verify the current HEAD commit.\
5\. Inspect the working tree and staging area.\
6\. Confirm that the approved baseline commit is present and that the repository state is consistent with the expected starting point.\
7\. Identify any existing uncommitted or staged changes.\
\
Do not overwrite, revert, discard, stash, or otherwise interfere with unrelated changes.\
\
If the repository state differs materially from the approved baseline or contains conflicting changes, report the discrepancy and stop before editing.\
\
Read and follow the applicable AGENTS.md instructions.\
\
\## 4. Required context review\
\
Read the following repository documents before planning:\
\
\- \`AGENTS.md\`\
\- \`PROJECT_PLAN.md\`\
\- \`docs/00-master-plan.md\`\
\- \`PROGRESS.md\`\
\- \`DECISIONS.md\`\
\- \`CONTEST_REQUIREMENTS.md\`\
\- \`docs/01-understand/discovery.md\`\
\- \`docs/01-understand/technical-feasibility.md\`\
\- \`docs/01-understand/consent-methodology.md\`\
\- \`docs/01-understand/mvp-requirements.md\`\
\- \`docs/01-understand/closure.md\`\
\- \`evidence/evidence-pack.md\`\
\- \`evidence/model-usage.md\`\
\
Locate and read the existing Session 008 evidence record.\
\
Treat PROJECT_PLAN.md as historical context where applicable. Follow the current authoritative roadmap, approved decisions, frozen MVP requirements, and Stage 01 closure.\
\
If documentation conflicts exist, identify them explicitly rather than silently resolving substantive differences.\
\
Do not treat assumptions, proposed designs, feasibility assessments, or expected fixture results as verified implementation behavior.\
\
\## 5. Record the approved schedule acceleration\
\
The project owner explicitly approved the following schedule change on December 15, 2026:\
\
\| Stage | Approved schedule |\
\|---|---|\
\| Stage 02 — Plan | December 15–16, 2026 |\
\| Stage 03 — Build | December 17–21, 2026 |\
\
This approval supersedes the previously published dates for these two stages.\
\
All subsequent stage dates remain unchanged:\
\
\- Stage 04 Test: December 22\
\- Stage 05 Review: December 23\
\- Stage 06 Document: December 24\
\- Stage 07 Ship: December 25\
\- Stage 08 Automate: December 26\
\- Internal submission target: December 27\
\- Expected competition deadline: December 28, subject to official verification\
\
Record the approval in:\
\
\- \`docs/00-master-plan.md\`\
\- \`DECISIONS.md\`\
\- \`PROGRESS.md\`\
\- Relevant Session 009 evidence documentation\
\
Use the repository's existing decision-record conventions.\
\
Conditions of approval:\
\
\- All existing stage exit criteria remain mandatory.\
\- Stage 03 Build requires separate explicit owner authorization.\
\- Schedule approval is not Build authorization.\
\- The schedule must not override engineering quality, privacy safeguards, or evidence integrity.\
\- Frozen MVP scope and acceptance criteria remain unchanged.\
\- Preserve historical decisions and records.\
\- Do not rewrite Git history.\
\- Do not represent the expected competition deadline as officially verified.\
\
\## 6. Preserve the frozen MVP scope\
\
PrivacyReceipt is a Chrome Manifest V3 extension intended to help users understand observable network-request behavior associated with a browsing session and, under controlled conditions, compare Accept and Reject consent choices.\
\
Preserve the approved Stage 01 scope, including:\
\
\- Explicit user-initiated Start and Stop.\
\- Capture restricted to the selected tab.\
\- First-party and third-party registrable-domain classification.\
\- Local privacy-preserving receipts.\
\- Synthetic fixture-based tracker classification with explicit provenance.\
\- Controlled manual Accept versus Reject comparison.\
\- Fresh normal Chrome profiles for controlled comparison.\
\- Sanitized JSON export and import.\
\- Transparent coverage and methodology limitations.\
\- Local receipt deletion.\
\- Deterministic synthetic fixture verification.\
\- Standalone receipt fallback when comparison cannot be supported reliably.\
\
Explicitly exclude:\
\
\- Cookie-content inspection.\
\- Request or response body collection.\
\- Raw URL retention.\
\- Header or credential collection.\
\- Automated consent interaction.\
\- Tracker relationship graphs.\
\- Incognito support.\
\- Cloud services or synchronization.\
\- Unverified external tracker datasets.\
\- Claims of comprehensive tracking detection.\
\- Claims of legal compliance or violations based solely on observed requests.\
\
Do not expand the MVP to improve perceived competition appeal.\
\
All ten approved MVP requirement IDs and their exact acceptance criteria must remain authoritative.\
\
\## 7. Create the Product Requirements Document\
\
Create:\
\
\`docs/02-plan/product-requirements.md\`\
\
The document must include the following sections.\
\
\### 7.1 Product overview\
\
Define:\
\
\- Product purpose.\
\- Problem being addressed.\
\- Intended users.\
\- Proposed value proposition.\
\- Product boundaries.\
\- Core assumptions.\
\- Success criteria.\
\- Explicit non-goals.\
\
Use Stage 01 discovery findings accurately.\
\
Distinguish between observed evidence, participant-reported information, unvalidated demand, and product hypotheses.\
\
Do not claim that market demand, usability, product uniqueness, or willingness to adopt has been validated.\
\
\### 7.2 User personas and use cases\
\
Describe the primary intended users identified during Stage 01, including manual Chrome QA testers and web developers.\
\
Define practical use cases for:\
\
\- Inspecting observable network-request activity.\
\- Producing a standalone privacy receipt.\
\- Running a controlled consent comparison.\
\- Transferring sanitized receipts between profiles.\
\- Understanding incomplete or invalid results.\
\- Deleting locally saved receipts.\
\
Personas must be clearly identified as planning constructs rather than verified research participants.\
\
\### 7.3 Functional requirements and traceability\
\
Create a traceability matrix covering all ten approved MVP requirement IDs.\
\
For each requirement include:\
\
\- Exact existing requirement ID.\
\- Requirement summary.\
\- Associated user journey.\
\- Associated UI surface.\
\- Relevant acceptance criteria.\
\- Expected user-visible behavior.\
\- Failure or limitation behavior.\
\- Planned verification approach.\
\- Unresolved architecture dependencies, where applicable.\
\
Do not invent replacement acceptance criteria or weaken the existing criteria.\
\
Ensure coverage of:\
\
1\. Explicit capture boundaries and idempotent Stop.\
2\. Selected-tab isolation and attribution.\
3\. Domain relationship and synthetic tracker classification.\
4\. Service worker interruption and capture-state integrity.\
5\. Permission denial and revocation.\
6\. Deterministic controlled fixture behavior.\
7\. Receipt presentation and limitations.\
8\. Sanitized JSON export and import.\
9\. Comparison eligibility and invalid-comparison handling.\
10\. Data minimization, local processing, and deletion.\
\
Use the exact requirement identifiers from the repository.\
\
\### 7.4 Standalone receipt user journey\
\
Document the complete proposed journey:\
\
1\. Open PrivacyReceipt.\
2\. Review capture scope and limitations.\
3\. Review or grant necessary permissions.\
4\. Explicitly start capture for the selected tab.\
5\. Observe capture status.\
6\. Explicitly stop capture.\
7\. View the resulting receipt.\
8\. Understand completeness, coverage, and classification.\
9\. Optionally save or export the receipt.\
10\. Delete a saved receipt when desired.\
\
Include permission denial, unexpected navigation, tab closure, interrupted capture, empty results, and incomplete results.\
\
\### 7.5 Controlled consent comparison journey\
\
Preserve the approved consent methodology exactly.\
\
The proposed UX must support:\
\
\- Separate fresh normal Chrome profiles for each comparison arm.\
\- Matched environment and fixture conditions.\
\- Explicit permission-scope verification.\
\- Capture starting before fixture navigation.\
\- Baseline and post-choice observation phases.\
\- Manual Accept or Reject interaction.\
\- Approved timing windows and tolerances.\
\- Explicit receipt export and import between profiles.\
\- Validation before presenting a comparison.\
\- Separate baseline and post-choice results.\
\- Clearly identified operator-confirmed versus directly observed conditions.\
\
Preserve the existing timing protocol, including the approved 10-second observation windows and applicable one-second tolerances.\
\
Do not imply that imported receipts prove profile freshness or independently verify operator-confirmed conditions.\
\
Document the two-pair verification protocol with reversed choice order across four fresh profiles.\
\
Do not introduce automatic consent interaction.\
\
\### 7.6 Capture state model\
\
Define the proposed user-visible states and transitions for:\
\
\- Idle.\
\- Permission preflight.\
\- Ready to capture.\
\- Active capture.\
\- Baseline observation.\
\- Post-choice observation.\
\- Stopping or finalizing.\
\- Complete.\
\- Incomplete.\
\- Error.\
\
Identify:\
\
\- Permitted user actions.\
\- Disabled actions.\
\- Transition triggers.\
\- Expected feedback.\
\- Failure behavior.\
\- Architecture dependencies.\
\
Account for repeated Start or Stop actions, permission revocation, unexpected navigation, tab closure, worker interruption, and uncertain capture continuity.\
\
This is a proposed product-level state model, not a finalized implementation state machine.\
\
\### 7.7 Receipt state model\
\
Define proposed behavior for:\
\
\- Complete receipts.\
\- Empty receipts.\
\- Incomplete receipts.\
\- Imported receipts.\
\- Locally saved receipts.\
\- Deleted receipts.\
\- Invalid import attempts.\
\
Treat imported, saved, and completeness properties as separate dimensions where appropriate.\
\
An empty receipt must never imply that no tracking occurred.\
\
An incomplete receipt must not silently become eligible for a valid comparison.\
\
\### 7.8 Comparison state model\
\
Define:\
\
\- No receipt selected.\
\- Awaiting second receipt.\
\- Validating receipts.\
\- Eligible comparison.\
\- Ineligible comparison.\
\- Validation error.\
\
Include explicit rejection or ineligibility reasons for:\
\
\- Same consent choice.\
\- Duplicate receipts.\
\- Incomplete capture.\
\- Unconfirmed required conditions.\
\- Mismatched permission scopes.\
\- Mismatched fixture revisions.\
\- Mismatched timing conditions.\
\- Invalid baseline conditions.\
\- Other incompatibilities specified by the frozen requirements.\
\
When comparison is invalid, retain access to individual valid receipts and provide understandable reasons without presenting a misleading difference.\
\
\### 7.9 Privacy and trust requirements\
\
Specify user-visible behavior for:\
\
\- Explicit capture consent.\
\- Permission explanations.\
\- Capture scope.\
\- Local-only processing.\
\- Data minimization.\
\- Classification provenance.\
\- Receipt export.\
\- Receipt import.\
\- Receipt deletion.\
\- Coverage limitations.\
\- Incomplete capture warnings.\
\
Do not promise privacy guarantees that have not been implemented and verified.\
\
The product must distinguish observable network-request attempts from confirmed delivery, data collection, tracking activity, or legal violations.\
\
\### 7.10 Accessibility and usability requirements\
\
Define proposed requirements for:\
\
\- Keyboard navigation.\
\- Visible focus indicators.\
\- Meaningful control labels.\
\- Screen-reader-compatible status messages.\
\- Readable text.\
\- Adequate contrast.\
\- Status indicators that do not rely solely on color.\
\- Understandable errors.\
\- Clear destructive-action confirmation.\
\- Accessible receipt and comparison tables.\
\
These are planned requirements, not verified accessibility results.\
\
\### 7.11 Open questions and dependencies\
\
Identify unresolved issues requiring Stage 02B architecture decisions or Stage 02C testing and implementation planning.\
\
Do not prematurely finalize technical decisions outside Stage 02A authorization.\
\
\## 8. Create UX wireframes\
\
Create:\
\
\`docs/02-plan/ux-wireframes.md\`\
\
Use Markdown and readable ASCII wireframes.\
\
Do not generate application code, HTML, CSS, JavaScript, or implementation scaffolding.\
\
Create low-fidelity wireframes for:\
\
1\. Extension popup — idle state.\
2\. Permission preflight.\
3\. Permission denial or insufficient coverage.\
4\. Active standalone capture.\
5\. Controlled comparison baseline phase.\
6\. Manual consent choice and post-choice observation.\
7\. Capture finalization.\
8\. Complete receipt.\
9\. Empty receipt.\
10\. Incomplete receipt.\
11\. Saved receipt management.\
12\. JSON export.\
13\. JSON import.\
14\. Invalid import.\
15\. Comparison awaiting second receipt.\
16\. Valid Accept versus Reject comparison.\
17\. Invalid or ineligible comparison.\
18\. Receipt deletion confirmation.\
\
For every wireframe, document:\
\
\- Purpose.\
\- Primary user action.\
\- Secondary actions.\
\- Displayed information.\
\- Applicable MVP requirement IDs.\
\- Relevant state transitions.\
\- Error or limitation messaging.\
\- Accessibility considerations.\
\
Clearly distinguish compact popup interactions from any proposed larger extension-owned receipt or comparison view.\
\
Treat the larger-view approach as a UX proposal pending architecture review.\
\
\### Wireframe content requirements\
\
Receipt wireframes should show, where applicable:\
\
\- Receipt completeness.\
\- Capture mode.\
\- Observation phases.\
\- Request-attempt counts.\
\- First-party and third-party relationships.\
\- Registrable domains.\
\- Classification and provenance.\
\- Permission scope.\
\- Coverage limitations.\
\- Consent choice, when applicable.\
\- Imported or locally generated status.\
\
Do not display raw URLs, paths, queries, fragments, cookies, credentials, request bodies, response bodies, or sensitive headers.\
\
\### Illustrative comparison data\
\
Use the approved synthetic fixture oracle for illustrative comparison wireframes.\
\
Expected fixture counts:\
\
\| Observation phase | Accept | Reject |\
\|---|---:|---:|\
\| Baseline | 2 | 2 |\
\| Post-choice | 3 | 2 |\
\| Total | 5 | 4 |\
\
The expected fixture comparison includes:\
\
\- One Accept-only synthetic tracker domain.\
\- Zero Reject-only domains.\
\- Neutral third-party activity that is not classified as a tracker.\
\- Matched baseline behavior.\
\
Clearly label these numbers as expected synthetic fixture results or illustrative planning data.\
\
They are not measured results, executed tests, or evidence of implemented functionality.\
\
\### UX microcopy\
\
Propose concise and understandable wording for:\
\
\- Start capture.\
\- Stop capture.\
\- Permission explanations.\
\- Limited coverage.\
\- Capture interrupted.\
\- Empty receipt.\
\- Incomplete receipt.\
\- Invalid import.\
\- Invalid comparison.\
\- Receipt deletion.\
\- Synthetic classification provenance.\
\
Avoid misleading statements such as:\
\
\- No trackers detected, when visibility is limited.\
\- This website is safe.\
\- This website violates privacy law.\
\- All network activity was captured.\
\- Reject prevented all tracking.\
\
Use wording consistent with the approved technical and methodological limitations.\
\
\## 9. Correct historical Session 008 model metadata\
\
The project owner has confirmed that Session 008 used:\
\
\- Actual model: GPT-6.2 Sol\
\- Actual reasoning effort: Medium\
\- Provenance: Participant-reported confirmation\
\
Update the existing Session 008 evidence record and the corresponding entry in:\
\
\`evidence/model-usage.md\`\
\
Preserve all other historical facts.\
\
Do not invent the actual model-selection rationale if it was not recorded.\
\
Distinguish any previously documented recommendation from the actual participant-reported model and effort.\
\
Do not rewrite Git history or alter historical execution results.\
\
Record the correction transparently using the repository's existing evidence conventions.\
\
\## 10. Create Session 009 evidence\
\
Create:\
\
\`evidence/sessions/009-plan-product-ux.md\`\
\
Follow the existing evidence format and contest evidence conventions.\
\
Record:\
\
\- Session ID.\
\- Lifecycle stage.\
\- Work package.\
\- Date.\
\- Objective.\
\- Authorization scope.\
\- Starting repository state.\
\- Model recommendation.\
\- Actual model, if reliably known.\
\- Actual reasoning effort, if reliably known.\
\- Provenance of actual model and effort information.\
\- Model-selection rationale, distinguishing proposed rationale from actual recorded rationale.\
\- Codex capabilities genuinely used.\
\- Documents reviewed.\
\- Actions actually performed.\
\- Files actually created or modified.\
\- Important planning decisions.\
\- Owner-approved schedule change.\
\- Session 008 metadata correction.\
\- Commands actually executed.\
\- Actual verification results.\
\- Limitations and unresolved questions.\
\- Human review status.\
\- Next proposed work package.\
\
If actual model or reasoning-effort information is unavailable, mark it as unverified or pending participant confirmation.\
\
Do not infer actual model usage from the recommended configuration.\
\
Do not fabricate tool calls, screenshots, commands, execution outcomes, user research, or test evidence.\
\
\## 11. Update project tracking documentation\
\
Update relevant existing records, including:\
\
\- \`PROGRESS.md\`\
\- \`DECISIONS.md\`\
\- \`evidence/evidence-pack.md\`\
\- \`evidence/model-usage.md\`\
\- \`docs/00-master-plan.md\`\
\
Update other documentation only where necessary to reconcile the current authorization state and avoid contradictions.\
\
Record:\
\
\- Stage 02 Plan authorization.\
\- Stage 02A work performed.\
\- Approved schedule acceleration.\
\- Session 009 evidence.\
\- Session 008 metadata correction.\
\- Pending human review.\
\- Remaining Stage 02 work packages.\
\
The remaining packages are:\
\
\- 02B — Architecture and Privacy Design.\
\- 02C — Testing and Implementation Strategy.\
\- 02D — Plan Review and Closure.\
\
Do not mark Stage 02 complete.\
\
Do not mark Stage 02A owner-approved before human review.\
\
Do not mark Stage 03 authorized.\
\
Do not modify unrelated historical records.\
\
\## 12. Documentation-only verification\
\
After completing the authorized documentation changes, perform appropriate static checks.\
\
Verify:\
\
1\. All ten frozen MVP requirements are traceable.\
2\. Existing acceptance criteria remain unchanged.\
3\. Product requirements and wireframes are consistent.\
4\. Consent methodology remains consistent with Stage 01.\
5\. Synthetic fixture counts match the approved oracle.\
6\. Expected results are clearly distinguished from measured results.\
7\. No excluded feature has been introduced.\
8\. Privacy limitations are accurately represented.\
9\. Standalone receipt fallback is preserved.\
10\. Schedule changes are consistent across relevant documents.\
11\. Session 008 metadata correction is accurately recorded.\
12\. Session 009 evidence reflects actual work.\
13\. Internal documentation links and referenced paths are valid.\
14\. Markdown formatting is consistent.\
15\. No implementation code or dependency files were created or modified.\
16\. No unrelated changes were overwritten.\
17\. No premature completion or authorization claims exist.\
\
Inspect the final Git status and diff.\
\
Run \`git diff --check\` and other appropriate documentation-only checks where applicable.\
\
Ensure newly created untracked documents are reviewed explicitly, since ordinary Git diff commands may not include them.\
\
Report the exact commands executed and their actual results.\
\
Do not execute runtime tests or claim runtime verification.\
\
\## 13. Competition alignment\
\
Ensure the planning artifacts contribute meaningfully to the competition judging dimensions:\
\
\| Judging dimension | Weight |\
\|---|---:|\
\| Lifecycle Coverage and Depth | 30 |\
\| Codex Capability Use and Fit | 25 |\
\| Model and Reasoning-Effort Discipline | 20 |\
\| Working Result and Engineering Craft | 15 |\
\| Problem Worth Solving | 10 |\
\
Prioritize substantive engineering planning, traceability, appropriate Codex usage, and genuine evidence.\
\
Do not inflate evidence or create unnecessary documentation merely to appear comprehensive.\
\
Preserve the eventual submission requirements:\
\
\- Public GitHub repository.\
\- Meaningful commit history.\
\- AGENTS.md.\
\- Codex Evidence Pack.\
\- Actual model and reasoning-effort records.\
\- Live URL or runnable release.\
\
Do not claim that unverified competition rules, eligibility conditions, submission procedures, or deadlines are confirmed.\
\
\## 14. Required final execution report\
\
When Stage 02A work is complete, return a structured report containing:\
\
\### A. Session summary\
\
\- Session ID.\
\- Work package.\
\- Authorization followed.\
\- Starting branch and commit.\
\- Actual model and reasoning effort, if known.\
\- Model and effort information provenance.\
\
\### B. Repository preflight\
\
\- Repository root.\
\- Remote.\
\- Starting Git status.\
\- Baseline verification.\
\- Existing changes or discrepancies.\
\
\### C. Files created\
\
List every newly created file and its purpose.\
\
\### D. Files modified\
\
List every modified file and summarize the changes.\
\
\### E. Product requirements summary\
\
Summarize the product definition, user journeys, scope, and key requirements.\
\
\### F. UX planning summary\
\
Summarize wireframes, proposed interactions, state models, and failure handling.\
\
\### G. MVP traceability\
\
Provide a table covering all ten exact MVP requirement IDs and their corresponding planning coverage.\
\
\### H. Owner-approved schedule update\
\
Confirm where the revised dates and approval conditions were recorded.\
\
\### I. Session 008 correction\
\
Confirm which records were corrected and how provenance was preserved.\
\
\### J. Verification results\
\
List the exact checks and commands executed, with actual outcomes.\
\
\### K. Codex capability usage\
\
Describe only the capabilities genuinely used and their contribution to this session.\
\
\### L. Open questions and risks\
\
Identify unresolved issues, limitations, and dependencies for Stage 02B or Stage 02C.\
\
\### M. Final repository state\
\
Include:\
\
\- Final Git status.\
\- Changed-file summary.\
\- Diff summary.\
\- Whether any implementation files changed.\
\- Whether dependencies changed.\
\- Whether runtime tests were executed.\
\- Whether any commit or push occurred.\
\
\### N. Human approval gate\
\
State whether the authorized Stage 02A work is ready for owner review, based on actual verification outcomes.\
\
If blockers remain, identify them explicitly.\
\
Stop after this report.\
\
Do not commit.\
Do not push.\
Do not begin Stage 02B.\
Do not begin Stage 03 Build.\
\
Await explicit project owner approval.\
\
Begin with repository preflight verification.
````
