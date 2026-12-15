# PrivacyReceipt — Master project plan
Version 0.1 | 3 December 2026 | Status: proposed baseline

## Recovery note — 15 December 2026

This is the original proposed baseline, retained for historical context. The revised working roadmap is in [`docs/00-master-plan.md`](docs/00-master-plan.md). Its recovery gate and schedule supersede the original stage dates and “in progress” status below. Product and stack proposals remain unvalidated. See [`docs/DECISIONS.md`](docs/DECISIONS.md) for the decision trail.

## Contest charter
Workshop: 28 November 2026. Expected deadline: 28 December 2026 (unverified exact cutoff). Internal submission: 27 December. Solo, new project; public source, genuine commit history, AGENTS.md, tests, Codex evidence pack, runnable release or live URL and setup instructions. Never publish employer code, customer data or credentials. Optional: @codex reviews, skills, scheduled tasks and GitHub Actions. Source: contest text supplied by participant; confirm official rules before submission.

Judging: lifecycle coverage 30; Codex capability fit 25; model/reasoning discipline 20; engineering craft 15; originality/problem value 10. Do not fabricate evidence or scores. Participant owns decisions and verifies outputs. ChatGPT planning is not evidence of Codex execution.

## Product charter
PrivacyReceipt — Every website leaves a footprint. Get your receipt.
Problem hypothesis: ordinary web users cannot readily understand which external services a page contacts or whether rejecting cookies changes observed tracking. Target: privacy-conscious everyday users; secondary: researchers and developers. Validate with voluntary interviews and competitor research. No claim of proven demand or novelty yet.

MVP: user-initiated local network observation, known tracker classification with provenance and unknown/infrastructure categories, readable receipt, controlled consent comparison, interactive domain graph, JSON export and printable report. Proposed secondary features: cookie metadata counts, historical receipts, website comparison and transparent exposure scoring. Stretch: fingerprinting, policy comparison and PDF export. Do not block trackers or claim legal violations. Score only if defensible; otherwise show raw metrics. Never infer personal data collection solely from a request.

Proposed stack: Chrome MV3, TypeScript, React, Tailwind, Vite, WebRequest, Cookies API if justified, IndexedDB, tldts, Cytoscape.js, Vitest, Playwright, GitHub Actions and GitHub Pages. Validate API access, service worker lifecycle, permissions, browser isolation and dataset license before committing. No backend or paid API assumed. Monitor only with explicit opt-in; minimize permissions; discard URL paths/query strings, bodies, cookie values and identifiers; local retention/deletion; no telemetry. Architecture: browser events -> sanitization -> classification -> aggregation -> local storage -> receipt/graph/comparison/export.

## Roadmap and exit gates
| Dates (Dec) | Stage | Deliverables / exit gate |
|---|---|---|
| 3–4 | Understand | Problem hypothesis, interviews, competitor matrix, API/dataset feasibility, risks and measurable MVP; sources and unknowns recorded |
| 5–6 | Plan | PRD, architecture, threat model, wireframes, backlog, AGENTS.md; decisions reviewed |
| 7–15 | Build | Capture, classifier, receipt, graph, consent comparison, export; incremental commits and tests |
| 16–18 | Test | Fixture sites, unit/integration/browser tests, consent isolation, privacy leakage and performance checks; failures documented |
| 19–20 | Review | Genuine Codex PR review if available, security and accessibility checks, resolved findings |
| 21–22 | Document | README, privacy/security notes, setup, methodology, limitations, evidence index |
| 23–24 | Ship | Versioned extension ZIP, clean-profile install verification, public landing page if feasible |
| 25–26 | Automate | CI checks, release build, licensed dataset update checks via reviewed PR, regression workflow |
| 27 | Submit | Public access check, evidence pack, runnable release, final compliance audit |
| 28 | Buffer | Only if official cutoff permits |

Testing, review, documentation and evidence collection run throughout. If schedule slips, cut scoring/history/PDF before core features. No Chrome Store approval dependency.

## Repository and evidence
Root: README.md, AGENTS.md, LICENSE (choose after license review), PRIVACY.md, SECURITY.md, package.json, manifest/build config. src/{background,popup,dashboard,engine,storage,reports,utils}; data/; tests/{unit,integration,e2e,fixtures}; docs/01-understand through 08-automate; evidence/{sessions,screenshots,model-usage.md,evidence-pack.md}; .github/workflows/.
Each genuine Codex session: ID, date, stage, task, actual model and reasoning effort, rationale, capability used, prompt, output/artifact, verification commands/results, human decisions, commit/PR link, redactions. Leave unknowns blank; never invent logs. Proposed effort: high for architecture/security/complex debugging; medium for implementation and tests; low for routine docs; adjust based on actual available models and task complexity. Capture failed attempts and corrective actions. Review public evidence for secrets.

## Stage 1 — Understand (in progress)
Research candidates: Ghostery, Privacy Badger, Blacklight, Firefox protections, Chrome DevTools, SR Privacy Monitor. Verify features using primary sources; compare consent experiments, reproducibility, local processing, evidence export, graph and limitations. Differentiation hypothesis: reproducible consent comparisons with evidence receipts, not just tracker counts. Interview 3–5 consenting users without collecting sensitive data; ask about last cookie banner experience, current tools, comprehension and desired action. No invented responses.
Feasibility checks: Chrome WebRequest host permissions and tab attribution, service worker restarts, cookies partitioning, tracker dataset licensing/version, domain ownership ambiguity, browser cache and consent state isolation. Compare fresh profiles or isolated contexts with matched duration/actions, record browser version and blockers, repeat runs; label incomplete scans. Use synthetic fixture pages first. Do not automate consent clicks on arbitrary sites for MVP.
Proposed acceptance targets (not measured): fixture classification matches expected labels; exact request counts for controlled fixture; no raw secrets persisted/exported; consent diff reproducible on controlled fixture; clean-profile install succeeds; users can explain receipt in usability test. Define performance and coverage targets after spike.
Open decisions: official deadline and evidence format, OS/setup, dataset/license, capture permission UX, cookie scope, scoring methodology, controlled session mechanism, name availability. No implementation or Codex sessions completed as of this baseline.

## First Codex session (planned, not executed)
Ask Codex to produce a sourced discovery report and feasibility plan without implementation code. Include problem/target users, competitor matrix, MV3 constraints, dataset licensing, consent experiment methodology, privacy threat assumptions, MVP acceptance criteria and unresolved questions. Require verifiable links, label unverified claims, and save to docs/01-understand/discovery.md. Record actual model/effort and verification in evidence/sessions/001-understand.md. High effort proposed, subject to availability.
