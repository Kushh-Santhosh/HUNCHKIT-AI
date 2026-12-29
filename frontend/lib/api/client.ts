// Shared workspace requests.
export async function api<T>(
  path: string,
  data?: object,
  method = data ? "POST" : "GET",
): Promise<T> {
  const r = await fetch("/api/v1/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data
      ? JSON.stringify(path === "auth/logout" ? null : data)
      : undefined,
    cache: "no-store",
  });
  const value = await r.json();
  if (!r.ok)
    throw new Error(
      typeof value.detail === "string"
        ? value.detail
        : "Check your entries and retry.",
    );
  return value;
}
export type Project = {
  id: string;
  title: string;
  problem: string;
  solution: string;
  audience: string;
  geography: string;
  business_model: string;
  archived: boolean;
};
