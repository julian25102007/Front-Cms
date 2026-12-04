import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { Button, Card, PageHeader } from "../components/ui.jsx";

const fmtDate = (s) => new Date(s).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

export default function Inicio() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/v1/dashboard/summary").then(setD).catch((e) => setErr(e.message));
  }, []);

  if (err) return <><PageHeader title="Inicio" /><div className="alert">{err}</div></>;
  if (!d) return <><PageHeader title="Inicio" /><p className="page-sub">Cargando…</p></>;

  const KPIS = [
    ["Plantillas", d.templates, "plantillas disponibles"],
    ["Borradores", d.drafts, "pendientes de publicar"],
    ["Publicados", d.published, "artículos en el sitio"],
  ];

  return (
    <>
      <PageHeader title="Resumen del blog" sub="Plantillas, borradores y publicaciones de un vistazo." />
      <div className="grid-3">
        {KPIS.map(([label, value, hint]) => (
          <Card key={label}>
            <span className="page-sub">{label}</span>
            <strong style={{ fontSize: "var(--font-size-display)", lineHeight: 1.1 }}>{value}</strong>
            <span className="field-hint">{hint}</span>
          </Card>
        ))}
      </div>
      <div className="split" style={{ gridTemplateColumns: "1fr 1fr", marginTop: "var(--space-6)" }}>
        <Card title="Plantillas más utilizadas">
          <p className="page-sub">Aún no hay usos registrados. El conteo de los últimos 30 días se activará cuando se registren los usos.</p>
        </Card>
        <Card title="Borradores recientes">
          {d.recent_drafts.length === 0 && <p className="page-sub">No hay borradores.</p>}
          {d.recent_drafts.map((a) => (
            <Link key={a.article_id} to="/articulos" className="card" style={{ textDecoration: "none" }}>
              <strong>{a.title}</strong>
              <span className="field-hint"> · editado {fmtDate(a.updated_at)}</span>
            </Link>
          ))}
        </Card>
      </div>
      <div className="row" style={{ marginTop: "var(--space-6)" }}>
        <Link to="/articulos/nuevo"><Button>+ Nuevo artículo</Button></Link>
        <Link to="/plantillas"><Button variant="secondary">Ver plantillas</Button></Link>
        <Link to="/publicados"><Button variant="secondary">Ver publicados</Button></Link>
      </div>
    </>
  );
}
