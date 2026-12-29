# Local verification

From the repository root with ports 3000 and 8000 free, run in a dedicated terminal.

```sh
source ./local-env.sh
cd backend
uv sync --locked
uv run ruff check .
uv run ruff format --check .
uv run mypy --strict app tests
uv run pytest -q
cd ../frontend
npm ci
npm run lint
npm run format:check
npm run typecheck
npm run build
npx playwright install chromium --only-shell
npm test
```

pytest checks the response and rejects POST. Playwright starts both development servers, checks live JSON and horizontal fit at 390, 820 and 1440 pixels, interrupts one request and retries by keyboard. For a manual outage check, stop FastAPI and select Check again. Expect Check failed. Restart it and retry. GitHub Actions runs the same suite on pushes and pull requests with mock mode enabled.

The studio suite signs up, reloads, signs out and back in, runs research, generates personas, interviews one, scans the bundled site and checks screenshots, publishes a survey, submits consented answers in an isolated context, observes counts, runs the group and risk review, checks the report and closes, archives and restores. Rerun npm test for a second rehearsal. Browser sessions use disposable SQLite files under the local temporary directory. Unit and API tests cover cross-account denial, retry identity, restricted targets, survey consent and closure, panel membership, missing evidence and agreement. No hosted services are exercised.

## Survey sharing

Use npm run test:rls for disposable database checks. The Playwright suite defaults to loopback. To exercise the current Mac Wi-Fi address on a trusted network, run TEST_SURVEY_IP=$(ipconfig getifaddr en0) npm test from frontend after sourcing the repository helper. The suite decodes screenshots of the actual QR, opens the decoded link in a new context, checks anonymous submission and counts, and checks that private routes return 404 through port 3100.

The URL-first suite uses the offline demo in mock mode at all three widths, checks the permission control, three cards, six step images, results on reload and follow-up controls. The backend suite covers omitted permission, cross-session denial, restricted URLs and live configuration failure with no model response. A separate live check requires the private backend configuration. Stop existing servers before running Playwright on the default ports.
