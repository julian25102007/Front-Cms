import { useState } from "react";
import { useLocation } from "react-router-dom";
import { sampleHtml } from "../data/mock.js";
import { Button, PageHeader } from "../components/ui.jsx";

export default function TemplateEditor() {
  const location = useLocation();
  const name = location.state?.template?.name || "Nueva plantilla";
  const [html, setHtml] = useState(sampleHtml);
  const [device, setDevice] = useState("Escritorio");
  const width = { Escritorio: "100%", Tablet: "768px", Móvil: "390px" }[device];

  return (
    <>
      <PageHeader title={name} sub="Escribe HTML a la izquierda; la vista previa se actualiza al escribir." actions={<Button>Guardar plantilla</Button>} />
      <div className="split">
        <section className="card stack">
          <div className="field-label">HTML</div>
          <textarea className="input editor" value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} />
        </section>
        <section className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="tabs">
              {["Escritorio", "Tablet", "Móvil"].map((d) => (
                <button key={d} className={`tab ${device === d ? "active" : ""}`} onClick={() => setDevice(d)}>{d}</button>
              ))}
            </div>
            <span className="tag">Aislada · sin scripts</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <iframe title="Vista previa" className="preview-frame" style={{ width }} srcDoc={html} sandbox="" />
          </div>
        </section>
      </div>
    </>
  );
}
