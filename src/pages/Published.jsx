import { useState } from "react";
import { api } from "../api/client.js";
import { useStore } from "../store.jsx";
import { Badge, Button, Card, PageHeader } from "../components/ui.jsx";

export default function Published() {
  const { articles } = useStore();
  const [build, setBuild] = useState(null);
  const [err, setErr] = useState("");
  const published = articles.filter((a) => a.status === "PUBLISHED");

  const loadBuild = async () => {
    setErr("");
    try { setBuild(await api("/api/v1/build/articles?limit=50")); }
    catch (e) { setErr(e.status === 403 ? "Tu token no tiene el scope content:read (es de Generador)." : e.message); }
  };

  return (
    <>
      <PageHeader title="Publicados (build)" sub="Lo que recibe el Generador Astro: GET /api/v1/build/articles." actions={<Button variant="secondary" onClick={loadBuild}>Consultar build</Button>} />
      {err && <div className="alert">{err}</div>}
      <div className="grid-3">
        {published.map((a) => (
          <article key={a.article_id} className="card stack">
            <Badge status="Publicado" />
            <h3 className="card-title">{a.title}</h3>
            <span className="field-hint">/{a.slug}</span>
          </article>
        ))}
      </div>
      {published.length === 0 && !build && <Card><p className="page-sub">Aún no hay artículos publicados en esta sesión.</p></Card>}
      {build && (
        <Card title={`Respuesta del build · ${build.items.length} artículos`}>
          <pre className="field-hint" style={{ whiteSpace: "pre-wrap", margin: 0 }}>{JSON.stringify(build, null, 2)}</pre>
        </Card>
      )}
    </>
  );
}
