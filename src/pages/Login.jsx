import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { Button, Field, Card } from "../components/ui.jsx";

export default function Login() {
  const { token, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth" style={{ gridColumn: "1 / -1" }}>
      <form className="auth-card" onSubmit={submit}>
        <div className="brand"><span className="brand-mark">▲</span> Panel CMS</div>
        <Card>
          <h1 className="card-title">Iniciar sesión</h1>
          <p className="page-sub">Administradores entran al panel; usuarios, a publicaciones y comentarios.</p>
          <Field label="Correo">
            <input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Contraseña" error={error}>
            <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button type="submit" block disabled={busy}>{busy ? "Entrando…" : "Entrar"}</Button>
          <p className="page-sub">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        </Card>
      </form>
    </div>
  );
}
