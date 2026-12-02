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
├── package.json
├── Cosas.md
├── Enunciado.md
├── Guia_Librerias.md
├── README.md
└── src/
    ├── assets/
    │   └── images/
    │       └── EscudoInterG.png       # Escudo oficial del club
    ├── styles/
    │   └── global.css                 # Tema negro/rojo, variables CSS, navbar y footer
    └── pages/
        ├── home/
        │   ├── home.html
        │   ├── home.css
        │   └── home.js
        ├── plantilla/
        │   ├── plantilla.html
        │   ├── plantilla.css
        │   └── plantilla.js
        ├── clasificacion/
        │   ├── clasificacion.html
        │   ├── clasificacion.css
        │   └── clasificacion.js
        ├── calendario/
        │   ├── calendario.html
        │   ├── calendario.css
        │   └── calendario.js
        └── galeria/
            ├── galeria.html
            ├── galeria.css
            └── galeria.js
```

---

## 3. Diseño e identidad visual (`src/styles/global.css`)

- **Colores principales**: negro carbón (`--ig-bg: #0a0a0c`, `--ig-surface: #141417`) y rojo (`--ig-primary: #ff0011`, `--ig-primary-hover: #cc000e`).
- **Fondo y profundidad**: degradados radiales suaves en rojo/negro sobre el `body` y degradados en tarjetas.
- **Integración con Bootstrap 5**: sobrescritura de `--bs-primary`, `--bs-primary-rgb`, `--bs-body-bg`, `.btn-primary` y `.btn-outline-primary`.
- **Layout común**:
  - `<header>` fijo (`sticky-top`) con el escudo del equipo (`68×68`), enlaces a Inicio, Plantilla, Clasificación, Calendario y acceso destacado a Galería.
  - `<footer>` compartido (`.ig-footer`) con escudo, correo de contacto (`intergalaxiafs@gmail.com`), Instagram (`@intergalaxiafs`) y datos de temporada.

---

## 4. Páginas de la aplicación

### Inicio (`src/pages/home/`)
- **Hero**: espacio reservado (`hero-photo-placeholder`) para la fotografía oficial del equipo encima de la descripción del club y la tarjeta del **Próximo Partido**.
- **Resumen rápido**: 4 KPIs de la temporada (posición, puntos, goles a favor y victorias).
- **Información destacada**: tabla **Top 4 · Clasificación** (con fila resaltada para Inter Galaxia FS) y **Top 3 · Plantilla** (Goleadores y Asistentes).

### Plantilla (`src/pages/plantilla/`)
- **Filtros por posición**: *Todos*, *Porteros*, *Cierres*, *Alas* y *Pívots*.
- **Tarjetas de jugadores**: dorsal de fondo, posición y mini-estadísticas (`PJ`, `Goles`, `Asist.`) con animación GSAP al cargar o filtrar.
- **Modal de detalle (`#playerModal`)**: al hacer clic en cualquier jugador, muestra sus estadísticas completas junto a un gráfico **Radar** de Chart.js.
- **Rankings y gráfico global**: listas de Goleadores, Asistentes, Participación/Tarjetas y un gráfico de barras comparativo de goles y asistencias por jugador.

### Clasificación (`src/pages/clasificacion/`)
- **Buscador en tiempo real**: filtra los equipos de la tabla por nombre.
- **KPIs del club**: posición actual, puntos, diferencia de goles y goles a favor.
- **Tabla completa de la liga**: `PJ`, `G`, `E`, `P`, `GF`, `GC`, `DG`, `Racha` (`V`/`E`/`D`) y `Pts`, con indicadores visuales de zona de ascenso/playoff y descenso, y fila destacada para Inter Galaxia FS.
- **Gráfico de puntos**: gráfico de barras con Chart.js que resalta en rojo al equipo frente al resto de la liga.

### Calendario (`src/pages/calendario/`)
- **Filtros combinables**: selector por **Jornada**, estado (*Todos*, *Jugados*, *Próximos*) y botón **Solo Inter Galaxia**.
- **Listado por jornadas**: muestra todos los partidos de la liga agrupados por jornada, con marcador final en los encuentros disputados y `VS` + pendiente en los próximos.
- **Modal de partido (`#matchModal`)**: permite consultar los datos y goleadores de los partidos ya jugados.

### Galería (`src/pages/galeria/`)
- **Filtros multimedia**: *Todos*, *Fotos* y *Vídeos*.
- **Grid de tarjetas 16:9**: preparado con atributos `data-src` y `data-media-type` para enlazar fotografías y vídeos de los partidos.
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

## 6. Arquitectura prevista para la API (Spring Boot)

Actualmente los datos de prueba residen en los archivos JS de cada página (`plantilla.js`, `clasificacion.js`, `calendario.js`) y en el HTML inicial de `home.html`. La integración futura con el backend en Spring Boot (inicialmente respaldado por JSON y posteriormente por base de datos) contempla:

- **Peticiones sin body (10)**:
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
- **Peticiones con body (7)**:
  - `POST /api/jugadores`
  - `PUT /api/jugadores/{id}`
  - `PATCH /api/jugadores/{id}/estadisticas`
  - `POST /api/partidos`
  - `PATCH /api/partidos/{id}/resultado`
  - `POST /api/galeria`
  - `POST /api/partidos/{id}/mvp`
