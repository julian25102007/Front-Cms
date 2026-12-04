import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Card, PageHeader } from "../components/ui.jsx";

export default function Metrics() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/v1/dashboard/summary").then(setD).catch((e) => setErr(e.message));
  }, []);

  if (err) return <><PageHeader title="Métricas" /><div className="alert">{err}</div></>;
  if (!d) return <><PageHeader title="Métricas" /><p className="page-sub">Cargando…</p></>;

  const total = d.drafts + d.published + d.archived;
  const pct = total ? Math.round((d.published / total) * 100) : 0;
  const KPIS = [
    ["Artículos publicados", d.published, `${pct}% del total`],
    ["Borradores", d.drafts, "pendientes de publicar"],
    ["Plantillas", d.templates, "en el CMS"],
    ["Vlogs publicados", `${d.vlogs_published} de ${d.vlogs}`, "registrados"],
  ];
  const ROWS = [
    ["Artículos publicados", d.published],
    ["Borradores", d.drafts],
    ["Artículos archivados", d.archived],
    ["Vlogs registrados", d.vlogs],
    ["Plantillas", d.templates],
    ["Usuarios registrados", d.users],
  ];

  return (
    <>
      <PageHeader title="Métricas" sub="Resumen del contenido del CMS: artículos, plantillas, vlogs y usuarios." />
      <div className="grid-4">
        {KPIS.map(([label, value, hint]) => (
          <Card key={label}>
            <span className="page-sub">{label}</span>
            <strong style={{ fontSize: "var(--font-size-display)", lineHeight: 1.1 }}>{value}</strong>
            <span className="field-hint">{hint}</span>
          </Card>
        ))}
      </div>
      <Card title="Detalle">
        <table className="table">
          <thead><tr><th>Concepto</th><th>Cantidad</th></tr></thead>
          <tbody>
            {ROWS.map(([label, value]) => (
              <tr key={label}><td>{label}</td><td>{value.toLocaleString("es-MX")}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
