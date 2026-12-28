# Working on PrivacyReceipt

PrivacyReceipt is a solo Build with Codex One-Month Challenge project. Its Chrome Manifest V3 extension produces local receipts for user-initiated observation and a separate controlled synthetic comparison.

## Scope and authority

All eight stages are closed. The owner accepted 10/10 frozen MVP criteria with layered AC10 limits, final REL-001, consolidated REL-002 and distribution licensing. The v0.1.0 release and its 36 production files are frozen. No future work is authorized by this file.

Read [the historical proposal](PROJECT_PLAN.md) before major work. Use the [revised plan](docs/00-master-plan.md), [owner decisions](docs/DECISIONS.md), [frozen requirements](docs/01-understand/mvp-requirements.md) and [acceptance matrix](docs/04-test/acceptance-matrix.md) for scope. Dated execution gates apply to their original checkpoints.

Obtain explicit owner authorization for material changes, including production, permissions, dependencies, tests, CI, licensing and releases. Preserve historical workspaces and unrelated changes. Verify the agreed base and review the exact diff, evidence and disclosure risks with the owner. Obtain separate authorization before staging, committing, publishing a branch or PR, integrating, tagging, releasing or submitting evidence.

## Repository map

- `extension/` loads directly in Chrome 123+. The worker and `core/` handle attribution, domain policy, validation and local persistence. The popup controls selected-tab capture. The controller and packaged bridge serve the synthetic comparison.
- `tests/unit/` and `tests/fixtures/` cover offline behavior. `tools/fixture/` serves the optional local demo. Follow the [guide](docs/06-document/guide.md) for fresh profiles, permissions, timing and cleanup.
- `tools/qualification/` contains qualification utilities. [.github/workflows/ci.yml](.github/workflows/ci.yml) runs the checks below. `docs/` records engineering history. `evidence/` indexes public supporting records.

## Verification

From the repository root with Git and Node.js 22.23.4, select checks appropriate to the approved change.

```sh
node tools/verify-ci.mjs
node --test tests/unit/*.test.mjs
node --test tools/qualification/qualification-tools.test.mjs
```

The verifier pins release integrity and checks script syntax. Investigate failures before changing any pin. The focused `node --test tests/unit/controller-current.test.mjs` overlaps the unit suite. Automated tests do not establish native browser behavior.

## Privacy, evidence and licensing

- Require explicit start, scoped grants and bounded capture. Minimize data at ingress, validate imports and keep persistence and export explicit. Preserve incomplete-run warnings and treat imported conditions as reported. No telemetry, uploads, automatic consent or arbitrary-site comparison.
- Use synthetic evidence. Exclude credentials, raw cookie values, sensitive browsing data, private diagnostics, personal paths, employer code and customer information from records and public patches.
- Preserve real failures, corrections and owner decisions in [progress](docs/PROGRESS.md) and [decisions](docs/DECISIONS.md). Distinguish Codex execution, participant observation and independent review. Report checks run, omissions and unresolved limits. Record model, effort and usage only with provenance. Configuration does not establish backend routing.
- Retain the [MIT license](LICENSE), vendor licenses, copyright notices and [covered-source access](extension/core/vendor/NOTICE.md). Preserve the published tag, assets and checksums.
