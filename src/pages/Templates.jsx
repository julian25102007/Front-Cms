import { useState } from "react";
import { Link } from "react-router-dom";
import { templates as initial } from "../data/mock.js";
import { Button, PageHeader } from "../components/ui.jsx";

const MAX_BYTES = 2 * 1024 * 1024;

export default function Templates() {
  const [list, setList] = useState(initial);
  const [filter, setFilter] = useState("Todas");
  const [error, setError] = useState("");

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setError("");
    if (!f) return;
    if (!/\.(html|zip)$/i.test(f.name)) return setError("Solo .html o .zip.");
    if (f.size > MAX_BYTES) return setError("Máximo 2 MB.");
    setList([{ id: crypto.randomUUID(), name: f.name, desc: "Subida por ti.", origin: "Subida", meta: `${Math.round(f.size / 1024)} KB` }, ...list]);
  };

  const shown = list.filter((t) => filter === "Todas" || (filter === "Subidas por mí" ? t.origin === "Subida" : t.origin === "Incluida"));

  return (
    <>
      <PageHeader title="Plantillas" sub="Incluidas y subidas por ti. Úsalas de base y edita su HTML con vista previa." />
      <div className="dropzone">
        <div className="grow">
          <strong>Arrastra tu plantilla aquí</strong>
          <div className="field-hint">.html o .zip · máx. 2 MB · los scripts se bloquean en la vista previa</div>
          {error && <div className="field-error">{error}</div>}
        </div>
        <label className="btn btn-secondary">
          Elegir archivo
          <input type="file" accept=".html,.zip" onChange={onFile} hidden />
        </label>
      </div>
      <div className="tabs">
        {["Todas", "Incluidas", "Subidas por mí"].map((t) => (
          <button key={t} className={`tab ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      <div className="grid-3">
        {shown.map((t) => (
          <article key={t.id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="tag">{t.origin}</span>
              <span className="field-hint">{t.meta}</span>
            </div>
            <h3 className="card-title">{t.name}</h3>
            <p className="page-sub">{t.desc}</p>
            <div className="row">
              <Link to="/plantillas/editar" state={{ template: t }} className="grow"><Button variant="secondary" block>Editar HTML</Button></Link>
              <Button block>Usar</Button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
