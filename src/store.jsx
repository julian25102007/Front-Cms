import { createContext, useContext, useState } from "react";

/* Artículos creados en esta sesión: el contrato aún no tiene GET /articles. */
const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [articles, setArticles] = useState([]);
  const add = (a) => setArticles((prev) => [a, ...prev]);
  const update = (id, patch) =>
    setArticles((prev) => prev.map((a) => (a.article_id === id ? { ...a, ...patch } : a)));
  return <StoreContext.Provider value={{ articles, add, update }}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
