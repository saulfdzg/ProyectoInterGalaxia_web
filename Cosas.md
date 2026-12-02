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


## Endpoints posibles 
GET /api/club/resumen — KPIs del Home (posición, puntos, goles, victorias y próximo partido).

  
GET /api/jugadores?page=0&size=8&posicion=... — Listado paginado de la plantilla con filtro opcional por posición.

  
GET /api/jugadores/{id} — Ficha y métricas radar de un jugador (para el modal de Plantilla).

  
GET /api/jugadores/rankings — Top goleadores, asistentes y tarjetas (Home y Plantilla).

  
GET /api/clasificacion?search=... — Tabla de la liga con buscador por nombre (Top 4 en Home y completa en Clasificación).

  
GET /api/partidos?page=0&size=8&jornada=...&estado=...&soloClub=... — Calendario paginado con filtros.

  
GET /api/partidos/{id} — Detalle y goleadores de un partido jugado (para el modal de Calendario).

  
GET /api/galeria?page=0&size=6&tipo=... — Fotos y vídeos paginados con filtro por tipo (photo / video).

  
DELETE /api/galeria/{id} — Eliminar un elemento multimedia de la galería.

  
DELETE /api/jugadores/{id} — Dar de baja a un jugador de la plantilla.

  
Peticiones CON body (7)

  

  
POST /api/jugadores — Añadir un nuevo jugador a la plantilla.

  
PUT /api/jugadores/{id} — Modificar todos los datos de un jugador.

  
PATCH /api/jugadores/{id}/estadisticas — Actualizar goles, asistencias o tarjetas tras un partido.

  
POST /api/partidos — Crear un nuevo encuentro en el calendario.

  
PATCH /api/partidos/{id}/resultado — Registrar el marcador y los goleadores de un partido ya jugado.

  
POST /api/galeria — Añadir una nueva foto o vídeo de partido a la galería.

  
POST /api/partidos/{id}/mvp — Registrar el voto de MVP de la jornada (o PUT /api/clasificacion/{id} para actualizar los datos de un equipo).
