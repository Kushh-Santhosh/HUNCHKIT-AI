// Keep persisted work visible when a new request fails.
import Interviews from "./interviews";
import Sites from "./sites";
import Surveys from "./surveys";
import Groups from "./groups";
import Reports from "./reports";
import { api, Project } from "@/lib/api/client";
import { useState } from "react";
export default function Tools({
  p,
  refresh,
  deeper = false,
}: {
  p: Project;
  deeper?: boolean;
  refresh: () => Promise<void>;
}) {
  const [busy, set] = useState(false),
    [error, show] = useState("");
  async function act(path: string, data: object = {}) {
    set(true);
    show("");
    try {
      await api("projects/" + p.id + "/" + path, data);
      await refresh();
    } catch (e) {
      show(String(e));
    } finally {
      set(false);
    }
  }
  const r = p.research;
  return (
    <section>
      {!deeper && (
        <nav aria-label="Project sections">
          <a href="#research">Research</a>
          {r && <a href="#people">Interviews</a>}
          {p.people && (
            <>
              <a href="#discussion">Focus group</a>
              <a href="#scan">Site test</a>
            </>
          )}
          <a href="#survey">Survey</a>
          <a href="#report">Report</a>
        </nav>
      )}
      {busy && <p role="status">Working…</p>}
      {error && <p role="alert">{error}</p>}
      <form
        id="research"
        onSubmit={(e) => {
          e.preventDefault();
          act("research", Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <h2>Research</h2>
        <label>
          Founder source
          <textarea
            name="source"
            maxLength={4000}
            defaultValue={r?.source}
            placeholder="Paste evidence to skip search. In live mode, leave blank for one web search."
          />
        </label>
        <button disabled={busy}>Run research</button>
      </form>
      {r && (
        <article>
          <b>
            {r.run.mode === "mock"
              ? "Simulated · Demo fixture"
              : "Model analysis"}
          </b>
          <p>
            {r.citations?.length
              ? "Web evidence"
              : r.source_ids.length
                ? "Founder source 1"
                : "Inference · No evidence"}{" "}
            — {r.finding}
          </p>
          {r.citations?.map((c, i) => (
            <div key={i}>
              <p>{c.claim}</p>
              <a href={c.url} target="_blank" rel="noopener noreferrer">
                {c.title}
              </a>
            </div>
          ))}
          {r.source && (
            <details>
              <summary>Source 1</summary>
              {r.source}
            </details>
          )}
          <h2>Open questions</h2>
          {r.unknowns.map((q) => (
            <p key={q}>{q}</p>
          ))}
          <h2>Customer segments</h2>
          {r.segments.map((s) => (
            <p key={s}>{s}</p>
          ))}
        </article>
      )}
      <div id="people">
        <Interviews p={p} act={act} busy={busy} />
      </div>
      {!deeper && (
        <>
          <div id="discussion">
            <Groups p={p} act={act} busy={busy} />
          </div>
          <div id="scan">
            <Sites p={p} act={act} busy={busy} />
          </div>
          <div id="survey">
            <Surveys p={p} act={act} busy={busy} />
          </div>
        </>
      )}
      <div id="report">
        <Reports p={p} act={act} busy={busy} />
      </div>{" "}
    </section>
  );
}
