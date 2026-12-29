"use client";
// Each tab resumes its own session-scoped run from the URL fragment.
import { useEffect, useState } from "react";
import { ArrowRight, Globe2, ScanLine } from "lucide-react";
import { api, Project } from "@/lib/api/client";
import Results from "./results";
import "./studio.css";
import "./journey.css";
export default function Studio() {
  const [id, select] = useState(""),
    [project, set] = useState<Project>(),
    [error, say] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    function restore() {
      const hash = location.hash.slice(1);
      select(/^[a-f0-9-]{36}$/.test(hash) ? hash : "");
      set(undefined);
      say("");
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  useEffect(() => {
    if (!id) return;
    let active = true,
      timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const p = await api<Project>("projects/" + id);
        if (!active) return;
        set(p);
        if (p.stage !== "Complete" && p.stage !== "Failed")
          timer = setTimeout(poll, 750);
      } catch (e) {
        if (active) say(String(e));
      }
    };
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);
  return (
    <main className="studio journey">
      <header>
        <strong>HunchKit</strong>
        {id ? (
          <button
            onClick={() => {
              location.hash = "";
            }}
          >
            New test
          </button>
        ) : (
          <a href="/workspace">Workspace</a>
        )}
      </header>
      {error && <p role="alert">{error}</p>}
      {!id ? (
        <form
          className="launch"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            wait(true);
            say("");
            try {
              const result = await api<{ id: string }>("start", {
                url: String(data.get("url")).trim(),
                description: data.get("description"),
                permission: data.has("permission"),
              });
              location.hash = result.id;
            } catch (e) {
              say(String(e));
            } finally {
              wait(false);
            }
          }}
        >
          <ScanLine size={36} aria-hidden />
          <h1>Paste your website URL</h1>
          <div className="url">
            <Globe2 aria-hidden size={21} />
            <input
              aria-label="Paste your website URL"
              type="url"
              required
              name="url"
              maxLength={1500}
              placeholder="https://example.com"
              onChange={(e) => {
                const checkbox = e.currentTarget.form?.querySelector(
                  "input[type=checkbox]",
                );
                if (checkbox instanceof HTMLInputElement)
                  checkbox.checked = false;
              }}
            />
          </div>
          <label>
            What is your startup about?
            <textarea
              name="description"
              rows={2}
              maxLength={500}
              placeholder="Who do you help, and what can they do here?"
            />
          </label>
          <label className="confirm">
            <input type="checkbox" name="permission" required />I own this site
            or have permission to test it
          </label>
          <button disabled={busy}>
            {busy ? "Starting…" : "Test my website"}{" "}
            <ArrowRight size={18} aria-hidden />
          </button>
          <small>
            Public pages only. Three simulated visitors. No sign-ins, purchases
            or form submissions.
          </small>
        </form>
      ) : project ? (
        <Results
          p={project}
          refresh={async () => set(await api<Project>("projects/" + id))}
        />
      ) : (
        !error && <p role="status">Opening your test…</p>
      )}
    </main>
  );
}
