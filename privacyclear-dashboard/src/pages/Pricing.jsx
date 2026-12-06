import { Link } from "react-router-dom";
import { CONTACT_EMAIL } from "../config";

// [label, available now?]
const PLANS = [
  {
    name: "Free", tag: "For individuals", price: "$0", per: "/ forever", live: true,
    blurb: "Everything you need to check a privacy policy before you agree to it.",
    items: [["Policy analysis by link or pasted text", true], ["Privacy score and A to F grade", true], ["Clause-by-clause findings", true], ["History and dashboard", true], ["Chrome extension", false]],
    cta: <Link to="/login" className="btn btn--primary btn--full">Start for free</Link>,
  },
  {
    name: "Pro", tag: "For power users", price: "$4.99", per: "/ month", featured: true,
    blurb: "Full transparency for people who care deeply about their digital privacy.",
    items: [["Unlimited analyses", false], ["All browsers supported", false], ["Policy change alerts", false], ["Multi-language support", false], ["Priority support", false]],
    cta: <a className="btn btn--outline btn--full" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[PrivacyClear] Notify me about Pro")}`}>Get notified</a>,
  },
  {
    name: "Enterprise", tag: "For teams and businesses", price: "$299", per: "/ month",
    blurb: "Compliance tooling, API access and white-label options for organizations.",
    items: [["Everything in Pro", false], ["REST API and webhooks", false], ["Compliance dashboard", false], ["White-label embedding", false], ["SSO and team management", false]],
    cta: <a className="btn btn--outline btn--full" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[PrivacyClear] Enterprise enquiry")}`}>Talk to us</a>,
  },
];

const FAQ = [
  ["Is PrivacyClear free right now?", "Yes. You can analyze policies and keep a history for free while we build the paid plans."],
  ["When will Pro and Enterprise launch?", "We haven't set a date. Use \"Get notified\" and we'll email you when they open."],
  ["Will prices change?", "The prices shown are planned and may change before launch."],
];

export default function Pricing() {
  return (
    <div className="narrow-page" style={{ maxWidth: 1060 }}>
      <div className="section__head" style={{ marginBottom: 36 }}>
        <span className="eyebrow">Pricing</span>
        <h1 style={{ fontSize: "2.4rem", margin: "14px 0 8px" }}>Simple, transparent pricing</h1>
        <p className="muted">Free today. Paid plans are coming soon. No hidden fees.</p>
      </div>
      <div className="plans">
        {PLANS.map((p) => (
          <div key={p.name} className={"plan" + (p.featured ? " plan--featured" : "")}>
            <div className="feature__top">
              <span className="eyebrow" style={{ fontSize: ".66rem" }}>{p.tag}</span>
              <span className={"status " + (p.live ? "status--live" : "status--soon")}>{p.live ? "Available now" : "Coming soon"}</span>
            </div>
            <h2>{p.name}</h2>
            <div className="plan__price">{p.price}<span>{p.per}</span></div>
            <p className="muted">{p.blurb}</p>
            <ul className="plan__list">
              {p.items.map(([t, live]) => (
                <li key={t}>{t}{!live && <em className="soon">soon</em>}</li>
              ))}
            </ul>
            {p.cta}
          </div>
        ))}
      </div>
      <p className="muted small" style={{ textAlign: "center", marginTop: 14 }}>Planned prices in USD, subject to change.</p>

      <h2 style={{ fontSize: "1.6rem", margin: "56px 0 12px", textAlign: "center" }}>Common questions</h2>
      <div className="faq">
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </div>
  );
}
