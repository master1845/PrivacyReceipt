# Frozen MVP and acceptance requirements

## Owner-approved scope

A Chrome MV3 extension with explicit Start and Stop, tab-scoped observation of permitted network requests, first- and third-party domain classification, readable browser-local receipts, and guided accept-versus-reject comparisons across matched fresh normal profiles. Include a controlled deterministic demonstration site, visible permission scope and capture limits, warnings for incomplete runs, and sanitized JSON export and import for cross-profile comparison.

Use independently authored synthetic tracker labels for the fixture. An unclassified third-party domain remains unclassified. External datasets are optional and depend on verified matching, provenance and redistribution rights. Cookie inspection, interactive graphs, Incognito, automatic consent interaction and cloud infrastructure are deferred.

## Acceptance checks

The owner approved all ten criteria below. Runtime validation is pending. Use synthetic data for evidence, attach the Chrome and extension versions, fixture/protocol revisions, and expected versus observed outcomes. A missing test or missing evidence leaves the requirement unverified.

| ID | Requirement and pass/fail criteria | Expected evidence |
|---|---|---|
| MVP-01 | **Start and Stop.** With grants confirmed, capture begins only after explicit Start for the selected tab. Synthetic sentinel requests before Start and after Stop do not appear in counters or receipts. Repeated Stop does not change the receipt. Count attempts started before Stop once and avoid counting later completions as new attempts. | Ordered fixture event and action timeline, with a before/after counter snapshot. |
| MVP-02 | **Tab isolation.** Requests from a simultaneously active second tab contribute zero to the selected receipt. Attribute a permitted fixture iframe request and expected redirect hops to the correct tab and document, counting each eligible hop once. Exclude unresolved attribution, tab ID `-1`, and events from a replaced, closed or unrelated tab. Unexpected monitored-tab navigation or closure ends the run with an incomplete warning where appropriate. | Matched two-tab browser and fixture log showing routing, navigation and count outcomes. |
| MVP-03 | **Domain classification.** Against the committed top-level site, classify same and different registrable domains correctly in all agreed cases, including multi-label and private suffixes, case and suffix lookalikes. Unresolved hosts remain unknown. A synthetic rule labels only its intended match and carries fixture provenance. Unmatched third parties are never labeled trackers by default. | Fixture table with expected and actual relationship, optional label and source. |
| MVP-04 | **Worker interruption.** Suspend and wake the worker during capture. The fixture either yields the expected counts without duplication and with intact Start/Stop state, or is flagged incomplete when continuity is uncertain. A deliberate interruption with an uncertain gap cannot yield a complete receipt. Capture stays stopped after finalization and does not resume silently on browser restart. | Worker lifecycle timeline, sentinels and final receipt status/counts. |
| MVP-05 | **Permission denial and revocation.** Denying a required grant blocks the fixture comparison arm and explains the missing scope. Revoking a grant mid-run stops or marks the run incomplete and excludes later events. Neither path may produce a comparable arm. A limited standalone mode identifies the scope it observed. | Denial and revocation scenarios with effective grants, UI states and receipt status. |
| MVP-06 | **Deterministic demonstration.** Both valid pairs produce the oracle below exactly. Zero unexpected eligible fixture attempts and zero missing or duplicated expected attempts. A deliberately blocked required host or failed choice yields an incomplete or incomparable arm. | Versioned fixture oracle, fixture assertions, both pairs' sanitized receipts and negative case. |
| MVP-07 | **Readable receipt.** A completed, empty and incomplete run each show the correct state. The receipt reports phase counts, first/third-party relationship, synthetic label provenance where applicable, permission scope and coverage limits. An empty observed set cannot imply absence of tracking. | Three redacted UI captures or equivalent outputs, checked against the expected fields and warnings. |
| MVP-08 | **Cross-profile export and import.** An explicit export from profile A imports locally into profile B and preserves the allowed data and status exactly. Reject malformed, unsupported-version, oversized or schema-invalid files with a clear error and no state mutation. Imported text cannot execute or request network resources. Import does not silently persist the file or upload it. | Exported synthetic JSON, round-trip assertions and negative payload results. |
| MVP-09 | **Comparison validity.** Produce the expected domain diff for a valid opposite-choice pair. Reject same-choice, duplicate, incomplete, unconfirmed or mismatched pairs, including inconsistent grants, timing or baseline. Show both individual receipts and the reason without presenting an invalid pair as a valid diff. Label imported conditions as reported. | Valid comparison plus one fixture case per invalidity class with expected rejection reason. |
| MVP-10 | **Data minimization.** Across runtime messages, storage, logs, receipts and exported files, find zero raw URLs, paths, query strings, fragments, cookie data, headers, bodies, credentials or auth markers from synthetic sentinels. Reduce browser-provided URLs in memory to permitted fields before handing data to other components. Use an allowlisted receipt schema and reject unsafe input without echoing or retaining it. Observe zero extension-initiated outbound connections during capture, import and export. A user-requested local receipt deletion removes the app-held record, if saved, and reload cannot restore it. | Synthetic marker scans, storage inspection, outbound-network trace and deletion/reload check. |

### Fixture oracle

Use reserved synthetic domains mapped only in the controlled environment. Count permitted HTTP(S) request attempts initiated within each phase, including the initial first-party document navigation. Redirect hops count only when individually visible and attributable. The main oracle uses no redirects. Test redirects separately under MVP-02. Arrange fixture assets so they make no other eligible requests during the measurement.

| Phase | Expected attempts per arm |
|---|---|
| Pre-choice, both arms | One first-party document and one third-party neutral resource. |
| Post-choice, both arms | One first-party acknowledgement request and one third-party neutral resource. |
| Post-choice, accept only | One additional third-party request with a fixture-only synthetic tracker match. |
| Post-choice, reject only | No request to the synthetic tracker domain. |

Expected counts are **2 before and 3 after** in accept and **2 before and 2 after** in reject. The neutral domain appears in both post-choice arms and remains unclassified. The canonical diff has one accept-only domain and no reject-only domains. These are fixture expectations, not measured results.
