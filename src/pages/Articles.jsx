import { Link } from "react-router-dom";
import { useStore } from "../store.jsx";
import { Badge, Button, PageHeader } from "../components/ui.jsx";

export default function Articles() {
  const { articles } = useStore();
  return (
    <>
      <PageHeader
        title="Artículos"
        sub="Vista de los artículos creados en esta sesión (el contrato aún no tiene GET /articles)."
        actions={<Link to="/articulos/nuevo"><Button>Nuevo artículo</Button></Link>}
      />
      {articles.length === 0 ? (
        <section className="card stack">
          <h2 className="card-title">Aún no hay artículos</h2>
          <p className="page-sub">Crea el primero; se guarda como borrador.</p>
        </section>
      ) : (
        <div className="grid-3">
          {articles.map((a) => (
            <article key={a.article_id} className="card stack">
              <div className="row"><Badge status={a.status === "PUBLISHED" ? "Publicado" : "Borrador"} /></div>
              <h3 className="card-title">{a.title}</h3>
              <p className="page-sub">{a.summary || "Sin resumen"}</p>
              <span className="field-hint">/{a.slug}</span>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
