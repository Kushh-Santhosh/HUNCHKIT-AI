# Local API

FastAPI serves GET /health. Next.js proxies it through GET /api/health with an uncached three-second timeout and 502 on upstream failure. Open http://127.0.0.1:8000/docs for the exact method and schema list. The routes below use /api/v1 on both servers. Private routes resolve ownership from the HttpOnly cookie.

|Method|Path|Result|
|---|---|---|
|POST|/auth/signup, /auth/login, /auth/logout|Start or end a session. Logout takes JSON null.|
|GET, POST|/projects|List or create a private project|
|GET, PATCH|/projects/{pid}|Read, rename, archive or restore|
|POST|/projects/{pid}/research, /personas, /interviews|Save source analysis, append a persona batch or add a question keyed for retry|
|POST|/projects/{pid}/focus, /kill|Run a bounded panel or skeptical review|
|POST|/projects/{pid}/scan|Check the bundled fixture with explicit permission|
|GET|/projects/{pid}/scan-progress|Current completed steps in the single local worker|
|POST|/projects/{pid}/publish, /close|Publish one survey or close it|
|POST|/public/questions, /public/respond|Pass the opaque token in JSON. No account required.|
|GET|/projects/{pid}/live, /report|Owner-only counts and evidence export|

401 requires a new sign-in. 404 hides unavailable projects or surveys. 409 indicates conflict. 422 requires valid inputs. 429 asks clients to wait. 502 and 503 indicate upstream or configuration failure. The current demo uses FastAPI detail errors on v1 routes. Standardized production error envelopes are pending.
