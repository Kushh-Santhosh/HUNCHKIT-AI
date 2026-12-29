# Integration 1 — Select live AI and isolate mock tests
Tue Dec 29 12:28:33 IST 2026 · Codex · Partial

## What changed and how to verify
Runtime defaults to live. Use LLM_MODE=mock before sourcing local-env.sh for fixtures. Run LLM_MODE=live uv run python smoke.py from backend for a manual provider check.

## Files
- backend/.env.example
- backend/app/ai/provider.py
- backend/app/api/v1/groups.py
- backend/app/api/v1/sites.py
- backend/app/main.py
- backend/smoke.py
- backend/tests/unit/test_provider.py
- frontend/app/studio/page.tsx
- frontend/playwright.config.ts
- local-env.sh
- This note, HANDOFF.md and STATUS.md

## Checks
Ran backend Ruff check and formatting, strict mypy, pytest, frontend ESLint, Prettier, typecheck, production build and mock Playwright at 390, 820 and 1440 px. See TEST_PLAN.md for commands.
Success: no issues found in 34 source files
14 passed in 0.35s
✓ Compiled successfully in 259ms
  6 passed (13.4s)

## Limits and next action
All six preflights returned HTTP 503 because backend/.env is absent. No Anthropic requests or cost. Configure development keys privately, then rerun.
