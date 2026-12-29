# Integration 2 — Add one-search research and verify citations
Tue Dec 29 12:29:41 IST 2026 · Codex · Partial

## What changed and how to verify
Empty live source enables one Claude search. Paste founder evidence to skip search. Links must match a returned search result. Invalid or missing citations show an error.

## Files
- backend/app/ai/web_research.py
- backend/app/ai/workflows/research.py
- backend/app/api/v1/interviews.py
- backend/app/api/v1/reports.py
- backend/tests/unit/test_web.py
- frontend/app/studio/tools.tsx
- frontend/lib/api/client.ts
- This note, HANDOFF.md and STATUS.md

## Checks
Ran backend Ruff check and formatting, strict mypy, pytest, frontend ESLint, Prettier, typecheck, production build and mock Playwright at 390, 820 and 1440 px. See TEST_PLAN.md for commands.
Success: no issues found in 37 source files
15 passed in 0.39s
✓ Compiled successfully in 265ms
  6 passed (13.5s)

## Limits and next action
Automated checks used fixtures. No live search was possible without backend/.env.
