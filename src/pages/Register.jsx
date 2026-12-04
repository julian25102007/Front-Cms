import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { Button, Field, Card } from "../components/ui.jsx";

export default function Register() {
  const { token, register } = useAuth();
  const [form, setForm] = useState({ display_name: "", email: "", password: "" });
  const [error, setError] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.display_name.trim().length < 2) errs.display_name = "Mínimo 2 caracteres.";
    if (form.password.length < 8) errs.password = "Mínimo 8 caracteres.";
    setError(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setMsg("");
    try {
      await register(form.display_name.trim(), form.email.trim(), form.password);
    } catch (err) {
      if (err.code === "email_taken") setError({ email: "Ese correo ya está registrado." });
      else setMsg(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth" style={{ gridColumn: "1 / -1" }}>
      <form className="auth-card" onSubmit={submit}>
        <div className="brand"><span className="brand-mark">▲</span> Panel CMS</div>
        <Card>
          <h1 className="card-title">Crear cuenta</h1>
          <p className="page-sub">Podrás publicar y comentar.</p>
          <Field label="Nombre" error={error.display_name}>
            <input className="input" required value={form.display_name} onChange={set("display_name")} />
          </Field>
          <Field label="Correo" error={error.email}>
            <input className="input" type="email" autoComplete="username" required value={form.email} onChange={set("email")} />
          </Field>
          <Field label="Contraseña" error={error.password} hint="Mínimo 8 caracteres.">
            <input className="input" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} />
          </Field>
          {msg && <div className="alert">{msg}</div>}
          <Button type="submit" block disabled={busy}>{busy ? "Creando…" : "Crear cuenta"}</Button>
          <p className="page-sub">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
        </Card>
      </form>
    </div>
  );
}
