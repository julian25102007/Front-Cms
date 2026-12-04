import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { Badge, Button, PageHeader } from "../components/ui.jsx";

export default function Articles() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    api("/api/v1/articles?limit=100").then(setItems).catch((e) => setErr(e.message));
  }, []);

  return (
    <>
      <PageHeader
        title="Artículos"
        sub="Todos los artículos del CMS, publicados y borradores."
        actions={<Link to="/articulos/nuevo"><Button>Nuevo artículo</Button></Link>}
      />
      {err && <div className="alert">{err}</div>}
      {items === null && !err && <p className="page-sub">Cargando…</p>}
      {items?.length === 0 && (
        <section className="card stack">
          <h2 className="card-title">Aún no hay artículos</h2>
          <p className="page-sub">Crea el primero; se guarda como borrador.</p>
        </section>
      )}
      {items?.length > 0 && (
        <div className="grid-3">
          {items.map((a) => (
            <article key={a.article_id} className="card stack">
              <div className="row"><Badge status={a.status === "PUBLISHED" ? "Publicado" : "Borrador"} /></div>
              <h3 className="card-title">{a.title}</h3>
              <span className="field-hint">/{a.slug}</span>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
