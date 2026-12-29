// Start isolated local services for the browser suite.
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 65000,
  use: { baseURL: "http://127.0.0.1:3000" },
  webServer: [
    {
      command:
        "uv run --locked fastapi dev app/main.py --host 127.0.0.1 --port 8000",
      cwd: "../backend",
      env: {
        HUNCHKIT_LOCAL: "1",
        LLM_MODE: "mock",
        HUNCHKIT_DB:
          (process.env.TMPDIR || "/tmp") + "/e2e-" + process.pid + ".sqlite",
      },
      url: "http://127.0.0.1:8000/health",
    },
    {
      command: "npm run dev -- --hostname 127.0.0.1",
      url: "http://127.0.0.1:3000",
    },
  ],
});
