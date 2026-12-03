import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Grade } from "../components";

export default function History() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");

  const load = () => api("/analyses?limit=100").then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    if (!rows) return [];
    const needle = q.trim().toLowerCase();
    let out = rows.filter((r) => !needle || (r.domain || "").toLowerCase().includes(needle) || r.summary.toLowerCase().includes(needle));
    if (sort === "worst") out = [...out].sort((a, b) => a.score - b.score);
    if (sort === "best") out = [...out].sort((a, b) => b.score - a.score);
    return out;
  }, [rows, q, sort]);

  async function remove(id) {
    if (!confirm("Delete this analysis?")) return;
    try { await api(`/analyses/${id}`, { method: "DELETE" }); setRows((r) => r.filter((x) => x.id !== id)); }
    catch (e) { setError(e.message); }
  }

  return (
    <>
      <h1>Your analyses</h1>
      <div className="row">
        <input placeholder="Search by site or text…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recent">Most recent</option>
          <option value="worst">Lowest score first</option>
          <option value="best">Highest score first</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {!rows && !error && <p className="muted">Loading…</p>}
      {rows && !shown.length && <p className="muted">{rows.length ? "No matches." : <>Nothing yet. <Link to="/">Analyze a policy</Link>.</>}</p>}
      <ul className="list">
        {shown.map((r) => (
          <li key={r.id} className="card item">
            <Grade grade={r.grade} size={44} />
            <div className="grow">
              <Link to={`/analyses/${r.id}`}><strong>{r.domain || "Pasted text"}</strong></Link>
              <div className="muted small">{r.score}/100 · {new Date(r.created_at).toLocaleDateString()}</div>
            </div>
            <button className="link danger" onClick={() => remove(r.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}
