import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { Badge, Button, Card, PageHeader } from "../components/ui.jsx";

const TABS = [
  ["Todos", () => true],
  ["Borradores", (a) => a.status === "DRAFT"],
  ["Publicados", (a) => a.status === "PUBLISHED"],
  ["Archivados", (a) => a.status === "ARCHIVED"],
];
const LABEL = { DRAFT: "Borrador", PUBLISHED: "Publicado", ARCHIVED: "Archivado" };
const fmtDate = (s) => new Date(s).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

export default function Articles() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState(0);
  const [view, setView] = useState("tarjetas");

  useEffect(() => {
    api("/api/v1/articles?limit=100").then(setItems).catch((e) => setErr(e.message));
  }, []);

  const all = items || [];
  const shown = all.filter(TABS[tab][1]);
  const published = all.filter((a) => a.status === "PUBLISHED").length;
  const pct = all.length ? Math.round((published / all.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title="Artículos"
        sub="Vista de los artículos del CMS: borradores, publicados y archivados."
        actions={<Link to="/articulos/nuevo"><Button>Nuevo artículo</Button></Link>}
      />
      {err && <div className="alert">{err}</div>}
      {items === null && !err && <p className="page-sub">Cargando…</p>}

      <div className="split" style={{ gridTemplateColumns: "1fr 260px", alignItems: "start" }}>
        <div className="stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="row">
              {TABS.map(([label, fn], i) => (
                <Button key={label} variant={tab === i ? "primary" : "secondary"} onClick={() => setTab(i)}>
                  {label} {all.filter(fn).length}
                </Button>
              ))}
            </div>
            <div className="row">
              <Button variant={view === "tarjetas" ? "primary" : "secondary"} onClick={() => setView("tarjetas")}>Tarjetas</Button>
              <Button variant={view === "tabla" ? "primary" : "secondary"} onClick={() => setView("tabla")}>Tabla</Button>
            </div>
          </div>

          {items && shown.length === 0 && (
            <Card title="Sin artículos en esta vista">
              <p className="page-sub">Crea uno nuevo; se guarda como borrador.</p>
            </Card>
          )}

          {view === "tarjetas" && shown.length > 0 && (
            <div className="grid-3">
              {shown.map((a) => (
                <article key={a.article_id} className="card stack">
                  <div className="row"><Badge status={LABEL[a.status]} /><span className="field-hint">{fmtDate(a.updated_at)}</span></div>
                  <h3 className="card-title">{a.title}</h3>
                  <span className="field-hint">/{a.slug}</span>
                </article>
              ))}
            </div>
          )}

          {view === "tabla" && shown.length > 0 && (
            <table className="table">
              <thead><tr><th>Título</th><th>Estado</th><th>Actualizado</th></tr></thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.article_id}>
                    <td>{a.title}<div className="field-hint">/{a.slug}</div></td>
                    <td><Badge status={LABEL[a.status]} /></td>
                    <td>{fmtDate(a.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <Card title="Progreso">
          <strong style={{ fontSize: "var(--font-size-display)" }}>{pct}%</strong>
          <p className="page-sub">Artículos publicados: {published} de {all.length}</p>
        </Card>
      </div>
    </>
  );
}
