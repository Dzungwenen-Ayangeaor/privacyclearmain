import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { ResultCard } from "../components";

function SampleCard() {
  return (
    <div className="sample">
      <div className="sample__top">
        <span className="sample__label">Example analysis</span>
        <div className="ring">
          <svg width="64" height="64" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(246,242,234,.12)" strokeWidth="5" />
            <circle cx="36" cy="36" r="30" fill="none" stroke="#D9876F" strokeWidth="5" strokeDasharray="188.5" strokeDashoffset="113" strokeLinecap="round" transform="rotate(-90 36 36)" />
          </svg>
          <span>40</span>
        </div>
      </div>
      <p>This policy collects location and behavioral data, shares it with advertising partners, and keeps it for an unspecified time.</p>
      <div className="chip">Third-party data sharing <b className="high">High</b></div>
      <div className="chip">Indefinite data retention <b className="high">High</b></div>
      <div className="chip">Cookies and tracking <b className="medium">Medium</b></div>
      <div className="chip">Lets you request deletion <b className="low">Good</b></div>
      <p className="sample__note">Illustration only, not a real policy.</p>
    </div>
  );
}

const STEPS = [
  ["01, SUBMIT", "Paste a link or text", "Give us a privacy policy link or paste its text. A Chrome extension is coming soon."],
  ["02, ANALYZE", "We read it for you", "The policy is checked for data sharing, selling, tracking, retention, security and your rights."],
  ["03, DECIDE", "Get a clear verdict", "A score, a grade, a plain-language summary and the exact clauses behind them."],
];
const FEATURES = [
  ["⚡", "Plain-language summaries", "Dense legal text condensed into a few sentences anyone can understand.", true],
  ["🛡", "Privacy score and grade", "Every policy gets a 0 to 100 score and an A to F grade, so comparing is easy.", true],
  ["🔍", "Clause-by-clause findings", "Each concern comes with its severity and a short quote from the policy.", true],
  ["🗂", "Analysis history", "Log in to keep every analysis, then search and sort them later.", true],
  ["🧩", "Chrome extension", "See a site's grade in your toolbar and analyze its policy in one click.", false],
  ["🔔", "Policy change alerts", "Get notified when a company quietly changes its terms, with a clear summary of what changed.", false],
  ["📊", "Clarity scoring", "A separate score for how readable and transparent a policy is.", false],
  ["🌍", "Multi-language support", "Analyze and read policies in many languages.", false],
  ["🔌", "API and team access", "Programmatic access and shared dashboards for teams and businesses.", false],
];

export default function Home() {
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
      <section className="hero" id="analyze">
        <div className="container hero__grid">
          <div>
            <span className="eyebrow">AI-powered privacy intelligence</span>
            <h1>Know exactly what you're <em>agreeing to.</em></h1>
            <p className="hero__sub">PrivacyClear reads any privacy policy and gives you a plain-language summary, a score and the risky clauses, before you click "Accept".</p>
            <form className="try" onSubmit={submit}>
              <div className="tabs">
                <button type="button" className={mode === "url" ? "active" : ""} onClick={() => { setMode("url"); setValue(""); }}>Policy URL</button>
                <button type="button" className={mode === "text" ? "active" : ""} onClick={() => { setMode("text"); setValue(""); }}>Paste text</button>
              </div>
              {mode === "url" ? (
                <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://example.com/privacy" required />
              ) : (
                <textarea rows={6} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Paste the full policy text here (200+ characters)…" required />
              )}
              <button className="btn btn--primary btn--lg" disabled={busy}>{busy ? "Analyzing…" : "Analyze policy"}</button>
              {!user && <p className="muted small" style={{ margin: "10px 0 0" }}>Free to try. <Link to="/login" style={{ color: "var(--accent)" }}>Log in</Link> to save your history.</p>}
            </form>
            {error && <p className="error">{error}</p>}
          </div>
          <SampleCard />
        </div>
      </section>

      {result && <div className="result-wrap"><ResultCard r={result} /></div>}

      <section className="section section--cream">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">How it works</span>
            <h2>From policy to clarity in three steps</h2>
            <p className="muted">No legal training needed.</p>
          </div>
          <div className="steps">
            {STEPS.map(([n, t, b]) => <div className="step" key={n}><span className="step__num">{n}</span><h3>{t}</h3><p>{b}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Features</span>
            <h2>Browse with confidence</h2>
          </div>
          <div className="features">
            {FEATURES.map(([i, t, b, live]) => <div className="feature" key={t}><div className="feature__top"><span className="feature__icon">{i}</span><span className={"status " + (live ? "status--live" : "status--soon")}>{live ? "Available" : "Coming soon"}</span></div><h3>{t}</h3><p>{b}</p></div>)}
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="cta">
          <h2>The internet owes you transparency. We're building it.</h2>
          <Link to="/login" className="btn btn--primary btn--lg">Create a free account</Link>
        </div>
      </section>
    </>
  );
}
