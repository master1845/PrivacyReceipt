# PrivacyReceipt

**What did this tab contact while I was using it?** PrivacyReceipt is a Chrome Manifest V3 extension that gives you a local receipt for request attempts Chrome exposed during a run. A separate synthetic demonstration lets you compare **Accept** and **Reject** under matched conditions.

## Install the release package

Use desktop Chrome 123 or newer in a normal profile that permits unpacked extensions. Incognito is disabled.

1. Download `PrivacyReceipt-0.1.0.zip` and `PrivacyReceipt-0.1.0.zip.sha256` from [PrivacyReceipt v0.1.0](https://github.com/master1845/PrivacyReceipt/releases/tag/v0.1.0). Skip GitHub’s automatic source archives. The application ZIP is 128,313 bytes.
2. In the download folder, run this PowerShell command and compare the entire SHA-256 with the checksum file and `5615fb9ffd5da151231a8d2b6dac32dafc742179f8e2e9880708a7500cdc110a`. Stop if either differs.

   ```powershell
   Get-FileHash -Algorithm SHA256 -LiteralPath .\PrivacyReceipt-0.1.0.zip
   ```

3. Extract the ZIP into a new folder you can keep.
4. Open `chrome://extensions`.
5. Enable **Developer mode**.
6. Choose **Load unpacked**.
7. Select the extracted folder containing `manifest.json`. Check for PrivacyReceipt 0.1.0 and any startup errors.
8. Open the extension on a non-sensitive page. Review the selected site and exact permission scope before granting access.
9. Follow the [standalone guide](https://github.com/master1845/PrivacyReceipt/blob/281db7a8cdf86419c799cd123db9128947d85dce/docs/06-document/guide.md#observe-a-selected-tab) or the [controlled comparison instructions](https://github.com/master1845/PrivacyReceipt/blob/281db7a8cdf86419c799cd123db9128947d85dce/docs/06-document/guide.md#compare-accept-and-reject). Remove grants after use.

Standalone observation needs no server. The optional synthetic fixture comes separately from the [package source revision](https://github.com/master1845/PrivacyReceipt/tree/281db7a8cdf86419c799cd123db9128947d85dce). Use Node.js 22.23.4, IPv4 loopback port 80 and the guide’s temporary local test names. Run `node tools/fixture/run-controlled.mjs` from that source root. Follow the fresh-profile protocol, stop the server and undo temporary mappings afterward.

## Try it from source

1. Use desktop Chrome **123 or newer**, a normal profile and permission to load unpacked extensions. Incognito is disabled. Clone the [public repository](https://github.com/master1845/PrivacyReceipt) or extract its source archive.

   ```sh
   git clone https://github.com/master1845/PrivacyReceipt.git
   cd PrivacyReceipt
   ```

2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked** and select the **[extension](extension/)** directory containing [manifest.json](extension/manifest.json). Pin PrivacyReceipt for easy access. The source is ready to load. There is no dependency install, compilation, API key or server for ordinary observation.
3. Visit a non-sensitive HTTP or HTTPS page. Open PrivacyReceipt, check the selected site and use **Grant website permission** if prompted. Click **Start capture**, interact with the page without navigating away, then reopen the popup and click **Stop**.
4. Read the coverage warning and counts before drawing conclusions. Choose **Save receipt** to keep a local copy or **Export JSON** to download one. Exports can reveal sites and domains.

The [user guide](docs/06-document/guide.md) explains permission scope, storage, deletion, imports, troubleshooting and how to run the local comparison. A typical **synthetic** result has two baseline attempts in each profile, three after Accept and two after Reject. The extra domain is a fixture rule. Request counts cannot establish tracking, personal data collection or legal compliance.

## Explore the implementation

- The [worker](extension/capture-worker.mjs) connects Chrome events to [capture and attribution](extension/core/chrome-capture-adapter.mjs). The [popup](extension/popup.mjs) drives a selected-tab observation. The [controller](extension/controlled.mjs) handles the separate fixture protocol.
- [Domain policy](extension/core/domain-policy.mjs), [bounded parsing](extension/core/bounded-receipt-json.mjs), [local persistence](extension/core/receipt-repository.mjs) and [pair checks](extension/core/receipt-conditions.mjs) separate observation from interpretation. See the [guide](docs/06-document/guide.md) for limits.
- For a quick local check with Node.js 22.23.4, run `node --test tests/unit/controller-current.test.mjs` from the repository root. See [tests and reproduction](docs/06-document/guide.md#tests-and-reproduction) for scope.

## Project status

[PrivacyReceipt v0.1.0](https://github.com/master1845/PrivacyReceipt/releases/tag/v0.1.0) is available for Chrome 123 and newer. [Ship is closed](docs/PROGRESS.md#public-release-and-ship-closure). [Stage 08](docs/PROGRESS.md#local-ci-preparation) is open. Hosted CI verification remains pending.

### Historical Session 127 status

**Stage 07 Ship remains open under D127.** The owner concluded Session 126 as PASS and accepted consolidated REL-002. Final REL-001 and distribution licensing remain accepted. Stages 01–06 are unconditionally closed. All 10 frozen MVP criteria retain acceptance with layered AC10 limits. The original MV3 controlled comparison remains in place. No fallback or public release. Stage 08 is unauthorized and competition evidence remains a draft. See [accepted release smoke](docs/PROGRESS.md#accepted-release-smoke).

### Historical release checkpoints

**Stage 07 Ship open under D126.** Session 125 concluded as PARTIAL. The owner accepted its standalone smoke, eligible Pair 1 and Pair 1 R2 feedback evidence. The fresh Reject-then-Accept pair met both timing windows and the exact fixture oracle. The participant verified imported comparison and feedback reset, and cleanup and preservation passed. Consolidated REL-002 has a technical PASS recommendation pending independent review and owner acceptance. Final REL-001 and distribution licensing remain owner accepted for the exact R2 ZIP. All six lifecycle closures, 10/10 MVP acceptance and layered AC10 limits remain in force. See [release checks and provenance](docs/PROGRESS.md).

**27 December 2026 · Stage 07 Ship open under D125.** The owner concluded Session 124 and accepted final REL-001 and distribution licensing for the exact R2 ZIP. Session 125 native REL-002 is BLOCKED. Standalone and Pair 1 passed. Pair 2 stopped after A2 could not resolve the fixture following automatic hosts restoration. B2 and Pair 2 comparison remain unexecuted. Six lifecycle stages remain closed unconditionally and all ten frozen MVP criteria retain owner acceptance with layered AC10 limits. The original MV3 controlled comparison remains the accepted product scope. Stage 08 requires separate authorization. See [release checks and provenance](docs/PROGRESS.md).

[Progress](docs/PROGRESS.md) · [Decisions](docs/DECISIONS.md) · [Roadmap](docs/00-master-plan.md) · [Competition checklist](docs/CONTEST_REQUIREMENTS.md) · [Model records](evidence/model-usage.md)

## Licensing

PrivacyReceipt uses the [MIT license](LICENSE). The bundled tldts 7.6.9 and tldts-core use [MIT](extension/core/vendor/LICENSE.tldts). Their derived Public Suffix List material is covered by [MPL 2.0](extension/core/vendor/LICENSE.psl). Retain these licenses, copyright notices and the [vendor notice with pinned source and generation inputs](extension/core/vendor/NOTICE.md) when redistributing. Keep the corresponding covered source available.
