// Forward only same-origin JSON and the HttpOnly session.
import { NextRequest } from "next/server";
async function forward(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (!path.startsWith("/api/v1/")) return new Response(null, { status: 404 });
  if (
    req.method !== "GET" &&
    ((req.headers.get("origin") !== req.nextUrl.origin &&
      req.headers.get("origin") !== "http://" + req.headers.get("host")) ||
      req.headers.get("content-type") !== "application/json")
  )
    return new Response(null, { status: 403 });
  try {
    const response = await fetch(
      (process.env.BACKEND_URL || "http://127.0.0.1:8000") + path,
      {
        method: req.method,
        body: req.method === "GET" ? undefined : await req.text(),
        headers: {
          "Content-Type": "application/json",
          cookie: "hk=" + (req.cookies.get("hk")?.value || ""),
        },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      },
    );
    const headers = new Headers({
      "content-type":
        response.headers.get("content-type") || "application/json",
      "cache-control": "no-store",
    });
    const cookie = response.headers.get("set-cookie");
    if (cookie) headers.set("set-cookie", cookie);
    return new Response(response.body, { status: response.status, headers });
  } catch {
    return Response.json(
      { detail: "Start the backend and retry." },
      { status: 502 },
    );
  }
}
export { forward as GET, forward as POST, forward as PATCH };
