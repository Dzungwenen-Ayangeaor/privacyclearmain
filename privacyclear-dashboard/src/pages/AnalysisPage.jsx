import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { ResultCard } from "../components";

export default function AnalysisPage() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api(`/analyses/${id}`).then(setR).catch((e) => setError(e.message)); }, [id]);
  return (
    <>
      <p><Link to="/history">← Back to history</Link></p>
      {error && <p className="error">{error}</p>}
      {!r && !error && <p className="muted">Loading…</p>}
      {r && <ResultCard r={r} />}
    </>
  );
}
