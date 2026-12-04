import { useState } from "react";
import { userPosts } from "../data/mock.js";
import { Button, PageHeader } from "../components/ui.jsx";

export default function UserPosts() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("Todas");
  const shown = userPosts.filter((p) =>
    (filter === "Todas" || (filter === "Mis publicaciones" ? p.mine : p.comments > 0)) &&
    p.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Publicaciones" sub="Busca publicaciones y comenta." actions={<Button>Nueva publicación</Button>} />
      <input className="input" placeholder="Buscar publicaciones o comentarios" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tabs">
        {["Todas", "Mis publicaciones", "Con mis comentarios"].map((t) => (
          <button key={t} className={`tab ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      {shown.map((p) => (
        <article key={p.id} className="card stack">
          {p.mine && <span className="tag">Tu publicación</span>}
          <h3 className="card-title">{p.title}</h3>
          <p className="page-sub">{p.excerpt}</p>
          <div className="row">
            <span className="field-hint grow">{p.comments} comentarios</span>
            <Button variant="secondary">Comentar</Button>
          </div>
        </article>
      ))}
      {shown.length === 0 && <p className="page-sub">Sin resultados.</p>}
    </>
  );
}
