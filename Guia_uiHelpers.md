# Guía de `src/utils/uiHelpers.js` — Explicación completa

Documento de apoyo centrado exclusivamente en [src/utils/uiHelpers.js](file:///C:/Users/saulf/Downloads/ProyectoInterGalaxia_web-main/src/utils/uiHelpers.js).

---

## 1. ¿Para qué sirve la carpeta `utils/` y `uiHelpers.js`?

La carpeta `src/utils/` contiene **funciones auxiliares puras y reutilizables** que no pertenecen a una página concreta ni hacen llamadas a la API (`services/`).

`uiHelpers.js` existe para **no repetir la misma lógica de interfaz en las 5 páginas** (`home.js`, `plantilla.js`, `clasificacion.js`, `calendario.js`, `galeria.js`), cumpliendo la separación de responsabilidades que pide [Enunciado.md](file:///C:/Users/saulf/Downloads/ProyectoInterGalaxia_web-main/Enunciado.md#L11).

Exporta **3 funciones**:
1. `showToast(message, type)` → Notificaciones flotantes de éxito o error.
2. `renderPagination(container, pageData, onPageChange)` → Barra de paginación conectada a la API.
3. `escapeHtml(value)` → Protección contra XSS y caracteres especiales en `innerHTML`.

---

## 2. Explicación detallada de cada función

### A. `showToast(message, type = 'success')` (líneas 4–39)

**¿Para qué sirve?**  
Muestra un aviso flotante (Toast de Bootstrap 5) en la esquina inferior derecha cada vez que una operación sale bien (crear jugador, votar MVP, etc.) o falla (error de red, dorsal repetido `409`, etc.).

**Cómo funciona paso a paso:**

1. **Crear o reutilizar el contenedor (`líneas 5-12`)**:
   ```js
   let container = document.getElementById('ig-toast-container');
   if (!container) {
     container = document.createElement('div');
     container.id = 'ig-toast-container';
     container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
     container.style.zIndex = '1090';
     document.body.appendChild(container);
   }
   ```
   - Busca si ya existe `#ig-toast-container` en el HTML. Si no existe, lo crea dinámicamente y lo añade al `<body>`.
   - `position-fixed bottom-0 end-0 p-3`: clases de Bootstrap para fijarlo abajo a la derecha.
   - `zIndex = '1090'`: asegura que el aviso se vea **por encima** de los modales de Bootstrap (cuyo `z-index` suele ser `1055`).

2. **Elegir el color según `type` (`líneas 14-15`)**:
   - Si `type` es `'danger'` o `'error'` → `text-bg-danger` (rojo).
   - Si `type` es `'warning'` → `text-bg-warning` (amarillo).
   - Por defecto (`'success'`) → `text-bg-success` (verde).

3. **Construir el Toast accesible y seguro (`líneas 17-30`)**:
   - Crea un `<div>` con clases `toast align-items-center ${bgClass} border-0`.
   - Añade atributos de accesibilidad (`role="alert"`, `aria-live="assertive"`, `aria-atomic="true"`).
   - Inserta el mensaje pasándolo antes por `escapeHtml(message)` para evitar que un texto con `<` o `>` rompa el HTML.
   - Añade el botón `×` (`data-bs-dismiss="toast"`) para cerrarlo manualmente y mete el toast en `container`.

4. **Mostrarlo y limpiarlo del DOM (`líneas 32-38`)**:
   ```js
   if (window.bootstrap?.Toast) {
     const toast = new window.bootstrap.Toast(toastEl, { delay: 3800 });
     toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
     toast.show();
   } else {
     setTimeout(() => toastEl.remove(), 4000);
   }
   ```
   - Usa `window.bootstrap?.Toast` con un retraso automático de `3800` ms (`3.8` segundos).
   - Cuando Bootstrap termina la animación de cierre (`hidden.bs.toast`), ejecuta `toastEl.remove()` para no acumular nodos ocultos en el DOM.
   - Si por cualquier motivo `bootstrap` no estuviera cargado, tiene un `setTimeout` de respaldo que borra el nodo a los `4000` ms.

**Dónde se usa:** en `home.js`, `plantilla.js`, `clasificacion.js`, `calendario.js` y `galeria.js`.

---

### B. `renderPagination(container, pageData, onPageChange)` (líneas 44–90)

**¿Para qué sirve?**  
Pinta los botones de paginación (`Anterior`, `1`, `2`, ..., `Siguiente`) a partir del objeto `PageResponse<T>` que devuelve Spring Boot y avisa a la página correspondiente cuando el usuario pulsa otro número.

**Parámetros que recibe:**
- `container`: el elemento HTML donde se dibujará la barra (ej. `#players-pagination`, `#calendar-pagination`, `#gallery-pagination`).
- `pageData`: el JSON devuelto por la API (`{ content, page, size, totalElements, totalPages, first, last }`).
- `onPageChange`: función *callback* que recibe el índice de página seleccionado (`0`, `1`, `2`...) para volver a pedir esos datos a la API.

**Cómo funciona paso a paso:**

1. **Validaciones iniciales (`líneas 45-53`)**:
   ```js
   if (!container) return;

   const totalPages = pageData?.totalPages ?? 1;
   const currentPage = pageData?.page ?? 0;

   if (totalPages <= 1) {
     container.innerHTML = '';
     return;
   }
   ```
   - Si no existe el contenedor, sale sin error.
   - Usa *optional chaining* (`?.`) y *nullish coalescing* (`??`) por seguridad.
   - Si solo hay `0` o `1` página (`totalPages <= 1`), vacía el contenedor y no dibuja barra de paginación innecesaria.

2. **Generar los botones de números de página (`líneas 55-62`)**:
   ```js
   const pagesHtml = Array.from({ length: totalPages }, (_, idx) => {
     const active = idx === currentPage ? 'active' : '';
     return `
       <li class="page-item ${active}">
         <button type="button" class="page-link" data-page="${idx}">${idx + 1}</button>
       </li>
     `;
   }).join('');
   ```
   - `Array.from({ length: totalPages }, ...)` crea tantos botones como páginas haya (`0` hasta `totalPages - 1`).
   - **Detalle clave para la defensa**: Spring Boot trabaja en **base 0** (`page=0` es la primera página), por eso `data-page="${idx}"` guarda `0, 1, 2...`, mientras que el texto visible del botón muestra `${idx + 1}` (`1, 2, 3...`) para que sea natural para el usuario.
   - Si `idx === currentPage`, añade la clase `active` para resaltarlo en rojo (`.ig-pagination` en `global.css`).

3. **Construir la barra completa con Anterior y Siguiente (`líneas 64-80`)**:
   - **Anterior**: lleva `data-page="${currentPage - 1}"` y se desactiva (`disabled`) si `pageData.first` es `true`.
   - **Números**: `${pagesHtml}`.
   - **Siguiente**: lleva `data-page="${currentPage + 1}"` y se desactiva (`disabled`) si `pageData.last` es `true`.
   - Usa la clase propia `ig-pagination` (definida en `src/styles/global.css`) para adaptar los colores de Bootstrap al tema oscuro/rojo de la web.

4. **Escuchar clics y validar antes de cambiar de página (`líneas 82-89`)**:
   ```js
   container.querySelectorAll('button[data-page]').forEach((btn) => {
     btn.addEventListener('click', () => {
       const targetPage = Number(btn.dataset.page);
       if (!Number.isNaN(targetPage) && targetPage >= 0 && targetPage < totalPages && targetPage !== currentPage) {
         onPageChange(targetPage);
       }
     });
   });
   ```
   - Comprueba 4 condiciones antes de llamar a `onPageChange(targetPage)`:
     1. Que sea un número válido (`!Number.isNaN`).
     2. Que no sea menor que `0` (`>= 0`).
     3. Que no supere el límite (`< totalPages`).
     4. Que no sea la página en la que ya estamos (`!== currentPage`, evitando peticiones repetidas innecesarias).

**Dónde se usa:** en `plantilla.js` (`PAGE_SIZE = 8`), `calendario.js` (`PAGE_SIZE = 8`) y `galeria.js` (`PAGE_SIZE = 6`).

---

### C. `escapeHtml(value)` (líneas 95–102)

**¿Para qué sirve?**  
Convierte caracteres especiales HTML en entidades seguras antes de meter textos dinámicos dentro de plantillas con `innerHTML`. Así evitamos dos problemas:
1. Que un título o nombre con comillas o `<` / `>` rompa visualmente el HTML o los atributos `data-*`.
2. Vulnerabilidades **XSS** (Cross-Site Scripting) si alguien introdujera etiquetas como `<script>` o `<img onerror=...>` en un formulario.

**Cómo funciona (`líneas 96-101`):**
```js
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
```
1. `String(value ?? '')`: si `value` es `null` o `undefined`, lo convierte en cadena vacía `""` (si fuera un número, como goles o dorsal, lo pasa a texto sin fallar).
2. Reemplaza `&` **en primer lugar** por `&amp;` para no volver a escapar los `&` de las entidades siguientes (`&lt;`, `&gt;`, etc.).
3. Escapa `<`, `>`, `"` y `'` para que el navegador los pinte como texto plano y nunca los interprete como etiquetas ni cierre atributos HTML.

**Dónde se usa:** en `showToast` (dentro del propio `uiHelpers.js`) y en todas las páginas al construir HTML dinámico (`home.js`, `plantilla.js`, `clasificacion.js`, `calendario.js`, `galeria.js`).

---

## 3. Cómo explicarlo en 20 segundos en la defensa

> "`src/utils/uiHelpers.js` agrupa las utilidades compartidas de interfaz para no duplicar código entre páginas. Tiene tres funciones: `showToast` crea y gestiona notificaciones Toast de Bootstrap para dar feedback al usuario si una petición funciona o falla; `renderPagination` construye dinámicamente los botones de paginación a partir del `PageResponse` del backend convirtiendo los índices de base 0 a base 1 y validando los límites; y `escapeHtml` sanea cualquier texto dinámico antes de insertarlo con `innerHTML` para evitar errores de marcado o XSS."
