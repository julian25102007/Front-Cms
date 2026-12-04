import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api, newKey } from "../api/client.js";
import { slugify } from "./NewArticle.jsx";
import { Badge, Button, Card, Field, PageHeader } from "../components/ui.jsx";

const fmtDate = (iso) => new Date(iso).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });

function Comments({ article }) {
  const [list, setList] = useState(null);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  const load = () =>
    api(`/api/v1/articles/${article.slug}/comments`, { service: "interfaz", auth: false })
      .then((d) => setList(d.items))
      .catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [article.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async () => {
    setErr("");
    try {
      await api(`/api/v1/articles/${article.article_id}/comments`, { method: "POST", body: { body: text.trim() }, key: newKey(), service: "interfaz" });
      setText("");
      load();
    } catch (e) {
      setErr(e.status === 401 ? "Inicia sesión para comentar." : e.message);
    }
  };

  return (
    <div className="stack">
      {list?.map((c) => (
        <div key={c.comment_id} className="card stack">
          <span className="field-hint">{c.author_name} · {fmtDate(c.created_at)}{c.edited ? " · editado" : ""}</span>
          <p style={{ margin: 0 }}>{c.body}</p>
        </div>
      ))}
      {list?.length === 0 && <p className="page-sub">Sin comentarios aún.</p>}
      <Field label="Tu comentario" error={err}>
        <textarea className="input" rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <Button onClick={send} disabled={!text.trim()}>Comentar</Button>
    </div>
  );
}

function NewPost({ categories, onDone, initial = {} }) {
  const [f, setF] = useState({ title: "", slug: "", summary: "", body_markdown: "", category_id: "", ...initial });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setTitle = (e) => setF({ ...f, title: e.target.value, slug: f.slug || slugify(e.target.value) });

  const submit = async () => {
    setBusy(true);
    setMsg("");
    try {
      const body = { ...f, category_id: f.category_id || categories[0]?.category_id, summary: f.summary || null };
      const created = await api("/api/v1/me/articles", { method: "POST", body, key: newKey(), service: "interfaz" });
      await api(`/api/v1/me/articles/${created.article_id}/publish`, { method: "POST", key: newKey(), service: "interfaz" });
      onDone("Publicado.");
    } catch (e) {
      setMsg(e.code === "slug_conflict" ? "Ese slug ya existe. Cambia el slug." : e.message);
    } finally { setBusy(false); }
  };

  return (
    <Card title="Nueva publicación">
      <Field label="Título"><input className="input" value={f.title} onChange={setTitle} /></Field>
      <Field label="Slug" hint="Kebab-case, único."><input className="input" value={f.slug} onChange={set("slug")} /></Field>
      <Field label="Resumen (opcional)"><textarea className="input" rows={2} maxLength={300} value={f.summary} onChange={set("summary")} /></Field>
      <Field label="Categoría">
        <select className="input" value={f.category_id} onChange={set("category_id")}>
          {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Contenido (Markdown)"><textarea className="input editor" rows={8} value={f.body_markdown} onChange={set("body_markdown")} /></Field>
      <Button block onClick={submit} disabled={busy || !f.title || !f.slug || !f.body_markdown}>{busy ? "Publicando…" : "Publicar"}</Button>
      {msg && <div className="alert">{msg}</div>}
    </Card>
  );
}

export default function UserPosts() {
  const [tab, setTab] = useState("Todas");
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(null);
  const location = useLocation();
  const tpl = location.state?.template;
  const [creating, setCreating] = useState(Boolean(tpl));
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api("/api/v1/categories", { service: "interfaz", auth: false }).then((d) => setCategories(d.items)).catch(() => {});
  }, []);

  useEffect(() => {
    setErr("");
    const req = tab === "Todas"
      ? api("/api/v1/articles?limit=50", { service: "interfaz", auth: false }).then((d) => d.items)
      : api("/api/v1/me/articles", { service: "interfaz" }).then((d) => d.items);
    req.then(setItems).catch((e) => setErr(e.message));
  }, [tab, reload]);

  const shown = items.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
  const publishDraft = async (id) => {
    try {
      await api(`/api/v1/me/articles/${id}/publish`, { method: "POST", key: newKey(), service: "interfaz" });
      setReload((n) => n + 1);
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <PageHeader
        title="Publicaciones"
        sub="Busca publicaciones, comenta y publica las tuyas."
        actions={<Button onClick={() => { setCreating(!creating); setNote(""); }}>{creating ? "Cancelar" : "Nueva publicación"}</Button>}
      />
      {creating && (
        <NewPost
          categories={categories}
          initial={tpl ? { title: tpl.name, slug: slugify(tpl.name), body_markdown: tpl.html } : {}}
          onDone={(m) => { setCreating(false); setNote(m); setReload((n) => n + 1); }}
        />
      )}
      {note && <div className="alert is-ok">{note}</div>}
      <input className="input" placeholder="Buscar por título" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tabs">
        {["Todas", "Mis publicaciones"].map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {err && <div className="alert">{err}</div>}
      {shown.map((p) => (
        <article key={p.article_id} className="card stack">
          {tab === "Mis publicaciones" ? <Badge status={p.status === "PUBLISHED" ? "Publicado" : "Borrador"} /> : <span className="field-hint">{p.author_name}</span>}
          <h3 className="card-title">{p.title}</h3>
          {p.summary && <p className="page-sub">{p.summary}</p>}
          <div className="row">
            {tab === "Mis publicaciones" && p.status !== "PUBLISHED" && (
              <Button variant="secondary" onClick={() => publishDraft(p.article_id)}>Publicar</Button>
            )}
            {(tab === "Todas" || p.status === "PUBLISHED") && (
              <Button variant="secondary" onClick={() => setOpen(open === p.article_id ? null : p.article_id)}>
                {open === p.article_id ? "Ocultar comentarios" : "Comentar"}
              </Button>
            )}
          </div>
          {open === p.article_id && <Comments article={p} />}
        </article>
      ))}
      {shown.length === 0 && !err && <p className="page-sub">Sin resultados.</p>}
    </>
  );
}
