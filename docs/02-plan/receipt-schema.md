# Stage 02B — Receipt schema and comparison contract

15 December 2026 · Owner-approved planning specification · Documentation only

## 9.1 Schema objectives

Version a small local exchange format with exact allowlists, stable interpretation, phase completeness and provenance. Preserve approved sanitized transfer between profiles without treating an imported claim as verified. Reject unsupported, unsafe or semantically inconsistent inputs before any receipt or selection mutation. See [architecture](architecture.md) and [frozen MVP](../01-understand/mvp-requirements.md#acceptance-checks).

## 9.2 Data model and trust boundaries

| Representation | Boundary, permitted content and destination |
|---|---|
| Raw browser event | Synchronous browser callback only. No persistence or forwarding. |
| Reduced internal event | Worker-only bounded tab/frame/document lineage, synthetic fixture predicate, normalized hostname, request/hop ID, ingress sequence, phase-time evidence. Discard after aggregation or termination. IDs and raw times never leave worker. |
| Active checkpoint | Run/generation, approved scope, reduced counters/phase, time bounds and safe status. Session area only. No replay or continuity claim based on storage. |
| Finalized receipt | Immutable v1 wire object reconstructed from validated aggregates and condition fields. |
| Imported receipt | Same shape after strict validation; local origin flag imported and all capture conditions displayed as reported. Bytes never stored or sent to worker. |
| Local saved record | Worker-owned local ID, receipt and origin flag. Session-only handles/selection are not exported. |
| Exported receipt | Canonical v1 wire object only. Imported origin remains local; the receiver labels every file as reported. |
| Comparison result | Two immutable validated receipt handles, eligibility reason codes or, on success only, bounded phase/domain summaries. Session/UI only; no comparison export in MVP. |

## 9.3 Receipt field dictionary

All named keys are required where their enclosing object exists. Nullable fields are explicitly listed. Unknown keys at any depth are invalid. Every wire field below may be exported in its validated form. Local record IDs, import-origin flags, selection handles, tab/frame/document/request IDs, capture-worker data, raw absolute timestamps and preflight requests are excluded.

| Field | Type and bounds | Source, validation and privacy rationale | MVP |
|---|---|---|---|
| v | Integer exactly 1 | Finalizer format version. Compatibility gate. | 08 |
| run | Lowercase UUIDv4, exactly 36 chars | Random per run, no linkage to account/device. Uniqueness required among compared arms. | 01,09 |
| mode | standalone or controlled | Explicit user choice, determines phase shape. | 01,07 |
| status; reason | complete or incomplete; null or one enum | Coordinator. Complete requires null; incomplete requires continuity, permission, tab-ended, navigation, attribution, early-stop, missing-marker, capacity or finalization. Predetermined status avoids arbitrary diagnostic text. | 04,05,07 |
| site; domainRev | Canonical registrable ASCII name or null; 1–32 ASCII characters matching `^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$` | Committed top site projection; pinned parser/PSL revision. Null site means unresolved. The domain policy layer determines whether a syntactically valid revision is supported. Version labels contain no user text. | 02,03,07 |
| scope.hosts | 1–16 unique objects with scheme and host, sorted by scheme first and then host, using ASCII lexicographic order for both keys | Effective observed HTTP(S) scope. Scheme enum http or https, host exact normalized DNS name of 1–253 chars with labels ≤63; no wildcard, port, path, user info or IP. Controlled eligibility requires exact known set. Disclosure can expose browsing context. | 05,07 |
| scope.coverage | limited or fixture | Fixed-enum explanation of declared scope. UI adds standard cache, restricted and attribution notes. Incomplete cause remains in reason. | 05,07 |
| control | null for standalone; structured object for controlled | Fixture protocol evidence below. Known partial results use null only in explicitly nullable children. | 06,09 |
| control.fixture, revision, protocol | consent-demo, positive integer revisions ≤65535 | Fixture metadata from the reviewed known fixture configuration; revisions inform pairing and interpretation. Only fixture-1/protocol-1 supported initially. | 06,09 |
| control.chrome, extension, versionSource | One to four bounded numeric dot-separated parts, max 32 chars each or null if unavailable; observed, operator or mixed | Chrome/extension versions needed by protocol. Use observed where reliable, else operator-confirmed. Mixed means extension observed and Chrome confirmed; if needed use operator provenance for both. No user-agent string. | 06,09 |
| control.choice; readiness; marker | accept/reject/null; observed/unavailable/ambiguous for each marker | Narrow fixture signals. An accepted choice requires an observed distinct choice marker. No click content or raw URL. | 06,09 |
| control.startBeforeNavigation | true, false or null | Coordinator observes Start and initial navigation when ordering can be justified. Null is unknown. | 01,06,09 |
| control.readyToChoice, navToChoice, choiceToStop | null or two safe integer endpoints in milliseconds, 0–300000, low ≤ high | Outward-rounded elapsed intervals in justified clock domain. No absolute timestamp. Includes Stop timing evidence used to prove window length. Timeout past contract bounds ends or invalidates the arm conservatively. | 01,06,09 |
| control.confirm | Object of six nullable booleans and interaction enum | Explicit operator checks for each arm: freshNormalUnusedSignedOut, sameDeviceLocale, sameCookieCacheSettings, sameEnabledExtensions, sameNetwork, sameStartingPage. Each boolean is true only if explicitly affirmed. interaction = default (none beyond protocol), fixture-script-1 (reserved for a separately versioned approved scenario) or unconfirmed. Main oracle requires default. No account, profile path, device fingerprint, locale string or settings values. | 06,09,10 |
| phases | Exact object: observation (standalone), baseline + post (controlled) | Phase value is null if unavailable, or object containing total and rows. Null phase is unknown, observed empty has zero and empty rows. | 06,07 |
| phases.*.total; total | Safe integer 0–10000 | Phase total equals row sum. Overall total sums available phases only, displayed as partial when status incomplete. | 06,07 |
| phases.*.rows | Array of objects, cumulative max 128 rows | Normalized aggregation with no duplicate domain/party/rule tuples per phase; cap before accepting more rows. | 03,07,10 |
| rows[].domain; party | Canonical registrable ASCII domain or null; first/third/unknown | PSL validated with 253-char bound. Named destination plus unknown top is valid; null domain always unknown. Party checked against site where both known; never infer company ownership. | 03,07 |
| rows[].rule | null or fixture-1-tracker | Derived from known authored rule for revision 1, controlled fixture only, exact intended canonical host and associated third-party registrable domain. Null = unclassified. Rule ID implies local authored provenance, not trust in a claim from a file. | 03,06,07 |
| rows[].count | Safe integer 1–10000 | Count eligible starts, never inferred completions. Zero represented by row absence in an available phase. | 01,06,07 |

Scope representation counts exact DNS hosts; registrable-domain aggregates may describe multiple allowed hosts within that domain. A controlled pair requires matching compatible effective scope entries and the required host coverage. Local entries represent scope established through the approved Chrome APIs. Imported entries are reported claims; compatibility cannot prove originating grants. Unknown effective grants cannot be serialized as an apparently complete controlled scope. When a safe bounded earlier scope is known, keep that scope with an incomplete reason.

## 9.4 Data invariants

- Require canonical, exact shape: no extras, duplicate keys, null outside nullable fields, unsafe strings, negative/fractional/unsafe integers, duplicate rows or impossible totals. Bounds apply before expensive work. Text identifiers are restricted to enums and tightly validated host/version/UUID grammars. Canonical ASCII DNS forms are lowercase, no trailing dot, no empty label/credentials/delimiters, and are validated consistently with the supported PSL revision. The synthetic fixture mapping is explicitly reserved/versioned.
- Standalone uses observation and limited coverage, control null and no synthetic match. Controlled uses baseline and post with fixture identity and fixture coverage. Control may carry unknown/invalid comparison conditions without making the whole receipt structurally invalid. First-party requires equality with the committed site; third-party requires difference; unknown is reserved for uncertainty under the classifier policy.
- Complete has no interruption reason and every phase is available. Incomplete has a reason, may have null phases, and remains incomplete when exported/reimported. A bounded, observed partial phase can be shown only as partial. A receipt with no safe observed phase should be an error/absence in UI, not fabricated empty data.
- Known timing intervals are bounded and ordered; when both known, the navigation-to-choice interval must be consistent with navigation no later than readiness. An observed choice requires observed choice marker; incomplete runs may lack marker and elapsed values. Positive eligibility requires evidence wholly inside timing tolerances, not merely a compatible point estimate.
- Classify first, then aggregate. Rule IDs are valid only with the committed supported fixture, known rule/domain tuple and revision. Preserve per-label splits within the same registrable domain. Current deterministic baseline includes no tracker rule. No sensitive data, arbitrary diagnostics or unknown metadata retained.

The finalizer enforces these same structural and semantic invariants and the full wire limits in §§9.7–9.8 on a candidate serialized receipt. Capture stays bounded in memory/session. Capacity exhaustion yields a valid bounded incomplete receipt with a capacity reason and clear unavailable phases where applicable, or a non-exportable error. No silent truncation into completeness is permitted. This protects receipt meaning (MVP-07), compatible transfer (MVP-08), and bounded, allowlisted data (MVP-10).

## 9.5 Schema versioning

The legacy version 1 contract in this section is preserved. Session 039-D adds explicit standalone version 2 dispatch in §9.11. Unsupported receipt, fixture or parser policy versions give safe rejection outcomes. Neither supported version is automatically migrated. Future migrations need a reviewed versioned adapter, privacy review, and explicit validation of eligibility compatibility.

### Canonical v1 receipt bytes

Emit every field of each present object in the order below. A nullable object emits the literal `null` when unavailable.

| Object | Field order |
|---|---|
| Receipt | `v`, `run`, `mode`, `status`, `reason`, `site`, `domainRev`, `scope`, `control`, `phases`, `total` |
| `scope` | `hosts`, `coverage` |
| `scope.hosts[]` | `scheme`, `host` |
| `control` | `fixture`, `revision`, `protocol`, `chrome`, `extension`, `versionSource`, `choice`, `startBeforeNavigation`, `readiness`, `marker`, `readyToChoice`, `navToChoice`, `choiceToStop`, `confirm` |
| `control.confirm` | `freshNormalUnusedSignedOut`, `sameDeviceLocale`, `sameCookieCacheSettings`, `sameEnabledExtensions`, `sameNetwork`, `sameStartingPage`, `interaction` |
| `phases` | `observation` for standalone. `baseline`, `post` for controlled. |
| Each available phase | `total`, `rows` |
| Each row | `domain`, `party`, `rule`, `count` |

Sort scope entries by `scheme`, then `host`. Sort each phase's rows by `domain`, then `party`, then `rule`. Compare strings in ascending ASCII lexicographic order, with null before strings. Keep each timing interval in its semantic low-endpoint, high-endpoint order. Duplicates and invalid values are rejected under the existing validation rules.

Use compact native JavaScript JSON spelling and escaping (`JSON.stringify` with default formatting), then encode as UTF-8 without a BOM or trailing newline. Emit integers in plain decimal and zero as `0`. Preserve allowed values, including case-sensitive revision strings, status, null and zero. Field and collection ordering and number spelling provide the canonical form. Reject invalid field values through the v1 validation rules.

### In-process serializer input

The offline serializer accepts exact v1 data records from trusted code in the same JavaScript realm. Each record uses the ordinary object prototype or a null prototype and has its required fields as own enumerable data properties. Arrays are ordinary dense arrays with own enumerable elements. Arbitrary external JavaScript objects and hostile Proxy objects are outside this API's supported input contract. Route external receipt bytes through the bounded parser in §9.7.

Construct fresh allowlisted records using own property descriptors. Check the own field inventory and reject accessors, custom serialization behavior, unsafe keys, extra metadata and malformed values without executing getters or serialization hooks. Traverse only the fixed schema and capped collections. Caller-supplied validation markers and eligibility flags cannot establish validity. Revalidate the exact emitted bytes through bounded structural parsing and domain validation. Serializer results keep `importEligible` and `comparisonEligible` false. Return a fixed safe rejection on invalid input or exhaustion.

## 9.6 Illustrative receipt examples

The complete controlled samples show the oracle. The incomplete sample retains a known available baseline, with an unavailable post phase. Illustrations are synthetic and do not represent tested captures.

### Example 1 — Complete controlled Accept

Illustrative, unmeasured. Versions and identifiers below are invented examples.

```json
{
  "v": 1,
  "run": "00000000-0000-4000-8000-000000000001",
  "mode": "controlled",
  "status": "complete",
  "reason": null,
  "site": "fixture.test",
  "domainRev": "psl-1",
  "scope": {
    "hosts": [
      {
        "scheme": "http",
        "host": "fixture.test"
      },
      {
        "scheme": "http",
        "host": "neutral.test"
      },
      {
        "scheme": "http",
        "host": "tracker.test"
      }
    ],
    "coverage": "fixture"
  },
  "control": {
    "fixture": "consent-demo",
    "revision": 1,
    "protocol": 1,
    "chrome": "150.0.0.0",
    "extension": "0.1.0",
    "versionSource": "operator",
    "choice": "accept",
    "startBeforeNavigation": true,
    "readiness": "observed",
    "marker": "observed",
    "readyToChoice": [
      9999,
      10001
    ],
    "navToChoice": [
      10499,
      10501
    ],
    "choiceToStop": [
      10499,
      10501
    ],
    "confirm": {
      "freshNormalUnusedSignedOut": true,
      "sameDeviceLocale": true,
      "sameCookieCacheSettings": true,
      "sameEnabledExtensions": true,
      "sameNetwork": true,
      "sameStartingPage": true,
      "interaction": "default"
    }
  },
  "phases": {
    "baseline": {
      "total": 2,
      "rows": [
        {
          "domain": "fixture.test",
          "party": "first",
          "rule": null,
          "count": 1
        },
        {
          "domain": "neutral.test",
          "party": "third",
          "rule": null,
          "count": 1
        }
      ]
    },
    "post": {
      "total": 3,
      "rows": [
        {
          "domain": "fixture.test",
          "party": "first",
          "rule": null,
          "count": 1
        },
        {
          "domain": "neutral.test",
          "party": "third",
          "rule": null,
          "count": 1
        },
        {
          "domain": "tracker.test",
          "party": "third",
          "rule": "fixture-1-tracker",
          "count": 1
        }
      ]
    }
  },
  "total": 5
}
```

### Example 2 — Complete controlled Reject

Illustrative, unmeasured. Versions and identifiers below are invented examples.

```json
{
  "v": 1,
  "run": "00000000-0000-4000-8000-000000000002",
  "mode": "controlled",
  "status": "complete",
  "reason": null,
  "site": "fixture.test",
  "domainRev": "psl-1",
  "scope": {
    "hosts": [
      {
        "scheme": "http",
        "host": "fixture.test"
      },
      {
        "scheme": "http",
        "host": "neutral.test"
      },
      {
        "scheme": "http",
        "host": "tracker.test"
      }
    ],
    "coverage": "fixture"
  },
  "control": {
    "fixture": "consent-demo",
    "revision": 1,
    "protocol": 1,
    "chrome": "150.0.0.0",
    "extension": "0.1.0",
    "versionSource": "operator",
    "choice": "reject",
    "startBeforeNavigation": true,
    "readiness": "observed",
    "marker": "observed",
    "readyToChoice": [
      9999,
      10001
    ],
    "navToChoice": [
      10499,
      10501
    ],
    "choiceToStop": [
      10499,
      10501
    ],
    "confirm": {
      "freshNormalUnusedSignedOut": true,
      "sameDeviceLocale": true,
      "sameCookieCacheSettings": true,
      "sameEnabledExtensions": true,
      "sameNetwork": true,
      "sameStartingPage": true,
      "interaction": "default"
    }
  },
  "phases": {
    "baseline": {
      "total": 2,
      "rows": [
        {
          "domain": "fixture.test",
          "party": "first",
          "rule": null,
          "count": 1
        },
        {
          "domain": "neutral.test",
          "party": "third",
          "rule": null,
          "count": 1
        }
      ]
    },
    "post": {
      "total": 2,
      "rows": [
        {
          "domain": "fixture.test",
          "party": "first",
          "rule": null,
          "count": 1
        },
        {
          "domain": "neutral.test",
          "party": "third",
          "rule": null,
          "count": 1
        }
      ]
    }
  },
  "total": 4
}
```

### Example 3 — Complete standalone

Illustrative, unmeasured. Versions and identifiers below are invented examples.

```json
{
  "v": 1,
  "run": "00000000-0000-4000-8000-000000000003",
  "mode": "standalone",
  "status": "complete",
  "reason": null,
  "site": "example.test",
  "domainRev": "psl-1",
  "scope": {
    "hosts": [
      {
        "scheme": "https",
        "host": "example.test"
      }
    ],
    "coverage": "limited"
  },
  "control": null,
  "phases": {
    "observation": {
      "total": 2,
      "rows": [
        {
          "domain": "example.test",
          "party": "first",
          "rule": null,
          "count": 2
        }
      ]
    }
  },
  "total": 2
}
```

### Example 4 — Complete empty standalone

Illustrative, unmeasured. Versions and identifiers below are invented examples.

```json
{
  "v": 1,
  "run": "00000000-0000-4000-8000-000000000004",
  "mode": "standalone",
  "status": "complete",
  "reason": null,
  "site": "example.test",
  "domainRev": "psl-1",
  "scope": {
    "hosts": [
      {
        "scheme": "https",
        "host": "example.test"
      }
    ],
    "coverage": "limited"
  },
  "control": null,
  "phases": {
    "observation": {
      "total": 0,
      "rows": []
    }
  },
  "total": 0
}
```

### Example 5 — Incomplete controlled

Illustrative, unmeasured. Versions and identifiers below are invented examples.

```json
{
  "v": 1,
  "run": "00000000-0000-4000-8000-000000000005",
  "mode": "controlled",
  "status": "incomplete",
  "reason": "continuity",
  "site": "fixture.test",
  "domainRev": "psl-1",
  "scope": {
    "hosts": [
      {
        "scheme": "http",
        "host": "fixture.test"
      },
      {
        "scheme": "http",
        "host": "neutral.test"
      },
      {
        "scheme": "http",
        "host": "tracker.test"
      }
    ],
    "coverage": "fixture"
  },
  "control": {
    "fixture": "consent-demo",
    "revision": 1,
    "protocol": 1,
    "chrome": "150.0.0.0",
    "extension": "0.1.0",
    "versionSource": "operator",
    "choice": null,
    "startBeforeNavigation": true,
    "readiness": "observed",
    "marker": "unavailable",
    "readyToChoice": null,
    "navToChoice": null,
    "choiceToStop": null,
    "confirm": {
      "freshNormalUnusedSignedOut": true,
      "sameDeviceLocale": true,
      "sameCookieCacheSettings": true,
      "sameEnabledExtensions": true,
      "sameNetwork": true,
      "sameStartingPage": true,
      "interaction": "default"
    }
  },
  "phases": {
    "baseline": {
      "total": 2,
      "rows": [
        {
          "domain": "fixture.test",
          "party": "first",
          "rule": null,
          "count": 1
        },
        {
          "domain": "neutral.test",
          "party": "third",
          "rule": null,
          "count": 1
        }
      ]
    },
    "post": null
  },
  "total": 2
}
```

## 9.7 Import validation contract

1. Require explicit file selection. Read only a single file, precheck 64 KiB, refuse excess and decode strictly as UTF-8. No platform sniffed MIME may bypass checks. No network read.
2. Use bounded duplicate-aware lexical parsing before constructing objects. Proposed limits: depth 8, ≤4096 tokens, each decoded string ≤253 chars, per-array ≤128, strict input grammar, total cap 10,000 and safe integers only. File budget limits transient memory; row cap keeps tables and paired rendering manageable. Reject duplicate object keys, including decoded escaped aliases, and forbidden keys __proto__, constructor and prototype at any depth. Native JSON.parse alone cannot reject duplicate keys; if a reviewed bounded token parser is unavailable, block import release.
   Count lexical JSON tokens after decoding: each opening/closing bracket or brace, colon, comma, complete string (including a member name), complete number, or true/false/null literal is one token. Whitespace and escape characters within a string add no tokens. Container depth counts the root object as 1 and increments for each nested array/object. This definition applies identically to export and import.
3. Accept supported version, strict nested field allowlist, all bounds, types and cross-field invariants. Reject unexpected or unsafe strings including HTML/script-like text, URL-like fields, invalid domains, credential-like payloads and free text outside allowlisted grammars. Semantic checks enforce scope/fixture and rule validity and totals. Plausible forgeries can pass a format check; eligibility labels conditions as reported rather than certifying origin.
4. Construct fresh allowed fields explicitly without spreading or merging untrusted objects. Keep bytes and untrusted values out of messages/storage/errors. Render only inert text and fixed controls; no innerHTML, URL binding or dynamic code. Send reconstructed candidate to the worker; worker revalidates before accepting the unsaved session record. Explicit Save is separate.
5. Reject with fixed safe codes FILE_SIZE, MALFORMED, UNSUPPORTED_VERSION, INVALID_FIELDS, INVALID_INVARIANT, UNSAFE_INPUT or READ_FAILED. No receipt creation, saved-state change, comparison selection change, outbound request, content execution, rejected payload persistence or echo.

## 9.8 Export contract

Explicit user action in the larger view generates an allowlisted serialized receipt. Show a format/content preview and sharing caution about sensitive domain information. Use a constant filename such as privacyreceipt-v1.json, packaged page local Blob and native download action; release the object URL after use. Exclude storage and browser identifiers, local flags and any raw content. Failure leaves the original receipt available and cannot save implicitly. No outbound transmission or downloads permission is proposed. Native download behavior is a runtime gate.

Before offering the local file, validate the exact canonical UTF-8 bytes under the same supported-version import contract: 64 KiB, depth 8, 4,096 tokens, cumulative 128 rows, 10,000 attempts, 16 effective hosts, and all remaining collection, structure and semantic limits. Validating an object alone is insufficient. Finalization and export both enforce the shared contract. Every successful unmodified export must be accepted by that same version of the importer. Failed serialization or validation produces only a safe error, no successful file, no saved-state mutation and no prohibited-field output. If capture capacity is exhausted, only an independently valid incomplete receipt can be exported.

## 9.9 Import origin and provenance

The local record marks generated/imported separately from saved/unsaved and capture status. Locally recorded gate/grants/markers and timing are observed only when established. Operator confirmations remain operator claims. Imported values preserve their declared evidence source but are displayed as reported, including versions and timing. Passing strict syntax/semantics does not authenticate history or verify fresh profiles. No signing, accounts or cloud verification.

**F-02 — Classification provenance.** The local reducer applies the intended exact-host fixture rule before aggregation; unrelated subdomains, suffix lookalikes and unrelated registrable domains do not match. Unmatched observations remain unclassified. Imported labels are reported classifications. Validate allowed class, rule ID, compatible registrable domain and fixture revision and reject inconsistent claims. The reduced rows cannot reproduce the original host-level observation; retain neither raw URLs nor additional original hostnames to make it reproducible. A compatible claim is no proof of tracking, collection or legal noncompliance.

**F-03 — Permission evidence.** Import requests or grants no browser access. An imported effective scope is a reported claim, separate from scope established locally through Chrome APIs, from operator confirmations and from independently measured fixture verification. Display those distinctions at comparison. Check compatible reported entries without asserting authentication. Unknown, missing or inconsistent required scope prevents pairing and cannot establish complete coverage.

## 9.10 Comparison eligibility contract

Return the first applicable stable reason per check in order, or a list in that order for independent failures. Show only fixed text; individual valid receipts remain accessible. Do not compute or return a diff for an ineligible pair.

| Order | Guard / safe code | User explanation |
|---|---|---|
| 1 | INVALID_RECEIPT / UNSUPPORTED_VERSION | A receipt could not be validated for this format. |
| 2 | DUPLICATE_RUN | Select distinct runs. Reject shared run ID, conflicting same-ID payload, duplicate record handle or exact canonical duplicate. |
| 3 | WRONG_MODE / INCOMPLETE | Both arms must be complete controlled captures. |
| 4 | CHOICE_MISSING / SAME_CHOICE | Both choices must be observed and opposite. |
| 5 | FIXTURE_MISMATCH / PROTOCOL_MISMATCH / PARSER_MISMATCH | Fixture, protocol and domain rules must match the supported revision. |
| 6 | SCOPE_UNKNOWN / SCOPE_MISMATCH / REQUIRED_HOST_BLOCKED | Require exact compatible scope entries and all required fixture hosts. Verify local scope through the extension's approved APIs and treat imported scope as reported. Missing expected oracle activity can invalidate an arm even when grants were reported as present. |
| 7 | CONDITION_UNCONFIRMED / ENVIRONMENT_MISMATCH | Versions match and each operator confirmation is true. Require the appropriate matching interaction policy, default for current oracle. A contradictory or unknown value fails. |
| 8 | MARKER_INVALID / LATE_START / NAVIGATION_MISMATCH | Readiness and choice must be unambiguous and ordered, with Start before initial fixture navigation, stable chosen document and no unmatched reload. |
| 9 | COVERAGE_GAP | Permission loss, relevant ambiguity, or worker uncertainty prevents comparison. These must already be reflected in incomplete state where applicable. |
| 10 | EARLY_STOP / TIMING_MISMATCH | Require proven full 10-second window (lower Stop bound ≥10000 ms), readiness-to-choice interval wholly within 9000–11000 ms, and worst-case pair navigation-to-choice difference ≤1000 ms. Unknown timing fails. |
| 11 | BASELINE_MISMATCH / ORACLE_MISMATCH | Compare canonical baseline rows against each other and the fixture oracle, then check the arm's expected post-choice counts. An unexpected/duplicated/missing eligible attempt fails current controlled-fixture comparison. |

Use the proof obligations above before emitting a verdict. Late Stop is allowed after window closure; attempts starting at or after the end are outside the proposed half-open observation window. Treat uncertain boundary overlap as incomplete. Ensure that a late Stop cannot hide a gap, and never internally promote structural receipt validity into eligibility. Unexplained baseline divergence suppresses the diff under the approved protocol.

## 9.11 Comparison calculation contract

Key rows per phase by canonical domain, relationship and rule ID. Compare matching keys deterministically, and aggregate once by known domain for presence sets and attempt totals. Unknown buckets stay visible with per-arm coverage, never imply matched domain identity. Distinguish shared/Accept-only/Reject-only domain presence from count differences for shared domains. Preserve relationship, rule provenance, scope and imported status for each arm. Compute baseline separately from post.

| Expected synthetic phase | Accept | Reject | Presence |
|---|---:|---:|---|
| Baseline | 2 | 2 | fixture.test and neutral.test shared, one attempt each per arm. |
| Post-choice | 3 | 2 | fixture.test and neutral.test shared, one attempt each per arm. tracker.test Accept-only, one attempt. |
| Total | 5 | 4 | Zero Reject-only domains. Neutral domain unclassified, synthetic match fixture-1-tracker. |

Counts describe eligible request attempts in this fixture only. They do not establish delivery, tracking intent, personal data collection or consent-law compliance.

## 9.12 Schema-to-MVP traceability

| ID | Field, validation or invariant | Future validation dependency |
|---|---|---|
| MVP-01 | Run identity and phase/cutoff fields; immutable finalized receipt. | Sentinel and idempotence evidence. |
| MVP-02 | Site and safe aggregate only; attribution IDs stay internal. | Verify initial, tab, frame and redirect joins. |
| MVP-03 | DomainRev, canonical domain, party and rule. | PSL private cases, lookalikes and synthetic exact matching. |
| MVP-04 | Status, continuity reason, no promotion on import. | Worker wake and terminal behavior. |
| MVP-05 | Effective exact scope, coverage, permission reason. | Grants and revocation races. |
| MVP-06 | Fixture/protocol, marker/time fields, expected phases. | Two counterbalanced fixture pairs; marker contract. |
| MVP-07 | Counts, null versus zero, cause and coverage. | Receipt clarity/accessibility. |
| MVP-08 | Strict v1, bounded validation, explicit transfer, local origin. | Cross-profile round trip, hostile file cases and inert rendering. |
| MVP-09 | Eligibility reasons, matched provenance, phase diff. | Negative pair cases and expected oracle diff. |
| MVP-10 | Explicit allowlists, no raw fields, local record and explicit delete. | Privacy sentinels, network confinement, quota and deletion races. |

## 9.11 Session 039-D owner-approved standalone v2 wire contract

The standalone v2 object has exactly these 12 top-level fields.

| Field | Required value or interpretation |
| --- | --- |
| `v` | Integer 2. |
| `policy` | `observational-start-v1`. Permanently identifies the dedicated fresh-document capture semantics below. |
| `run` | Existing lowercase receipt run UUIDv4. No browser- or account-linked identifier. |
| `mode` | `standalone`. |
| `status` | `finalized`. |
| `reason` | null. |
| `site` | Existing supported registrable domain or null. |
| `domainRev` | Existing pinned domain policy revision. |
| `scope` | Exact authorized scheme and hostname tuples under `hosts`, and `coverage: "limited"`. |
| `control` | null. |
| `phases` | Exactly one available `observation` phase with `total` and domain `rows`. Rows retain `domain`, `party`, `rule`, `count`. |
| `total` | Number of admitted starts, equal to the observation phase total and its row sum. |

Accepted Start precedes dedicated tab creation. Admission is limited to eligible request-start observations from qualified fresh-document lineage within authorized scope. Ordinary initial navigation and early unqualified observations are excluded. The first valid Stop synchronously closes admission. Late callbacks cannot alter the finalized result. The receipt represents admitted observations and may omit activity. Zero admitted observations does not establish zero network activity. Unavailable or interrupted runs have no portable successful receipt. No absolute timestamps, URLs or paths, browser identifiers, methods or resource types enter the wire.

The version-aware parser and deterministic serializer retain the existing byte, depth, token, collection and UTF-8 limits, duplicate-key rejection, domain categories and nested field inventory. Standalone v2 has no synthetic rule classification. Legacy v1 retains its original status, semantics and canonical byte order for viewing, explicit saving and re-export. No record migration occurs. Cross-version comparison is rejected. At the Session 039-D checkpoint, controlled v2 remained outside the accepted wire inventory. The frozen v1 synthetic controlled fixture remains tested. Portable fields establish reported data only.

## Session 040-C controlled v2 import and reported review

The approved Session 040-A contract adds controlled v2 with the same twelve top-level fields, finalized status, null reason, and a separate observational-start-controlled-v1 measurement policy. The approved portable fixture is consent-demo revision 1, protocol 1, site fixture.test and domain revision psl-1. Exact fixture scope, both non-null phases, validated row tuples and sums, required observed markers and intrinsic elapsed bounds apply. The separate policy identifies the single qualified initial-document admission allowed for a future controlled producer. It does not change standalone observations.

Controlled v2 can be viewed, explicitly imported into the existing local envelope, and canonically re-exported. It conveys reported conditions. Valid rows that disagree with the fixture oracle are viewable and ineligible for comparison. The Build-only workflow requires a compatible v2 pair with all reported conditions confirmed and then a separate operator affirmation that both runs followed the reviewed independent-profile protocol. Its review output confers neither runtime provenance nor product comparison eligibility. No controlled production capture or generation is enabled. The final served runtime fixture revision and bridge remain deferred under D4.
