# Phase 4 — handoff
- Tool and model used: Codex GPT-6
- Date and time: Tue Dec 29 11:01:51 IST 2026
- Status: partial — local milestone
- If partial, the very next step: Add consented surveys and local QR presentation.

## What was built
Capture local Chromium findings, walkthroughs and fix prompts

## Files created or changed
- backend/app/api/v1/sites.py
- backend/app/main.py
- backend/tests/sitetest/test_site.py
- frontend/app/studio/sites.tsx
- frontend/app/studio/tools.tsx
- frontend/lib/api/client.ts
- frontend/playwright.config.ts
- frontend/scan.mjs
- frontend/tests/e2e/studio.spec.ts
- supabase/migrations/0004_sites.sql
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

## Tests run (real results)
Ruff lint and format, strict mypy, pytest, ESLint, Prettier, TypeScript, Next production build and Playwright. See docs/TEST_PLAN.md.
All checks passed!
36 files already formatted
Success: no issues found in 24 source files
9 passed in 0.27s
All matched files use Prettier code style!
✓ Compiled successfully in 329ms
  6 passed (6.5s)

## Manual checks done
Automated Chromium at 390, 820 and 1440 px. No physical devices.

## Known bugs and limits
Offline fixed demo only. Node Playwright, bounded scripted persona paths and selected axe rules. No streaming step feed, arbitrary URL testing or remote screenshot bucket.
See Needs Kushal in docs/HANDOFF.md.

## Decisions made
Offline fixed demo only. Node Playwright, bounded scripted persona paths and selected axe rules. No streaming step feed, arbitrary URL testing or remote screenshot bucket.

## What the next phase must do first
Add consented surveys and local QR presentation.
