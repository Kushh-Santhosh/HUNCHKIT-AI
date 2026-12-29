# Public page checks

Use the project site-test form. Supply a public HTTPS origin or public page path and confirm permission for that exact host. The isolated demo remains available at the default fixture URL. The user must confirm again if the URL changes.

The reader checks robots.txt, resolves addresses for every fetch, blocks non-public addresses, pins TLS connections and rejects off-origin redirects. It allows up to three HTML pages, three stylesheets and 14 total requests, with at least one second between request starts. It skips credentials, query strings, action routes and authentication pages. The browser renders sanitized copies offline at 390 and 1440 px. No forms, scripts, remote images or authenticated state are loaded in the snapshots. Findings need visual confirmation on the full site. Network timings cover the HTML request only. Persona comments are simulations and never direct browser actions.

## Authorized checks, 29 December 2026

- fensta.in returned HTTP 307 for robots.txt to www.fensta.in. The origin guard stopped before following the redirect.
- fensta-frontend-ashen.vercel.app returned HTTP 200 for /, /explore and /events. Six snapshots rendered. One 390 px snapshot flagged six small controls. No login, signup, form submission or model calls occurred.

## Resumed practice checks — 29 December 2026

Only the two approved practice sites were checked after resumption. No form interactions, accounts, or writes. TodoMVC redirected to /todomvc/ on the same host and returned 200. Books to Scrape returned 200 at /. The offline renderer produced four snapshots. At 390 and 1440 px respectively, the static layout heuristic flagged 2 and 3 small controls on TodoMVC and 61 and 68 on Books to Scrape. These counts are candidates for visual review, not confirmed live accessibility violations. Scripts and forms were omitted.

## URL-first browser run

The 29 December live-mode Books to Scrape run captured /, /index.html and /catalogue/category/books_1/index.html at 390 and 1440 px. The first two URLs may represent the same page. Per snapshot, the static heuristic flagged 61 small controls on mobile and 68 on desktop. These are candidate findings, not unique confirmed defects. No external forms, login or purchase flows were used. The provider had no configuration and no persona results were created.
