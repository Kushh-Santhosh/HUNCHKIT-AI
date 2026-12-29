"use client";
// Display only a fresh, validated result.
import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkHealth } from "@/lib/api/health";
export default function Home() {
  const [attempt, retry] = useState(0);
  const [status, setStatus] = useState<"ok" | "error" | null>(null);
  useEffect(() => {
    let active = true;
    checkHealth().then(
      (data) => {
        if (active) setStatus(data.status);
      },
      () => {
        if (active) setStatus("error");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <main className="mx-auto max-w-2xl px-6 py-14 sm:py-24">
      <header className="flex items-center gap-2 text-xl font-bold tracking-tight">
        <Activity className="text-teal-700" aria-hidden />
        HunchKit
      </header>
      <h1 className="mt-16 text-4xl font-semibold tracking-tight">
        API health
      </h1>
      <p className="mt-3 text-slate-600">
        Check the connection from Next.js to FastAPI.
      </p>
      <section className="my-7 rounded-2xl border p-6 shadow-sm">
        <code className="text-sm">GET /health</code>
        <div role="status" className="mt-5">
          {status === "ok" ? (
            <>
              <h2 className="text-2xl font-semibold text-teal-800">
                Connected
              </h2>
              <pre className="mt-3">{JSON.stringify({ status })}</pre>
            </>
          ) : status === "error" ? (
            <>
              <h2 className="text-xl font-semibold text-red-800">
                Check failed
              </h2>
              <p>Start FastAPI, check BACKEND_URL and try again.</p>
            </>
          ) : (
            "Checking connection…"
          )}
        </div>
      </section>
      <Button
        className="min-h-11 bg-teal-800 px-5 text-white hover:bg-teal-900"
        disabled={!status}
        onClick={() => {
          setStatus(null);
          retry((n) => n + 1);
        }}
      >
        <RefreshCw aria-hidden />
        Check again
      </Button>
      <a href="/studio" className="block mt-8 underline">
        Open research studio
      </a>
    </main>
  );
}
