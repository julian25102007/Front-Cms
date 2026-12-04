import { useState } from "react";
import { Button, Card, Field, PageHeader } from "../components/ui.jsx";

const SECTIONS = ["Hero", "Servicios", "Vlogs destacados", "Blog destacado", "Contacto"];

export default function Landing() {
  const [active, setActive] = useState("Hero");
  const [hero, setHero] = useState({ title: "Hola, soy José Julián", subtitle: "Diseño y programo sitios web.", cta: "Contáctame" });
  const [note, setNote] = useState("");
  const set = (k) => (e) => setHero({ ...hero, [k]: e.target.value });

  return (
    <>
      <PageHeader
        title="Landing"
        sub="Edita las secciones de la landing profesional. La publicación reconstruye el sitio en Vercel."
        actions={<Button onClick={() => setNote("Cambios enviados al deploy hook (simulado).")}>Publicar landing</Button>}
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
            ) : <p className="page-sub">Edición de «{active}» pendiente de contrato.</p>}
          </Card>
          <Card title="Vista previa">
            <div style={{ background: "var(--color-surface-sunken)", borderRadius: "var(--radius-card)", padding: "var(--space-8)" }}>
              <h2 style={{ fontSize: "var(--font-size-display)", margin: 0 }}>{hero.title}</h2>
              <p className="page-sub">{hero.subtitle}</p>
              <Button>{hero.cta}</Button>
            </div>
          </Card>
          {note && <div className="alert is-ok">{note}</div>}
        </div>
      </div>
    </>
  );
}
