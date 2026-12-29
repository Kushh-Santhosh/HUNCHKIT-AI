# HunchKit

Open [the local research studio](http://127.0.0.1:3000/studio) after starting both services. Use [the demo script](docs/DEMO.md) for a full walkthrough. Start with [the handoff](docs/HANDOFF.md).

Use Node 24+ with npm, Python 3.12 and uv. In two dedicated terminals run these blocks. The helper keeps tool caches under the repository and changes HOME for that shell. Close each terminal after stopping the service with Ctrl+C.

For same-Wi-Fi QR sharing, see [phone surveys](docs/PHONE_SURVEYS.md). These commands run a mock demo. For live configuration see [development](docs/DEVELOPMENT.md).

## Backend
```sh
cd /Users/kushal/Documents/hackathon
export LLM_MODE=mock
source ./local-env.sh
cd backend
uv sync --locked
uv run fastapi dev app/main.py --host 127.0.0.1 --port 8000
```

## Frontend
```sh
cd /Users/kushal/Documents/hackathon
export LLM_MODE=mock
source ./local-env.sh
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000 and select Check again. Expect Connected and the response from http://127.0.0.1:8000/health. API explorer at http://127.0.0.1:8000/docs. No environment files or keys needed. On a different machine substitute your checkout path. See [tests](docs/TEST_PLAN.md).
