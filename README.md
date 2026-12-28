# PrivacyReceipt

**Understand website network activity. Keep your receipts local.**

PrivacyReceipt is a Chrome extension that shows which domains appeared in eligible network request attempts during a capture you start and stop. Review a selected tab, save a receipt locally or compare two manual choices in a separate synthetic demo.

[Download v0.1.0 for desktop Chrome 123+](https://github.com/master1845/PrivacyReceipt/releases/download/v0.1.0/PrivacyReceipt-0.1.0.zip) · [SHA-256 file](https://github.com/master1845/PrivacyReceipt/releases/download/v0.1.0/PrivacyReceipt-0.1.0.zip.sha256) · [Release notes](https://github.com/master1845/PrivacyReceipt/releases/tag/v0.1.0) · [Main CI passed at 8c33486](https://github.com/master1845/PrivacyReceipt/actions/runs/52204256960)

## What a receipt tells you

- See attempts grouped by domain, first-party or third-party relationship, and classification. Unresolved relationships stay unknown.
- Check the capture window, granted scope and warnings before interpreting counts. An empty receipt can mean activity was outside coverage.
- Save, reopen or delete local records. Export JSON for comparison or import a supported file for inspection. Importing alone does not save it.

A request attempt cannot establish a successful transfer, personal data collection, tracking or legal compliance. A third party can be unclassified. Only the demo has a synthetic tracker rule.

## Install the release package

Use a normal desktop Chrome profile that allows unpacked extensions. Incognito is disabled. Standalone observation needs no server, build, dependency installation or API key.

1. Download the **application ZIP** and checksum above. GitHub’s automatic source archives contain the repository. The runnable `PrivacyReceipt-0.1.0.zip` is 128,313 bytes.
2. In the download folder, run the following in PowerShell. Compare the full result with the checksum file and the value below. Stop on any mismatch.

   ```powershell
   Get-FileHash -Algorithm SHA256 -LiteralPath .\PrivacyReceipt-0.1.0.zip
   ```

   `5615fb9ffd5da151231a8d2b6dac32dafc742179f8e2e9880708a7500cdc110a`

3. Extract the ZIP into a new folder you can keep. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Check that Chrome shows PrivacyReceipt 0.1.0 without startup errors.

## Observe a tab

1. Visit a non-sensitive HTTP or HTTPS page on its default port. Open PrivacyReceipt and check the selected site. Review the exact origins in **Advanced capture options** before using **Grant website permission**.
2. Choose **Start capture**, interact without leaving the document, then reopen the popup and **Stop** within five minutes. If interrupted, check the warning and start a fresh run.
3. Read the coverage and counts. Choose **Save receipt** or **Export JSON** only if you want a copy. Chrome can retain grants across tabs and runs. Remove them under **Site permissions** after use.

## Compare Accept and Reject

The [controlled comparison](docs/06-document/guide.md#compare-accept-and-reject) uses a local synthetic page. You make each choice manually in a fresh, matched, unsigned-in normal profile. The fixture expects two baseline attempts in each profile, then three after Accept and two after Reject. The extra domain comes from a fixture rule. This exercise cannot compare arbitrary websites or automate their consent banners.

Obtain the fixture separately from the [release source revision](https://github.com/master1845/PrivacyReceipt/tree/281db7a8cdf86419c799cd123db9128947d85dce). Follow the guide for temporary local names, IPv4 loopback port 80, exact demo host and scripting grants, timing and reversed-order repetition. With Node.js 22.23.4, run `node tools/fixture/run-controlled.mjs` from that source root. Stop the server, remove demo permissions and undo temporary mappings afterward. Imported conditions are reported claims. Validation cannot independently confirm profile isolation or continuous operation.

## Privacy and coverage

The Manifest V3 [worker](extension/capture-worker.mjs) uses `activeTab` to identify the selected page, `webNavigation` to check document identity and `webRequest` to observe eligible starts during capture. Optional HTTP and HTTPS grants limit which hosts are visible. Only the controlled demo requests `scripting` for its packaged bridge. Initial loads, caching, omitted hosts and browser-hidden activity can leave gaps. PrivacyReceipt does not block traffic or inspect cookies. The [receipt schema and storage](docs/06-document/guide.md#privacy-and-architecture) exclude raw request URLs, headers, cookies and bodies. Saved records use local IndexedDB. There is no telemetry or receipt upload.

**Review exports before sharing.** Sites, domains, run identifiers and comparison conditions can be sensitive. Deleting a saved record removes that app copy only. Exported files and other profiles are separate. The [layered privacy checks](docs/04-test/acceptance-matrix.md) cannot establish complete pre-dispatch visibility, coverage of every execution context or browser internal, or secure filesystem erasure.

## Try it from source

Clone [PrivacyReceipt](https://github.com/master1845/PrivacyReceipt) or extract the source archive. Follow the same Chrome steps, selecting the [extension directory](extension/) containing [manifest.json](extension/manifest.json). The [user guide](docs/06-document/guide.md) covers grants, troubleshooting and receipt management.

Run the [CI checks](.github/workflows/ci.yml) from the Git checkout root with Node.js 22.23.4.

```sh
node tools/verify-ci.mjs
node --test tests/unit/*.test.mjs
node --test tools/qualification/qualification-tools.test.mjs
```

These checks cover integrity, syntax and automated regressions. [Native Chrome checks](docs/PROGRESS.md#accepted-release-smoke) are separate.

## Engineering history

All eight stages are closed. The [evidence index](evidence/evidence-pack.md) connects the [frozen MVP](docs/01-understand/mvp-requirements.md), [decisions](docs/DECISIONS.md), [progress and failures](docs/PROGRESS.md), [model records](evidence/model-usage.md) and [hosted CI](docs/PROGRESS.md#hosted-ci-and-automation-closure).

## Licensing

PrivacyReceipt uses the [MIT license](LICENSE). The bundled tldts 7.6.9 and tldts-core use [MIT](extension/core/vendor/LICENSE.tldts). Their derived Public Suffix List material is covered by [MPL 2.0](extension/core/vendor/LICENSE.psl). Retain these licenses, copyright notices and the [vendor notice with pinned source and generation inputs](extension/core/vendor/NOTICE.md) when redistributing. Keep the corresponding covered source available.
