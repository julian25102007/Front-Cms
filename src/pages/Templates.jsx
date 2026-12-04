import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, newKey } from "../api/client.js";
import { useAuth } from "../auth.jsx";
import { Button, PageHeader } from "../components/ui.jsx";

const MAX_BYTES = 2 * 1024 * 1024;
const BANDS = ["#00b4d8", "#10b981", "#f59e0b", "#0ea5e9"];
const fmtDate = (iso) => new Date(iso).toLocaleDateString("es-MX", { dateStyle: "medium" });
const TABS = [
  ["Todas", () => true],
  ["Incluidas", (t) => t.origin === "Incluida"],
  ["Subidas", (t) => t.origin === "Subida"],
];

export default function Templates() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const isAdmin = role === "admin";
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState("");

  const load = () =>
    api("/api/v1/public/templates", { auth: false })
      .then((d) => setList(d.items))
      .catch((e) => setError(e.message));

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

  const all = list || [];
  const shown = all
    .filter(TABS[tab][1])
    .filter((t) => t.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      <PageHeader
        title="Plantillas"
        sub={isAdmin ? "Incluidas y subidas. Edita su HTML con vista previa en vivo." : "Elige una plantilla para empezar tu publicación."}
      />

      {isAdmin && (
        <div className="dropzone">
          <div className="grow">
            <strong>Arrastra tu plantilla aquí</strong>
            <div className="field-hint">Archivos .html · máx. 2 MB · los scripts se bloquean en la vista previa</div>
            {error && <div className="field-error">{error}</div>}
          </div>
          <label className={`btn btn-secondary ${busy ? "is-disabled" : ""}`}>
            {busy ? "Subiendo…" : "Elegir archivo"}
            <input type="file" accept=".html" onChange={onFile} hidden disabled={busy} />
          </label>
        </div>
      )}
      {!isAdmin && error && <div className="alert">{error}</div>}

      <div className="row" style={{ justifyContent: "space-between", marginTop: "var(--space-4)" }}>
        <div className="row">
          {TABS.map(([label, fn], i) => (
            <Button key={label} variant={tab === i ? "primary" : "secondary"} onClick={() => setTab(i)}>
              {label} {all.filter(fn).length}
            </Button>
          ))}
        </div>
        <input className="input" placeholder="Buscar plantilla" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 260 }} />
      </div>

      {list === null && !error && <p className="page-sub">Cargando…</p>}

      <div className="grid-3" style={{ marginTop: "var(--space-4)" }}>
        {shown.map((t, i) => (
          <article key={t.template_id} className="card stack">
            <div style={{ height: 96, borderRadius: "var(--radius-card)", background: BANDS[i % BANDS.length] }} />
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="tag">{t.origin}</span>
              <span className="field-hint">{fmtDate(t.created_at)}</span>
            </div>
            <h3 className="card-title">{t.name}</h3>
            <div className="row">
              {isAdmin && <Button variant="secondary" onClick={() => navigate(`/plantillas/editar?id=${t.template_id}`)}>Editar HTML</Button>}
              {!isAdmin && <Button onClick={() => navigate("/blog", { state: { template: t } })}>Usar</Button>}
            </div>
          </article>
        ))}
      </div>
      {list && shown.length === 0 && <p className="page-sub">No hay plantillas en esta vista.</p>}
    </>
  );
}
