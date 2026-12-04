import { useEffect, useState } from "react";
import { api, newKey } from "../api/client.js";
import { Badge, Button, Card, Field, PageHeader } from "../components/ui.jsx";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EMPTY = { title: "", slug: "", summary: "", body_markdown: "", author_id: "", category_id: "" };

export const slugify = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Validación espejo del contrato; la API es la fuente final. */
function validate(f) {
  const e = {};
  if (f.title.trim().length < 5 || f.title.length > 150) e.title = "Entre 5 y 150 caracteres.";
  if (!SLUG.test(f.slug) || f.slug.length < 3 || f.slug.length > 80) e.slug = "Kebab-case, 3 a 80 caracteres.";
  if (f.summary.length > 300) e.summary = "Máximo 300 caracteres.";
  if (!f.body_markdown.trim()) e.body_markdown = "El cuerpo es obligatorio.";
  if (!f.author_id) e.author_id = "Elige un autor.";
  if (!f.category_id) e.category_id = "Elige una categoría.";
  return e;
}

export default function NewArticle() {
  const [form, setForm] = useState(EMPTY);
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api("/api/v1/authors"), api("/api/v1/categories", { service: "interfaz", auth: false })])
      .then(([a, c]) => {
        setAuthors(a.items);
        setCategories(c.items);
        setForm((f) => ({
          ...f,
          author_id: f.author_id || a.items[0]?.author_id || "",
          category_id: f.category_id || c.items[0]?.category_id || "",
        }));
      })
      .catch((e) => setMsg(e.message));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  // Mientras el slug esté vacío, se sugiere desde el título.
  const setTitle = (e) => setForm((f) => ({ ...f, title: e.target.value, slug: f.slug || slugify(e.target.value) }));

  const save = async () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setMsg("");
    try {
      const data = await api("/api/v1/articles", { method: "POST", body: form, key: newKey() });
      setSaved({ ...data, ...form, status: "DRAFT" });
      setMsg("Borrador guardado.");
    } catch (err) {
      if (err.code === "slug_conflict") setErrors({ slug: "Ese slug ya existe. Elige otro." });
      else if (err.code === "invalid_author") setErrors({ author_id: "El autor no existe o está inactivo." });
      else if (err.code === "invalid_category") setErrors({ category_id: "La categoría no existe o está inactiva." });
      else setMsg(err.message);
    } finally { setBusy(false); }
  };

  const publish = async () => {
    setBusy(true);
    setMsg("");
    try {
      const data = await api(`/api/v1/articles/${saved.article_id}/publish`, { method: "POST", key: newKey() });
      setSaved({ ...saved, ...data, status: "PUBLISHED" });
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
      <PageHeader title="Nuevo artículo" sub="Se guarda como borrador; después puedes publicarlo." actions={saved && <Badge status={saved.status === "PUBLISHED" ? "Publicado" : "Borrador"} />} />
      <div className="split" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <Card title="Contenido">
          <Field label="Título" error={errors.title} hint="5 a 150 caracteres, sin saltos de línea.">
            <input className={`input ${errors.title ? "is-error" : ""}`} value={form.title} onChange={setTitle} />
          </Field>
          <Field label="Slug" tag="fijo al guardar" error={errors.slug} hint="Kebab-case, único. Se sugiere desde el título.">{input("slug")}</Field>
          <Field label="Resumen (opcional)" error={errors.summary} hint={`${form.summary.length} / 300`}>
            <textarea className={`input ${errors.summary ? "is-error" : ""}`} rows={2} value={form.summary} onChange={set("summary")} />
          </Field>
          <Field label="Cuerpo (Markdown)" error={errors.body_markdown}>
            <textarea className={`input editor ${errors.body_markdown ? "is-error" : ""}`} rows={12} value={form.body_markdown} onChange={set("body_markdown")} placeholder="# Título&#10;&#10;Escribe tu artículo…" />
          </Field>
        </Card>
        <Card title="Publicación">
          <Field label="Autor" error={errors.author_id}>
            <select className={`input ${errors.author_id ? "is-error" : ""}`} value={form.author_id} onChange={set("author_id")}>
              {authors.length === 0 && <option value="">Sin autores</option>}
              {authors.map((a) => <option key={a.author_id} value={a.author_id}>{a.display_name}</option>)}
            </select>
          </Field>
          <Field label="Categoría" error={errors.category_id}>
            <select className={`input ${errors.category_id ? "is-error" : ""}`} value={form.category_id} onChange={set("category_id")}>
              {categories.length === 0 && <option value="">Sin categorías</option>}
              {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </select>
          </Field>
          <Button block onClick={save} disabled={busy || !!saved}>{saved ? "Borrador guardado" : "Guardar borrador"}</Button>
          <Button block variant="secondary" onClick={publish} disabled={!saved || busy || saved.status === "PUBLISHED"}>
            {saved?.status === "PUBLISHED" ? "Publicado" : "Publicar"}
          </Button>
          {msg && <div className={`alert ${msg.includes("guardado") || msg.includes("Publicado") ? "is-ok" : ""}`}>{msg}</div>}
        </Card>
      </div>
    </>
  );
}
