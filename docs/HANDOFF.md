# Handoff — URL-first studio

Latest tag: url-first-v1. Read [the verification note](handoff/URL-FIRST.md). The primary route is /studio. The previous manual project flow remains available at /workspace. The studio and backend were left running on loopback ports 3000 and 8000 with the survey-only listener on the private Wi-Fi address, port 3100.

## Next action

Check for backend/.env without printing its contents. Once the founder has configured ANTHROPIC_API_KEY and LLM_MODEL, run a fresh authorized Books to Scrape assessment through /studio in live mode. Verify exactly three distinct personas, link choices, screenshot references, any stuck points, and real usage. Do not substitute fixtures on failure. The provider rereads the file on each call. Do not visit any of Kushal’s own sites.

## Needs Kushal

- backend/.env is absent. Only a sample exists. Live mode requires a privately configured Anthropic key and model. All six preflights stopped before billing.
- A development Supabase project is required for actual migrations and hosted two-user checks. Local SQL tests passed against all seven migrations. No hosted or production project was touched.
- A physical phone on the same network is required to confirm venue routing. The LAN address on this run was 192.168.1.7. The launcher redetects it each time.

## Site limits

Never use Kushal’s sites. Only https://demo.playwright.dev/todomvc and https://books.toscrape.com are authorized for external checks, read-only, without accounts or form interaction. Both returned 200 and produced two offline snapshots each. See SITE_CHECKS.md for the observations. The static renderer omits scripts and forms.

### [Integration 1 — Select live AI and isolate mock tests](handoff/INTEGRATION-1.md)
Runtime defaults to live. Use LLM_MODE=mock before sourcing local-env.sh for fixtures. Run LLM_MODE=live uv run python smoke.py from backend for a manual provider check.

All six preflights returned HTTP 503 because backend/.env is absent. No Anthropic requests or cost. Configure development keys privately, then rerun.

### [Integration 2 — Add one-search research and verify citations](handoff/INTEGRATION-2.md)
Empty live source enables one Claude search. Paste founder evidence to skip search. Links must match a returned search result. Invalid or missing citations show an error.

Automated checks used fixtures. No live search was possible without backend/.env.

### [Integration 3 — Route development persistence through Supabase and test RLS](handoff/INTEGRATION-3.md)
Added authenticated PostgREST storage and restricted survey RPC. Seven migrations passed locally with RLS on 25 tables and two-user isolation. See DEVELOPMENT.md.

No hosted project configured. No hosted migration, existing data transfer or remote isolation check. Project feature data uses a JSON workspace snapshot.

### Integration 4 — practice verification

Tags integration-4 and integration-4-verified. Read-only public checks complete within static snapshot limits. No AI requests. All test processes stopped.

### [Integration 5 — Serve anonymous surveys over Wi-Fi and verify QR links](handoff/INTEGRATION-5.md)
Use npm run dev:phones from frontend. The suite decoded the displayed QR and submitted through 192.168.1.7:3100 at all three widths. Private routes returned 404. RLS checks passed on 25 tables. See PHONE_SURVEYS.md.

Verified from Chromium on the Mac. Physical phone and optional tunnel untested. No servers left running.
