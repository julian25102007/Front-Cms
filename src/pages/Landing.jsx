import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { Button, Card, Field, PageHeader } from "../components/ui.jsx";

const SECTIONS = ["Hero", "Servicios", "Vlogs destacados", "Blog destacado", "Contacto"];
const EMPTY_HERO = { title: "", subtitle: "", cta: "" };

export default function Landing() {
  const [active, setActive] = useState("Hero");
  const [hero, setHero] = useState(EMPTY_HERO);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setHero({ ...hero, [k]: e.target.value });

  useEffect(() => {
    api("/api/v1/build/landing")
      .then((d) => {
        const h = d.sections.find((s) => s.key === "hero");
        if (h) setHero({ ...EMPTY_HERO, ...h.content });
        setLoaded(true);
      })
      .catch((e) => setMsg({ text: e.message, ok: false }));
  }, []);

  const save = async () => {
    setBusy(true);
    setMsg({ text: "", ok: false });
    try {
      await api("/api/v1/landing/sections/hero", { method: "PUT", body: { content: hero, position: 0, is_visible: true } });
      setMsg({ text: "Landing guardada. Si hay Deploy Hook, Vercel reconstruye el sitio.", ok: true });
    } catch (e) {
      setMsg({ text: e.message, ok: false });
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader
        title="Landing"
        sub="Edita las secciones de la landing profesional."
        actions={<Button onClick={save} disabled={!loaded || busy}>{busy ? "Guardando…" : "Guardar landing"}</Button>}
      />
      <div className="split" style={{ gridTemplateColumns: "280px 1fr" }}>
        <Card title="Secciones">
          {SECTIONS.map((s) => (
            <button key={s} className={`nav-link ${active === s ? "active" : ""}`} onClick={() => setActive(s)} style={{ border: 0, textAlign: "left", background: active === s ? undefined : "transparent" }}>
              {s}
            </button>
          ))}
        </Card>
        <div className="stack">
          <Card title={`Sección: ${active}`}>
            {active === "Hero" ? (
              <>
                <Field label="Título"><input className="input" value={hero.title} onChange={set("title")} /></Field>
                <Field label="Subtítulo"><input className="input" value={hero.subtitle} onChange={set("subtitle")} /></Field>
                <Field label="Botón"><input className="input" value={hero.cta} onChange={set("cta")} /></Field>
              </>
            ) : <p className="page-sub">Edición de «{active}» pendiente: la API aún no tiene esa sección.</p>}
          </Card>
          <Card title="Vista previa">
            <div style={{ background: "var(--color-surface-sunken)", borderRadius: "var(--radius-card)", padding: "var(--space-8)" }}>
              <h2 style={{ fontSize: "var(--font-size-display)", margin: 0 }}>{hero.title}</h2>
              <p className="page-sub">{hero.subtitle}</p>
              <Button>{hero.cta}</Button>
            </div>
          </Card>
          {msg.text && <div className={`alert ${msg.ok ? "is-ok" : ""}`}>{msg.text}</div>}
        </div>
      </div>
    </>
  );
}
