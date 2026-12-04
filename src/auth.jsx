import { createContext, useContext, useMemo, useState } from "react";
import { clearToken, getToken, readClaims, setToken } from "./api/client.js";

const AuthContext = createContext(null);

/** Rol de la UI: "admin" si el token puede escribir artículos; si no, "usuario". */
export function AuthProvider({ children }) {
  const [token, setTok] = useState(getToken());
  const value = useMemo(() => {
    const claims = token ? readClaims(token) : null;
    const scopes = (claims?.scope || "").split(" ").filter(Boolean);
    const role = scopes.includes("articles:write") ? "admin" : "usuario";
    return {
      token,
      role,
      consumer: claims?.sub || "",
      login: (t) => { setToken(t); setTok(t); },
      logout: () => { clearToken(); setTok(""); },
    };
  }, [token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
