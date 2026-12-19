# Consent fixture offline contract

Session 022 implements the offline portion of BLD-011 for `consent-demo`, fixture revision 1 and protocol revision 1. The fixture reuses the versioned identity and exact HTTP scope in the existing domain policy. Its resource and page definitions live under `tools/`. The earlier untracked `probe-1` feasibility server and browser harness have a different schedule and stay separate. [Frozen oracle](../../docs/01-understand/mvp-requirements.md#fixture-oracle) · [Controlled methodology](../../docs/01-understand/consent-methodology.md) · [Architecture §8.14](../../docs/02-plan/architecture.md#814-controlled-fixture-architecture)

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

Run `node --test tests/unit/consent-fixture.test.mjs` from the repository root for the offline rehearsal.
