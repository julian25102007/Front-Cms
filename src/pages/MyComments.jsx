import { useState } from "react";
import { myComments as initial } from "../data/mock.js";
import { Button, PageHeader } from "../components/ui.jsx";

export default function MyComments() {
  const [list, setList] = useState(initial);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");

  const save = (id) => {
    setList(list.map((c) => (c.id === id ? { ...c, text: draft, edited: true } : c)));
    setEditing(null);
  };
  const remove = (id) => setList(list.filter((c) => c.id !== id));
  const shown = list.filter((c) => (c.text + c.article).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Mis comentarios" sub="Edita o elimina tus comentarios." />
      <input className="input" placeholder="Buscar en mis comentarios" value={q} onChange={(e) => setQ(e.target.value)} />
      {shown.map((c) => (
        <article key={c.id} className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="field-hint">{c.article}</span>
            <span className="field-hint">{c.date}{c.edited ? " · editado" : ""}</span>
          </div>
          {editing === c.id ? (
            <>
              <textarea className="input" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} />
              <div className="row">
                <Button onClick={() => save(c.id)}>Guardar</Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
              </div>
            </>
          ) : (
            <>
              <p style={{ margin: 0 }}>{c.text}</p>
              <div className="row">
                <Button variant="secondary" onClick={() => { setEditing(c.id); setDraft(c.text); }}>Editar</Button>
                <Button variant="danger" onClick={() => remove(c.id)}>Eliminar</Button>
              </div>
            </>
          )}
        </article>
      ))}
      {shown.length === 0 && <p className="page-sub">No tienes comentarios.</p>}
    </>
  );
}
