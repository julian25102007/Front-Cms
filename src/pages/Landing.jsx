import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Button, Card, Field, PageHeader } from "../components/ui.jsx";

const SECTIONS = [
  { label: "Hero", key: "hero", position: 0 },
  { label: "Servicios", key: "servicios", position: 1 },
  { label: "Vlogs destacados", key: "vlogs-destacados", position: 2 },
  { label: "Blog destacado", key: "blog-destacado", position: 3 },
  { label: "Contacto", key: "contacto", position: 4 },
];
const EMPTY = { title: "", subtitle: "", cta: "" };

export default function Landing() {
  const [active, setActive] = useState(SECTIONS[0].key);
  const [data, setData] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);

  const sec = SECTIONS.find((s) => s.key === active);
  const current = { ...EMPTY, ...(data[active] || {}) };
  const set = (k) => (e) => setData({ ...data, [active]: { ...current, [k]: e.target.value } });

  useEffect(() => {
    api("/api/v1/build/landing")
      .then((d) => {
        const map = {};
        d.sections.forEach((s) => { map[s.key] = { ...EMPTY, ...s.content }; });
        setData(map);
        setLoaded(true);
      })
      .catch((e) => setMsg({ text: e.message, ok: false }));
  }, []);

  const save = async () => {
    setBusy(true);
    setMsg({ text: "", ok: false });
    try {
      await api(`/api/v1/landing/sections/${sec.key}`, {
        method: "PUT",
        body: { content: current, position: sec.position, is_visible: true },
      });
      setMsg({ text: `Sección «${sec.label}» guardada.`, ok: true });
    } catch (e) {
      setMsg({ text: e.message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Landing"
        sub="Edita las secciones de la landing profesional. Por ahora el sitio público solo muestra el Hero."
        actions={<Button onClick={save} disabled={!loaded || busy}>{busy ? "Guardando…" : `Guardar ${sec.label}`}</Button>}
      />
      <div className="split" style={{ gridTemplateColumns: "280px 1fr" }}>
        <Card title="Secciones">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              className={`nav-link ${active === s.key ? "active" : ""}`}
              onClick={() => { setActive(s.key); setMsg({ text: "", ok: false }); }}
              style={{ border: 0, textAlign: "left", background: active === s.key ? undefined : "transparent" }}
            >
              {s.label}
            </button>
          ))}
        </Card>
        <div className="stack">
          <Card title={`Sección: ${sec.label}`}>
            <Field label="Título">
              <input className="input" value={current.title} onChange={set("title")} disabled={!loaded} />
            </Field>
            <Field label="Subtítulo o texto">
              <input className="input" value={current.subtitle} onChange={set("subtitle")} disabled={!loaded} />
            </Field>
            <Field label="Botón">
              <input className="input" value={current.cta} onChange={set("cta")} disabled={!loaded} />
            </Field>
          </Card>
          <Card title="Vista previa">
            <div style={{ background: "var(--color-surface-sunken)", borderRadius: "var(--radius-card)", padding: "var(--space-8)" }}>
              <h2 style={{ fontSize: "var(--font-size-display)", margin: 0 }}>{current.title}</h2>
              <p className="page-sub">{current.subtitle}</p>
              {current.cta && <Button>{current.cta}</Button>}
            </div>
          </Card>
          {msg.text && <div className={`alert ${msg.ok ? "is-ok" : ""}`}>{msg.text}</div>}
        </div>
      </div>
    </>
  );
}
