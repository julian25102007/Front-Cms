/* Datos de ejemplo para vistas sin contrato de API todavía. */
export const templates = [
  { id: "t1", name: "Borrador en blanco", desc: "Punto de partida con textos de ejemplo.", origin: "Incluida", meta: "5 bloques" },
  { id: "t2", name: "Portafolio personal", desc: "Perfil, servicios y proyectos.", origin: "Incluida", meta: "5 bloques" },
  { id: "t3", name: "Curso en línea", desc: "Temario, ruta de aprendizaje e inscripción.", origin: "Incluida", meta: "5 bloques" },
  { id: "t4", name: "promo-diciembre.html", desc: "Landing de promoción con HTML propio.", origin: "Subida", meta: "14 KB" },
];

export const sampleHtml = `<!-- Portafolio personal -->
<header class="hero">
  <h1>Hola, soy José Julián</h1>
  <p>Diseño y programo sitios web.</p>
  <a class="btn" href="#contacto">Contáctame</a>
</header>
<section>
  <h2>Servicios</h2>
  <article>Diseño web</article>
  <article>Desarrollo</article>
</section>`;

export const vlogs = [
  { id: "v1", title: "Nuestro proceso de diseño", duration: "4:32", status: "Publicado" },
  { id: "v2", title: "Detrás de cámaras", duration: "7:10", status: "Borrador" },
];

export const userPosts = [
  { id: "p1", title: "Guía de FastAPI para principiantes", excerpt: "Rutas, validación y pruebas automáticas.", comments: 8, mine: true },
  { id: "p2", title: "Landing profesional: estructura", excerpt: "Secciones que administra el CMS.", comments: 3, mine: false },
];

export const myComments = [
  { id: "c1", article: "Guía de FastAPI para principiantes", text: "Muy claro el ejemplo de validación con Pydantic.", date: "2 dic 2026", edited: false },
  { id: "c2", article: "Cómo funciona Idempotency-Key", text: "Falta un ejemplo con reintentos.", date: "30 nov 2026", edited: true },
];

export const topArticles = [
  { title: "Guía de FastAPI para principiantes", views: 3204, visitors: 1120, time: "3 min 12 s" },
  { title: "Landing profesional: estructura", views: 2118, visitors: 870, time: "2 min 40 s" },
  { title: "Cómo funciona Idempotency-Key", views: 1406, visitors: 602, time: "1 min 58 s" },
];

export const viewsByDay = [40, 62, 48, 80, 66, 95, 72, 110, 88, 120, 100, 130];
