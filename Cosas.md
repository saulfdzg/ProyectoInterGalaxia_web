# Arquitectura de carpetas

## Tipo de aplicación
- **MPA (Multi-Page Application):** HTML, CSS y JS vanilla organizados por **página/componente**, evitando separar en carpetas globales sueltas de `html/`, `css/` y `js/`.
- **Gestión:** Proyecto inicializado y gestionado con **NPM** (sin bundler/Vite; servido con un servidor estático local como `http-server` o `live-server`).

## Estructura propuesta

```text
ProyectoInterGalaxia_web/
├── index.html                    # Portada / Inicio
├── package.json
├── node_modules/                 # Librerías instaladas vía NPM
└── src/
    ├── assets/                   # Imágenes, escudo, fotos de jugadores, camisetas
    ├── styles/                   # global.css (variables, reset, tipografía, tema)
    ├── services/                 # Capa de llamadas a la API (apiClient + servicios por recurso + websocket)
    ├── utils/                    # Helpers puros (cart.js con localStorage, formatters.js, validaciones)
    └── pages/                    # Cada pestaña con su .html, .js y .css
        ├── home/
        ├── plantilla/
        ├── clasificacion/
        ├── calendario/
        ├── estadisticas/
        └── tienda/
```

## Convenciones MPA (sin bundler)
- **Navbar y Footer compartidos:** Cada `.html` incluye contenedores vacíos (`<header id="app-navbar"></header>`, `<footer id="app-footer"></footer>`) y `components/navbar/navbar.js` los renderiza marcando el enlace activo según `window.location.pathname`.
- **Estado entre páginas:** Uso de `localStorage` (gestionado desde `src/utils/`) para mantener el carrito de la tienda o preferencias al navegar entre documentos HTML.
- **Carga de CSS y JS:** Sin bundler, el CSS se enlaza en el `<head>` de cada `<pagina>.html` mediante `<link rel="stylesheet" ...>` (no dentro del `.js`). Los scripts propios se cargan con `<script type="module" src="./<pagina>.js"></script>`.
- **Carga de librerías NPM:** Al no haber bundler, en el navegador se cargan desde `node_modules/` mediante `<script type="importmap">` (para usar `import ... from 'libreria'` en los módulos ES), por ruta directa al archivo ESM/UMD en `node_modules/<paquete>/dist/...`, o con `<script>`/`<link>` en el HTML.

## Librerías NPM candidatas (mínimo 3 obligatorias, sin contar `axios`)
- `chart.js` — Gráficos para estadísticas de jugadores, comparativas y datos de partidos.
- `swiper` — Carruseles para la tienda (camisetas), galería de partidos o destacados.
- `toastify-js` o `sweetalert2` — Notificaciones y confirmaciones visuales (carrito, formularios, avisos).
- `lucide` — Iconos SVG ligeros y consistentes.
- `gsap` — Animaciones y transiciones en tarjetas/vistas.
- `socket.io-client` — *(Opcional)* Si se implementa el WebSocket con Socket.IO.

## Ideas de pestañas adicionales (para ampliar y cubrir requisitos de API)
- **MVP de la Jornada / Zona Fan:** Votaciones por partido y encuestas (`POST`/`PATCH` con body + resultados en `chart.js`).
- **Noticias / Crónicas y Comentarios:** Listado paginado con comentarios/mensajes de ánimo (`GET` paginado + `POST`/`PUT`/`DELETE` con body).
- **Comparador de Jugadores:** Enfrentar métricas de 2 jugadores en un gráfico de radar.
- **Hazte Socio / Quinteto Ideal:** Alta/gestión de abono o elección del 5 titular de fútbol sala.
