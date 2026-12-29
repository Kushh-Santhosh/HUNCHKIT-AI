// Only the liveness endpoint is reachable through this proxy.
import { health } from "@/lib/api/health";
export async function GET() {
  try {
    const url = new URL(
      "/health",
      process.env.BACKEND_URL || "http://127.0.0.1:8000",
    );
    const result = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
    if (!result.ok) throw new Error("Unhealthy response");
    return Response.json(health.parse(await result.json()), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      {
        code: "HEALTH_UNAVAILABLE",
        message: "Check FastAPI and retry.",
        request_id: crypto.randomUUID(),
      },
      { status: 502 },
    );
  }
}
