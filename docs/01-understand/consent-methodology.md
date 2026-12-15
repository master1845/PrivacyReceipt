# Consent comparison methodology

## Prepare each pair

Use two fresh, unsigned-in **normal Chrome profiles**, one per choice. Use the same Chrome and extension versions, device, locale, fixture revision and starting page. Match cookie and cache settings, enabled extensions and network conditions. Grant the same exact HTTP(S) host scope in both profiles for the fixture page, request initiators and destinations. Keep the profiles unused until capture. Do not clear browser data. Record these conditions as structured receipt fields where observable and as explicit operator confirmations otherwise. A receipt import cannot establish that a profile was fresh.

For the deterministic demonstration, use a versioned fixture with a fixed request schedule, controlled first- and third-party hosts, no service worker, and no caching of the fixture responses. Keep the fixture URL in operator instructions only. Persist and exchange a fixture identifier and revision, without the raw URL. Use the planned [fixture oracle and acceptance checks](mvp-requirements.md).

## Run both arms

1. In a blank selected tab, grant the required scope, explicitly start capture and then navigate to the fixture. Capture starts before the navigation. Wait for the fixture's readiness cue while recording the initial load as baseline. Stop and repeat in a fresh profile if loading fails or the banner is absent.
2. Wait **10 seconds after the readiness cue**. Manually select **Accept optional cookies** in one arm and **Reject optional cookies** in the other. Use a distinct choice marker and record the observed choice and elapsed time without persisting click contents or full URLs. Fixture timing validation uses a tolerance of **±1 second** around the baseline target and requires the two navigation-to-choice intervals to differ by at most **1 second**.
3. Keep the same tab open and observe **10 seconds after the choice**, with no other interaction by default. Stop explicitly after the window closes. Events after the post-choice deadline remain outside the comparison window, even if the operator stops late. Early Stop makes the arm incomplete. Record any additional scripted interaction identically in both arms or mark the pair unmatched.
4. Export the sanitized receipt and import it in the other profile for a local side-by-side comparison. Show the baseline and post-choice phases separately. Compare per-domain counts of eligible **request attempts** and whether a domain appeared in accept only, reject only, or both. Preserve coverage notes on each arm.
5. Repeat with two more fresh profiles in reverse order. Run the first pair accept then reject, and the second reject then accept. Both valid pairs must reproduce the fixture oracle. Report repeats and failures together. Two pairs are a practical deterministic check and do not estimate variation on public websites.

The owner approved two fresh-profile pairs in opposite order and ten-second initial windows. The windows keep a manual demo short and leave time for the fixture's defined events. Verify the readiness cue, timing tolerance, and event delivery on the target Chrome version. Change timing only by updating and versioning the protocol, then rerun both arms under the same revision.

## Decide whether the comparison is valid

- **Comparable within declared coverage.** Both arms have distinct runs and opposite confirmed choices, equivalent conditions and grants, complete windows and no known attribution ambiguity affecting a measured result. Preserve the initial-load baseline in each arm. A different baseline makes a simple post-choice attribution inconclusive unless the fixture oracle explicitly accounts for it.
- **Incomplete or incomparable.** Late capture, a missed or ambiguous choice, unknown grants, permission loss, early stop, a required host outside scope, interrupted capture with uncertain continuity, unmatched reload/navigation, different settings, or an unexplained baseline discrepancy prevents a valid paired result. Show the reason and allow independent receipts where usable. An invalid import cannot supply a comparison arm.
- **Coverage limitation.** Browser-restricted requests, ungranted hosts, memory-cache hits, service-worker reuse and unattributed events may be invisible. An observed cache marker may explain a result but cannot establish complete coverage. Dedicated fresh profiles and controlled fixture responses reduce state carryover. They cannot hold real-site variation, server-side state or experimentation constant. [Stage 01C API and isolation findings](technical-feasibility.md).

Report what Chrome exposed during these runs. A request attempt does not establish delivery, personal data collection, or legal compliance. A repeatable fixture difference establishes a result under the fixture's controlled conditions. Live-site differences remain descriptive.
