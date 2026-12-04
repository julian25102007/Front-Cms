import { useState } from "react";
import { api, newKey } from "../api/client.js";
import { useStore } from "../store.jsx";
import { Badge, Button, Card, Field, PageHeader } from "../components/ui.jsx";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EMPTY = { title: "", slug: "", summary: "", body_markdown: "", author_id: "", category_id: "" };

/** Validación espejo del contrato (Paso 4): la API es la fuente final. */
function validate(f) {
  const e = {};
  if (f.title.trim().length < 5 || f.title.length > 150) e.title = "Entre 5 y 150 caracteres.";
  if (!SLUG.test(f.slug) || f.slug.length < 3 || f.slug.length > 80) e.slug = "Kebab-case, 3 a 80 caracteres.";
  if (f.summary.length > 300) e.summary = "Máximo 300 caracteres.";
  if (!f.body_markdown.trim()) e.body_markdown = "El cuerpo es obligatorio.";
  if (!f.author_id) e.author_id = "Requerido (UUID).";
  if (!f.category_id) e.category_id = "Requerido (UUID).";
  return e;
}

export default function NewArticle() {
  const { add, update } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setMsg("");
    try {
      const data = await api("/api/v1/articles", { method: "POST", body: form, key: newKey() });
      setSaved({ ...data, ...form, status: "DRAFT" });
      add({ ...data, ...form, status: "DRAFT" });
      setMsg("Borrador guardado.");
    } catch (err) {
      if (err.code === "slug_conflict") setErrors({ slug: "409 · El slug ya existe. Elige otro." });
      else if (err.code === "invalid_author") setErrors({ author_id: "No existe o está inactivo." });
      else if (err.code === "invalid_category") setErrors({ category_id: "No existe o está inactiva." });
      else setMsg(err.message);
    } finally { setBusy(false); }
  };

  const publish = async () => {
    setBusy(true); setMsg("");
    try {
      const data = await api(`/api/v1/articles/${saved.article_id}/publish`, { method: "POST", key: newKey() });
      setSaved({ ...saved, ...data, status: "PUBLISHED" });
      update(saved.article_id, { status: "PUBLISHED", published_at: data.published_at });
      setMsg("Publicado.");
    } catch (err) {
      setMsg(err.code === "not_publishable" ? "Título y cuerpo no pueden estar vacíos." : err.message);
    } finally { setBusy(false); }
  };

  const input = (k, props = {}) => (
    <input className={`input ${errors[k] ? "is-error" : ""}`} value={form[k]} onChange={set(k)} {...props} />
  );

  return (
    <>
      <PageHeader title="Nuevo artículo" sub="Se guarda como borrador: POST /api/v1/articles." actions={saved && <Badge status={saved.status === "PUBLISHED" ? "Publicado" : "Borrador"} />} />
      <div className="split" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <Card title="Contenido">
          <Field label="Título" error={errors.title} hint="5 a 150 caracteres, sin saltos de línea.">{input("title")}</Field>
          <Field label="Slug" tag="@ inmutable" error={errors.slug} hint="Kebab-case, único.">{input("slug")}</Field>
          <Field label="Resumen (opcional)" error={errors.summary} hint={`${form.summary.length} / 300`}>
            <textarea className={`input ${errors.summary ? "is-error" : ""}`} rows={2} value={form.summary} onChange={set("summary")} />
          </Field>
          <Field label="Cuerpo (Markdown)" error={errors.body_markdown}>
            <textarea className={`input editor ${errors.body_markdown ? "is-error" : ""}`} rows={12} value={form.body_markdown} onChange={set("body_markdown")} placeholder="# Título&#10;&#10;Escribe tu artículo…" />
          </Field>
        </Card>
        <Card title="Publicación">
          <Field label="Autor (UUID)" error={errors.author_id}>{input("author_id", { placeholder: "01928c3a-…" })}</Field>
          <Field label="Categoría (UUID)" error={errors.category_id}>{input("category_id", { placeholder: "01928c3b-…" })}</Field>
          <Button block onClick={save} disabled={busy}>Guardar borrador</Button>
          <Button block variant="secondary" onClick={publish} disabled={!saved || busy || saved.status === "PUBLISHED"}>
            {saved?.status === "PUBLISHED" ? "Publicado" : "Publicar"}
          </Button>
          {msg && <div className={`alert ${msg.includes("guardado") || msg.includes("Publicado") ? "is-ok" : ""}`}>{msg}</div>}
        </Card>
      </div>
    </>
  );
}
