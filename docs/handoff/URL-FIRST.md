# URL-first studio — handoff

- Date: 29 December 2026
- Tool: Codex
- Status: Local flow verified. Paid live AI verification blocked by missing backend/.env.

## What changed

The studio starts with a single permission form. A session-owned project records progress, inferred product and audience, three role-specific goals, observed issues and each visitor’s simulated actions and reactions. The UI polls every 750 ms during the run. Follow-up tools include discussion, risk review, survey, optional research and interviews. The older project workflow moved to /workspace.

## Files changed
- README.md
- backend/app/ai/workflows/journey.py
- backend/app/api/v1/start.py
- backend/app/main.py
- backend/app/sitetest/public.py
- backend/tests/api/test_start.py
- docs/API.md
- docs/DECISIONS.md
- docs/DEMO.md
- docs/HANDOFF.md
- docs/SITE_CHECKS.md
- docs/STATUS.md
- docs/TEST_PLAN.md
- docs/handoff/URL-FIRST.md
- frontend/app/page.tsx
- frontend/app/studio/journey.css
- frontend/app/studio/page.tsx
- frontend/app/studio/results.tsx
- frontend/app/studio/tools.tsx
- frontend/app/workspace/page.tsx
- frontend/lib/api/client.ts
- frontend/tests/e2e/journey.spec.ts
- frontend/tests/e2e/studio.spec.ts

## Running and configuration

Use the two terminal commands in README.md. Open http://127.0.0.1:3000/studio. Runtime LLM_MODE=live reads ANTHROPIC_API_KEY and LLM_MODEL from the private backend/.env. No schema migration. Test suites force mock mode. Local guest projects use the existing private session and project storage.

## Verification

- Ruff check passed. 55 files passed formatting. Strict mypy checked 43 sources. pytest passed 26 tests in 0.45 seconds.
- ESLint, Prettier, Next type generation, TypeScript and production build passed.
- PostgreSQL RLS suite passed on 25 tables. Playwright passed 9 tests in 17.6 seconds at widths 390, 820 and 1440.
- Inspected the mobile first screen and corrected checkbox overflow. Verified the live-mode browser error page with Books to Scrape. Three public URLs, six screenshots, zero personas. Missing key/model prevented provider contact. No paid calls.
- Technical checks inspect sanitized static pages, not executable client scripts. Visitors choose only from a graph of up to three captured pages. Live operation may make one inference call plus up to three decisions for each of three visitors. Reactions are simulations. No form interaction, external login or payment behavior.
- Guest sessions are local by default. Hosted anonymous signup and real AI results remain unverified. Server restarts interrupt running assessments.

## Next step

Once the private provider configuration is available, repeat the authorized Books to Scrape run and confirm the live outputs. No other sites are needed.
