// Validate both sides of the proxy boundary.
import { z } from "zod";
export const health = z.object({ status: z.literal("ok") });
export async function checkHealth() {
  const response = await fetch("/api/health", {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Health check failed");
  return health.parse(await response.json());
}
