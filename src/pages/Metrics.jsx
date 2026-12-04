import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Card, PageHeader } from "../components/ui.jsx";

const fmtTime = (s) => `${Math.floor(s / 60)} min ${s % 60} s`;

export default function Metrics() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([
      api("/api/v1/reports/summary?days=30", { service: "metricas" }),
      api("/api/v1/reports/top-articles?days=30&limit=5", { service: "metricas" }),
      api("/api/v1/reports/views-by-day?days=30", { service: "metricas" }),
    ])
      .then(([summary, top, byDay]) => setData({ summary, top: top.items, byDay: byDay.items }))
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <><PageHeader title="Métricas" /><div className="alert">{err}</div></>;
  if (!data) return <><PageHeader title="Métricas" /><p className="page-sub">Cargando…</p></>;

  const s = data.summary;
  const KPIS = [
    ["Vistas (30 días)", s.views.toLocaleString("es-MX")],
    ["Visitantes únicos", s.unique_visitors.toLocaleString("es-MX")],
    ["Tiempo promedio", fmtTime(s.avg_seconds)],
    ["Usuarios registrados", s.registered_users.toLocaleString("es-MX")],
  ];
  const peak = Math.max(1, ...data.byDay.map((d) => d.views));

  return (
    <>
      <PageHeader title="Métricas" sub="Datos reales de metricas-api. Se llenan cuando el blog envía vistas." />
      <div className="grid-4">
        {KPIS.map(([label, value]) => (
          <Card key={label}>
            <span className="page-sub">{label}</span>
            <strong style={{ fontSize: "var(--font-size-display)", lineHeight: 1.1 }}>{value}</strong>
          </Card>
        ))}
      </div>
      <Card title="Vistas por día">
        <div className="bars">
          {data.byDay.map((d) => (
            <div key={d.date} className={`bar ${d.views === peak ? "is-peak" : ""}`} style={{ height: `${(d.views / peak) * 100}%` }} title={`${d.date}: ${d.views}`} />
          ))}
        </div>
      </Card>
      <Card title="Más vistas">
        <table className="table">
          <thead><tr><th>Publicación</th><th>Vistas</th><th>Visitantes</th><th>Tiempo</th></tr></thead>
          <tbody>
            {data.top.map((a) => (
              <tr key={a.article_id}><td>{a.title}</td><td>{a.views.toLocaleString("es-MX")}</td><td>{a.visitors.toLocaleString("es-MX")}</td><td>{fmtTime(a.avg_seconds)}</td></tr>
            ))}
          </tbody>
        </table>
        {data.top.length === 0 && <p className="page-sub">Aún no hay vistas registradas.</p>}
      </Card>
    </>
  );
}
