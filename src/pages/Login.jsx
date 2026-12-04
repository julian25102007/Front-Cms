import { useState } from "react";
import { Navigate } from "react-router-dom";
import { readClaims } from "../api/client.js";
import { useAuth } from "../auth.jsx";
import { Button, Field, Card } from "../components/ui.jsx";

export default function Login() {
  const { token, login } = useAuth();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  if (token) return <Navigate to="/" replace />;

  const submit = (e) => {
    e.preventDefault();
    const claims = readClaims(value.trim());
    if (!claims?.sub) return setError("Token mal formado: pega solo el token, sin la palabra Bearer.");
    login(value);
  };

  return (
    <div className="auth" style={{ gridColumn: "1 / -1" }}>
      <form className="auth-card" onSubmit={submit}>
        <div className="brand"><span className="brand-mark">▲</span> Panel CMS</div>
        <Card>
          <h1 className="card-title">Acceso al panel</h1>
          <p className="page-sub">Pega tu token JWT para administrar el contenido.</p>
          <Field label="Token JWT" hint="Genera uno con scripts/make_token.py" error={error}>
            <textarea className={`input ${error ? "is-error" : ""}`} rows={4} value={value}
              onChange={(e) => { setValue(e.target.value); setError(""); }} />
          </Field>
          <Button type="submit" block>Entrar</Button>
        </Card>
      </form>
    </div>
  );
}
