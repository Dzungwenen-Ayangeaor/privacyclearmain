import { useState } from "react";
import { CONTACT_EMAIL } from "../config";

const SUBJECTS = ["General question", "Technical support", "Partnership", "Press and media", "Security disclosure"];

export default function Contact() {
  const [f, setF] = useState({ name: "", email: "", subject: SUBJECTS[0], message: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  function send(e) {
    e.preventDefault();
    const body = `${f.message}\n\n${f.name}\n${f.email}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[PrivacyClear] " + f.subject)}&body=${encodeURIComponent(body)}`;
  }
  return (
    <div className="narrow-page" style={{ maxWidth: 980 }}>
      <span className="eyebrow">Get in touch</span>
      <h1 style={{ fontSize: "2.3rem", margin: "14px 0 8px" }}>Let's talk</h1>
      <p className="muted" style={{ maxWidth: 560 }}>Questions, feedback, partnerships or press: we read every message.</p>
      <div className="contact">
        <div className="card">
          <h3>Email us</h3>
          <p className="muted">For anything at all, including security reports and data deletion requests.</p>
          <a className="btn btn--outline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </div>
        <form className="card" onSubmit={send}>
          <h3>Send a message</h3>
          <label>Name<input value={f.name} onChange={set("name")} required /></label>
          <label>Email<input type="email" value={f.email} onChange={set("email")} required /></label>
          <label>Subject<select value={f.subject} onChange={set("subject")}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Message<textarea rows={5} value={f.message} onChange={set("message")} required /></label>
          <button className="btn btn--primary">Open in my email app</button>
          <p className="muted small" style={{ margin: "10px 0 0" }}>This opens your email app with the message ready to send.</p>
        </form>
      </div>
    </div>
  );
}
