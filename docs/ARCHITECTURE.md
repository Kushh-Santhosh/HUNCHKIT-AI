# Service boundaries

Browser → same-origin Next.js GET /api/health → fixed FastAPI GET /health → Pydantic response. Zod checks the response at the proxy and in the client. Only the server reads BACKEND_URL. A successful request proves process reachability only.

Later, FastAPI must verify session identity and ownership before calling services and user-scoped repositories with row-level security. Separate anonymous survey access from private routes. Keep provider keys server-side and generated summaries separate from raw evidence. Treat retrieved text as untrusted. See plan sections 3 and 10.9 for future worker isolation.

## Local demo after Phase 8

With local-env.sh, the browser sends same-origin JSON through Next.js to FastAPI. Passwords use salted scrypt hashes and session cookies use random tokens with server-side digests and a one-hour lifetime. SQLite stores project documents by owner and ID. Anonymous survey endpoints validate a token hash and never return private project fields. Survey counts come from unique response keys. This is single-machine demo storage. Concurrent edits to a project document can overwrite each other.

The default model mode is mock. A single Python adapter handles structured model responses. Local site checks use a Node Playwright child process with requests fulfilled from three bundled HTML files. Progress files are temporary. Screenshots remain in the private project document. There is no public crawler, remote storage, deployed service or production authentication rollout.
