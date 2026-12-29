"use client";
// Restore sessions through an authenticated request.
import Tools from "../studio/tools";
import { useState, useEffect } from "react";
import { api, Project } from "@/lib/api/client";
import "../studio/studio.css";
export default function Studio() {
  const [items, set] = useState<Project[] | null>(),
    [selected, select] = useState(""),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  const [mode, setMode] = useState("Checking AI mode");
  useEffect(() => {
    api<{ mode: string }>("mode")
      .then((r) =>
        setMode(r.mode === "mock" ? "Demo fixtures" : "Live AI selected"),
      )
      .catch(() => setMode("AI mode unavailable"));
  }, []);
  const project = items?.find((p) => p.id === selected);
  async function refresh() {
    set(await api<Project[]>("projects"));
  }
  useEffect(() => {
    api<Project[]>("projects")
      .then(set)
      .catch(() => set(null));
  }, []);
  async function run(action: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await action();
    } catch (e) {
      say(String(e));
      if (String(e).includes("Sign in again")) set(null);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="studio">
      <header>
        <strong>HunchKit</strong>
        <span>{mode}</span>
        {items && (
          <button
            onClick={() =>
              run(async () => {
                await api("auth/logout", {});
                set(null);
                select("");
              })
            }
          >
            Sign out
          </button>
        )}
      </header>
      {message && <p role="alert">{message}</p>}
      {items === undefined ? (
        <p>Checking session…</p>
      ) : items === null ? (
        <form
          className="account"
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            const action = (
              e.nativeEvent as SubmitEvent
            ).submitter?.getAttribute("value");
            run(async () => {
              await api("auth/" + action, data);
              await refresh();
            });
          }}
        >
          <h1>Your research studio</h1>
          <p>
            Explore a hunch, interview simulated customers and compare their
            answers with a real survey.
          </p>
          <label>
            Email
            <input autoComplete="email" type="email" name="email" required />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              type="password"
              name="password"
              minLength={8}
              required
            />
          </label>
          <button disabled={busy} value="login">
            Sign in
          </button>
          <button disabled={busy} value="signup">
            Create account
          </button>
        </form>
      ) : project ? (
        <>
          <button onClick={() => select("")}>← Projects</button>
          <h1>{project.title}</h1>
          <p>{project.problem}</p>
          <details>
            <summary>Project settings</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const title = new FormData(e.currentTarget).get("title");
                run(async () => {
                  await api("projects/" + selected, { title }, "PATCH");
                  await refresh();
                });
              }}
            >
              <label>
                Project name
                <input name="title" required defaultValue={project.title} />
              </label>
              <button>Rename</button>
              <button
                type="button"
                onClick={() =>
                  run(async () => {
                    await api(
                      "projects/" + selected,
                      { archived: !project.archived },
                      "PATCH",
                    );
                    await refresh();
                    select("");
                  })
                }
              >
                {project.archived ? "Restore" : "Archive"}
              </button>
            </form>
          </details>
          <Tools key={project.id} p={project} refresh={refresh} />
        </>
      ) : (
        <>
          <h1>Projects</h1>
          {!items.length && <p>Create your first research project.</p>}
          {items.map((p) => (
            <button key={p.id} onClick={() => select(p.id)}>
              {p.title}
              {p.archived ? " · Archived" : ""}
            </button>
          ))}
          <form
            className="idea"
            onSubmit={(e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              run(async () => {
                const p = await api<Project>("projects", data);
                await refresh();
                select(p.id);
              });
            }}
          >
            <h2>New project</h2>
            {[
              "title",
              "problem",
              "solution",
              "audience",
              "geography",
              "business_model",
            ].map((key) => (
              <label key={key}>
                {key[0].toUpperCase() + key.slice(1).replace("_", " ")}
                <input name={key} required={key === "title"} />
              </label>
            ))}
            <button disabled={busy}>Create project</button>
          </form>
        </>
      )}
    </main>
  );
}
