# Handoff — start here
Latest integration: 3 — Route development persistence through Supabase and test RLS. Read the entries below in order.
Latest local milestone [Phase 8](handoff/PHASE-8.md). See its limits before continuing.
Next step: Review the remaining integration gaps in HANDOFF.md before any hosted work. Stop at Phase 8.

## Needs Kushal
- Supply a development Supabase project and review migrations before applying them. Hosted auth and RLS remain unverified. Local data uses authenticated SQLite.
- No backend/.env was present. Live Anthropic verification needs a separately configured key and model. Use mock mode for the demo.
- Public hosting and external testing are excluded. Use the local browser for demonstrations.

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
