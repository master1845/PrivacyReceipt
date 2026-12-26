# Session 112 · Participant checkpoint and Git proposal

26 December 2026 · Stage 05 open. The [owner decisions](../DECISIONS.md#26-december-2026--session-112-owner-direction) accept the independent Session 111 review within its stated limits. The [execution record](../../evidence/sessions/112-native-smoke-readiness.md) separates Codex checks from participant evidence. F02 closed. Keep F01 open for native verification. A worker-authorized snapshot can survive a subsequent peer discard until a newer identity is observed. Normal polling need not update both views simultaneously.

## Participant-only procedure

The participant stopped before startup at DNS resolution. Earlier cleanup removed the temporary mapping. Reuse of the exact 108-C setup and guarded restoration requires owner confirmation for the elevated write. See ENVIRONMENT.md in the local review package. Use normal PowerShell with the previously approved mapping already active and its original restoration arrangement available. Stop on missing mappings, uncertain restoration, extra grants, unsafe observation, unexpected counts or failure. Do not run old campaign setup, change hosts, enable flags or collect diagnostics. The following uses the 104-C common read-only checks and the current controlled runner.

~~~powershell
Set-Location 'E:\privacyreceipt\PrivacyReceipt'
& {
  $ErrorActionPreference = 'Stop'
  if (@([System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object Port -eq 80).Count) { throw 'Port 80 occupied' }
  foreach ($name in 'fixture.test','neutral.test','tracker.test') {
    $addresses = [System.Net.Dns]::GetHostAddresses($name)
    if (!$addresses.Count -or @($addresses | Where-Object IPAddressToString -ne '127.0.0.1').Count) { throw 'Mapping unavailable' }
  }
  node tools/fixture/run-controlled.mjs
}
~~~

Wait for “PrivacyReceipt controlled fixture listening on loopback port 80.” Use a fresh disposable signed-out normal Chrome profile only. In Manage extensions use Load unpacked on E:\privacyreceipt\PrivacyReceipt\evidence\session-111-review\production-snapshot. Confirm version 0.1.0 and record Chrome version. Open comparison controller twice via the popup. Label tabs A and B. Grant fixture permissions only for the three synthetic HTTP origins and scripting. Confirm only true conditions. No personal tabs, other extensions, diagnostics or independent-profile confirmation.

1. In A use Start controlled run. Leave the owned tab open. Wait 10 seconds after Ready and manually Accept. After the full 10-second post-choice window use Stop and finalize when enabled. Verify both controllers show the same finalized Accept, baseline 2 and post 3, matching timing and enabled Save locally, Export JSON and both Use current run buttons. The UI shows choice and timing, not a raw run identifier. Label this observation A1. Record only visible evidence.
2. Discard in B and confirm. Let A refresh normally without reload. Verify idle, no current receipt and all four actions disabled.
3. Start in B with fresh-unused and all unmatched conditions unchecked. Repeat the timing with Reject. Verify both show replacement R2 with 2 and 2, no A1, actions enabled and no reload. In A export JSON and inspect only the new synthetic file locally. Check v 2, mode controlled, run present, fixture, control.choice reject and phases.baseline.total and phases.post.total both 2. Record a sanitized alias. Use current run in first slot and verify Local · reject and matching content. Never confirm or compare this same-profile pair.
4. Discard R2, confirm both controllers empty and actions disabled. Explicitly selected snapshots can remain in slots. Remove fixture permissions, verify removal, remove any smoke-specific saved records using app controls, close disposable windows and remove only the smoke export. Avoid saving during this smoke. Stop the service with Ctrl+C and repeat the port-free check. Follow only the restoration procedure for the active approved setup. For the 108-C temporary mapping use only its matching new backup and paired restore script, verify original bytes, DNS flush, aliases removed and port free. Preserve backup and evidence. Never overwrite drifted hosts or remove unrelated data. Stop on uncertainty and report the last verified step.

## Git sequence for a separately authorized session

The exact allowlist in the local review package is inventory.json. Each row gives the action relative to its parent and the SHA-256 of the intended source before Git conversion. For projected Markdown copies use publicInputSHA256 where present. The local plan.py defines the exact transformation. All unspecified tracked files carry forward from the parent. No bulk add.

1. Recheck tips, clean index, candidate inventories and working fingerprints including untracked originals. Preserve a private byte backup. Create a separate local working copy at 756ec054cbda3dd5cc553b9970ca341582f3a9fb with its own index and no publication remote. Use a new local preparation branch. Keep the original checked-out branch, index, untracked files and working files untouched. Stop for owner direction before any integration with the original branch.
2. Commit 1 has 10 additions, 10 modifications and 3 deletions. Supply the complete historical 104-C UI-FIX-01 snapshot under extension plus approved root attributes. Remove only the three obsolete tracked paths in the isolated copy. Apply attributes before staging. Check all 36 files including unchanged ones from an actual fresh checkout. Require 10c5a51dfa307dd6ad3d693bada815e379146284c56de5d00571dfb98c9023c5.
3. Commit 2 has 37 additions, 5 modifications and 3 deletions. Include the 45 approved support paths, both synthetic Session 100 inputs and the 104-B calibration observer among them. Use pre111-popup-test.mjs at tests/unit/receipt-v2-popup.test.mjs after checking the recorded before hash. Carry the tracked schema forward.
4. Commit 3 has 9 additions and 7 modifications. Preserve decisions and evidence through 110. For the five shared records use the verified pre-111 versions before projecting links. Remove the later current-status paragraphs from the isolated progress copy and cut later appendices at the exact preimage hashes. Keep the historical probe tied to its original defect.
5. Commit 4 has 13 additions and 9 modifications. Overlay only controlled.mjs, core/popup-receipt.mjs and popup.html under extension from Session 111. Add the controller test and update the popup test. Include the two review dispositions, shared records, 111 prompt/session, six selected 111 JSON records and three dated 112 records. Incorporate later genuine participant observations only in an updated reviewed inventory. No backdating.
6. Inspect each staged delta and resulting commit against the allowlist, parent, modes and exclusions. Check fresh detached checkouts for commits 1 through 3 against the historical digest and commit 4 against 8c671bdb85db250157f24325ef3468a9475ef792e1644d74681e46fbb200f646. Check license, attributes and line endings. Never patch a checkout to force a pass.
7. Verify the corrected application ZIP from the committed checkout. Compare all 35 extension files excluding core/vendor/.gitattributes plus root LICENSE with the sorted application map and CRC. For byte reproduction use Python 3.12.6, zlib 1.3.1, DEFLATE 9, sorted entries and the recorded Session 111 member timestamps and metadata. Fresh checkout timestamps may differ. Report payload and ZIP hash separately.
8. Run focused and relevant support suites from the final fresh checkout, check all public inputs, notices, link targets, syntax, exclusions and redactions. Review every intermediate version. Return the four SHAs, parent chain, diffs, checkout fingerprints, package and test records to independent review. Recheck remote tips and seek separate owner approval before any branch integration or push.

## Public dependencies and history

Session 110 screened 77 new blobs and commit messages and attributed its four flagged test files to synthetic rejection inputs. Preserve 5de8e59, aae0c05, 48cbcc8, cdb6dfc and 756ec05 in order. Independent review still needs the exact remote Build to local HEAD range with each parent diff, all intermediate blobs including deletions, author/committer metadata, messages and explicit redaction, fixture provenance and licensing findings. Provide access privately with authorization. Final-tree checks cannot establish history safety.

The proposed 201 paths exclude all 11 feasibility paths and all 2,207 originally excluded evidence paths. Other unselected artifacts remain local. The reviewed subset input list fits. The Session 100 Accept and Reject files support session-102-controls, qualification-tools and corpus generation. The calibration observer supports qualification-tools. Historical candidate builders, preparation scripts, loaders and verify-candidates refer to generated 104-B/104-C trees. Session 110 verify-candidate default mode needs local snapshots and 109 packages. Its probe expects the old defect. These are historical workflows outside the corrected test entry point.

The local references.json lists 43 distinct absent Markdown targets across the proposed commits. Public copies preserve the labels as local references without dead links. Original records remain intact. This check covers inline relative file targets only. Verify anchors, prose references, remote links and publication suitability separately. Historical evidence manifests describe local runs and are not instructions to retrieve excluded artifacts. Keep the 108-C administrator procedure and private backups local.

## Completed participant smoke

The participant reported successful two-controller Accept, peer discard, replacement Reject, export, selection and final discard. Ten observed smoke gates passed by participant report including cleanup. No comparison result or pair confirmation was reported. The same-profile runs are ineligible for comparison. Chrome 159.0.8154.113 and extension 0.1.0. No independent browser observation, screenshots or raw receipt identifiers were retained. Codex reauthenticated the candidate and packages after cleanup and reran the focused suite, 17/17 passed. Recommend independent review and owner disposition of F01. Stage 05 remains open. Earlier readiness and pending statements describe the initial checkpoint.

The path inventory predates the completed smoke and is provisional. A later text-mode rewrite changed progress-record line endings, and the planner no longer authenticates its pre-111 preimage. Recover that preimage and regenerate inventory and projected test evidence before persistence. Do not use the prior progress hashes as commit inputs.

## Session 113 disposition — 26 December 2026

D112-01 through D112-06 supersede earlier pending statements. Owner accepted participant smoke and closed 110-F01. 110-F02 remains closed. Same-profile smoke excluded pair confirmation and comparison by design. Prior comparison acceptance stands. See [reconciliation](113-git-reconciliation.md) for 112-F01.
