// Only an anonymous survey listener is reachable from the LAN.
import { networkInterfaces } from "node:os";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
const addresses = Object.entries(networkInterfaces())
  .filter(([name]) => /^en\d+$|^wl/.test(name))
  .flatMap(([, rows]) =>
    rows
      .filter(
        (r) =>
          r.family === "IPv4" &&
          !r.internal &&
          /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(r.address),
      )
      .map((r) => r.address),
  );
const host = process.env.SURVEY_IP || addresses[0];
if (host !== "127.0.0.1" && !addresses.includes(host))
  throw Error(
    "Connect to private Wi-Fi or set SURVEY_IP=127.0.0.1 for local testing.",
  );
const origin = "http://" + host + ":3100";
const published = new URL(process.env.SURVEY_PUBLIC_ORIGIN || origin);
if (
  published.origin !== origin &&
  (published.protocol !== "https:" ||
    published.origin !== process.env.SURVEY_PUBLIC_ORIGIN)
)
  throw Error("Use a bare HTTPS tunnel origin.");
const files = new Map(
  [
    ["/respond", ["text/html", "index.html"]],
    ["/survey.js", ["text/javascript", "survey.js"]],
    ["/survey.css", ["text/css", "survey.css"]],
  ].map(([path, [type, file]]) => [
    path,
    [type, readFileSync(new URL("./phone/" + file, import.meta.url))],
  ]),
);
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  const end = (status, body = "", type = "application/json") => {
    res.writeHead(status, { "Content-Type": type + "; charset=utf-8" });
    res.end(body);
  };
  const path = req.url;
  if (req.method === "GET" && files.has(path)) {
    const [type, body] = files.get(path);
    return end(200, body, type);
  }
  if (
    req.method !== "POST" ||
    !["/api/v1/public/questions", "/api/v1/public/respond"].includes(path)
  )
    return end(404);
  if (
    ![origin, published.origin].includes(req.headers.origin) ||
    req.headers["content-type"] !== "application/json"
  )
    return end(403);
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 4096) return end(413);
      chunks.push(chunk);
    }
    const response = await fetch("http://127.0.0.1:8000" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: Buffer.concat(chunks),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return end(response.status, "{}");
    const value = await response.json();
    return end(
      200,
      JSON.stringify(
        path.endsWith("/questions")
          ? { questions: value.questions }
          : { saved: value.saved },
      ),
    );
  } catch {
    return end(502, "{}");
  }
});
server.requestTimeout = 15000;
server.listen(3100, host, () => {
  console.log("Survey listener", origin, "· QR origin", published.origin);
  const next = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3000",
    ],
    {
      stdio: "inherit",
      env: { ...process.env, NEXT_PUBLIC_SURVEY_ORIGIN: published.origin },
    },
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, () => {
      next.kill(signal);
      server.close();
    });
  next.once("exit", (code) => {
    server.close();
    process.exitCode = code ?? 0;
  });
});
