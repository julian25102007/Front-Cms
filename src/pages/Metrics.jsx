import { topArticles, viewsByDay } from "../data/mock.js";
import { Card, PageHeader } from "../components/ui.jsx";

const KPIS = [
  ["Vistas totales", "12,480"],
  ["Visitantes únicos", "3,912"],
  ["Tiempo promedio", "2 min 41 s"],
  ["Usuarios registrados", "246"],
];

export default function Metrics() {
  const peak = Math.max(...viewsByDay);
  return (
    <>
      <PageHeader title="Métricas" sub="Datos de ejemplo: aún no hay métricas-api conectada." />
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
          {viewsByDay.map((v, i) => (
            <div key={i} className={`bar ${v === peak ? "is-peak" : ""}`} style={{ height: `${(v / peak) * 100}%` }} title={String(v)} />
          ))}
        </div>
      </Card>
      <Card title="Más vistas">
        <table className="table">
          <thead><tr><th>Publicación</th><th>Vistas</th><th>Visitantes</th><th>Tiempo</th></tr></thead>
          <tbody>
            {topArticles.map((a) => (
              <tr key={a.title}><td>{a.title}</td><td>{a.views.toLocaleString("es-MX")}</td><td>{a.visitors.toLocaleString("es-MX")}</td><td>{a.time}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
