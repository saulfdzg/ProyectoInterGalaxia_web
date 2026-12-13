# Inter Galaxia FS — Documentación de la Web

Web oficial del equipo de fútbol sala **Inter Galaxia FS** (fundado el 23/09/2026).  
Desarrollada como **MPA (Multi-Page Application)** con HTML5, CSS3, JavaScript vanilla (ES Modules) y librerías instaladas mediante **NPM**, sin necesidad de bundler.

---

## 1. Stack y librerías utilizadas

Dependencias declaradas en `package.json`:

| Librería | Versión | Uso en el proyecto |
| :--- | :--- | :--- |
| **Bootstrap** | `^5.3.9` | Sistema de rejilla responsive, navbar, tarjetas, tablas, botones y modales. |
| **Chart.js** | `^4.6.2` | Gráficos de barras (goles/asistencias y comparativa de puntos) y radar individual de jugador. |
| **GSAP** | `^3.15.1` | Animaciones de entrada en cascada (`stagger`) para tarjetas, filas y filtros. |
| **Lucide** | `^1.80.0` | Iconografía SVG ligera renderizada con `lucide.createIcons()`. |

---

## 2. Estructura de carpetas

```text
ProyectoInterGalaxia_web/
├── index.html
├── package.json
├── Cosas.md
├── Enunciado.md
├── Guia_API_y_Servicios.md
├── Guia_Defensa_Web.md
├── Guia_Librerias.md
├── README.md
└── src/
    ├── assets/
    │   └── images/
    │       ├── EscudoInterG.png       # Escudo oficial del club
    │       └── FotoEquipo3.jpeg       # Foto del equipo en portada
    ├── services/                      # Capa HTTP (apiClient + servicios por recurso)
    │   ├── apiClient.js
    │   ├── clubService.js
    │   ├── galleryService.js
    │   ├── matchService.js
    │   ├── playerService.js
    │   └── standingService.js
    ├── utils/
    │   └── uiHelpers.js               # Notificaciones Toast, paginación y saneado HTML
    ├── styles/
    │   └── global.css                 # Tema negro/rojo, variables CSS, navbar y footer
    └── pages/
        ├── home/
        ├── plantilla/
        ├── clasificacion/
        ├── calendario/
        └── galeria/
```

---

## 3. Diseño e identidad visual (`src/styles/global.css`)

- **Colores principales**: negro carbón (`--ig-bg: #0a0a0c`, `--ig-surface: #141417`) y rojo (`--ig-primary: #ff0011`, `--ig-primary-hover: #cc000e`).
- **Fondo y profundidad**: degradados radiales suaves en rojo/negro sobre el `body` y degradados en tarjetas.
- **Integración con Bootstrap 5**: sobrescritura de `--bs-primary`, `--bs-primary-rgb`, `--bs-body-bg`, `.btn-primary` y `.btn-outline-primary`.
- **Layout común**:
  - `<header>` fijo (`sticky-top`) con el escudo del equipo (`68×68`), enlaces a Inicio, Plantilla, Clasificación, Calendario y acceso destacado a Galería.
  - `<footer>` compartido (`.ig-footer`) con escudo, correo de contacto (`intergalaxia@gmail.com`), Instagram (`@inter_galaxia_`) y datos de temporada.

---

## 4. Páginas de la aplicación

### Inicio (`src/pages/home/`)
- **Hero**: espacio reservado (`hero-photo-placeholder`) para la fotografía oficial del equipo encima de la descripción del club y la tarjeta del **Próximo Partido**.
- **Resumen rápido**: 4 KPIs de la temporada (posición, puntos, goles a favor y victorias).
- **Información destacada**: tabla **Top 4 · Clasificación** (con fila resaltada para Inter Galaxia FS) y **Top 3 · Plantilla** (Goleadores y Asistentes).

### Plantilla (`src/pages/plantilla/`)
- **Filtros por posición y paginación**: *Todos*, *Porteros*, *Cierres*, *Alas* y *Pívots*, paginados de 8 en 8 desde la API.
- **Gestión completa (CRUD + estadísticas)**: modales para crear jugador, editar datos/valoración radar, sumar estadísticas de partido (`+1 PJ`, goles, asistencias y tarjetas) y dar de baja.
- **Tarjetas de jugadores**: dorsal de fondo, posición y mini-estadísticas (`PJ`, `Goles`, `Asist.`) con animación GSAP al cargar o filtrar.
- **Modal de detalle (`#playerModal`)**: al hacer clic en cualquier jugador, muestra sus estadísticas completas junto a un gráfico **Radar** de Chart.js.
- **Rankings y gráfico global**: listas de Goleadores, Asistentes, Participación/Tarjetas y un gráfico de barras comparativo de goles y asistencias por jugador.

### Clasificación (`src/pages/clasificacion/`)
- **Buscador en tiempo real**: filtra los equipos de la tabla por nombre.
- **KPIs del club**: posición actual, puntos, diferencia de goles y goles a favor.
- **Tabla completa de la liga**: `PJ`, `G`, `E`, `P`, `GF`, `GC`, `DG`, `Racha` (`V`/`E`/`D`) y `Pts`, con indicadores visuales de zona de ascenso/playoff y descenso, y fila destacada para Inter Galaxia FS.
- **Gráfico de puntos**: gráfico de barras con Chart.js que resalta en rojo al equipo frente al resto de la liga.

### Calendario (`src/pages/calendario/`)
- **Filtros combinables y paginación**: selector por **Jornada**, estado (*Todos*, *Jugados*, *Próximos*) y botón **Solo Inter Galaxia**, con paginación de 8 partidos por página.
- **Gestión de partidos**: modales para crear partido, editar fecha/hora/equipos/pabellón, registrar o editar resultado + goleadores y eliminar partido.
- **Listado por jornadas**: muestra los partidos agrupados por jornada, con marcador final en los encuentros disputados y `VS` en los próximos.
- **Modal de partido (`#matchModal`)**: permite consultar los datos, goleadores, recuento de votos **MVP** y votar al MVP del partido.

### Galería (`src/pages/galeria/`)
- **Filtros multimedia y paginación**: *Todos*, *Fotos* y *Vídeos*, paginados de 6 en 6 elementos.
- **Gestión multimedia**: modal para añadir nuevas fotos o vídeos y confirmación para eliminar elementos.
- **Grid de tarjetas 16:9**: muestra miniaturas de imagen cuando tienen ruta asignada o placeholder estilizado para vídeos.
- **Modal visor (`#mediaModal`)**: amplía las fotografías o reproduce los vídeos en el propio modal, deteniendo la reproducción al cerrarlo.

---

## 5. Cómo ejecutar el proyecto en local

1. Instalar dependencias (si aún no están en `node_modules/`):
   ```powershell
   npm install
   ```
2. Servir el proyecto mediante un servidor HTTP local (por ejemplo **Live Server** en VS Code o `npx live-server`).
   > Es necesario usar un servidor HTTP local y no abrir los `.html` con `file://` porque los scripts utilizan `type="module"`.
3. Abrir `/src/pages/home/home.html` en el navegador.

---

## 6. Integración con la API (Spring Boot)

El frontend consume los datos de la API en Spring Boot (`http://localhost:8080/api`) a través de `src/services/` (`apiClient.js` y servicios por recurso). Puedes consultar la guía detallada de endpoints, funciones y paginación en [Guia_API_y_Servicios.md](./Guia_API_y_Servicios.md) y la guía de estudio en [Guia_Defensa_Web.md](./Guia_Defensa_Web.md).

- **Peticiones sin body**:
  - `GET /api/club/resumen`
  - `GET /api/jugadores?page=0&size=8&posicion=...` *(paginado)*
  - `GET /api/jugadores/{id}`
  - `GET /api/jugadores/rankings`
  - `GET /api/clasificacion?search=...`
  - `GET /api/partidos?page=0&size=8&jornada=...&estado=...&soloClub=...` *(paginado)*
  - `GET /api/partidos/{id}`
  - `GET /api/galeria?page=0&size=6&tipo=...` *(paginado)*
  - `DELETE /api/galeria/{id}`
  - `DELETE /api/jugadores/{id}`
  - `DELETE /api/partidos/{id}` *(añadido en `matchService.js` para borrado en Calendario)*
- **Peticiones con body**:
  - `POST /api/jugadores`
  - `PUT /api/jugadores/{id}`
  - `PATCH /api/jugadores/{id}/estadisticas`
  - `POST /api/partidos`
  - `PUT /api/partidos/{id}` *(añadido en `matchService.js` para edición general en Calendario)*
  - `PATCH /api/partidos/{id}/resultado`
  - `POST /api/galeria`
  - `POST /api/partidos/{id}/mvp`
