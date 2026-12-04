import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import AppShell from "./components/AppShell.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Inicio from "./pages/Inicio.jsx";
import Articles from "./pages/Articles.jsx";
import NewArticle from "./pages/NewArticle.jsx";
import Published from "./pages/Published.jsx";
import Templates from "./pages/Templates.jsx";
import TemplateEditor from "./pages/TemplateEditor.jsx";
import Landing from "./pages/Landing.jsx";
import Vlogs from "./pages/Vlogs.jsx";
import Metrics from "./pages/Metrics.jsx";
import UserPosts from "./pages/UserPosts.jsx";
import MyComments from "./pages/MyComments.jsx";

/** Rutas por rol: admin administra contenido; usuario publica y comenta. */
function RequireRole({ roles, children }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) return <Navigate to={role === "admin" ? "/inicio" : "/blog"} replace />;
  return children;
}

export default function App() {
  const { token, role } = useAuth();
  const home = token ? (role === "admin" ? "/inicio" : "/blog") : "/login";
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to={home} replace />} />
        <Route path="/inicio" element={<RequireRole roles={["admin"]}><Inicio /></RequireRole>} />
        <Route path="/articulos" element={<RequireRole roles={["admin"]}><Articles /></RequireRole>} />
        <Route path="/articulos/nuevo" element={<RequireRole roles={["admin"]}><NewArticle /></RequireRole>} />
        <Route path="/publicados" element={<RequireRole roles={["admin"]}><Published /></RequireRole>} />
        <Route path="/plantillas" element={<RequireRole roles={["admin", "usuario"]}><Templates /></RequireRole>} />
        <Route path="/plantillas/editar" element={<RequireRole roles={["admin"]}><TemplateEditor /></RequireRole>} />
        <Route path="/landing" element={<RequireRole roles={["admin"]}><Landing /></RequireRole>} />
        <Route path="/vlogs" element={<RequireRole roles={["admin"]}><Vlogs /></RequireRole>} />
        <Route path="/metricas" element={<RequireRole roles={["admin"]}><Metrics /></RequireRole>} />
        <Route path="/blog" element={<RequireRole roles={["usuario"]}><UserPosts /></RequireRole>} />
        <Route path="/mis-comentarios" element={<RequireRole roles={["usuario"]}><MyComments /></RequireRole>} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
