/* Componentes base: solo usan clases que consumen tokens semánticos. */
export function Button({ variant = "primary", block, className = "", ...props }) {
  return (
    <button
      type={props.type || "button"}
      className={`btn btn-${variant} ${block ? "btn-block" : ""} ${className}`.trim()}
      {...props}
    />
  );
}

const STATUS = {
  Publicado: "var(--color-status-published)",
  Borrador: "var(--color-status-draft)",
  Programado: "var(--color-status-scheduled)",
  Error: "var(--color-status-error)",
};

export function Badge({ status }) {
  return <span className="badge" style={{ color: STATUS[status] }}>{status}</span>;
}

export function Field({ label, hint, error, tag, children }) {
  return (
    <div className="field">
      <div className="field-label">
        {label}
        {tag && <span className="tag">{tag}</span>}
      </div>
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

export function Card({ title, children, className = "" }) {
  return (
    <section className={`card stack ${className}`}>
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </section>
  );
}

export function PageHeader({ title, sub, actions }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}
