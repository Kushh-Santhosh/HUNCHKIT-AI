// The founder picks exactly three saved versions.
import { Props } from "@/lib/api/client";
export default function Groups({ p, act, busy }: Props) {
  if (!p.people) return null;
  return (
    <article>
      <h2>Focus group</h2>
      <p>
        Simulated · Three voices, two rounds. Would you switch? What would
        change your mind?
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          act("focus", { ids: new FormData(e.currentTarget).getAll("person") });
        }}
      >
        {p.people.map((a, i) => (
          <label key={a.id}>
            <input
              style={{ display: "inline", width: 20 }}
              type="checkbox"
              name="person"
              value={a.id}
              defaultChecked={i < 3}
            />
            {a.name} · v{a.version}
          </label>
        ))}
        <button disabled={busy}>Run focus group</button>
      </form>
      {p.discussion?.map((m) => (
        <p key={m.id}>
          <strong>{m.speaker} · Simulated</strong> {m.text}
        </p>
      ))}
      <h2>Risk review</h2>
      <button disabled={busy} onClick={() => act("kill")}>
        Kill my idea
      </button>
      {p.review && (
        <>
          <h3>Simulated · Failure risks</h3>
          {p.review.risks.map((r, i) => (
            <p key={i}>Inference · {r}</p>
          ))}
          <h3>What must be true</h3>
          {p.review.tests.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          <h3>Competitors</h3>
          {p.review.competitors.length
            ? p.review.competitors.map((c) => (
                <p key={c}>
                  {c} · Founder source: {p.review?.source}
                </p>
              ))
            : "Unknown. No verified competitor in this review."}
        </>
      )}
    </article>
  );
}
