# PrivacyReceipt

**What did this tab contact while I was using it?** PrivacyReceipt is a Chrome Manifest V3 extension that gives you a local receipt for request attempts Chrome exposed during a run. A separate synthetic demonstration lets you compare **Accept** and **Reject** under matched conditions.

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

27 December 2026 · **6/8 stages closed** through Document. The owner accepted **10/10** [frozen MVP requirements](docs/01-understand/mvp-requirements.md) with [bounded AC10 evidence](docs/04-test/acceptance-matrix.md). The original MV3 product retains controlled comparison. No fallback was activated. [PR #1](https://github.com/master1845/PrivacyReceipt/pull/1) merged. [PR #2](https://github.com/master1845/PrivacyReceipt/pull/2) merged the documentation. The earlier package passed REL-001. Final REL-001 remains mandatory for the revised candidate. No release has been published. Ship (including REL-002) and Automate require separate authorization. The [competition evidence pack](evidence/evidence-pack.md) remains a draft.

[Progress](docs/PROGRESS.md) · [Decisions](docs/DECISIONS.md) · [Roadmap](docs/00-master-plan.md) · [Competition checklist](docs/CONTEST_REQUIREMENTS.md) · [Model records](evidence/model-usage.md)

## Licensing

PrivacyReceipt uses the [MIT license](LICENSE). The bundled tldts 7.6.9 and tldts-core use [MIT](extension/core/vendor/LICENSE.tldts). Their derived Public Suffix List material is covered by [MPL 2.0](extension/core/vendor/LICENSE.psl). Retain these licenses, copyright notices and the [vendor notice with pinned source and generation inputs](extension/core/vendor/NOTICE.md) when redistributing. Keep the corresponding covered source available.
