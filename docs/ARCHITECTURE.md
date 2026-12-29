# Service boundaries

Browser → same-origin Next.js GET /api/health → fixed FastAPI GET /health → Pydantic response. Zod checks the response at the proxy and in the client. Only the server reads BACKEND_URL. A successful request proves process reachability only.

Later, FastAPI must verify session identity and ownership before calling services and user-scoped repositories with row-level security. Separate anonymous survey access from private routes. Keep provider keys server-side and generated summaries separate from raw evidence. Treat retrieved text as untrusted. See plan sections 3 and 10.9 for future worker isolation.
