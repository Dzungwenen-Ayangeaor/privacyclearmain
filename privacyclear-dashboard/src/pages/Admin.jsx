import { useEffect, useState } from "react";
import { api } from "../api";

const EMPTY = { slug: "", title: "", body: "", published: true };

export default function Admin() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = () => api("/articles").then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    setError(""); setOk("");
    try {
      if (editId) await api(`/admin/articles/${editId}`, { method: "PUT", body: form });
      else await api("/admin/articles", { method: "POST", body: form });
      setOk(editId ? "Updated." : "Published.");
      setForm(EMPTY); setEditId(null); load();
    } catch (err) { setError(err.message); }
  }

  async function remove(id) {
    if (!confirm("Delete this article?")) return;
    try { await api(`/admin/articles/${id}`, { method: "DELETE" }); load(); } catch (e) { setError(e.message); }
  }

  return (
    <>
      <h1>Manage articles</h1>
      <form className="card" onSubmit={save}>
        <label>Title<input value={form.title} onChange={set("title")} required /></label>
        <label>Slug<input value={form.slug} onChange={set("slug")} placeholder="what-is-a-privacy-policy" pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></label>
        <label>Body<textarea rows={10} value={form.body} onChange={set("body")} required /></label>
        <label className="check"><input type="checkbox" checked={form.published} onChange={set("published")} /> Published</label>
        {error && <p className="error">{error}</p>}
        {ok && <p className="okmsg">{ok}</p>}
        <button className="primary">{editId ? "Save changes" : "Publish article"}</button>
        {editId && <button type="button" className="link" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel edit</button>}
      </form>
      <h2>Published</h2>
      <ul className="list">
        {items.map((a) => (
          <li key={a.id} className="card item">
            <div className="grow"><strong>{a.title}</strong><div className="muted small">/{a.slug}</div></div>
            <button className="link" onClick={() => { setEditId(a.id); setForm({ slug: a.slug, title: a.title, body: a.body, published: a.published }); window.scrollTo(0, 0); }}>Edit</button>
            <button className="link danger" onClick={() => remove(a.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}
