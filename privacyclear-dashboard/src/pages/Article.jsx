import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

export default function Article() {
  const { slug } = useParams();
  const [a, setA] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api(`/articles/${slug}`).then(setA).catch((e) => setError(e.message)); }, [slug]);
  return (
    <>
      <p><Link to="/articles">← All articles</Link></p>
      {error && <p className="error">{error}</p>}
      {a && (
        <article className="card">
          <h1>{a.title}</h1>
          <div className="muted small">{new Date(a.created_at).toLocaleDateString()}</div>
          <div className="prose">{a.body}</div>
        </article>
      )}
    </>
  );
}
