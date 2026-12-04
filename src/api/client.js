// En Vercel define VITE_API_URL=https://cms-api.onrender.com (sin barra final) y vuelve a desplegar.
// Las variables VITE_* se fijan al compilar: cambiarlas en Vercel exige un redeploy.
const RAW_BASE = import.meta.env.VITE_API_URL;
if (!RAW_BASE && import.meta.env.PROD) {
  console.error("Falta VITE_API_URL: el panel está apuntando a localhost. Configúralo en Vercel.");
}
const BASE = (RAW_BASE || "http://localhost:8000").replace(/\/+$/, "");
const TOKEN_KEY = "cms_token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY) || "";
export const setToken = (t) => sessionStorage.setItem(TOKEN_KEY, t.trim());
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);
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

export async function api(path, { method = "GET", body, key } = {}) {
  const headers = { Authorization: `Bearer ${getToken()}` };
  if (body) headers["Content-Type"] = "application/json";
  if (key) headers["Idempotency-Key"] = key;
  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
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
