// Preserve the message key until a question changes.
import { useState } from "react";
import { Props } from "@/lib/api/client";
export default function Interviews({ p, act, busy }: Props) {
  const [selected, pick] = useState(""),
    [key, change] = useState("");
  const person = p.people?.find((x) => x.id === selected) || p.people?.[0];
  if (!p.research) return null;
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          act("personas", {
            segment: Number(new FormData(e.currentTarget).get("segment")),
          });
        }}
      >
        <h2>Personas</h2>
        <label>
          Segment
          <select name="segment">
            {p.research.segments.map((s, i) => (
              <option value={i} key={i}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button disabled={busy}>Generate personas</button>
      </form>
      {person && (
        <article>
          <b>Simulated · Unverified assumptions</b>
          <label>
            Interview partner
            <select value={person.id} onChange={(e) => pick(e.target.value)}>
              {p.people?.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name} · v{x.version}
                </option>
              ))}
            </select>
          </label>
          <p>
            {person.segment} · {person.goal}
          </p>
          <p>{person.objection}</p>
          <p>Source: {person.evidence || "No evidence"}</p>
          {p.chats?.[person.id]?.map((m) => (
            <div key={m.id}>
              <strong>{m.question}</strong>
              <p>Simulated · {m.reply}</p>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act("interviews", {
                person: person.id,
                key,
                text: new FormData(e.currentTarget).get("text"),
              });
            }}
          >
            <label>
              Interview question
              <input
                name="text"
                required
                maxLength={800}
                onChange={() => change(crypto.randomUUID())}
              />
            </label>
            <button disabled={busy}>Ask persona</button>
          </form>
        </article>
      )}
    </>
  );
}
