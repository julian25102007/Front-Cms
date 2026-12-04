import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Badge, Button, PageHeader } from "../components/ui.jsx";

export default function Vlogs() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");

  const load = () => api("/api/v1/vlogs").then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const publish = async (id) => {
    setErr("");
    try {
      await api(`/api/v1/vlogs/${id}/publish`, { method: "POST" });
      load();
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <PageHeader title="Vlogs" sub="Vlogs registrados. La subida de video a S3 todavía no está conectada." />
      {err && <div className="alert">{err}</div>}
      {list === null && !err && <p className="page-sub">Cargando…</p>}
      <div className="grid-3">
        {(list || []).map((v) => (
          <article key={v.vlog_id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <Badge status={v.status} />
              <span className="tag">{v.duration_seconds ? `${Math.floor(v.duration_seconds / 60)}:${String(v.duration_seconds % 60).padStart(2, "0")}` : "—"}</span>
            </div>
            <h3 className="card-title">{v.title}</h3>
            {v.status === "Borrador" && <Button variant="secondary" onClick={() => publish(v.vlog_id)}>Publicar</Button>}
          </article>
        ))}
      </div>
      {list?.length === 0 && <p className="page-sub">Aún no hay vlogs.</p>}
    </>
  );
}
