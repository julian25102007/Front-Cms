import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { Button } from "./ui.jsx";

const ADMIN_LINKS = [
  { to: "/inicio", label: "Inicio" },
  { to: "/articulos", label: "Artículos" },
  { to: "/articulos/nuevo", label: "Nuevo artículo" },
  { to: "/publicados", label: "Publicados (build)" },
  { to: "/plantillas", label: "Plantillas" },
  { to: "/landing", label: "Landing" },
  { to: "/vlogs", label: "Vlogs" },
  { to: "/metricas", label: "Métricas" },
];
const USER_LINKS = [
  { to: "/blog", label: "Publicaciones" },
  { to: "/plantillas", label: "Plantillas" },
  { to: "/mis-comentarios", label: "Mis comentarios" },
];

export default function AppShell() {
  const { role, consumer, logout } = useAuth();
  const links = role === "admin" ? ADMIN_LINKS : USER_LINKS;
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">▲</span>
          Panel CMS
        </div>
        <nav className="stack" style={{ gap: "var(--space-1)" }}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <strong style={{ color: "var(--color-text-default)" }}>{role === "admin" ? "Admin" : "Usuario"}</strong>
          <div>{consumer || "Sin sesión"}</div>
          <Button variant="ghost" onClick={logout} style={{ padding: 0, marginTop: "var(--space-2)" }}>Cerrar sesión</Button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
