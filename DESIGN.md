# DESIGN.md — Panel CMS (React)

Decisiones de diseño del front y sus excepciones. Sigue `design-token-conventions`.

## Capas de tokens
- `styles/primitives.css`: únicos valores crudos (hex, rgba, escalas de espacio, radios y tipografía).
- `styles/semantic.css`: tokens de intención (`--color-action-primary`, `--color-text-muted`, `--color-status-draft`…). Los componentes solo los usan.
- `styles/base.css` y `styles/components.css`: consumen solo tokens semánticos.

## Paleta (solo CMS, no landing)
Neón oscura: violeta `#7000FF` para acciones, cian `#00F5D4` como acento y foco, estados verde, ámbar, azul y rojo. Resplandor con sombras tokenizadas.

## Excepciones documentadas
- **Vista previa de plantillas:** el `iframe` usa `sandbox=""` (sin scripts) y fondo blanco (`--color-surface-preview`), porque una página publicada se ve sobre fondo claro.
- **Datos de ejemplo:** Landing, Vlogs, Métricas, Plantillas y Publicaciones de usuario usan `src/data/mock.js` porque aún no tienen contrato de API.
- **Artículos:** `GET /api/v1/articles` no existe en el contrato; la lista muestra solo lo creado en la sesión.

## Pendiente
- Login real (registro y sesión de usuario normal) cuando exista `interfaz-api`.
- Métricas reales al conectar `metricas-api`.
