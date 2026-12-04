import { useState } from "react";
import { vlogs as initial } from "../data/mock.js";
import { Badge, PageHeader } from "../components/ui.jsx";

const MAX_BYTES = 500 * 1024 * 1024;

export default function Vlogs() {
  const [list, setList] = useState(initial);
  const [error, setError] = useState("");

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setError("");
    if (!f) return;
    if (!/^video\/(mp4|webm)$/.test(f.type)) return setError("Solo MP4 o WebM.");
    if (f.size > MAX_BYTES) return setError("Máximo 500 MB.");
    setList([{ id: crypto.randomUUID(), title: f.name, duration: "—", status: "Borrador" }, ...list]);
  };

  return (
    <>
      <PageHeader title="Vlogs" sub="Sube videos; se guardan en S3 y se publican en el blog." />
      <div className="dropzone">
        <div className="grow">
          <strong>Arrastra tu video aquí</strong>
          <div className="field-hint">MP4 o WebM · máx. 500 MB</div>
          {error && <div className="field-error">{error}</div>}
        </div>
        <label className="btn btn-primary">
          Subir vlog
          <input type="file" accept="video/mp4,video/webm" onChange={onFile} hidden />
        </label>
      </div>
      <div className="grid-3">
        {list.map((v) => (
          <article key={v.id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <Badge status={v.status} />
              <span className="tag">{v.duration}</span>
            </div>
            <h3 className="card-title">{v.title}</h3>
          </article>
        ))}
      </div>
    </>
  );
}
