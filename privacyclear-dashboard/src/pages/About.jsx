export default function About() {
  return (
    <div className="narrow-page">
      <span className="eyebrow">Our mission</span>
      <h1 style={{ fontSize: "2.3rem", margin: "14px 0" }}>Informed consent should actually be informed.</h1>
      <p className="muted">Every app and account comes with a legal contract written for lawyers, not for you. Regulators can require companies to disclose what they do with your data, but they cannot make those disclosures easy to understand. PrivacyClear exists to close that gap.</p>
      <div className="values">
        <div><span className="eyebrow">01</span><h3>Radical transparency</h3><p>We say what policies mean, not a sanitized version. If something is bad for users, we say so.</p></div>
        <div><span className="eyebrow">02</span><h3>Accuracy over speed</h3><p>Findings are based on the text provided and quote the policy. We flag uncertainty rather than guess.</p></div>
        <div><span className="eyebrow">03</span><h3>Universal access</h3><p>Privacy transparency should not need a law degree or a subscription.</p></div>
        <div><span className="eyebrow">04</span><h3>Independence</h3><p>Companies cannot pay to improve their scores.</p></div>
      </div>
    </div>
  );
}
