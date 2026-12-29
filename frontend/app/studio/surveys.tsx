// Live counts come only from stored responses.
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api, Props } from "@/lib/api/client";
type Live = {
  state: string;
  total: number;
  rows: {
    question: string;
    prediction: string;
    counts: Record<string, number>;
  }[];
};
export default function Surveys({ p }: Props) {
  const base = "projects/" + p.id + "/";
  const [live, set] = useState<Live>(),
    [link, share] = useState(""),
    [error, say] = useState("");
  useEffect(() => {
    const poll = () =>
      api<Live>(base + "live")
        .then(set)
        .catch((e) => say(String(e)));
    poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  }, [base]);
  const questions = [
    "Have you encountered this problem recently: " +
      (p.problem || p.title) +
      "?",
    "Did it happen more than once last month?",
    "Have you tried a workaround?",
    "Have you paid for a solution?",
    "Did your last workaround solve it?",
  ];
  return (
    <article>
      <h2>Validation survey</h2>
      {error && <p role="alert">{error}</p>}
      {live?.state === "draft" ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const { token } = await api<{ token: string }>(base + "publish", {
                predictions: new FormData(e.currentTarget).getAll("prediction"),
                questions: new FormData(e.currentTarget).getAll("question"),
              });
              share(
                (process.env.NEXT_PUBLIC_SURVEY_ORIGIN || location.origin) +
                  "/respond#" +
                  token,
              );
              set(await api(base + "live"));
            } catch (err) {
              say(String(err));
            }
          }}
        >
          <p>
            Review before publishing. Save the link now. It cannot be recovered
            after reload.
          </p>
          {questions.map((q, i) => (
            <div key={i}>
              <label>
                Question {i + 1}
                <input
                  maxLength={240}
                  required
                  name="question"
                  defaultValue={q}
                />
              </label>
              <label>
                Expected answer · hypothesis
                <select name="prediction" defaultValue="Unsure">
                  <option>Yes</option>
                  <option>No</option>
                  <option>Unsure</option>
                </select>
              </label>
            </div>
          ))}
          <button>Publish survey</button>
        </form>
      ) : (
        live && (
          <>
            <b>
              {live.total} response{live.total === 1 ? "" : "s"} collected
            </b>
            <p>Small convenience sample. This cannot establish demand.</p>
            {live.state === "open" && (
              <>
                {link && (
                  <>
                    <button
                      onClick={(e) =>
                        e.currentTarget
                          .closest("article")
                          ?.requestFullscreen()
                          .catch(() => say("Full screen unavailable"))
                      }
                    >
                      Present live
                    </button>
                    <QRCodeSVG
                      value={link}
                      size={224}
                      marginSize={4}
                      style={{ maxWidth: "100%", height: "auto" }}
                    />
                    <a href={link} target="_blank" rel="noreferrer">
                      Answer survey
                    </a>
                    <p>
                      {new URL(link).origin} ·{" "}
                      {process.env.NEXT_PUBLIC_SURVEY_ORIGIN
                        ? "Scan to answer"
                        : "This Mac only"}
                    </p>
                  </>
                )}
                <button
                  onClick={() =>
                    api(base + "close", {})
                      .then(() => share(""))
                      .catch((e) => say(String(e)))
                  }
                >
                  Close survey
                </button>
              </>
            )}
            <p>
              Simulated hypothesis ·{" "}
              {p.research?.finding || "No prediction recorded"}
            </p>
            {live.rows.map((row, i) => (
              <div key={i}>
                <strong>{row.question}</strong>
                <p>
                  Hypothesis · {row.prediction}. Matching answers:{" "}
                  {live.total
                    ? row.counts[row.prediction] + "/" + live.total
                    : "No responses yet"}
                  .
                </p>
                <p>
                  {Object.entries(row.counts)
                    .map(([k, n]) => k + " " + n + "/" + live.total)
                    .join(" · ")}
                </p>
              </div>
            ))}
          </>
        )
      )}
    </article>
  );
}
