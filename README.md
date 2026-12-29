# HunchKit

Open [the local research studio](http://127.0.0.1:3000/studio) and enter a public HTTPS URL, a brief description and permission. No signup is needed locally. The [manual workspace](http://127.0.0.1:3000/workspace) remains available. Use [the demo script](docs/DEMO.md) for a full walkthrough. Start with [the handoff](docs/HANDOFF.md).

Use Node 24+ with npm, Python 3.12 and uv. In two dedicated terminals run these blocks. The helper keeps tool caches under the repository and changes HOME for that shell. Close each terminal after stopping the service with Ctrl+C.

For same-Wi-Fi QR sharing, see [phone surveys](docs/PHONE_SURVEYS.md). These commands select live AI. Set LLM_MODE=mock instead for the labelled fixture demo. For live configuration see [development](docs/DEVELOPMENT.md).

## Backend
```sh
cd /Users/kushal/Documents/hackathon
export LLM_MODE=live
source ./local-env.sh
cd backend
uv sync --locked
uv run fastapi dev app/main.py --host 127.0.0.1 --port 8000
```

## Frontend
```sh
cd /Users/kushal/Documents/hackathon
export LLM_MODE=live
source ./local-env.sh
cd frontend
npm ci
npm run dev:phones
```

Open http://127.0.0.1:3000 and select Check again. Expect Connected and the response from http://127.0.0.1:8000/health. API explorer at http://127.0.0.1:8000/docs. The technical scan works without a key. Live personas require ANTHROPIC_API_KEY and LLM_MODEL in backend/.env. Without Wi-Fi, use SURVEY_IP=127.0.0.1 npm run dev:phones. On a different machine substitute your checkout path. See [tests](docs/TEST_PLAN.md).
