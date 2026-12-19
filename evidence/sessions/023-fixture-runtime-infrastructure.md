# Session 023 — Synthetic fixture runtime infrastructure

## Authorization and baseline

On 19 December 2026 the owner acknowledged independent GitHub verification, closed Session 022 and authorized this bounded BLD-011 candidate within Stage 03 — Build. The session implements and tests a Node loopback HTTP service for the existing inert fixture. The authorization set a 90-minute active execution limit. The owner's Session 023 instructions are the prompt of record.

Preflight matched `stage/03-build` at `2730735c5b4f3fbb17ae2b98102ec5f45c95e57b` with an empty index and clean tracked working tree. The eleven untracked experimental files matched the [historical SHA-256 inventory](020-pure-comparison-calculations.md#experimental-artifact-integrity). The candidate check compared their paths, lengths, modification timestamps and SHA-256 again. The experimental files were excluded from the diff and review archive.

Actual model variant, reasoning effort and model-selection rationale are **Unrecorded — verify**. Codex used local repository inspection, patch editing, PowerShell and Git checks, Node's test runner, and Python's standard library to assemble and verify the review archive.

## Session 022 publication

The owner's independently verified GitHub metadata identifies published Build commit `2730735c5b4f3fbb17ae2b98102ec5f45c95e57b`, the expected parent `a28d69e2dde323ef3f46e737a7cb8711528aea7e` and exactly nine changed paths. The published commit was one ahead of the previous baseline and zero behind. The independent query returned zero push-triggered workflow runs. CI results are unassessed. Local Git separately matched the commit, parent, count and divergence. The publication verification and the prior archive review have separate evidence. [Session 022 finalization record](022-synthetic-fixture-logic.md#independent-verification-and-local-finalization)

## Implementation

The service binds exclusively to IPv4 loopback `127.0.0.1`. It delegates literal HTTP `Host`, method and raw-target matches to the approved response function. A single bare canonical Host is required. The byte-bounded parser supplies all header fields for duplicate Host detection. The service rejects request bodies and expectations, closes malformed protocol connections and denies tunnels and upgrades. For handled requests it sends the fixed body and headers, with explicit content length and connection close. The service retains no request data and has no forwarding or outbound client. Startup reports an invalid port or bind failure with fixed text. Shutdown closes active HTTP connections, reports errors with fixed text and shares one result across repeated calls.

The controller, fixed responses and tests from Session 022 remain at their baseline Git blobs. The resource intentions are still two in both baseline arms, three after Accept and two after Reject. The fixture still uses the inclusive 9,000–11,000 ms manual choice interval, the fixed 10,000 ms observation window and the acknowledgement prerequisite. HTTP tests exercise individual assets and failure handling. They supply no browser-observed counts or runtime acknowledgement.

| Path | Change |
|---|---|
| `tools/fixture/fixture-service.mjs` | Add the Node HTTP service |
| `tests/unit/fixture-service.test.mjs` | Add twelve deterministic loopback tests |
| `tools/fixture/README.md` | Describe the service, test boundary and approval proposal |
| `docs/PROGRESS.md` | Record Session 022 publication and Session 023 progress |
| `docs/DECISIONS.md` | Record owner authorization and the fixture decisions |
| `evidence/evidence-pack.md` | Index publication reconciliation and this session |
| `evidence/model-usage.md` | Record observed capabilities and unverified model metadata |
| `evidence/sessions/023-fixture-runtime-infrastructure.md` | Record this session's evidence |

Relevant unchanged baseline Git SHA-1 blobs include `b4ceb0855b919426e9204e946bdf7ad6547405e4` for the controller, `8a36f82cb01e3f920a394c363be516bb3988935b` for responses, `a07a7da00fa87b7eed67d97deae43f99e57b90c5` for the existing fixture test and `e2a41072a8651753a51fcdadb304ed7d5be6002b` for the shared domain policy. The review archive includes the full candidate diff, source and tests, the changed-path and blob inventories, TAP output and per-payload byte lengths and SHA-256.

## Verification

Environment was Microsoft Windows build `10.0.26300` (win32 x64), PowerShell `7.7.0`, Node.js `v22.23.4`, npm `10.9.9` and Git `2.45.1.windows.1`. Archive verification used Python `3.12.6`. The socket runs used command-scoped execution outside the default Codex sandbox because it blocked local client connections. Only synthetic loopback tests were executed.

| Command and run | Exit | Tests | Passed | Failed | Skipped | Cancelled | Todo | TAP ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `node --test tests/unit/consent-fixture.test.mjs`, initial | 0 | 30 | 30 | 0 | 0 | 0 | 0 | 218.0622 |
| `node --test tests/unit/fixture-service.test.mjs`, default sandbox | 1 | 12 | 1 | 11 | 0 | 0 | 0 | 288.4706 |
| `node --test tests/unit/fixture-service.test.mjs`, first loopback-authorized run | 1 | 12 | 10 | 2 | 0 | 0 | 0 | 258.9669 |
| `node --test tests/unit/fixture-service.test.mjs`, corrective run | 0 | 12 | 12 | 0 | 0 | 0 | 0 | 245.1117 |
| `node --test tests/unit/consent-fixture.test.mjs`, final | 0 | 30 | 30 | 0 | 0 | 0 | 0 | 163.7928 |
| `node --test tests/unit/fixture-service.test.mjs`, final | 0 | 12 | 12 | 0 | 0 | 0 | 0 | 239.3617 |
| `node --test tests/unit/*.test.mjs`, final | 0 | 241 | 241 | 0 | 0 | 0 | 0 | 841.5319 |

The default sandbox returned `EACCES` on loopback client connections. The first authorized run identified two issues. Node intercepted missing Host with a built-in 400, so the explicit fixture Host validator now handles missing Host and returns the deterministic rejection. Closing an incomplete request triggered `ECONNRESET` on the Windows client. The test now accepts that signal for a deliberately torn-down connection and waits for the close event. The final service run observed zero connections from the proxy-form and CONNECT cases to the loopback sentinel. A direct positive control registered one connection. Outbound verification is limited to the tested requests and source inspection.

Repository and evidence commands included `git branch --show-current`, `git rev-parse HEAD`, `git status --porcelain=v1 --untracked-files=all`, `git diff --quiet`, `git diff --cached --quiet`, `git show --format='%H %P' --name-only HEAD`, `git rev-list --left-right --count a28d69e2dde323ef3f46e737a7cb8711528aea7e...HEAD`, `git ls-files --others --exclude-standard`, `Get-FileHash -Algorithm SHA256`, `git ls-tree -r HEAD` and `Get-Date -Format o`. Tool versions came from `node --version`, `npm --version`, `git --version`, `python --version` and the PowerShell version table. `Get-Content` and `rg` were used for the governing documents and contract.

The candidate uses `git diff --check` and `git diff --no-index --check -- /dev/null <new-path>` for all three new files. The review payload includes the Git diff and no-index diffs, checked by `git apply --check` against the selected baseline contents outside the checkout. The archive verifier reopens the ZIP, checks CRC, compares the manifest inventory and verifies the SHA-256 and byte length of every payload. The output accompanying the archive records the packaging outcome.

The clock started at the first measured local preflight at 07:32:43.044 +05:30. The implementation and unit verification checkpoint at 07:39:29.346 +05:30 was **6m 46.302s** later. Review packaging followed in this session.

## Remaining runtime obligations

The page needs an authorized adapter to associate the existing document navigation with the document intention, bind the current choice controls and update the status from controller snapshots. It must dispatch the four existing image resources as prescribed, settle each by ID and connect the original choice cue to a separately validated acknowledgement. The proposal is a fixed inline adapter and controller authorized by a CSP hash and an `img-src` extension limited to the four approved HTTP image URLs. The current policy blocks these operations. The owner must decide whether to approve the document and CSP change and any revision implications. The BLD-012 transport, provenance and latency proof require separate authorization and verification. [Adapter boundary](../../tools/fixture/README.md#future-browser-adapter)

Open obligations include the reserved-name mapping and exact origin, actual Chrome request behavior, absence of incidental attempts, controlled scope, shared capture admission and delivery, grant loss, attribution, continuity, sender and document binding, marker ordering, acknowledgement latency, clock calibration and navigation-to-choice pair skew. Browser experiments remain suspended. FEAS-001 remains held, FEAS-002 remains inconclusive and FEAS-003 remains gated. FEAS-005/006/007/008, BLD-011/012, E2E-001/002, PLAN-CONS-001 and outstanding MVP acceptance gates retain their earlier dispositions.

## Independent review and local finalization

The owner accepted the independent ChatGPT review on 19 December 2026 and authorized one local commit of the eight paths listed above, with baseline `2730735c5b4f3fbb17ae2b98102ec5f45c95e57b` and subject `feat(fixture): add loopback-only synthetic fixture service`. The owner requested no production correction.

Independent ChatGPT verified archive SHA-256 `35168b20f33455c3703b3d102674a9655ad95eb827954c3ff9174e754c0d0ad2`, passing ZIP CRC, all 55 manifest payload fingerprints and byte lengths, and uniqueness of all 56 ZIP entries. ChatGPT inspected the GitHub baseline tree at `2730735c5b4f3fbb17ae2b98102ec5f45c95e57b`. Reverse application of the candidate diff reproduced all 43 listed baseline Git blob identities after allowing for Git line-ending normalization.

The initial independent full-suite run encountered a missing `docs/02-plan/receipt-schema.md`. ChatGPT recovered the exact document from the previous review archive, authenticated Git blob `2ef6283b45eea4aa6c689169a8a72ab91a8d6009` against the published GitHub tree, and reran the full suite. The original Session 023 archive was preserved.

| Finding | Severity | Disposition |
|---|---|---|
| R023-01 | Low | Incomplete review archive. The authenticated schema recovery allowed independent verification to finish. Future review archives should include all transitive test inputs. |
| R023-02 | Medium | Browser origin compatibility remains an open runtime verification obligation. |
| R023-03 | Medium | The interactive document, CSP and any fixture revision changes require separate owner approval. |

| Command | Independent ChatGPT, Node.js v22.16.0 | Local Codex, Node.js v22.23.4 |
|---|---:|---:|
| `node --test tests/unit/consent-fixture.test.mjs` | 30/30, 139.863802 ms | 30/30, 165.4035 ms |
| `node --test tests/unit/fixture-service.test.mjs` | 12/12, 218.942909 ms | 12/12, 276.483 ms |
| `node --test tests/unit/*.test.mjs` | 241/241, 850.371501 ms | 241/241, 694.8272 ms |

All final runs had zero failures, skips, cancellations and todos. Durations are TAP measurements. The local rerun used PowerShell 7.7.0 on Windows with command-scoped loopback access for the service and complete suites. Local preflight matched the archive hash, all eight reviewed candidate files and all eleven experimental file fingerprints. Finalization updates the evidence and decision records while retaining the reviewed service, test and fixture README bytes under Git line-ending normalization. Stage 03 and all outstanding feasibility and acceptance gates remain open.
