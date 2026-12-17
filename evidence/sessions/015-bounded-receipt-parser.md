# Session 015 — Bounded Receipt Parser

- **Date and time** — 17 December 2026, Asia/Calcutta (UTC+05:30). The baseline check recorded 19:08:10 and the follow-up inventory check recorded 19:10:39. That observed interval is about 2 minutes 30 seconds. Full elapsed time is unrecorded.
- **Lifecycle stage** — Stage 03 Build request, stopped at the entry gate during prerequisite verification.
- **Owner prompt and scope** — “Session 015 — Bounded Receipt Parser” in the Codex conversation. The owner reported completion of the read-only Session 014 assessment and approved the isolated offline portion of BLD-001 and BLD-008 on the specified baseline. The prompt required a stop if a formal prerequisite still prohibited implementation. The candidate was to use existing Node.js v22.23.4, native `.mjs`, `node:test` and a locally authored tokenizer with zero external dependencies.
- **Baseline** — `stage/03-build` at `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`. The tracked tree and index were initially clean. Exactly eleven pre-existing untracked browser feasibility files were present.
- **Actual model, reasoning effort and selection rationale** — Unrecorded — verify. The agent identifies as Codex, based on GPT-6. The exact selected model, effort setting and selection rationale were unavailable.
- **Capabilities used** — Local PowerShell, read-only Git inspection, repository document search and comparison, Node.js runtime and built-in test capability check, SHA-256 hashing, and Markdown edits.
- **Files inspected** — `AGENTS.md`, `PROJECT_PLAN.md`, `docs/00-master-plan.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/01-understand/mvp-requirements.md`, and the Plan closure, Build readiness, integrated review, architecture and ADRs, receipt schema and its five examples, threat model, test strategy and implementation strategy under `docs/02-plan/`. Evidence references included `evidence/SESSION_TEMPLATE.md`, `evidence/evidence-pack.md`, and `evidence/sessions/012-plan-review-closure.md`.
- **Files changed** — Created this record. Updated `docs/PROGRESS.md`, `docs/DECISIONS.md` and `evidence/evidence-pack.md`.

## Prerequisite decision

[Build readiness §9.10](../../docs/02-plan/build-readiness.md#910-dependency-and-implementation-gate-sequence) places formal Plan closure before limited Build entry. The [Stage 02 closure checklist](../../docs/02-plan/closure.md#109-stage-02-closure-checklist) leaves independent verification of the resulting publication and explicit owner acknowledgment and closure pending. The owner approved the Session 015 package, and the prompt's stop condition applies while the formal prerequisite remains unresolved. The local commit establishes the checkout baseline. Independent publication and owner closure evidence were unavailable in this session.

## Commands and observed results

| Command or check | Outcome |
|---|---|
| `git --no-optional-locks status --porcelain=v1 --branch --untracked-files=all`, `git rev-parse --abbrev-ref HEAD`, `git rev-parse HEAD`, `git diff --name-status`, `git diff --cached --name-status` | Expected branch and commit. Empty starting tracked diff and empty index diff. The changes made were documentation and evidence only. |
| `node --version`, `node --input-type=module -e "import 'node:test'"`, `node --test --help` | `v22.23.4`, successful import, and the CLI advertised `--test`. |
| `node --input-type=module -e "import assert from 'node:assert/strict'; import test from 'node:test'; test('built-in runner smoke', () => assert.equal(process.version, 'v22.23.4'));"` | TAP `ok 1 - built-in runner smoke`. One test, one pass, zero failures, cancellations or skips. This exercised runtime availability. Parser tests executed: zero. |
| `Get-ChildItem -LiteralPath 'tools/browser-feasibility' -File -Recurse` with `Sort-Object FullName` and `Get-FileHash -Algorithm SHA256` | The eleven paths and SHA-256 values matched the baseline. |
| `git diff --check`, `git diff --cached --check`, `git diff --exit-code HEAD -- AGENTS.md PROJECT_PLAN.md docs/00-master-plan.md docs/01-understand docs/02-plan` | No reported whitespace errors or differences in the protected files. |

## Limits and follow-up

The [receipt contract](../../docs/02-plan/receipt-schema.md#97-import-validation-contract) specifies 64 KiB before decode, strict UTF-8 and JSON grammar, eight container levels, 4,096 lexical tokens, a 253-character decoded string cap, a 128-element array cap and rejection of duplicate decoded keys and forbidden keys. The schema further caps aggregate rows at 128, total attempts at 10,000 and effective hosts at 16. These were reviewed as requirements. Implementation, boundary tests, source review and validation of the five examples did not run.

FEAS-007 and UNIT-004 remain pending for the entire parser/finalizer contract, supported domain semantics, safe capacity behavior, canonical same-version round trip and later browser integration checks as applicable. Browser execution remained suspended. The owner reported FEAS-002 inconclusive, FEAS-001 held, FEAS-003 gated and PLAN-CONS-001 open. No browser runs, dependency actions or lifecycle transitions occurred.

- **Human review** — Pending.
- **Associated Git commit** — Pending owner decision. No staging, commit, push or branch change.

## Session 015-R1 — 17 December 2026

- **Lifecycle stage and authority** — The owner acknowledged independent publication verification on 17 December 2026, formally closed Stage 02D and Stage 02, authorized Stage 03, and approved continuation of the previously scoped offline portions of BLD-001 and BLD-008. The initial Session 015 gate stop remains recorded above. The owner clarified ascending ASCII order by scheme and then host, and a `domainRev` syntax of 1–32 ASCII characters with a letter or digit first and letters, digits, dots, underscores or hyphens thereafter. [Decision record](../../docs/DECISIONS.md#session-015-r1-plan-closure-and-build-authorization--17-december-2026).
- **Independent verification provenance** — As reported by the owner, independent ChatGPT used the GitHub connector to verify public `master1845/PrivacyReceipt`, default branch `main`, published HEAD `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`, its 13 changed documentation and evidence paths, and the published closure, readiness and progress records. [Published commit](https://github.com/master1845/PrivacyReceipt/commit/c783e31ecc11bae43dce9ffcb1b8da90e4ba7774).
- **Separate Codex publication check** — Read-only GitHub connector calls `fetch_commit`, `compare_commits` against parent `944a872baa0c36fdf88e5b277164035ec5efbbdf`, and 13 `fetch_file` calls pinned to the published commit verified 13 matching paths and 13 matching blob IDs against local `git diff-tree` and `git ls-tree -r HEAD`. The connector calls established the exact published files as compared with the local Git objects. Independent semantic review against every original approved artifact remains outside that evidence.
- **Local baseline and elapsed time** — `stage/03-build` at `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774`, with the four earlier documentation changes, eleven pre-existing untracked experimental artifacts, and empty index. Existing Node.js reported `v22.23.4`. The first check recorded 19:25:35 and the corrected verification batch recorded 19:37:49 local time (UTC+05:30), about 12 minutes 14 seconds apart. Full session elapsed time is unrecorded.
- **Actual model, effort and selection rationale** — Unrecorded — verify. Codex identifies as GPT-6-based. Exact model, effort setting and selection rationale were unavailable.
- **Capabilities used** — Read-only GitHub connector, local Git and PowerShell, repository contract review, JavaScript and Markdown edits, built-in Node testing, source inspection and SHA-256 hashing. Governing documents were the same as in Session 015, with the four existing changes inspected before the continuation.

### Engineering work

- Created `extension/core/bounded-receipt-json.mjs`, `extension/core/receipt-parser.mjs` and `tests/unit/receipt-parser.test.mjs`. Updated `AGENTS.md`, `docs/00-master-plan.md`, `docs/02-plan/build-readiness.md`, `docs/02-plan/closure.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, `evidence/evidence-pack.md` and this existing session record.
- The tokenizer gates byte length before strict UTF-8 decoding. It handles JSON delimiters, string escapes and exact safe integers in a bounded pass, counts decoded characters by Unicode code point and checks decoded keys before writing each property into a null-prototype object. Shared backing memory is rejected because it can change during decode. A leading BOM remains outside the JSON whitespace grammar. JSON spellings such as `10e-1` can represent an exact safe integer. Rounded fractional spellings and underflow do not pass as integers.
- The validator rebuilds and freezes the allowlisted structure, checks phase and row meaning and fixed fixture rule compatibility, and exposes `inspectReceiptBytes` with fixed rejection categories or a `domain-validation-required` candidate. Both outcomes give `importEligible: false`. PSL-backed domain validity and policy support remain outstanding. Host syntax uses the local URL parser after DNS label checks, including its recognition of IP spellings. The parser has no file I/O, renderer, or persistence authority.

### Commands and results

| Check | Observed result |
|---|---|
| `git --no-optional-locks status --porcelain=v1 --branch --untracked-files=all`, `git rev-parse HEAD`, `git diff --cached --name-status`, `git show --format=short --name-only HEAD`, `node --version` | Expected branch and exact commit, empty index and Node `v22.23.4`. |
| `node --test tests/unit/receipt-parser.test.mjs` | Initial run 33 passed, 1 failed. V34 placed an over-length script-like value in `domainRev`, so length validation ran before the targeted unsafe-string check. The payload was moved to the longer `site` field to isolate unsafe syntax. During review, tests also switched to the exact five documented example JSON blocks and added the growable shared-buffer regression check. |
| `node --test tests/unit/receipt-parser.test.mjs` | Corrected run and final repeat both reported `1..34`. 34 tests, 34 passed, 0 failures, 0 cancelled, 0 skipped, 0 todo, and exit 0 on each run. TAP durations were 310.6653 ms and 491.4922 ms. These test runs are separate from the original Session 015 runtime-only smoke check. |
| `node --check` on both modules and the test file, and `rg` inspection of imports and sinks | All three syntax checks passed. One local production import and no external runtime dependencies. Source search found no permissive JSON parsing or network, runtime-message, rendering, dynamic-code, storage or logging sinks of the searched forms. Synthetic tests also checked that `fetch`, `console.log` and `console.error` were not called. |
| `git diff --check`, `git diff --cached --check`, and `git diff --exit-code HEAD` on the frozen Understand and technical Plan files | Checks passed. Git issued CRLF-conversion advisories on two lifecycle Markdown files. Frozen MVP, technical architecture, receipt schema, threat model and the testing and implementation strategies had no diff. |
| `Get-ChildItem -LiteralPath 'tools/browser-feasibility' -File -Recurse` with `Sort-Object FullName` and `Get-FileHash -Algorithm SHA256` | All eleven paths and SHA-256 hashes matched the start of the continuation and the original session baseline. |

Tests cover 65,535/65,536/65,537 bytes, levels 7/8/9, 4,095/4,096/4,097 lexical tokens, per-array and cumulative row bounds, decoded string limits, DNS shape and sizes, scope size, counts, timing, revision and version bounds, null versus observed zero, hostile keys, safe errors, prototype safety and fresh output. At/below byte, depth and token limits the resource gate allows subsequent checks. The near-limit structural candidate used 65,535 bytes, 16 scope hosts, 128 rows and 10,000 attempts. The five examples structurally passed and preserved allowed data when the reconstructed candidates were serialized and rechecked. That verifies this slice's boundary only.

- **Outstanding** — FEAS-007 and UNIT-004 remain open for supported PSL/revision integration, finalization and exhaustion behavior, approved canonical finalizer/export round trips, worker revalidation, and browser rendering, selection/state and cross-profile transfer where applicable. FEAS-001 remains held, FEAS-002 inconclusive, FEAS-003 gated, and PLAN-CONS-001 open. Browser work remained suspended. Independent implementation review and commit approval are pending. No staging, commit, push, branch change, dependency action, browser launch, or Stage 04 transition occurred.

## Session 015 finalization — 17 December 2026

- **Stage and approval** — Stage 03 Build. On 17 December 2026 the owner approved finalization after an independent ChatGPT **Conditional Pass** and authorized one local commit of the twelve named paths after verification. The starting branch was `stage/03-build` at `c783e31ecc11bae43dce9ffcb1b8da90e4ba7774` with an empty index. The resulting commit identifier is reported separately.
- **Independent review provenance** — The owner reported that ChatGPT verified the review ZIP and individual file hashes, inspected the tokenizer, validator and test source, and verified the separately supplied receipt schema SHA-256. ChatGPT reported running all 34 tests on Node.js `v22.16.0` with 34 passes and no Critical or High production defects reported. Codex separately ran the suite on Node.js `v22.23.4` during 015-R1 and again at finalization. Full domain validation, browser integration and release readiness remain unverified.
- **015-F01 — Missing review prerequisite** — Resolved for the independent execution when the receipt schema was supplied separately and ChatGPT verified its SHA-256. The reviewed archive contained the eleven requested candidate files. The test file reads the five documented examples from the separately supplied schema.
- **015-F02 — Schema clarification traceability** — Resolved in [receipt schema §9.3](../../docs/02-plan/receipt-schema.md#93-receipt-field-dictionary). Scope order is ASCII lexicographic by scheme and then host. `domainRev` follows the owner-approved ASCII identifier grammar and the domain policy layer determines supported revisions. The diff replaced just the two field-dictionary rows. The reviewed tokenizer, validator and test bytes were retained.
- **Hashes** — Review ZIP SHA-256 `2afa69d69617437b4f31a2a8da723848c7ab15e63760732027b3e38051d2cd41`. The pre-edit schema SHA-256 matched `2dbef1ddf809bf06c6a0501598654a0cd746fab9d15060b44bb3b17927f78534`. The corrected working-tree schema SHA-256 is `060fd9e9416adb1c3b035da5831cddb18bb2d58bdf7ef910b93a5c6c589fe151`.

| Reviewed file | SHA-256 before and after finalization edits |
|---|---|
| `extension/core/bounded-receipt-json.mjs` | `071ca5bd7e924fa2b57d7f9a7d62aef75153aa4114367b5040bc8ddd04cf593c` |
| `extension/core/receipt-parser.mjs` | `a13963d8db9cbc894a97d7440561b68e56cb9cc0c577875b31336abe09ae7b43` |
| `tests/unit/receipt-parser.test.mjs` | `cb66b898398e15fc9191cc90d7345b718d6789673e297af4082972f3cde77889` |

| Codex finalization check | Observed result |
|---|---|
| `node --version` and `node --test tests/unit/receipt-parser.test.mjs` | Node `v22.23.4`. TAP `1..34`, 34 passed, 0 failed, cancelled, skipped or todo. Exit 0. Reported duration 268.8929 ms. |
| `node --check` for both core modules and the unit test, with `rg` import and contract inspection | All three syntax checks passed. Zero external dependencies. V22 and V23 cover the revision identifier and mixed-scheme ordering. |
| `git diff HEAD -- docs/02-plan/receipt-schema.md`, comparison of the frozen MVP and technical Plan files against `HEAD`, and SHA-256 checks | Two changed §9.3 rows, zero diffs in the checked protected files, and all eleven browser feasibility paths and hashes matched the original baseline. |

- **Authorized commit inventory** — `AGENTS.md`, `docs/00-master-plan.md`, `docs/02-plan/build-readiness.md`, `docs/02-plan/closure.md`, `docs/02-plan/receipt-schema.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, `evidence/evidence-pack.md`, `evidence/sessions/015-bounded-receipt-parser.md`, `extension/core/bounded-receipt-json.mjs`, `extension/core/receipt-parser.mjs`, and `tests/unit/receipt-parser.test.mjs`.
- **Metadata and open obligations** — Exact model and reasoning effort remain unrecorded. FEAS-001 is held, FEAS-002 is inconclusive, FEAS-003 is gated, and FEAS-007, UNIT-004 and PLAN-CONS-001 remain open. Browser experiments remain suspended.
