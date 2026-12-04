# Panel CMS (React)

Front del CMS: Vite + React 18 + React Router. Diseño en Figma: `KzNJYI17ApMJX20lAUMQPw`.

```bash
npm install
cp .env.example .env     # ajusta las URL de las tres APIs
npm run dev              # http://localhost:5173
```

## Tres APIs

| Variable | Servicio | Puerto local | Usado para |
|---|---|---|---|
| `VITE_API_URL` | cms-api | 8000 | Artículos, autores, plantillas, vlogs, landing, build |
| `VITE_INTERFAZ_API_URL` | interfaz-api | 8001 | Login, registro, categorías, publicaciones y comentarios |
| `VITE_METRICAS_API_URL` | metricas-api | 8002 | Reportes de métricas |

## Entrar

- **Admin**: inicia sesión con un correo creado con `scripts/seed_admin.py`. Ve Artículos, Nuevo artículo, Publicados, Plantillas, Landing, Vlogs y Métricas.
- **Usuario**: se registra en `/registro` (o inicia sesión). Ve Publicaciones y Mis comentarios.

El token se guarda en `sessionStorage`: al cerrar la pestaña hay que volver a entrar.

## Despliegue en Vercel

1. Importa el proyecto (Vite; build `npm run build`; output `dist`). `vercel.json` reescribe las rutas a `index.html`.
2. Define las tres variables con la URL de cada servicio en Render, sin barra final:
   - `VITE_API_URL=https://cms-api.onrender.com`
   - `VITE_INTERFAZ_API_URL=https://interfaz-api.onrender.com`
   - `VITE_METRICAS_API_URL=https://metricas-api.onrender.com`
3. Redeploy después de cambiarlas (las `VITE_*` se graban al compilar).
4. En los tres servicios del backend, `CORS_ORIGINS` debe incluir la URL exacta de Vercel.

## Estructura

```
styles/          primitives.css · semantic.css · base.css · components.css
src/api/         cliente fetch con Bearer e Idempotency-Key (elige servicio con `service`)
src/components/  ui.jsx (Button, Badge, Field, Card, PageHeader) · AppShell.jsx
src/pages/       una página por vista de Figma
src/data/mock.js datos de ejemplo (solo lo que aún no tiene API: editor de HTML)
```

## Pendiente

- Editor de HTML de plantillas: la API no devuelve el HTML ni tiene ruta para actualizarlo.
- Subida de videos de vlogs: falta almacenamiento en S3 (la API solo registra `s3_key`).
- Vistas de métricas: el blog debe enviar `events/pageview` y `events/heartbeat`.
