import { CONTACT_EMAIL } from "../config";

export default function Legal() {
  return (
    <div className="narrow-page legal">
      <span className="eyebrow">Legal</span>
      <h1 style={{ fontSize: "2.3rem", margin: "14px 0 6px" }}>Privacy Policy and Terms</h1>
      <p className="muted">Last updated: December 2026</p>

      <h2 id="privacy">Privacy Policy</h2>
      <p>PrivacyClear helps people understand privacy policies. This page explains what we collect about you and how we use it.</p>
      <h3>What we collect</h3>
      <ul>
        <li><b>Account details:</b> your email address and a securely hashed password if you create an account. We never store your password in readable form.</li>
        <li><b>Analyses:</b> the policy link you submit (or a fingerprint of pasted text), the resulting score, summary and findings, and the time. Logged-in users see these in their History.</li>
        <li><b>Technical data:</b> your IP address is used briefly to limit abuse and is not stored with your analyses.</li>
      </ul>
      <h3>How we use it</h3>
      <p>To run the service, show your history, prevent abuse, and improve accuracy. We do not sell your data and we do not show advertising.</p>
      <h3>AI processing</h3>
      <p>When AI analysis is on, the policy text you submit is sent to our AI provider, Anthropic, to produce the analysis. Do not submit text that you do not want processed this way.</p>
      <h3>Cookies and storage</h3>
      <p>We use your browser's local storage to keep you signed in. We do not use advertising or tracking cookies.</p>
      <h3>Service providers</h3>
      <p>We use infrastructure providers to host the site, run the API and store data. They process data only to provide those services.</p>
      <h3>Your choices</h3>
      <p>You can delete any analysis from your History. To delete your account or ask what we hold about you, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2 id="terms">Terms of Service</h2>
      <ul>
        <li><b>Information, not legal advice.</b> PrivacyClear provides automated summaries for general information. Results can be incomplete or wrong, so read the original policy before making important decisions.</li>
        <li><b>Acceptable use.</b> Do not abuse, overload or attempt to break the service, or use it to harm others.</li>
        <li><b>Your account.</b> Keep your login details secure. You are responsible for activity on your account.</li>
        <li><b>Availability.</b> The service is provided "as is", may change, and may be unavailable at times.</li>
        <li><b>Liability.</b> To the extent allowed by law, PrivacyClear is not liable for losses arising from use of the service.</li>
        <li><b>Changes.</b> We may update these terms and this policy. Continued use means you accept the updated version.</li>
      </ul>
      <p className="muted small">Questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </div>
  );
}
