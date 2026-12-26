# Session 112 · 26 December 2026

[Request summary](../prompts/112-native-smoke-readiness.md) · [Procedure and scopes](../../docs/05-review/112-native-smoke-readiness.md)

Owner supplied D111-01 through D111-06. Codex persisted them first. Independent ChatGPT verification of Session 111 is owner-reported and accepted within limits. No independent execution log recreated. Actual model and effective reasoning effort each Unrecorded — verify. Local PowerShell, Python, Node, read-only Git and GitHub branch-tip query. No Codex browser execution.

## Authentication and verification

Codex ran python evidence/session-112-review/check.py from the project root. The local pre.json contains the complete preflight fingerprints. Sorted POSIX paths, compact UTF-8 JSON with path then sha256. Both 36-file inventories matched their approved digests. Working extension matched corrected 0.1.0. Only controlled.mjs, core/popup-receipt.mjs and popup.html differed. Both copies per candidate passed CRC and all payload hashes including LICENSE. Root attributes matched the archived proposal and recorded filter hash.

| Identity | SHA-256 |
|---|---|
| Historical production | 10c5a51dfa307dd6ad3d693bada815e379146284c56de5d00571dfb98c9023c5 |
| Historical application | 3fb8553d3450fb65d14bff3a43499c30844f6017d27df80b5e3732fc9e6603ae |
| Corrected production | 8c671bdb85db250157f24325ef3468a9475ef792e1644d74681e46fbb200f646 |
| Corrected application | d3a86babe1b3618bc29d2598afdec20a2ea50505b7bd8f9a1016f525d395273d |
| Session 111 archive, CRC passed | 981b0a0cc5776f27ff58031baf6ac14a6242cfac48ba4ace2d00a5529f996b0e |
| Root attributes | 909dcaf563868f19e92c201b47d65863d878ba0ad5db5138cf951977e86025b2 |

## Participant checkpoint

The participant reported the port 80 check passed. Hostname resolution threw SocketException “No such host is known.” No fixture start, configuration change or browser interaction. Chrome version unavailable. Extension manifest 0.1.0 only. No screenshots, receipt IDs, grants or export. Session 104-C restoration recorded all three temporary aliases removed. Session 108 production cleanup later verified restored original hosts bytes. Codex matched the 108-C setup and restoration scripts to their prior manifest without executing either. The one-host N procedure cannot support this fixture. No new mapping or change of settings. The prior campaign authorization was bounded. See the local environment checkpoint for the exact participant procedure pending owner confirmation.

| Expected native observation | Result | Observed |
|---|---|---|
| Authenticated corrected extension loaded | Pass | Continuation, participant confirmed Chrome 159.0.8154.113 and enabled 0.1.0 with no errors |
| Two controllers opened | Pass | Participant confirmed A and B open, both showing Prepare a run and Grant fixture permissions, no finalized receipts or errors |
| Both show finalized Accept 2/3 | Pass | Participant reported matching choice, counts and timing in A and B, all four actions enabled |
| Peer discard clears A | Pass | Participant discarded in B. Both cleared Accept without reload and the fixture tab closed. |
| Save, Export and both selectors unavailable | Pass | Participant confirmed all four disabled and Start enabled in both controllers. |
| Replacement Reject 2/2 without reload | Pass | Participant reported automatic replacement in A, matching timing and 2/2 in both, no former Accept receipt. |
| Export contains replacement | Pass | Participant verified controlled v2, run present, Reject 2/2 and timing matching the displayed replacement. |
| Selection uses replacement | Pass | Participant confirmed Local · reject, 2/2 and matching timings in the first slot. Second slot empty. |
| Final discard clears both | Pass | Participant confirmed both cleared without reload, all four actions disabled and Start enabled in both. |
| Approved cleanup completed | Pass | Participant reported permission removal, export deletion, browser closure, fixture shutdown and guarded hosts restoration. |
| Same-profile runs kept ineligible | Not executed | No comparison result or pair confirmation was reported. The runs are ineligible and must not be represented as a comparison. |

No production defect inferred. Post-smoke authentication remains pending. An administrative recheck cannot substitute for it. F01 remains open for native evidence and owner disposition. F02 closed by D111-03. Historical 10/10, unconditional Build and Test closure, layered AC10 with D108-X02 limitations and separate Ship REL-002 remain unchanged.

## Git and offline checks

Codex checked git rev-parse --show-toplevel HEAD, git branch --show-current, git --no-optional-locks status --porcelain=v1 -z -uall and git --no-optional-locks diff --cached --name-status. Stage branch stage/03-build at 756ec054cbda3dd5cc553b9970ca341582f3a9fb. First status after recording approvals and before new files had 22 modified, 6 deleted, 2,342 untracked and nothing staged. The first git ls-remote --heads origin refs/heads/main refs/heads/stage/03-build failed in sandbox DNS. Authorized read-only retry returned main c783e31ecc11bae43dce9ffcb1b8da90e4ba7774 and Build 3606eefe3c9a340bf5a2cc59d585e77476a99c69. git rev-list --left-right --count returned 0/15 main to Build and 0/5 Build to HEAD. git --no-optional-locks diff --check exited 0 for tracked changes.

Node v22.23.4 ran node --test tests/unit/controller-current.test.mjs with 17 passes, zero failures, skips or cancellations. Python 3.12.6 ran the local plan.py and repeated those 17 passes in a temporary 201-file projected tree without Git checkout or staging. All Session 111 subset inputs included. No full rerun. The planner needs the original repository and private local preimages. Its first incomplete draft lacked the new records. A first object count included path labels by mistake. Rechecking with git rev-list --objects --no-object-names and git cat-file --batch-check confirmed 77 blobs and five commits.

Bounded pattern screening covered those blobs, commit objects and proposed final files for selected key formats, user directories and credential-shaped URLs. Two historical and two final test files matched synthetic rejection inputs in capture-core and receipt-v2-popup. An initially case-insensitive key-prefix check flagged lowercase vendor text. Corrected case matching removed that false positive. No unexplained match under these checks. No comprehensive sensitive-data clearance. Independent history review and actual fresh checkout verification remain required. No production edits, staging, commits, branch changes, push, merge, release or stage transition.

Administrative recheck after the participant stop repeated check.py against pre.json, exit 0. Candidate and working bytes, both historical and corrected package pairs, Session 111 archive and approved attributes remained unchanged. No post-native result claimed.

## Continuation after the DNS checkpoint

Owner authorized one participant-managed reuse of the unchanged 108-C setup and guarded restoration. Codex repeated check.py successfully and verified both script SHA-256 values against the original manifest values. Participant preflight pending. The earlier review ZIP preserves the prior checkpoint.

Participant reported running 108-C setup once and retaining the fresh backup directory. READY reported verified backup and mapping, DNS flush, all three exclusive loopback resolutions and port 80 free. Original SHA-256 3c2d09ee4b3d7e77a7a55d02c3db981a30aab294117bf408068b87ff5d59a7b5 and mapped SHA-256 f2679d22eab243c87385254855e969f003119d421a5e7e9d939342090d2a4d01. Participant then checked both script hashes (match) and observed one port 80 listener. Ownership unknown. Pause before browser action or additional startup. Temporary mapping applied, guarded restoration outstanding. No backup path retained in this record.

Participant confirmed the controlled fixture was already running in another PowerShell window with the exact expected loopback port 80 listening message. This accounts for the listener by participant report. No independent process inspection. Codex repeated check.py successfully before Chrome loading. Browser evidence and guarded restoration remain pending.

Checkpoint 3. Participant confirmed loading PrivacyReceipt 0.1.0 in a new disposable signed-out normal Chrome 159.0.8154.113 profile, enabled with no errors. Candidate path supplied in the checkpoint and authenticated by Codex before loading. Browser observations are participant-reported. Two-controller verification pending.

Checkpoint 4. Participant confirmed two clean controller views. Fixture permission grant and runs pending.

Checkpoint 5. Participant reported permission granted only for the three expected synthetic hosts, Start controlled run enabled in A and B, no errors. Initial Accept run pending.

Checkpoint 6, Scenario A. Participant reported both controllers showing the same finalized Accept observation (A1), baseline 2 and post-choice 3 with matching timings. Save, Export and both current selectors enabled in both. No errors or reloads. A1 is a local evidence label. Peer discard pending.

Checkpoint 7, Scenario B. Participant discarded A1 through B. The owned fixture tab closed and A and B cleared the Accept receipt without reload. All four current actions disabled and Start enabled in both. Replacement Reject pending.

Checkpoint 8, Scenario C. Participant reported A displayed replacement Reject (R2) without reload. Both controllers showed baseline 2 and post-choice 2, matching timings, no old Accept and all four actions enabled. R2 is a local evidence label. Export and selection pending.

Checkpoint 9, Scenario C. Participant confirmed successful export and local inspection. Replacement R2 matched by choice, phase counts and timing. No raw identifier or file collected by Codex. Selection and cleanup pending.

Checkpoint 10, Scenario C. Participant reported matching replacement selection with no old Accept receipt or errors. Final discard and cleanup pending.

Checkpoint 11, Scenario D. Participant reported fixture tab closed, both current receipts cleared and no errors. The independently selected Local Reject snapshot remained in the first slot as expected. Permission removal and environmental cleanup pending.

Checkpoint 12, Scenario D. Participant confirmed successful fixture permission removal, Start disabled in both controllers and no errors. Export, app-held records, disposable browser closure, fixture shutdown and guarded hosts restoration remain to be confirmed.

Checkpoint 13, Scenario D. Participant confirmed no saved smoke receipts, temporary export deleted, unpacked extension removed and disposable Chrome profile closed without errors. Both PowerShell windows remained open. Fixture shutdown, listener checks and guarded restoration pending.

Checkpoint 14, Scenario D. Participant reported fixture stopped without errors, system and TCP listener counts both zero for port 80, original elevated PowerShell window open and backup variable intact. Guarded restoration pending.

Checkpoint 15. Participant reported original hosts bytes restored, DNS flushed, temporary mappings absent, port 80 free, original SHA-256 matched, backup preserved and no errors. Restoration is participant-reported, not independently observed.

Post-smoke Codex verification. python evidence/session-112-review/check.py exited 0 and matched pre-smoke inventory, both historical and corrected packages, review archive and attributes. node --test tests/unit/controller-current.test.mjs exited 0 with 17 passed, zero failures, skips or cancellations. HEAD remained 756ec054cbda3dd5cc553b9970ca341582f3a9fb, index empty. No production modification.

Recommendation: 110-F01 native smoke passed within the participant-reported observation boundary. Refer the finding to independent review and owner disposition. No automatic closure. F02 remains closed by D111-03. Stage 05 remains open. No actual receipt identifiers or screenshots retained. Local labels A1 and R2 distinguish observations by choice, counts and timing, not independently captured identifiers.

Publication inventory limitation discovered after smoke. The prior progress record was rewritten through text mode during continuation, changing its line endings. The local planner cannot reproduce the recorded pre-111 progress SHA-256, so the prior inventory and its progress hashes are stale. No production bytes affected. Recover an authenticated historical progress preimage and regenerate the full inventory before Git persistence. The 201-path proposal and scoped counts remain provisional. Earlier successful projected-tree run applies only to the earlier checkpoint.
