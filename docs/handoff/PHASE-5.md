# Phase 5 — handoff
- Tool and model used: Codex GPT-6
- Date and time: Tue Dec 29 11:03:45 IST 2026
- Status: partial — local milestone
- If partial, the very next step: Build bounded discussions and a skeptical review.

## What was built
Publish consented surveys with QR, polling and hypothesis counts

## Files created or changed
- backend/app/api/v1/surveys.py
- backend/app/main.py
- backend/tests/__init__.py
- backend/tests/api/__init__.py
- backend/tests/api/test_surveys.py
- docs/STATUS.md
- frontend/app/respond/page.tsx
- frontend/app/studio/studio.css
- frontend/app/studio/surveys.tsx
- frontend/app/studio/tools.tsx
- frontend/lib/api/client.ts
- frontend/package-lock.json
- frontend/package.json
- frontend/tests/e2e/studio.spec.ts
- supabase/migrations/0005_surveys.sql
- This note, docs/HANDOFF.md, docs/STATUS.md and docs/DECISIONS.md

## How to run it
## Backend
```sh
cd /Users/kushal/Documents/hackathon
source ./local-env.sh
cd backend
uv sync --locked
uv run fastapi dev app/main.py --host 127.0.0.1 --port 8000
```

## Frontend
```sh
cd /Users/kushal/Documents/hackathon
source ./local-env.sh
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000 and select Check again. Expect Connected and the response from http://127.0.0.1:8000/health. API explorer at http://127.0.0.1:8000/docs. No environment files or keys needed. On a different machine substitute your checkout path. See [tests](docs/TEST_PLAN.md).
Visit http://127.0.0.1:3000/studio.

## Environment variables needed
HUNCHKIT_LOCAL, HUNCHKIT_DB, LLM_MODE via local-env.sh. Optional BACKEND_URL. No live keys required.

## Database migrations
Unapplied. Local-only persistence.
supabase/migrations/0001_profiles_projects.sql
supabase/migrations/0002_research.sql
supabase/migrations/0003_personas.sql
supabase/migrations/0004_sites.sql
supabase/migrations/0005_surveys.sql

## Tests run (real results)
Ruff lint and format, strict mypy, pytest, ESLint, Prettier, TypeScript, Next production build and Playwright. See docs/TEST_PLAN.md.
All checks passed!
40 files already formatted
Success: no issues found in 28 source files
10 passed in 0.31s
All matched files use Prettier code style!
✓ Compiled successfully in 207ms
  6 passed (12.1s)

## Manual checks done
Automated Chromium at 390, 820 and 1440 px. No physical devices.

## Known bugs and limits
One survey per project. Preserve the fragment link before reload. Loopback QR cannot be opened from a separate phone. Demo rate limit is per survey.
See Needs Kushal in docs/HANDOFF.md.

## Decisions made
One survey per project. Preserve the fragment link before reload. Loopback QR cannot be opened from a separate phone. Demo rate limit is per survey.

## What the next phase must do first
Build bounded discussions and a skeptical review.
