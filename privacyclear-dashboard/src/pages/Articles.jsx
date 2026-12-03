import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Articles() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/articles").then(setItems).catch((e) => setError(e.message)); }, []);
  return (
    <>
      <h1>Learn about privacy</h1>
      {error && <p className="error">{error}</p>}
      {!items && !error && <p className="muted">Loading…</p>}
      {items && !items.length && <p className="muted">No articles published yet.</p>}
      <ul className="list">
        {items?.map((a) => (
          <li key={a.id} className="card">
            <Link to={`/articles/${a.slug}`}><strong>{a.title}</strong></Link>
            <div className="muted small">{new Date(a.created_at).toLocaleDateString()}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
