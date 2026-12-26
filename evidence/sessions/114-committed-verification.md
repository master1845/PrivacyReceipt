# Session 114 · Committed verification

26 December 2026 · Stage 05 Review · Sanitized summary of the Session 114 Codex execution record and subsequent owner direction in [D113 and D114](../../docs/DECISIONS.md). D113-02 closes the historical progress recovery finding [112-F01](../../docs/05-review/113-git-reconciliation.md) against the authenticated 40,207-byte preimage.

## Isolated history

The sole parent of the first commit is `756ec054cbda3dd5cc553b9970ca341582f3a9fb`. Each subsequent commit follows the previous row directly.

| Commit | Tree | Paths |
|---|---|---:|
| `a6823b4cb7d87a1a7d54102bd5892d58cfcb943c` | `dadd0628f406b2c8e7776b8384f86a5faa2e7e23` | 145 |
| `d79b7a9eb6243afe01f4d6ab5ad341311823fc10` | `220728fff2a6154d5785a273b091dbbde1706c38` | 179 |
| `e78baaae84bfbd99ddfa1eeacb5a3dc0cfec9018` | `e699da91c2a4f8fc340c7cb494e5129b9438f42c` | 188 |
| `c38a40e35d461b5f623f68922117b12e32707f1e` | `f92ea113d33dd54871b6e72972094281d71c431c` | 204 |

Codex reported authenticating all four detached fresh checkouts including path modes, blob and checkout hashes and line endings. The fourth tree inventory digest was `70d72d354e861b13185e29f4ef99f748bfca85627db55f57f7a309075e3dda05`. The authoritative branch, refs, index and pre-existing work apart from the decisions append were preserved. All 11 historical feasibility holds and 2,207 local evidence exclusions remained outside the selection.

| State | Production SHA-256 (36 files) | Application ZIP SHA-256 |
|---|---|---|
| Historical, commits 1–3 | `10c5a51dfa307dd6ad3d693bada815e379146284c56de5d00571dfb98c9023c5` | `3fb8553d3450fb65d14bff3a43499c30844f6017d27df80b5e3732fc9e6603ae` |
| Corrected, commit 4 | `8c671bdb85db250157f24325ef3468a9475ef792e1644d74681e46fbb200f646` | `d3a86babe1b3618bc29d2598afdec20a2ea50505b7bd8f9a1016f525d395273d` |

The historical ZIP is a retained reference. Codex reproduced the corrected 0.1.0 ZIP twice from checkout 4 using authenticated Session 111 package metadata. Both 36-entry outputs passed CRC and retained the MIT license and vendor notices. The source-only vendor attributes were excluded.

## Verification boundaries

Codex ran seven overlapping Node test groups on checkout 4 using the [committed selection](../session-111-review/subset.json). Controller passed 17, related 46, integrated production 439, qualification tools 84, privacy and parser 160, qualification fixture 10 and popup layout 2. Each exited zero with no failures, skips, cancellations or todos. Syntax checks covered 89 files. Strict Git integrity passed in preparation and final checkout repositories. No native run occurred in Session 114.

The independent reviewer authenticated the archive and application package and recovered 210 of 254 objects from the incremental bundle. The public Build prerequisite was unavailable. D114 accepts these limits and authorizes one administrative commit and a self-contained handoff. Independent inspection of the complete history remains pending. Stage 05 stays open.
