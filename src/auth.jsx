import { createContext, useContext, useMemo, useState } from "react";
import { api, clearToken, getToken, readClaims, setToken } from "./api/client.js";

const AuthContext = createContext(null);

/** Rol de la UI: "admin" si el token puede escribir artículos; si no, "usuario". */
export function AuthProvider({ children }) {
  const [token, setTok] = useState(getToken());
  const value = useMemo(() => {
    const claims = token ? readClaims(token) : null;
    const scopes = (claims?.scope || "").split(" ").filter(Boolean);
    const role = scopes.includes("articles:write") ? "admin" : "usuario";

    // interfaz-api emite el JWT con los scopes del rol (ADMIN_SCOPES o USER_SCOPES).
    const start = async (path, body) => {
      const data = await api(path, { method: "POST", body, service: "interfaz", auth: false });
      setToken(data.access_token);
      setTok(data.access_token);
      return data.role;
    };

    return {
      token,
      role,
      consumer: claims?.sub || "",
      login: (email, password) => start("/api/v1/auth/login", { email, password }),
      register: (display_name, email, password) => start("/api/v1/auth/register", { display_name, email, password }),
      logout: () => { clearToken(); setTok(""); },
    };
  }, [token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
