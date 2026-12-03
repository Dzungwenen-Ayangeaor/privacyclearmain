export const GRADE_COLORS = { A: "#1a9f5a", B: "#6aa84f", C: "#e0a100", D: "#e07b00", F: "#d03b3b" };

export function Grade({ grade, size = 56 }) {
  return (
    <div className="grade" style={{ background: GRADE_COLORS[grade] || "#666", width: size, height: size, fontSize: size * 0.55 }}>
      {grade}
    </div>
  );
}

// All text rendered as plain text nodes: policy excerpts are untrusted input.
export function ResultCard({ r }) {
  const risks = r.findings.filter((f) => !f.title.startsWith("✓"));
  const goods = r.findings.filter((f) => f.title.startsWith("✓"));
  return (
    <section className="card">
      <div className="scorebox">
        <Grade grade={r.grade} />
        <div>
          <div className="score">{r.score}/100 privacy score</div>
          <div className="muted">
            {r.domain || "Pasted text"} · {r.engine === "ai" ? "AI analysis" : "Rule-based scan"}
            {r.cached ? " · saved result" : ""} · {new Date(r.created_at).toLocaleString()}
          </div>
        </div>
      </div>
      <p>{r.summary}</p>
      {r.source_url && <p className="muted">Source: <a href={r.source_url} target="_blank" rel="noreferrer noopener">{r.source_url}</a></p>}
      <FindingList title="Concerns" items={risks} />
      <FindingList title="Good practices" items={goods} />
    </section>
  );
}

function FindingList({ title, items }) {
  if (!items.length) return null;
  return (
    <>
      <h3>{title} ({items.length})</h3>
      <ul className="findings">
        {items.map((f, i) => (
          <li key={i} className={f.severity}>
            <div className="t">{f.title} <span className="tag">{f.severity}</span></div>
            <div className="muted">{f.detail}</div>
            {f.excerpt && <blockquote>{f.excerpt}</blockquote>}
          </li>
        ))}
      </ul>
    </>
  );
}
