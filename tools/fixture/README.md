# Consent fixture

Session 022 implements the offline portion of BLD-011 for `consent-demo`, fixture revision 1 and protocol revision 1. Session 023 adds an independent Node HTTP service under `tools/` that serves the approved inert page and images. The fixture reuses the identity and exact HTTP scope in the existing domain policy. The earlier untracked `probe-1` feasibility harness has a different schedule. [Frozen oracle](../../docs/01-understand/mvp-requirements.md#fixture-oracle) · [Controlled methodology](../../docs/01-understand/consent-methodology.md) · [Architecture §8.14](../../docs/02-plan/architecture.md#814-controlled-fixture-architecture)

## Schedule

| Phase | Intentions in order |
|---|---|
| Baseline, both arms | `GET http://fixture.test/`; `GET http://neutral.test/baseline-neutral.png` |
| Post-choice, Accept | `GET http://fixture.test/acknowledgement.png`; `GET http://neutral.test/post-neutral.png`; `GET http://tracker.test/post-tracker.png` |
| Post-choice, Reject | `GET http://fixture.test/acknowledgement.png`; `GET http://neutral.test/post-neutral.png` |

The five routes are local implementation details for the approved resource roles. The page and acknowledgement are first-party. The neutral resources are third-party and unclassified. The approved exact tracker host uses the authored `fixture-1-tracker` rule in the existing compatible controlled context. Expected totals are 2 + 3 = 5 for Accept and 2 + 2 = 4 for Reject.

## Offline interfaces

`createConsentFixture()` returns a single run with `snapshot()` and `dispatch(event)`. A dispatch returns a frozen snapshot, one-time resource intentions, and a cue or null. A caller consumes each intention batch once in order. Every event carries an explicit nonnegative monotonic safe-integer `atMs` in one synthetic clock. Pass ordinary same-realm data records. Only named scalar fields and the run's choice-cue reference participate in dispatch.

| Event | Transition |
|---|---|
| `prepare-baseline` | `initial` → `baseline`, issuing the document intention. |
| `resource-result` with `id` and `ok: true` | The document success issues the baseline neutral intention. Its success moves the run to `ready` and emits its one readiness cue. Post-choice successes settle required intentions. |
| `manual-choice` with `choice: "accept"` or `"reject"` | From `ready`, 9,000 through 11,000 ms inclusive after readiness. Emits one choice cue, records `choice + 10,000 ms` as the deadline and enters `awaiting-acknowledgement`. |
| `acknowledge-choice` with the issued `cue` reference and `accepted: true` | An injected offline acknowledgement verdict for that choice, before its unchanged deadline, moves the run to `post-choice` and issues its fixed post-choice batch. |
| `stop` | Reaches `complete` when all required results have succeeded and at least 10,000 ms has elapsed from the choice. Late Stop leaves the deadline unchanged. |
| `abort`, invalid transitions, duplicate choices or acknowledgements, or failed or missing required inputs at Stop | Fixed terminal failure. Neither terminal state issues any further effects. |

The cue reference associates an injected verdict with this offline run. The first-party acknowledgement resource is a distinct post-choice asset. The upper cutoff on the offline acknowledgement is the existing half-open observation window. BLD-012 owns the runtime acknowledgement latency proof, sender validation, cross-context clock bounds and navigation-to-choice pair skew checks. No timers run inside this fixture. A fixture result describes the local rehearsal and its intentions. Only a future authorized runtime check can establish when Chrome starts or captures a request.

`fixtureResponse(scheme, host, method, route)` returns a fixed HTML or PNG response for the allowlisted tuples and the same fixed 404 for all other tuples. Every response is `no-store`. `renderFixturePage(state)` returns inert HTML snapshots with a live status region and labeled native controls, enabled in the ready snapshot. Actual event binding and DOM updates are future adapter work. The CSP permits an inline data PNG icon and forbids script and connections. No HTTP asset is referenced in the HTML. Validate whether Chrome emits an icon or other incidental eligible request before using this fixture for acceptance. The oracle requires zero unexplained eligible attempts. Redirect attribution is a separate scenario.

## Local HTTP service

`await startFixtureService(port = 0)` from `fixture-service.mjs` returns a frozen handle with the bound `host`, actual `port` and an async `close()` function. The listener binds to `127.0.0.1`. Pass 0 to let the OS choose a port. Call and await `close()` in a `finally` block to release the listener and its connections. Repeated calls share the same shutdown result. Invalid ports, bind failures and shutdown errors reject with fixed messages.

The service matches a single, literal `Host` field and the original request target against the approved GET tuples. It rejects port suffixes (including `:80`), alternate host spellings, query strings, and encoded or absolute-form targets. A request that reaches the handler and misses the allowlist receives the fixed `no-store` 404. HEAD suppresses its body under HTTP semantics. Parser errors, CONNECT and upgrades close the socket. Request bodies and expectations are unsupported. The service stores no request data, serves fixed bytes and has no outbound network path.

Run the tests from the repository root.

```powershell
node --test tests/unit/consent-fixture.test.mjs
node --test tests/unit/fixture-service.test.mjs
```

The service tests connect directly to an ephemeral loopback port and send the bare synthetic Host field. The approved browser origin remains the HTTP URL in the schedule. Browser origin compatibility, reserved-name mapping and Chrome capture require separate runtime verification.

## Future browser adapter

The served document has disabled controls and a fixed status. The Node service does not execute or advance the controller. An authorized adapter needs these interfaces.

| Interface | Minimum runtime behavior |
|---|---|
| Navigation and manual events | Use one controller per document with an explicit monotonic integer millisecond clock. Match the original navigation to the first intention and settle it once without a second document GET. Bind the two existing buttons to trusted click events and accept explicit Stop and abort inputs through the reviewed runtime interface. |
| DOM updates and cues | Update the existing status text and button disabled states from the snapshot. Publish the one-time readiness and choice cues through a separately reviewed local interface. |
| Resource dispatch | Consume issued image intentions once in order at the exact approved HTTP URLs. Bind load and error handlers before assigning each URL and settle each outcome by resource ID. After a choice, wait for the validated verdict before dispatching any post-choice image, including the acknowledgement image. |
| BLD-012 acknowledgement | Use a separately validated verdict for the current document and choice. Associate the verdict with the original in-memory cue reference before passing it to the controller. A missed, invalid or late verdict fails the run under the existing contract. |

Executing that adapter in the page requires owner approval. The proposed change is to add one fixed inline adapter with the existing controller logic and authorize its reviewed bytes with a CSP `script-src` hash. Extend the current `img-src data:` only with the four existing HTTP image URLs in the schedule. Keep the restrictive default, current base/form/frame restrictions and blocked network connections from scripts. This would change the approved document bytes and CSP, so the owner must also decide any fixture revision implications before implementation. A BLD-012 local cue and verdict interface requires separate approval. [Session 023 evidence](../../evidence/sessions/023-fixture-runtime-infrastructure.md)
