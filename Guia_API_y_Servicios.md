# Guía de Servicios y Llamadas a la API — Inter Galaxia FS

Documentación completa de la arquitectura de la API en **Spring Boot** (`interGalaxia_api`) y de la capa de servicios en el **frontend** (`ProyectoInterGalaxia_web/src/services/`).

---

## 1. Arquitectura general

- **Backend (`interGalaxia_api`)**: escucha por defecto en `http://localhost:8080` bajo el prefijo `/api`.
  - **Controladores (`controller/`)**: reciben las peticiones HTTP, validan parámetros de ruta/query y devuelven respuestas JSON con CORS habilitado (`@CrossOrigin(origins = "*")`).
  - **Servicios (`service/`)**: contienen la lógica de negocio, filtros, ordenaciones, paginación y control de errores de dominio.
  - **Repositorios (`repository/`)**: almacenamiento en memoria (`ConcurrentHashMap`) precargado al arrancar mediante `DataLoader` y `SampleData`.
- **Frontend (`ProyectoInterGalaxia_web/src/services/`)**:
  - `apiClient.js` centraliza `fetch`, la URL base (`http://localhost:8080/api`), el origen (`http://localhost:8080`) y el manejo de errores.
  - Un archivo de servicio por recurso (`clubService.js`, `playerService.js`, `matchService.js`, `standingService.js`, `galleryService.js`) que consumen las páginas (`home.js`, `plantilla.js`, `clasificacion.js`, `calendario.js`, `galeria.js`).

---

## 2. Resumen de los 17 Endpoints (10 sin body + 7 con body)

### Peticiones SIN body (10)

| # | Método | Ruta | Parámetros | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `GET` | `/api/club/resumen` | — | KPIs del club y próximo partido para Home. |
| 2 | `GET` | `/api/jugadores` | `page` (0), `size` (8), `posicion` *(opcional)* | Listado paginado de la plantilla. |
| 3 | `GET` | `/api/jugadores/{id}` | `id` (ruta) | Detalle completo y radar de un jugador. |
| 4 | `GET` | `/api/jugadores/rankings` | — | Top 5 goleadores, asistentes y participación/tarjetas. |
| 5 | `GET` | `/api/clasificacion` | `search` *(opcional)* | Tabla completa de la liga o filtrada por nombre. |
| 6 | `GET` | `/api/partidos` | `page` (0), `size` (8), `jornada`, `estado`, `soloClub` | Listado paginado de partidos con filtros combinables. |
| 7 | `GET` | `/api/partidos/{id}` | `id` (ruta) | Detalle, goleadores y votos MVP de un partido. |
| 8 | `GET` | `/api/galeria` | `page` (0), `size` (6), `tipo` *(opcional)* | Listado paginado de fotos y vídeos. |
| 9 | `DELETE` | `/api/galeria/{id}` | `id` (ruta) | Elimina un elemento de la galería (`204 No Content`). |
| 10 | `DELETE` | `/api/jugadores/{id}` | `id` (ruta) | Da de baja a un jugador (`204 No Content`). |

### Peticiones CON body (7)

| # | Método | Ruta | Body DTO | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| 11 | `POST` | `/api/jugadores` | `PlayerRequest` | Da de alta un nuevo jugador (`201 Created`). |
| 12 | `PUT` | `/api/jugadores/{id}` | `PlayerRequest` | Actualiza los datos base de un jugador. |
| 13 | `PATCH` | `/api/jugadores/{id}/estadisticas` | `PlayerStatsRequest` | Suma goles, asistencias y tarjetas tras un partido. |
| 14 | `POST` | `/api/partidos` | `MatchRequest` | Crea un nuevo partido en el calendario (`201 Created`). |
| 15 | `PATCH` | `/api/partidos/{id}/resultado` | `MatchResultRequest` | Registra marcador y goleadores de un partido. |
| 16 | `POST` | `/api/galeria` | `GalleryRequest` | Añade una foto o vídeo a la galería (`201 Created`). |
| 17 | `POST` | `/api/partidos/{id}/mvp` | `MvpVoteRequest` | Registra un voto MVP para un jugador en un partido jugado. |

---

## 3. Paginación (`PageResponse<T>`)

Los endpoints paginados (`/api/jugadores`, `/api/partidos`, `/api/galeria`) devuelven la cabecera `X-Total-Count` y un objeto JSON con esta estructura:

```json
{
  "content": [ ... ],
  "page": 0,
  "size": 8,
  "totalElements": 10,
  "totalPages": 2,
  "first": true,
  "last": false
}
```

En el backend, la paginación está centralizada en `PaginationHelper.paginate(items, page, size)`.

---

## 4. Servicios del Backend (`interGalaxia_api/service/`)

### `ClubService` (`ClubController` → `/api/club`)
- **`getSummary()`**: combina la posición/estadísticas del club desde `StandingService.getClubStanding()` y el siguiente encuentro pendiente desde `MatchService.findNextClubMatch()` para devolver `ClubSummaryResponse`.

### `PlayerService` (`PlayerController` → `/api/jugadores`)
- **`findAll(Position position, int page, int size)`**: filtra opcionalmente por `Position` (`PORTERO`, `CIERRE`, `ALA`, `PIVOT`) y devuelve `PageResponse<PlayerSummaryResponse>`.
- **`findById(Long id)`**: busca por `id` o lanza `PlayerNotFoundException` (`404`).
- **`getRankings()`**: devuelve `PlayerRankingsResponse` con 3 listas de máximo 5 jugadores:
  - `topScorers`: jugadores con `goals > 0`, ordenados de mayor a menor por goles (y asistencias en empate).
  - `topAssists`: jugadores con `assists > 0`, ordenados de mayor a menor por asistencias (y goles en empate).
  - `byMatches`: ordenados por partidos jugados (descendente) y menos tarjetas amarillas.
- **`create(PlayerRequest)`**: comprueba que el dorsal no esté repetido (`PlayerDorsalAlreadyExistsException`, `409`) y guarda el nuevo jugador.
- **`update(Long id, PlayerRequest)`**: valida existencia del jugador y que el dorsal no pertenezca a otro jugador, y actualiza nombre, apellido, dorsal, posición y valoración.
- **`addMatchStats(Long id, PlayerStatsRequest)`**: incrementa `matches` en 1 y suma goles, asistencias y tarjetas al jugador.
- **`delete(Long id)`**: elimina al jugador o lanza `PlayerNotFoundException` (`404`).

### `MatchService` (`MatchController` → `/api/partidos`)
- **`findAll(Integer round, String status, boolean onlyClub, int page, int size)`**: filtra por jornada, estado (`all`, `played`, `upcoming`) y si participa `Inter Galaxia FS`, devolviendo `PageResponse<MatchSummaryResponse>`.
- **`findById(Long id)`**: devuelve `MatchResponse` con goleadores y votos MVP, o lanza `MatchNotFoundException` (`404`).
- **`create(MatchRequest)`**: crea un partido pendiente (`played = false`).
- **`recordResult(Long id, MatchResultRequest)`**: marca el partido como jugado y guarda `homeScore`, `awayScore` y `scorers`.
- **`voteMvp(Long id, MvpVoteRequest)`**: verifica que el partido exista y esté jugado, que el jugador exista en `PlayerRepository`, y suma un voto en `mvpVotes`.
- **`findNextClubMatch()`**: devuelve el primer partido pendiente donde participa `Inter Galaxia FS`.

### `StandingService` (`StandingController` → `/api/clasificacion`)
- **`findAll(String search)`**: devuelve la tabla ordenada por posición, filtrada opcionalmente por el nombre del equipo.
- **`getClubStanding()`**: obtiene la fila marcada con `club = true` (`Inter Galaxia FS`).

### `GalleryService` (`GalleryController` → `/api/galeria`)
- **`findAll(MediaType type, int page, int size)`**: filtra opcionalmente por `PHOTO` o `VIDEO` y devuelve `PageResponse<GalleryResponse>`.
- **`create(GalleryRequest)`**: añade un nuevo elemento multimedia.
- **`delete(Long id)`**: elimina el elemento o lanza `GalleryNotFoundException` (`404`).

---

## 5. Servicios del Frontend (`ProyectoInterGalaxia_web/src/services/`)

### `apiClient.js`
- Exporta `API_ORIGIN = 'http://localhost:8080'` y `apiRequest(endpoint, options)`.
- Añade `Content-Type: application/json`, parsea JSON automáticamente, soporta respuestas `204 No Content` devolviendo `null` y lanza `Error` con el mensaje del servidor si `!response.ok`.

### `clubService.js`
- `getClubSummary()` → `GET /api/club/resumen` (usado en `home.js`).

### `playerService.js`
- `getPlayers({ page, size, posicion })` → `GET /api/jugadores` (usado en `plantilla.js` y para el selector MVP en `calendario.js`).
- `getPlayerById(id)` → `GET /api/jugadores/{id}` (usado en el modal y edición de `plantilla.js`).
- `getPlayerRankings()` → `GET /api/jugadores/rankings` (usado en `home.js` y `plantilla.js`).
- `createPlayer(player)` → `POST /api/jugadores` (usado en `plantilla.js`).
- `updatePlayer(id, player)` → `PUT /api/jugadores/{id}` (usado en `plantilla.js`).
- `addPlayerStats(id, stats)` → `PATCH /api/jugadores/{id}/estadisticas` (usado en `plantilla.js`).
- `deletePlayer(id)` → `DELETE /api/jugadores/{id}` (usado en `plantilla.js`).

### `matchService.js`
- `getMatches({ page, size, jornada, estado, soloClub })` → `GET /api/partidos` (usado en `calendario.js`).
- `getMatchById(id)` → `GET /api/partidos/{id}` (usado en el modal de `calendario.js`).
- `createMatch(match)` → `POST /api/partidos` (usado en `calendario.js`).
- `updateMatch(id, match)` → `PUT /api/partidos/{id}` (usado en `calendario.js` para edición general del encuentro).
- `deleteMatch(id)` → `DELETE /api/partidos/{id}` (usado en `calendario.js`).
- `recordMatchResult(id, result)` → `PATCH /api/partidos/{id}/resultado` (usado en `calendario.js`).
- `voteMatchMvp(id, playerId)` → `POST /api/partidos/{id}/mvp` (usado en el modal de `calendario.js`).

### `standingService.js`
- `getStandings(search)` → `GET /api/clasificacion` (usado en `home.js` y `clasificacion.js`).

### `galleryService.js`
- `getGallery({ page, size, tipo })` → `GET /api/galeria` (usado en `galeria.js`).
- `createGalleryItem(item)` → `POST /api/galeria` (usado en `galeria.js`).
- `deleteGalleryItem(id)` → `DELETE /api/galeria/{id}` (usado en `galeria.js`).
