import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Button, PageHeader } from "../components/ui.jsx";

const fmtDate = (iso) => new Date(iso).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });

export default function MyComments() {
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");

  const load = () => api("/api/v1/me/comments", { service: "interfaz" }).then((d) => setList(d.items)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const save = async (id) => {
    setErr("");
    try {
      await api(`/api/v1/comments/${id}`, { method: "PATCH", body: { body: draft.trim() }, service: "interfaz" });
      setEditing(null);
      load();
    } catch (e) { setErr(e.message); }
  };
  const remove = async (id) => {
    if (!window.confirm("¿Eliminar este comentario?")) return;
    setErr("");
    try {
      await api(`/api/v1/comments/${id}`, { method: "DELETE", service: "interfaz" });
      load();
    } catch (e) { setErr(e.message); }
  };

  const shown = (list || []).filter((c) => (c.body + c.article_title).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Mis comentarios" sub="Edita o elimina tus comentarios." />
      <input className="input" placeholder="Buscar en mis comentarios" value={q} onChange={(e) => setQ(e.target.value)} />
      {err && <div className="alert">{err}</div>}
      {shown.map((c) => (
        <article key={c.comment_id} className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="field-hint">{c.article_title}</span>
            <span className="field-hint">{fmtDate(c.created_at)}{c.edited ? " · editado" : ""}</span>
          </div>
          {editing === c.comment_id ? (
            <>
              <textarea className="input" rows={3} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)} />
              <div className="row">
                <Button onClick={() => save(c.comment_id)}>Guardar</Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
              </div>
            </>
          ) : (
            <>
              <p style={{ margin: 0 }}>{c.body}</p>
              <div className="row">
                <Button variant="secondary" onClick={() => { setEditing(c.comment_id); setDraft(c.body); }}>Editar</Button>
                <Button variant="danger" onClick={() => remove(c.comment_id)}>Eliminar</Button>
              </div>
            </>
          )}
        </article>
      ))}
      {list && shown.length === 0 && <p className="page-sub">No tienes comentarios.</p>}
    </>
  );
}
