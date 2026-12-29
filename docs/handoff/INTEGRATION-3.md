# Integration 3 — Route development persistence through Supabase and test RLS
Tue Dec 29 12:31:35 IST 2026 · Codex · Partial

## What changed and how to verify
Added authenticated PostgREST storage and restricted survey RPC. Seven migrations passed locally with RLS on 25 tables and two-user isolation. See DEVELOPMENT.md.

## Files
- .github/workflows/ci.yml
- backend/.env.example
- backend/app/api/v1/surveys.py
- backend/app/repositories/cloud.py
- backend/app/repositories/projects.py
- backend/app/security/auth.py
- backend/app/services/projects.py
- docs/DEVELOPMENT.md
- frontend/package-lock.json
- frontend/package.json
- frontend/rls.mjs
- local-env.sh
- supabase/migrations/0007_workspace.sql
- This note, HANDOFF.md and STATUS.md

## Checks
Ran backend Ruff check and formatting, strict mypy, pytest, frontend ESLint, Prettier, typecheck, production build and mock Playwright at 390, 820 and 1440 px. See TEST_PLAN.md for commands.
Success: no issues found in 38 source files
15 passed in 0.43s
✓ Compiled successfully in 290ms
  6 passed (13.6s)

## Limits and next action
No hosted project configured. No hosted migration, existing data transfer or remote isolation check. Project feature data uses a JSON workspace snapshot.
