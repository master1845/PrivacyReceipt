# Using PrivacyReceipt 0.1.0

[Install from source](../../README.md#try-it-from-source) · [Frozen protocol](../01-understand/mvp-requirements.md) · [Acceptance record](../04-test/acceptance-matrix.md)

## Observe a selected tab

Choose an ordinary HTTP(S) document on the default port. Open the extension on that tab. If the displayed site is stale, use **Recheck site**. Under **Advanced capture options** you can confirm the expected origin and add exact origins, one per line, up to 16 including the page. Use scheme and hostname only, such as `https://assets.example.com`. Omitted destinations can be invisible. Review the listed scope before granting access.

| Manifest capability | Why it is used |
|---|---|
| `activeTab` | Identify the selected page following a user gesture. |
| `webRequest` | Observe eligible request starts within granted scope. The extension does not block requests. |
| `webNavigation` | Check navigation, frame and document identity and detect interruptions. |
| Optional HTTP and HTTPS hosts | Request site access for the specified scope. Chrome can retain grants across tabs and runs. |
| Optional `scripting` | Install the packaged bridge for the controlled fixture to report readiness and a manual choice. |

**Start capture** appears after permission, listener and document checks. Denial blocks Start. If qualification fails, refresh the selected website, reopen the popup and check the site and grants again. Start explicitly, interact in the same document, then use **Stop** within five minutes. **Cancel capture** ends an unwanted run. Check **View current receipt** before discarding anything. If the worker changes, the page navigates, permissions change or a run is interrupted, follow the warning and start a fresh run. Unsaved data can be lost. To revoke retained site access, expand **Site permissions**, refresh permissions and use **Remove**. The controller has a separate **Remove demo permissions** action.

## Read and manage receipts

Read the state, reason, site, coverage and declared hosts first. A finalized observation describes admitted attempts. An incomplete result has limited counts. An unavailable phase differs from an observed phase with zero entries. Initial page loads, early or late callbacks, cached or browser-hidden activity, excluded hosts and uncertain attribution can leave gaps. An empty receipt cannot establish inactivity.

Rows group attempts by domain, relationship and classification. The pinned suffix policy compares registrable domains including private suffixes. A third party can be unclassified. Unresolved relationships remain unknown. Only a fixture match carries the synthetic rule. Counts do not measure successful transfers, unique people or data volume.

- **Save receipt** in the popup or **Save locally** in the controller explicitly stores a validated copy in extension-local IndexedDB. The repository caps storage at 20 records and 1.5 MiB. Use **Refresh saved receipts** and the selector to reopen a saved item.
- Select the saved item, choose **Review deletion**, check the target and choose **Confirm deletion** or **Keep receipt**. Deletion applies to that app record. It cannot remove previous file exports, other profiles or independent copies.
- **Export JSON** downloads a file locally. Review site, declared hosts, domains, run identifier and any controlled conditions before sharing. **Import JSON** loads a supported receipt for viewing. Save explicitly to retain it. Files over 64 KiB, malformed JSON, unexpected fields and unsupported schemas can be rejected. Use a fresh export if validation fails.

## Compare Accept and Reject

This exercise uses a local synthetic page. It does not click arbitrary consent banners. Use Node.js 22.23.4 for the fixture and an environment where loopback TCP port 80 is available. Arrange local name resolution for these three reserved names only. For example, in an authorized test environment add the following temporary hosts entry and remove your entry after the exercise.

```text
127.0.0.1 fixture.test neutral.test tracker.test
```

From the repository root run `node tools/fixture/run-controlled.mjs` and leave it running. The [fixture service](../../tools/fixture/fixture-service.mjs) binds IPv4 loopback. Resolve port conflicts or DNS/proxy/HTTPS upgrades before testing. Keep the HTTP names and port unchanged. Avoid visiting the fixture in a fresh run profile before Start.

1. Prepare two unused, unsigned-in normal Chrome profiles with the same Chrome and extension versions, device, locale, cookie and cache settings, extensions, network and starting page. Load the same unpacked extension in each. A second tab or Incognito window cannot replace a fresh profile.
2. In the first profile open **Controlled comparison → Open comparison**. Click **Grant demo permissions** for scripting and the three HTTP hosts. The grant set must match exactly. If unrelated host grants remain, start with a fresh profile. Check each preparation box only after checking the actual condition. Use the default interaction. Keep the controller open.
3. Click **Start controlled run**. Let the controller open its own fixture tab. Wait for **Ready**, then wait **10 seconds** and manually choose **Accept optional cookies**. Leave the fixture open. Return to the controller, wait for the full 10-second post-choice window and **Stop and finalize** when enabled. Export the receipt before discarding the run.
4. Repeat in the other profile with **Reject optional cookies**. In **Compare receipts**, select both files or use the current run for one slot. Check the individual receipts and confirm the independent-profile protocol only if true. Click **Compare receipts**. Repeat with two more fresh profiles in reverse order for the counterbalanced protocol. End the server with Ctrl+C and remove temporary mappings.

| Synthetic expectation | Baseline | After choice | Total |
|---|---:|---:|---:|
| Accept | 2 | 3 | 5 |
| Reject | 2 | 2 | 4 |

Both baselines contain the fixture document and neutral resource. Both post-choice phases include an acknowledgement and neutral resource. Only Accept adds `tracker.test`. The expected diff has one Accept-only and zero Reject-only domains.

A valid comparison needs distinct finalized v2 controlled runs, opposite observed choices, supported policies, exact scope, confirmations, compatible environments, readiness and navigation, matched baseline rows and the expected fixture counts. The full readiness-to-choice interval must fit 9–11 seconds, navigation-to-choice intervals must match within one second at worst, and the post-choice minimum is ten seconds. An early Stop, grant loss, worker change, missed marker or failed resource can prevent a usable result. Inspect the individual records and rejection reason. Repeat invalid runs with fresh profiles. Imported conditions are reported claims. File checks cannot independently prove profile isolation or runtime continuity.

## Privacy and architecture

The service worker filters by tab, document and grants. Browser URLs exist transiently at ingress. The adapter reduces them to allowed origins and the controlled path recognizes fixed resources. Receipt construction and bounded parsing restrict what reaches saved and exported records. Raw request URLs, paths, queries, fragments, cookies, headers and bodies are outside the receipt schema. Local file handling needs no upload. Extension pages restrict connections with `connect-src 'none'`. The explicit controlled navigation and subsequent page requests are expected network activity. Telemetry, uploads and unauthorized extension traffic remain prohibited. This version has no cookie inspection, fingerprinting detection or general tracker database.

Owner acceptance of MVP-10 combines source review, synthetic tests, reached observer hooks, participant observations, local transfer and deletion checks and bounded NetLog attribution. The controlled trace classified one requested navigation and four fixture requests in the matched set. It cannot prove complete pre-dispatch visibility, inspect all browser internals or identify every execution context. Earlier inconclusive observations remain inconclusive. The selective deletion check went from zero saved records to two, then one and still one after reload, with the survivor unchanged. This covers the app-held record, with no filesystem erasure guarantee. See [D106 and D108](../DECISIONS.md) and [acceptance](../04-test/acceptance-matrix.md).

## Tests and reproduction

Use Node.js 22.23.4 from the repository root. These public examples use the built-in test runner and repository modules.

```sh
node --test tests/unit/controller-current.test.mjs
node --test tests/unit/receipt-conditions.test.mjs tests/unit/consent-fixture.test.mjs
```

The first checks controller behavior. The second exercises receipt-pair conditions and synthetic fixture logic. Neither runs Chrome. The manual exercise above requires Chrome and the local service. Historical archive verifiers, private review bundles, profile diagnostics and byte-identical package reconstruction depend on excluded inputs. They are outside the public setup. The owner accepted the [consolidated clean-profile release check (REL-002)](../PROGRESS.md#accepted-release-smoke) during Ship.
