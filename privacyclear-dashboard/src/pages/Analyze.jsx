import { useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import { ResultCard } from "../components";
import { Link } from "react-router-dom";

export default function Analyze() {
  const { user } = useAuth();
  const [mode, setMode] = useState("url");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try {
      const body = mode === "url" ? { url: value.trim() } : { text: value.trim() };
      setResult(await api("/analyze", { method: "POST", body }));
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <h1>How does a website treat your data?</h1>
      <p className="muted">Paste a privacy policy link or its text and get a plain-language score.</p>
      <form className="card" onSubmit={submit}>
        <div className="tabs">
          <button type="button" className={mode === "url" ? "active" : ""} onClick={() => { setMode("url"); setValue(""); }}>Policy URL</button>
          <button type="button" className={mode === "text" ? "active" : ""} onClick={() => { setMode("text"); setValue(""); }}>Paste text</button>
        </div>
        {mode === "url" ? (
          <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://example.com/privacy" required />
        ) : (
          <textarea rows={9} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Paste the full privacy policy text here (200+ characters)…" required />
        )}
        <button className="primary" disabled={busy}>{busy ? "Analyzing…" : "Analyze"}</button>
        {!user && <p className="muted small">Anonymous use is rate-limited. <Link to="/login">Log in</Link> to save your history.</p>}
      </form>
      {error && <p className="error">{error}</p>}
      {result && <ResultCard r={result} />}
    </>
  );
}
