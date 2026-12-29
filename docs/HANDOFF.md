# Handoff — integration 4 verified

Resumed on 29 December. Both authorized practice sites returned HTTP 200 and produced four offline snapshots. See SITE_CHECKS.md. Next: integration 5, survey-only Wi-Fi sharing.
## Stopped at integration 4 — public site checks

Local implementation committed at tag integration-4. The guarded HTTPS reader, offline Chromium rendering, permission form and tests are in place. Ruff, formatting, strict mypy, ESLint, Prettier, TypeScript and production build passed. 17 backend tests and 6 browser tests passed. Local PostgreSQL verified RLS on 25 tables. Temporary test servers and browsers have exited. No pushes or deployments.

Kushal revoked permission for all his sites, including Fensta, www and the Vercel site. Do not visit them again. Earlier observations in SITE_CHECKS.md are historical only. Do not retry the redirect or request permission for it.

## Exact next step after resume

Complete only the pending integration 4 practice-site verification first. Use the existing reader and offline renderer on https://demo.playwright.dev/todomvc and https://books.toscrape.com only, read-only, no accounts, no form interactions or submissions. Respect robots, origin and address checks. Do not substitute other targets. Record actual results and any blocked checks. Then continue to integration 5, which has not started: survey-only phone access on the LAN, QR URL, venue tunnel documentation and checks. Keep authoring and API services private. At last inspection no usable Wi-Fi LAN address was available.

Integrations 1–3 are locally committed and tagged. Do not redo them. Live provider and hosted database verification remain blocked by absent backend/.env. No paid calls were made.

## Needs Kushal
- Supply a development Supabase project and review migrations before applying them. Hosted auth and RLS remain unverified. Local data uses authenticated SQLite.
- No backend/.env was present. Live Anthropic verification needs a separately configured key and model. Use mock mode for the demo.
- No pushes or deployments. External checks are limited to the two practice sites above, only after resume.

## Remaining implementation work
The phase tags are local milestones. The demo uses SQLite project documents. Before hosted use, complete normalized migrations and user-scoped repositories, SSR refresh, and two-user RLS tests. Live generation needs separate smoke verification. The site test now polls local scan progress but the rules, pages and paths are fixture-specific. One survey per project, loopback-only QR and exact-match agreement detection remain limits. No Phase 9 work has started.

### [Integration 1 — Select live AI and isolate mock tests](handoff/INTEGRATION-1.md)
Runtime defaults to live. Use LLM_MODE=mock before sourcing local-env.sh for fixtures. Run LLM_MODE=live uv run python smoke.py from backend for a manual provider check.

All six preflights returned HTTP 503 because backend/.env is absent. No Anthropic requests or cost. Configure development keys privately, then rerun.

### [Integration 2 — Add one-search research and verify citations](handoff/INTEGRATION-2.md)
Empty live source enables one Claude search. Paste founder evidence to skip search. Links must match a returned search result. Invalid or missing citations show an error.

Automated checks used fixtures. No live search was possible without backend/.env.

### [Integration 3 — Route development persistence through Supabase and test RLS](handoff/INTEGRATION-3.md)
Added authenticated PostgREST storage and restricted survey RPC. Seven migrations passed locally with RLS on 25 tables and two-user isolation. See DEVELOPMENT.md.

No hosted project configured. No hosted migration, existing data transfer or remote isolation check. Project feature data uses a JSON workspace snapshot.
