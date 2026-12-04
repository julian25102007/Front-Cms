import { useEffect, useState } from "react";
import { api, newKey } from "../api/client.js";
import { Button, PageHeader } from "../components/ui.jsx";

const MAX_BYTES = 2 * 1024 * 1024;
const fmtDate = (iso) => new Date(iso).toLocaleDateString("es-MX", { dateStyle: "medium" });

export default function Templates() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => api("/api/v1/templates").then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!f) return;
    if (!/\.html$/i.test(f.name)) return setError("Por ahora solo se aceptan archivos .html.");
    if (f.size > MAX_BYTES) return setError("Máximo 2 MB.");
    setBusy(true);
    try {
      const html = await f.text();
      await api("/api/v1/templates", { method: "POST", body: { name: f.name.slice(0, 80), html }, key: newKey() });
      load();
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Plantillas" sub="Plantillas subidas al CMS." />
      <div className="dropzone">
        <div className="grow">
          <strong>Sube una plantilla .html</strong>
          <div className="field-hint">Máx. 2 MB · los scripts se bloquean en la vista previa</div>
          {error && <div className="field-error">{error}</div>}
        </div>
        <label className={`btn btn-secondary ${busy ? "is-disabled" : ""}`}>
          {busy ? "Subiendo…" : "Elegir archivo"}
          <input type="file" accept=".html" onChange={onFile} hidden disabled={busy} />
        </label>
      </div>
      {list === null && !error && <p className="page-sub">Cargando…</p>}
      <div className="grid-3">
        {(list || []).map((t) => (
          <article key={t.template_id} className="card stack">
            <span className="tag">{t.origin}</span>
            <h3 className="card-title">{t.name}</h3>
            <span className="field-hint">{fmtDate(t.created_at)}</span>
          </article>
        ))}
      </div>
      {list?.length === 0 && <p className="page-sub">Aún no hay plantillas.</p>}
    </>
  );
}
