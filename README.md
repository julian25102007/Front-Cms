# Panel CMS (React)

Front del CMS: Vite + React 18 + React Router. Diseño en Figma: `KzNJYI17ApMJX20lAUMQPw`.

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8000
npm run dev              # http://localhost:5173
```

### Despliegue en Vercel
1. Importa el proyecto (Vite; build `npm run build`; output `dist`). `vercel.json` ya reescribe las rutas a `index.html`.
2. Variable de entorno: `VITE_API_URL=https://cms-api.onrender.com` (sin barra final). Es obligatoria: sin ella el panel intenta usar `localhost`.
3. Redeploy después de cambiarla (las variables `VITE_*` se graban al compilar).
4. En el backend, `CORS_ORIGINS` debe incluir la URL de Vercel exacta, p. ej. `https://mi-cms.vercel.app`.

Requiere `cms-api` corriendo (`uvicorn cms_api.main:app --reload --port 8000`) y un token: pégalo desde el login de interfaz-api, o genéralo localmente con `python scripts/make_token.py admin` (desde el backend).

- Token de **panel** (scope `articles:write`) → rol Admin: Artículos, Nuevo artículo, Publicados, Plantillas, Landing, Vlogs, Métricas.
- Token de **generador** (`content:read`) → no entra al panel de artículos; el botón "Consultar build" muestra el error 403 esperado.
- Usuario normal (Publicaciones, Mis comentarios): la interfaz-api aún no existe; se ve con datos de ejemplo al cambiar el rol en `auth.jsx`.

Estructura:
```
styles/          primitives.css · semantic.css · base.css · components.css
src/api/         cliente fetch con Bearer e Idempotency-Key
src/components/  ui.jsx (Button, Badge, Field, Card, PageHeader) · AppShell.jsx
src/pages/       una página por vista de Figma
src/data/mock.js datos de ejemplo
```
