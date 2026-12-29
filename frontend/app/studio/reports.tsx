// Build a fresh snapshot on demand.
import { api, Props } from "@/lib/api/client";
import { useState } from "react";
type Report = {
  markdown: string;
  agreement: boolean;
  findings: { id: string; quote: string; claim: string }[];
};
export default function Reports({ p, busy }: Props) {
  const [data, set] = useState<Report>(),
    [error, say] = useState("");
  return (
    <article>
      <h2>Insights and report</h2>
      <p>Build a fresh snapshot after new answers arrive.</p>
      <button
        disabled={busy}
        onClick={() =>
          api<Report>("projects/" + p.id + "/report")
            .then((r) => {
              set(r);
              say("");
            })
            .catch((e) => say(String(e)))
        }
      >
        Build report
      </button>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <a
            download="hunchkit.md"
            href={
              "data:text/markdown;charset=utf-8," +
              encodeURIComponent(data.markdown)
            }
          >
            Export Markdown
          </a>
          {data.agreement && (
            <p role="alert">
              Your personas agree more than real people usually do. Test this
              with real people before trusting it.
            </p>
          )}
          {!data.findings.length && <p>Interview a persona to add evidence.</p>}
          {data.findings.map((f) => (
            <details key={f.id}>
              <summary>Inference · {f.claim}</summary>
              <p>Simulated · {f.quote}</p>
              <small>Message {f.id}</small>
            </details>
          ))}
          <pre
            style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              fontSize: 14,
            }}
          >
            {data.markdown}
          </pre>
        </>
      )}
    </article>
  );
}
