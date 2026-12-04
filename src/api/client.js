// Cada servicio tiene su URL en Render. Las variables VITE_* se fijan al compilar: redeploy en Vercel tras cambiarlas.
const env = import.meta.env;
const clean = (u) => (u || "").trim().replace(/\/+$/, "");
const BASES = {
  cms: clean(env.VITE_API_URL) || "http://localhost:8000",
  interfaz: clean(env.VITE_INTERFAZ_API_URL) || "http://localhost:8001",
  metricas: clean(env.VITE_METRICAS_API_URL) || "http://localhost:8002",
};
if (env.PROD && !(env.VITE_API_URL && env.VITE_INTERFAZ_API_URL && env.VITE_METRICAS_API_URL)) {
  console.error("Faltan VITE_API_URL, VITE_INTERFAZ_API_URL o VITE_METRICAS_API_URL en Vercel.");
}
const TOKEN_KEY = "cms_token";

export const getToken = () => {
  try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
};
export const setToken = (t) => {
  try { sessionStorage.setItem(TOKEN_KEY, t.trim()); } catch { /* almacenamiento bloqueado: la sesión dura solo esta pestaña en memoria */ }
};
export const clearToken = () => {
  try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* nada que limpiar */ }
};
export const newKey = () => crypto.randomUUID();

/** Decodifica el payload del JWT (sin verificar firma; la verifica la API). */
export function readClaims(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

/** service: "cms" (artículos, plantillas, vlogs, landing), "interfaz" (cuenta, comentarios, publicaciones), "metricas". */
export async function api(path, { method = "GET", body, key, service = "cms", auth = true } = {}) {
  const headers = {};
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  if (key) headers["Idempotency-Key"] = key;
  let res;
  try {
    res = await fetch(BASES[service] + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    // Falla de red o CORS: el navegador no deja leer la respuesta.
    const err = new Error("No se pudo conectar con la API. ¿Está activa en Render y permite este origen (CORS)?");
    err.code = "network_error";
    throw err;
  }
  const data = res.status === 304 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || `Error ${res.status}`);
    err.code = data?.code;
    err.status = res.status;
    throw err;
  }
  return data;
}
