# Session 111 · Bounded controller review

26 December 2026 · Conditional pass recommendation for independent review only. Stage 05 stays open. D110-01 through D110-06 leave 10/10 and unconditional Build and Test closure attached to UI-FIX-01. D108-X02 observation limits still apply. No new native privacy conclusion.

## 110-F01 · Medium · Correction proposed

Before editing production, the Session 110 probe reproduced stale A after idle and finalized B. The historical controller checked epoch alone at lines 29–35, enabled actions by presence at 54–56, installed unbound responses at 71–77 and reused current bytes at 125–140. Polling at 149–154 could skip loading B. This is a receipt presentation and action defect. No evidence of capture corruption or a validation bypass.

Only extension/controlled.mjs changes for F01. A finalized epoch/run owns the displayed object. The canonical payload must match both the requested run and worker JSON. A changed owner, nonfinal state or lost status clears the mount and current controls. A second status sample guards delayed loads. Poll and action revisions retire older reads. A concurrent status check can detect replacement without continually restarting an unchanged slow load. Explicit comparison slots retain their own snapshots. Import and pair checks are unchanged.

**Action boundary.** The worker checks epoch, run and finalized state and synchronously returns the requested session's JSON in controlled-controller.mjs lines 358–373 and receipt-commands.mjs. Export and selection take their snapshot at that c-receipt operation. They synchronously consume the exact matching canonical bytes only while the same local object remains current. A newer observed identity invalidates even an in-flight response. A peer discard ordered after the worker snapshot cannot revoke an already authorized snapshot in transit. No cross-tab lock or instantaneous UI synchronization is claimed. A stale click after completed discard fails and refreshes without redirecting intent to B.

Save passes the captured identity and ticket to c-save. Worker admission rechecks both and consumes the operation before asynchronous persistence. A previously admitted Save may finish for A. Its result cannot mark B saved. The controller checks object identity around a status refresh before reporting success. No new worker command, permission, dependency, persistent identifier, schema, capture, storage, networking or aggregation change.

## 110-F02 · Low · Correction proposed

In extension/popup.html line 55 the pending qualification sentence and adjacent guidance become “Controlled comparison requires matched fresh normal profiles and the fixed demonstration fixture. Use the separate controller for manual consent choices.” In extension/core/popup-receipt.mjs line 50 “comparison unavailable” becomes “Requires pair validation.” The rendered oracle rejection is asserted alongside that guidance. Existing pair validation, rejection reasons, imported provenance and partial warnings remain in force.

## Verification and disposition

See the [execution record](../../evidence/sessions/111-controller-remediation.md). Focused controller cases passed 17/17 and integrated production passed 439/439. Candidate 0.1.0 has 36 files, no additions or deletions. SHA-256 of compact UTF-8 JSON rows sorted by POSIX path, keys path then sha256, is `8c671bdb85db250157f24325ef3468a9475ef792e1644d74681e46fbb200f646`. Proposed application SHA-256 is `d3a86babe1b3618bc29d2598afdec20a2ea50505b7bd8f9a1016f525d395273d`. Neither identity carries historical approval.

**Participant smoke pending.** Use only the approved participant-managed loopback setup with fixture.test, neutral.test and tracker.test exclusively mapped to 127.0.0.1, port 80 free and restoration arranged. Stop if unavailable. Run `node tools/fixture/run-controlled.mjs` from the root and wait for its listening cue. In a disposable signed-out normal Chrome profile load the authenticated Session 111 production-snapshot unpacked. Open the controller twice from the popup. Grant only fixture access. Confirm only true conditions. Start from A, wait 10 seconds after Ready, choose Accept manually, wait the full 10-second post-choice window and stop when enabled. Check both show Accept. Discard through B and confirm. Check A clears and disables Save, Export and both current selectors. Without reloading A, start from B with fresh-unused and unmatched conditions unchecked, choose Reject on the same schedule and finalize. Check A shows Reject and re-enables current actions. Do not compare these same-profile runs. Discard, remove access, close the disposable profile, stop the service and complete approved participant restoration. This is separate from REL-002.

## Git proposal

Keep stage/03-build and its five unpublished commits in order. Recheck remote tips before persistence. The root .gitattributes specifies exact paths. With core.autocrlf=true, LF files could otherwise return as CRLF. CRLF paths need explicit checkout endings even on hosts without conversion. Git stores normalized text and reconstructs the specified working bytes. The rule for the new attributes file pins its own LF. The vendor module and two licenses retain nested -text. Preserve the vendor NOTICE and source-only attributes as LF. Both trees have 23 LF and 13 CRLF files. LICENSE is CRLF. Isolated clean/filter output matched 38/38 on each tree. Authenticate raw bytes and repeat tests and packages in actual fresh checkouts after authorized commits.

1. Persist accepted production from the original authenticated 104-C snapshot, retaining the three specified deletions and adding root .gitattributes. Verify the historical digest before continuing.
2. Persist the 45 support paths including three evidence prerequisites and the pre-111 popup test version. Keep the tracked receipt schema. The local preimage matches its before-session hash.
3. Persist decisions and sanitized engineering evidence through Session 110. Separate earlier versions of shared records by hunk. Resolve local links and omit private dependencies before publication.
4. Persist only the three corrected production paths, two test changes, Session 111 decision and status updates, findings and reviewed sanitized evidence. Verify the new digest separately.

Keep all originals local. Hold the 11 feasibility paths and exclude the 2,207 other historical evidence paths by default. Exclude generated snapshots, packages, local inventories, historical patches and raw logs. Use selected sanitized summaries only after redaction and link review. No staging or publication approval. Independent ChatGPT review, owner disposition, separately authorized Git persistence, fresh checkout proof, publication, Build-to-main PR review and formal Review closure remain outstanding. REL-001 repeat and REL-002 remain Ship gates.

## Session 112 owner disposition — 26 December 2026

D111-01 through D111-06 supersede the pending owner decisions above. The corrected candidate and package are designated for review. F02 closed. F01 accepted offline within the action boundary above, pending native evidence. The owner approved the root attributes with actual committed checkout verification required before publication. See the [checkpoint](112-native-smoke-readiness.md).

## Session 113 disposition — 26 December 2026

D112-01 through D112-06 supersede earlier pending statements. Owner accepted participant smoke and closed 110-F01. 110-F02 remains closed. Same-profile smoke excluded pair confirmation and comparison by design. Prior comparison acceptance stands. See [reconciliation](113-git-reconciliation.md) for 112-F01.
