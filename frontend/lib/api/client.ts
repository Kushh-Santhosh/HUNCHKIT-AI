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
  stage?: string;
  failure?: string;
  ai_mode?: string;
  url?: string;
  people?: {
    name: string;
    id: string;
    version: number;
    segment: string;
    goal: string;
    objection: string;
    evidence: string;
  }[];
  chats?: Record<string, { id: string; question: string; reply: string }[]>;
  scan?: {
    ai_error?: string;
    issues: {
      file: string;
      width: number;
      severity: string;
      evidence: string;
      fix: string;
    }[];
    pages: { file: string; width: number; image: string; load: number }[];
    walks: {
      steps?: {
        page: string;
        label: string;
        reaction: string;
        action: string;
      }[];
      name: string;
      goal: string;
      thought: string;
      step: string;
      outcome: string;
    }[];
  };

  discussion?: { id: string; speaker: string; text: string; person: string }[];
  review?: {
    risks: string[];
    tests: string[];
    competitors: string[];
    source: string;
  };

  research?: {
    citations?: { title: string; url: string; claim: string }[];
    source: string;
    source_ids: number[];
    finding: string;
    segments: string[];
    unknowns: string[];
    run: { mode: string };
  };
  id: string;
  title: string;
  problem: string;
  solution: string;
  audience: string;
  geography: string;
  business_model: string;
  archived: boolean;
};
export type Props = {
  p: Project;
  busy: boolean;
  act: (path: string, data?: object) => Promise<void>;
};
