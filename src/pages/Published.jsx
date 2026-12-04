import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Badge, Button, Card, PageHeader } from "../components/ui.jsx";

export default function Published() {
  const [items, setItems] = useState(null);
  const [build, setBuild] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/v1/articles?status=PUBLISHED&limit=100").then(setItems).catch((e) => setErr(e.message));
  }, []);

  const loadBuild = async () => {
    setErr("");
    try { setBuild(await api("/api/v1/build/articles?limit=50")); }
    catch (e) { setErr(e.status === 403 ? "Tu token no tiene el scope content:read." : e.message); }
  };

  return (
    <>
      <PageHeader title="Publicados (build)" sub="Lo que recibe el Generador Astro: GET /api/v1/build/articles." actions={<Button variant="secondary" onClick={loadBuild}>Consultar build</Button>} />
      {err && <div className="alert">{err}</div>}
      <div className="grid-3">
        {(items || []).map((a) => (
          <article key={a.article_id} className="card stack">
            <Badge status="Publicado" />
            <h3 className="card-title">{a.title}</h3>
            <span className="field-hint">/{a.slug}</span>
          </article>
        ))}
      </div>
      {items?.length === 0 && !build && <Card><p className="page-sub">Aún no hay artículos publicados.</p></Card>}
      {build && (
        <Card title={`Respuesta del build · ${build.items.length} artículos`}>
          <pre className="field-hint" style={{ whiteSpace: "pre-wrap", margin: 0 }}>{JSON.stringify(build, null, 2)}</pre>
        </Card>
      )}
    </>
  );
}
