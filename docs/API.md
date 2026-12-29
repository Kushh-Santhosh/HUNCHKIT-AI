# Health contract

GET /health on FastAPI returns HTTP 200 and `{"status":"ok"}`. No credentials or request body. POST returns 405. See /docs and /openapi.json.

GET /api/health on Next.js returns the validated result without caching. Timeout (3 seconds), transport errors, redirects, invalid JSON, unexpected status fields or upstream errors produce HTTP 502 with code HEALTH_UNAVAILABLE, message and request_id. Check the backend and retry. No other paths are forwarded.

Private /api/v1 resources and public survey endpoints in plan section 9 are future contracts.
