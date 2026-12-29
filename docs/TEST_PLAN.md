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

Before implementing private resources, add cross-account tests per section 13. No external data or model access is needed here.
