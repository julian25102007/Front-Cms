import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import { Button, PageHeader } from "../components/ui.jsx";

const WIDTHS = { Escritorio: "100%", Tablet: "768px", Móvil: "390px" };

export default function TemplateEditor() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const navigate = useNavigate();
  const [tpl, setTpl] = useState(null);
  const [html, setHtml] = useState("");
  const [device, setDevice] = useState("Escritorio");
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api("/api/v1/public/templates", { auth: false })
      .then((d) => {
        const t = d.items.find((x) => x.template_id === id);
        if (!t) throw new Error("La plantilla no existe");
        setTpl(t);
        setHtml(t.html);
      })
      .catch((e) => setMsg({ text: e.message, ok: false }));
  }, [id]);

  const save = async () => {
    setBusy(true);
    setMsg({ text: "", ok: false });
    try {
      await api(`/api/v1/templates/${id}`, { method: "PUT", body: { name: tpl.name, html } });
      setMsg({ text: "Plantilla guardada.", ok: true });
    } catch (e) {
      setMsg({ text: e.message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  if (!id) return <><PageHeader title="Plantillas" /><p className="page-sub">Elige una plantilla desde la lista.</p></>;

  return (
    <>
      <PageHeader
        title={tpl?.name || "Editor de plantilla"}
        sub="Escribe HTML a la izquierda; la vista previa se actualiza al escribir."
        actions={
          <div className="row">
            <Button variant="secondary" onClick={() => navigate("/plantillas")}>Volver</Button>
            <Button onClick={save} disabled={!tpl || busy}>{busy ? "Guardando…" : "Guardar plantilla"}</Button>
          </div>
        }
      />
      {msg.text && <div className={`alert ${msg.ok ? "is-ok" : ""}`}>{msg.text}</div>}
      <div className="split">
        <section className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="tag">index.html</span>
            <span className="field-hint">{html.length.toLocaleString("es-MX")} caracteres</span>
          </div>
          <textarea className="input editor" value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} disabled={!tpl} />
        </section>
        <section className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="tabs">
              {Object.keys(WIDTHS).map((d) => (
                <button key={d} className={`tab ${device === d ? "active" : ""}`} onClick={() => setDevice(d)}>{d}</button>
              ))}
            </div>
            <span className="tag">Aislada · sin scripts</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <iframe title="Vista previa" className="preview-frame" style={{ width: WIDTHS[device] }} srcDoc={html} sandbox="" />
          </div>
        </section>
      </div>
    </>
  );
}
