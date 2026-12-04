import { useEffect, useState } from "react";
import { api, newKey } from "../api/client.js";
import { Badge, Button, Card, Field, PageHeader } from "../components/ui.jsx";

const EMPTY = { title: "", s3_key: "", minutes: "", seconds: "" };

export default function Vlogs() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api("/api/v1/vlogs").then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setErr("");
    const total = (Number(form.minutes) || 0) * 60 + (Number(form.seconds) || 0);
    setBusy(true);
    try {
      await api("/api/v1/vlogs", {
        method: "POST",
        key: newKey(),
        body: { title: form.title.trim(), s3_key: form.s3_key.trim(), duration_seconds: total || null },
      });
      setForm(EMPTY);
      load();
    } catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  };

  const publish = async (id) => {
    setErr("");
    try {
      await api(`/api/v1/vlogs/${id}/publish`, { method: "POST", key: newKey() });
      load();
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <PageHeader title="Vlogs" sub="Vlogs registrados. La subida de video a S3 todavía no está conectada: aquí solo se registra la clave del archivo." />
      {err && <div className="alert">{err}</div>}

      <Card title="Registrar vlog">
        <form className="stack" onSubmit={create}>
          <Field label="Título" hint="5 a 150 caracteres">
            <input className="input" value={form.title} onChange={set("title")} minLength={5} maxLength={150} required />
          </Field>
          <Field label="Clave en S3" hint="Ruta del archivo en el bucket, p. ej. vlogs/proceso.mp4">
            <input className="input" value={form.s3_key} onChange={set("s3_key")} maxLength={300} required />
          </Field>
          <Field label="Duración (opcional)">
            <div className="row">
              <input className="input" type="number" min="0" placeholder="min" value={form.minutes} onChange={set("minutes")} />
              <input className="input" type="number" min="0" max="59" placeholder="seg" value={form.seconds} onChange={set("seconds")} />
            </div>
          </Field>
          <Button type="submit" disabled={busy}>{busy ? "Registrando…" : "Registrar vlog"}</Button>
        </form>
      </Card>

      {list === null && !err && <p className="page-sub">Cargando…</p>}
      <div className="grid-3" style={{ marginTop: "var(--space-6)" }}>
        {(list || []).map((v) => (
          <article key={v.vlog_id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <Badge status={v.status} />
              <span className="tag">{v.duration_seconds ? `${Math.floor(v.duration_seconds / 60)}:${String(v.duration_seconds % 60).padStart(2, "0")}` : "—"}</span>
            </div>
            <h3 className="card-title">{v.title}</h3>
            <p className="page-sub">{v.s3_key}</p>
            {v.status === "Borrador" && <Button variant="secondary" onClick={() => publish(v.vlog_id)}>Publicar</Button>}
          </article>
        ))}
      </div>
      {list?.length === 0 && <p className="page-sub">Aún no hay vlogs.</p>}
    </>
  );
}
