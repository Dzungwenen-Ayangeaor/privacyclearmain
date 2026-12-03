import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth";
import Analyze from "./pages/Analyze";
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

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">🛡️ PrivacyClear</Link>
        <nav>
          <NavLink to="/" end>Analyze</NavLink>
          {user && <NavLink to="/history">History</NavLink>}
          <NavLink to="/articles">Learn</NavLink>
          {user?.is_admin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="spacer" />
        {user ? (
          <span className="who">{user.email} <button className="link" onClick={logout}>Log out</button></span>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Analyze />} />
          <Route path="/login" element={<Login />} />
          <Route path="/history" element={<RequireAuth><History /></RequireAuth>} />
          <Route path="/analyses/:id" element={<RequireAuth><AnalysisPage /></RequireAuth>} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:slug" element={<Article />} />
          <Route path="/admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
