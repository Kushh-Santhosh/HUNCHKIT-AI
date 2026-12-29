# Public page checks

Use the project site-test form. Supply a public HTTPS origin or public page path and confirm permission for that exact host. The isolated demo remains available at the default fixture URL. The user must confirm again if the URL changes.

The reader checks robots.txt, resolves addresses for every fetch, blocks non-public addresses, pins TLS connections and rejects off-origin redirects. It allows up to three HTML pages, three stylesheets and 14 total requests, with at least one second between request starts. It skips credentials, query strings, action routes and authentication pages. The browser renders sanitized copies offline at 390 and 1440 px. No forms, scripts, remote images or authenticated state are loaded in the snapshots. Findings need visual confirmation on the full site. Network timings cover the HTML request only. Persona comments are simulations and never direct browser actions.

## Authorized checks, 29 December 2026

- fensta.in returned HTTP 307 for robots.txt to www.fensta.in. The origin guard stopped before following the redirect.
- fensta-frontend-ashen.vercel.app returned HTTP 200 for /, /explore and /events. Six snapshots rendered. One 390 px snapshot flagged six small controls. No login, signup, form submission or model calls occurred.
