# Decisions

- 2026-12-29 — Preserve the existing Next.js scaffold and exact plan copy to resume interrupted setup.
- 2026-12-29 — Use a fixed health proxy to avoid forwarding arbitrary routes. Disable caching so an outage is visible.
- 2026-12-29 — Keep dependencies and caches local through local-env.sh. Use mock mode and disable site testing by default.
- 2026-12-29 — Use strict mypy alongside TypeScript to check both services. Defer database and model clients until their phases.
- Phase 1 — SQLite for demo. Supabase token verification path untested, no auto-refresh or hosted project persistence.
- Phase 2 — Single pasted source per run, no live verification. Local results replace the current analysis. Remote migrations are schema drafts.
- Phase 3 — Demo replies use fixed stances. Each version has one transcript. Live output not verified.
- Phase 4 — Offline fixed demo only. Node Playwright, bounded scripted persona paths and selected axe rules. No streaming step feed, arbitrary URL testing or remote screenshot bucket.
- Phase 5 — One survey per project. Preserve the fragment link before reload. Loopback QR cannot be opened from a separate phone. Demo rate limit is per survey.
- Phase 6 — Mock debate uses two scripted rounds. Competitors are unknown unless explicitly supplied and identified. Local storage retains the latest panel.
- Phase 7 — Heuristic extraction and identical-answer warnings only. No validation score or model-generated statistics.
- Phase 8 — Local mock demo only. No physical phone, hosted demo, live AI, hosted CI or Supabase verification. Site paths are scripted. See docs/DEMO.md.
- URL-first v1 — Issue a private guest session for direct starts, keep manual projects under /workspace, limit model navigation to previously captured links and retain observations when AI fails.
