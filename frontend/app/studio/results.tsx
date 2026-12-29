// Keep technical observations visible even when a provider fails.
import { useState } from "react";
import Image from "next/image";
import { api, Project } from "@/lib/api/client";
import Groups from "./groups";
import Surveys from "./surveys";
import Tools from "./tools";
export default function Results({
  p,
  refresh,
}: {
  p: Project;
  refresh: () => Promise<void>;
}) {
  const [notice, say] = useState(""),
    [busy, wait] = useState(false);
  const scan = p.scan;
  const stalled = scan?.walks.filter((w) => w.outcome === "stuck") || [];
  const done = p.stage === "Complete" || p.stage === "Failed";
  const props = {
    p,
    busy,
    act: async (path: string, data: object = {}) => {
      wait(true);
      say("");
      try {
        await api("projects/" + p.id + "/" + path, data);
        await refresh();
      } catch (e) {
        say(String(e));
      } finally {
        wait(false);
      }
    },
  };
  return (
    <>
      <div className="kicker">
        {p.ai_mode === "mock" ? "Mock AI · Demo fixtures" : "Live AI selected"}{" "}
        · Read-only
      </div>
      <h1>{p.title}</h1>
      <p role="status" aria-live="polite">
        {done
          ? p.failure
            ? "Test incomplete"
            : "Test complete"
          : p.stage + "…"}
      </p>
      {p.failure && <p role="alert">{p.failure}</p>}
      {p.solution && (
        <article>
          <b>Product inference</b>
          <p>{p.solution}</p>
          <b>Likely customers</b>
          <p>{p.audience}</p>
        </article>
      )}
      {p.people && (
        <>
          <h2>Simulated visitors</h2>
          <div className="visitors">
            {p.people.slice(0, 3).map((person, i) => {
              const walk = scan?.walks[i];
              return (
                <article key={person.id}>
                  <strong>{person.name}</strong>
                  <p>{person.goal}</p>
                  <small>{person.objection}</small>
                  <p>
                    <b>
                      {walk?.outcome || (done ? "Not completed" : "Waiting")}
                    </b>
                  </p>
                  {walk?.steps?.map((step, n) => {
                    const shot = scan?.pages.find(
                      (s) => s.file === step.page && s.width === 390,
                    );
                    return (
                      <div className="step" key={n}>
                        <b>
                          {n + 1} ·{" "}
                          {step.label ? "Open " + step.label : step.action}
                        </b>
                        <p>{step.page}</p>
                        {shot?.image && (
                          <Image
                            unoptimized
                            width={195}
                            height={422}
                            src={"data:image/jpeg;base64," + shot.image}
                            alt={"Captured mobile page " + step.page}
                          />
                        )}
                        <p>{step.reaction}</p>
                      </div>
                    );
                  })}
                </article>
              );
            })}
          </div>
        </>
      )}
      {scan && (
        <>
          {stalled.length > 0 && (
            <>
              <h2>Simulated friction</h2>
              {stalled.map((w, i) => {
                const prompt =
                  "Review " +
                  w.step +
                  " for the goal “" +
                  w.goal +
                  "”. A simulated visitor reported: " +
                  w.thought +
                  " Make the relevant next action easier to find, preserve existing behavior, and add a mobile usability test.";
                return (
                  <article key={i}>
                    <strong>
                      {w.name} got stuck on {w.step}
                    </strong>
                    <p>{w.thought}</p>
                    <p>
                      Suggested fix · Make the next step toward “{w.goal}”
                      easier to find.
                    </p>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(prompt)
                          .then(() => say("Fix prompt copied"))
                          .catch(() => say(prompt))
                      }
                    >
                      Copy suggested fix
                    </button>
                  </article>
                );
              })}
            </>
          )}
          <h2>Observed findings</h2>
          <p>
            Read-only snapshots at 390 and 1440 px. Public snapshots omit
            scripts, forms and external images. Confirm layout issues on the
            live page.
          </p>
          <div className="shots">
            {scan.pages.map((s) => (
              <details key={s.file + s.width}>
                <summary>
                  {s.width}px · {s.file}
                </summary>
                {s.image ? (
                  <Image
                    alt={s.file}
                    unoptimized
                    width={s.width}
                    height={844}
                    src={"data:image/jpeg;base64," + s.image}
                  />
                ) : (
                  "Screenshot unavailable"
                )}
              </details>
            ))}
          </div>
          {!scan.issues.length && <p>No issues detected by these checks.</p>}
          {scan.issues.map((issue, i) => {
            const prompt =
              "On " +
              issue.file +
              " at " +
              issue.width +
              "px: " +
              issue.evidence +
              ". " +
              issue.fix +
              " Preserve unrelated behavior and add a regression test.";
            return (
              <article key={i}>
                <div className="kicker">
                  {issue.severity} · {issue.width}px
                </div>
                <h3>{issue.evidence}</h3>
                <small>{issue.file}</small>
                <p>{issue.fix}</p>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(prompt);
                      say("Fix prompt copied");
                    } catch {
                      say(prompt);
                    }
                  }}
                >
                  Copy fix prompt
                </button>
              </article>
            );
          })}
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {done && (
        <>
          <h2>Test your assumptions</h2>
          {p.people && <Groups {...props} />}
          <Surveys p={p} busy={busy} act={props.act} />
          <details>
            <summary>
              Optional research, customer segments and interviews
            </summary>
            <Tools p={p} refresh={refresh} deeper />
          </details>
        </>
      )}
    </>
  );
}
