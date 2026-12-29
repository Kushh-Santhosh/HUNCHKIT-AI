# Share a survey over Wi-Fi

Use a trusted private network and demo data. The local survey uses HTTP. Anyone with the link can answer until the survey closes. A phone on a guest network may be isolated from the Mac.

## Start on this Mac

Backend, terminal 1

```sh
cd ~/Documents/hackathon
export LLM_MODE=mock
source ./local-env.sh
cd backend
uv run fastapi dev app/main.py --host 127.0.0.1 --port 8000
```

Studio and phone listener, terminal 2

```sh
cd ~/Documents/hackathon
source ./local-env.sh
cd frontend
npm run dev:phones
```

Open http://127.0.0.1:3000/studio on the Mac. Create a project, edit the five questions and predictions, and publish. Select **Present live**. Scan the QR from a phone on the same Wi-Fi. The link includes a private token after the hash. Keep the presenter tab open and save the link before reloading. Do not share screenshots containing the QR beyond the intended respondents.

Only the survey page, its CSS and script, and two anonymous JSON operations are available on port 3100. The studio and FastAPI stay on loopback. The launcher chooses the first private IPv4 address on a supported interface. For multiple adapters, run `ipconfig getifaddr en0` on the Mac and launch with `SURVEY_IP=$(ipconfig getifaddr en0) npm run dev:phones` if en0 is Wi-Fi. If a firewall prompt appears, allow the survey process only on a trusted network. Test opening the survey on one phone before presenting. Look for a saved response and a matching count in the studio within a few seconds.

## Venue Wi-Fi with client isolation

An optional HTTPS tunnel can publish **only the survey listener**. This is external sharing and was not started. Use an approved tunnel provider and a stable HTTPS endpoint. With an already configured Cloudflare Tunnel, for example, point its public hostname to http://127.0.0.1:3100 with no other services or fallback routes. Start the frontend with the assigned origin before publishing, substituting your actual hostname.

```sh
SURVEY_IP=127.0.0.1 SURVEY_PUBLIC_ORIGIN=https://survey.example.org npm run dev:phones
```

Keep the original browser Origin header intact. Do not tunnel ports 3000 or 8000. Verify the phone link and consent flow. Close the survey, shut down any tunnel and stop both terminals with Ctrl+C after use. A new Wi-Fi address or tunnel hostname requires restarting the launcher and replacing the origin in saved survey links while retaining the fragment.
