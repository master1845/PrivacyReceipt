# Understand closure and Stage 02 handoff

15 December 2026. The owner approved formal Stage 01 — Understand closure, the revised MVP and the Stage 01C findings subject to runtime validation. At closure, Stage 02 required separate authorization. The later Plan authorization is recorded in the [decision log](../DECISIONS.md#stage-02a-authorization-and-schedule--15-december-2026).

- **Problem.** People checking a website's consent choices may struggle to tell which external domains appeared in browser observations, whether that changed across choices, and what they can conclude.
- **Approved initial audience.** Chrome-based manual QA testers and web developers. The three retained questionnaire summaries do not establish recurring demand or an underserved segment. Outreach is closed. [Discovery](discovery.md).
- **Differentiation hypothesis.** A guided comparison in the user's own browser could reduce the work of obtaining and interpreting a matched pair of measurements. Readable receipts with permission scope, method, provenance and incomplete-run warnings may aid review and handoff. Competitor overlap is substantial and a workflow advantage is unverified. [Competitor evidence](discovery.md#competitor-comparison).
- **Frozen scope and measurement.** Use the [owner-approved MVP and acceptance checks](mvp-requirements.md) and the [consent protocol](consent-methodology.md). The deterministic fixture is synthetic. Runtime outcomes and release readiness remain unverified.
- **Technical constraints and gates.** First validate lawful package rights if external data is considered, effective initiator and destination grants, capture coverage and attribution, worker continuity and profile isolation, then demonstrate exact fixture counts, safe import/export and zero leakage of synthetic sensitive markers. Chrome exposes a subset of activity. [Technical feasibility review](technical-feasibility.md).

## Risk register

| Risk | Severity | Mitigation | Validation stage | Fallback |
|---|---|---|---|---|
| Host permissions limit coverage or adoption | High | Request the smallest fixture grant and display effective scope. Check both initiators and destinations. | Plan permission UX, Build/Test MVP-01 and MVP-05 | Keep an allowlisted capture with explicit scope. Avoid claims of arbitrary-site discovery. |
| Request attribution or worker continuity fails | High | Define tab/document boundaries, exclude unresolved events and surface gaps. | Build/Test MVP-02 and MVP-04 | Offer bounded standalone receipts where attribution remains supportable. Suppress controlled comparison when continuity is uncertain. |
| Profiles diverge or state carries between arms | High | Use fresh normal profiles, matched conditions and two counterbalanced pairs. | Test MVP-06 and MVP-09 | Preserve standalone receipts with coverage notes if controlled comparison cannot be demonstrated reliably. |
| Sensitive data leaks via capture, import or export | Critical | Reduce at capture, use a strict schema, validate imports before use, and check synthetic markers across outputs. | Plan threat model, Test MVP-08 and MVP-10, Review release artifacts | Hold distribution of the affected flow until the leakage gate passes. |
| External dataset rights or match semantics are unclear | High if bundled | Require reviewed rights, pinned provenance and matching tests before inclusion. | Plan if considered, Review before distribution | Ship synthetic fixture labels and leave other domains unclassified. |
| Recurring demand is unvalidated | Medium | Keep claims limited to the observed questionnaire evidence and scope to the demonstrable QA job. | Plan scope review and final Review of claims | Treat the release as a demonstrator. Avoid claims of demand or adoption. |
| Competitor overlap limits differentiation | Medium | Center evaluation on guided local pairing, readable evidence and explicit coverage. | Plan positioning and Review against documented overlap | Describe supported capabilities and limits without a uniqueness claim. |
| Competition deadline and submission rules remain uncertain | High | Keep the 27 December internal target and verify organizer-provided rules before submission when authoritative material is available. | Ship and submission readiness | Preserve a runnable candidate and evidence pack. Treat eligibility and cutoff as unresolved. [Competition requirements](../CONTEST_REQUIREMENTS.md). |

## Questions for Plan

1. What is the smallest host grant and tab/document lifecycle model that covers the fixture and communicates limited live coverage?
2. How will the worker restore bounded state and signal gaps, including races between navigation, permission changes and Stop?
3. What versioned allowlist will contain only safe receipt fields, encode provenance and validity, and reject incompatible or hostile imports?
4. How will the fixture establish deterministic request counts and signal readiness and manual choice without collecting browsing details?

The owner approved two fresh profile pairs in opposite run order, ten-second initial observation windows, all ten acceptance criteria, standalone receipts if the comparison proves unreliable, and synthetic classifications first. External datasets remain conditional on licensing and matching verification. [Final approval evidence](../../evidence/sessions/008-understand-final-publication.md).
