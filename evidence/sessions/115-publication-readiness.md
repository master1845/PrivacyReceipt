# Session 115 · Execution record

> Historical Session 115. The instructions, status and verification boundaries below apply to that session only. Archive inputs and sidecars are private. See [current progress](../../docs/PROGRESS.md).

26 December 2026 · Stage 05 Review · Codex local execution. Exact served model and effective reasoning effort each **Unrecorded — verify**. Medium was recommended. PowerShell, Python 3.12.6 (zlib 1.3.1), Git 2.45.1.windows.1, Node v22.23.4 and read-only GitHub tip queries were used. No independent execution is attributed to this session.

[Owner prompt summary](../prompts/115-publication-readiness.md) · [Readiness assessment](../../docs/05-review/115-publication-readiness.md)

## Authentication and preparation

The commands below use relative labels for isolated directories. Git inspections disabled optional locks. A private Python inventory recorded modes and SHA-256 values outside .git including ignored and untracked entries. Git branch, HEAD, show-ref, raw index, ls-files -s -z and cached diff were checked separately. The first sandbox remote lookup failed at DNS. A read-only retry succeeded.

```text
git ls-remote origin refs/heads/main refs/heads/stage/03-build
python evidence/session-112-review/check.py
git init --bare --object-format=sha1 --initial-branch=prepare113 prepare.git
git bundle create seed.bundle refs/remotes/origin/stage/03-build
git -C prepare.git fetch --no-tags seed.bundle refs/remotes/origin/stage/03-build
git -C prepare.git bundle verify PrivacyReceipt-unpublished-nine.bundle
git -C prepare.git fetch --no-tags PrivacyReceipt-unpublished-nine.bundle refs/heads/prepare113:refs/heads/prepare113
git -C prepare.git fsck --full --strict
```

Python checked the Session 114 archive CRC, 34 payloads, pinned incremental bundle, Session 113 inventory and the four actual tree inventories with Git ls-tree and cat-file --batch. The fourth digest was 70d72d354e861b13185e29f4ef99f748bfca85627db55f57f7a309075e3dda05 over 204 paths. Both author and committer matched public Build and its nine successors. No active hooks or local commit signing requirement were detected in either repository. Remote policy was not assessed. No global settings changed.

In prepare.git the driver used read-tree with the parent, hash-object -w --no-filters --stdin per path and update-index -z --index-info. Reviewed git diff --cached --no-renames -U0 against the parent, checked --check, name status and write-tree. The patch and tree were pinned before the single commit-tree call. This plumbing does not run commit hooks. The conditional update-ref advanced only the isolated branch.

```text
git commit-tree 42a5f2bdce93cc0b20ab204c7c364a08fe908f2b -p c38a40e35d461b5f623f68922117b12e32707f1e -m "docs(review): record accepted review findings and local verification"
git update-ref refs/heads/prepare113 1eb641ba882d2af1ada744229d8dd38915cc292d c38a40e35d461b5f623f68922117b12e32707f1e
git fsck --full --strict
git bundle create PrivacyReceipt-prepare113.bundle refs/heads/prepare113
```

## Final checkout

The supplied verify.py recovery and reproduction functions ran against the new bundle in an empty directory. All 632 objects matched the exact reachable set. Checks included every parent delta, strict fsck, all checkout hashes, effective text and eol attributes, version and package CRC. ZIP payloads came from the detached checkout with Session 114 metadata and compression level 9. The resulting bytes matched the authenticated Session 114 application ZIP. The archived TAP is from `node --test tests/unit/controller-current.test.mjs` in that checkout. Exit 0, 17 passed, zero failed, cancelled, skipped or todo. The checkout remained clean. The seven overlapping Session 114 suite results are historical. No browser run, integration, remote write, merge, release or lifecycle transition.

Authoritative preservation before archive creation is recorded in preservation.json. Final archive checks, fresh-extraction recovery and the closing worktree comparison are recorded separately in REVIEW-VERIFICATION.json to avoid self-reference.
