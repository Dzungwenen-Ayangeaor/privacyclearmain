import { useEffect } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth";
import { CONTACT_EMAIL } from "./config";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Pricing from "./pages/Pricing";
import Legal from "./pages/Legal";
import History from "./pages/History";
import AnalysisPage from "./pages/AnalysisPage";
import Articles from "./pages/Articles";
import Article from "./pages/Article";
import Admin from "./pages/Admin";
import Login from "./pages/Login";

function RequireAuth({ admin, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (admin && !user.is_admin) return <p className="error">Admins only.</p>;
  return children;
}

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 60);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const Page = ({ children }) => <div className="container-page">{children}</div>;

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <ScrollToHash />
      <header className="nav">
        <div className="container nav__inner">
          <Link to="/" className="brand"><div className="brand__mark">PC</div><span>Privacy<span>Clear</span></span></Link>
          <nav className="nav__links">
            <NavLink to="/" end>Home</NavLink>
            <Link to="/#features">Features</Link>
            {user && <NavLink to="/history">History</NavLink>}
            <NavLink to="/pricing">Pricing</NavLink>
            <NavLink to="/articles">Learn</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {user?.is_admin && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className="spacer" />
          {user ? (
            <span className="who">{user.email} <button className="link" onClick={logout}>Log out</button></span>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm">Sign in</Link>
          )}
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/login" element={<div className="container"><Login /></div>} />
          <Route path="/history" element={<Page><RequireAuth><History /></RequireAuth></Page>} />
          <Route path="/analyses/:id" element={<Page><RequireAuth><AnalysisPage /></RequireAuth></Page>} />
          <Route path="/articles" element={<Page><Articles /></Page>} />
          <Route path="/articles/:slug" element={<Page><Article /></Page>} />
          <Route path="/admin" element={<Page><RequireAuth admin><Admin /></RequireAuth></Page>} />
          <Route path="*" element={<Page><p>Page not found.</p></Page>} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container footer__grid">
          <div>
            <div className="brand"><div className="brand__mark">PC</div><span>Privacy<span>Clear</span></span></div>
            <p className="muted" style={{ maxWidth: 280, marginTop: 12 }}>Plain-language privacy policy analysis, so you know what you're agreeing to.</p>
          </div>
          <div><h4>Product</h4><Link to="/#features">Features</Link><Link to="/pricing">Pricing</Link><Link to="/#analyze">Analyze a policy</Link><Link to="/articles">Learn</Link></div>
          <div><h4>Company</h4><Link to="/about">About</Link><Link to="/contact">Contact</Link><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div>
          <div><h4>Legal</h4><Link to="/legal#privacy">Privacy Policy</Link><Link to="/legal#terms">Terms of Service</Link></div>
        </div>
        <div className="container footer__bar">© {new Date().getFullYear()} PrivacyClear. All rights reserved.</div>
      </footer>
    </>
  );
}
