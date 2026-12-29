"use client";
// Link fragments stay out of request paths and server logs.
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import "../studio/studio.css";
export default function Respond() {
  const [questions, set] = useState<string[]>([]),
    [message, say] = useState("Loading survey…"),
    [key, identify] = useState("");
  useEffect(() => {
    api<{ questions: string[] }>("public/questions", {
      token: location.hash.slice(1),
    })
      .then((r) => {
        set(r.questions);
        identify(crypto.randomUUID());
        say("");
      })
      .catch((e) => say(String(e)));
  }, []);
  return (
    <main className="studio">
      <h1>Customer survey</h1>
      <p role="status">{message}</p>
      {questions.length > 0 && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try {
              await api("public/respond", {
                token: location.hash.slice(1),
                answers: f.getAll("answer"),
                key,
                consent: f.has("consent"),
              });
              say("Response saved");
              set([]);
            } catch (err) {
              say(String(err));
            }
          }}
        >
          {questions.map((q, i) => (
            <label key={i}>
              {q}
              <select name="answer" required defaultValue="">
                <option disabled value="">
                  Choose
                </option>
                <option>Yes</option>
                <option>No</option>
                <option>Unsure</option>
              </select>
            </label>
          ))}
          <label>
            <input
              type="checkbox"
              name="consent"
              required
              style={{ width: 20 }}
            />
            I consent to anonymous answers being stored locally for the
            founder’s research until the demo database is removed.
          </label>
          <button>Submit answers</button>
        </form>
      )}
    </main>
  );
}
