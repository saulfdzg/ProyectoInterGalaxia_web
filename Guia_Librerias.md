# Guía práctica de librerías: Chart.js, GSAP y Lucide

Referencia rápida de las funciones más útiles de las librerías instaladas en el proyecto, adaptadas a una **MPA sin bundler** (cargando desde `node_modules/`).

---

## 1. Chart.js (`^4.6.2`)

Ideal para la sección de **Estadísticas**, **Partidos** y **Comparador de jugadores**.

### Cómo cargarlo en HTML
```html
<script src="/node_modules/chart.js/dist/chart.umd.min.js"></script>
```
*(Al cargar la versión UMD, queda disponible globalmente como `Chart`).*

### Funciones y patrones más útiles

#### a) Crear un gráfico (`new Chart(ctx, config)`)
Tipos más útiles para tu web: `'bar'`, `'line'`, `'radar'`, `'doughnut'`, `'pie'`.

```js
const ctx = document.getElementById('golesChart');

const chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['J1', 'J2', 'J3', 'J4', 'J5'],
    datasets: [{
      label: 'Goles por partido',
      data: [3, 5, 2, 4, 6],
      backgroundColor: 'rgba(59, 130, 246, 0.7)',
      borderRadius: 6
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      tooltip: { enabled: true }
    },
    scales: {
      y: { beginAtZero: true }
    }
  }
});
```

#### b) Gráfico de Radar (ideal para comparar 2 jugadores)
```js
new Chart(document.getElementById('radarChart'), {
  type: 'radar',
  data: {
    labels: ['Goles', 'Asistencias', 'Recuperaciones', 'Tiros', 'Minutos'],
    datasets: [
      { label: 'Jugador A', data: [85, 70, 60, 90, 80] },
      { label: 'Jugador B', data: [65, 88, 75, 70, 85] }
    ]
  },
  options: {
    scales: {
      r: { beginAtZero: true, max: 100 }
    }
  }
});
```

#### c) Actualizar datos dinámicamente (`chart.update()`)
Muy útil cuando cambias de jugador, de jornada o aplicas un filtro desde tu API:
```js
chart.data.labels = ['J6', 'J7', 'J8'];
chart.data.datasets[0].data = [4, 1, 5];
chart.update();
```

#### d) Destruir un gráfico antes de recrearlo (`chart.destroy()`)
Si vuelves a dibujar sobre el mismo `<canvas>`, destruye la instancia anterior para evitar errores o gráficos superpuestos:
```js
if (miGrafico) {
  miGrafico.destroy();
}
miGrafico = new Chart(ctx, nuevaConfig);
```

---

## 2. GSAP (`^3.15.1`)

Ideal para animar **tarjetas de jugadores**, **marcadores**, **transiciones de entrada** y **elementos al hacer scroll**.

### Cómo cargarlo en HTML
```html
<script src="/node_modules/gsap/dist/gsap.min.js"></script>
<!-- Opcional, si usas animaciones con scroll: -->
<script src="/node_modules/gsap/dist/ScrollTrigger.min.js"></script>
```

### Funciones más útiles

#### a) `gsap.from()` — Animación de entrada
Anima desde los valores indicados hasta el estado actual en CSS (muy cómodo porque no rompe el diseño si falla algo):
```js
gsap.from('.hero-title', {
  y: 30,
  opacity: 0,
  duration: 0.8,
  ease: 'power3.out'
});
```

#### b) `gsap.to()` y `gsap.fromTo()`
- `gsap.to()`: anima **desde** el estado actual **hacia** el estado destino.
- `gsap.fromTo()`: define explícitamente inicio y fin.
```js
gsap.to('.badge-gol', {
  scale: 1.15,
  duration: 0.3,
  yoyo: true,
  repeat: 1
});

gsap.fromTo('.modal', 
  { opacity: 0, scale: 0.9 }, 
  { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.7)' }
);
```

#### c) `stagger` — Animar listas o grids en cascada
Perfecto para las tarjetas de la **Plantilla** o los productos de la **Tienda**:
```js
gsap.from('.player-card', {
  y: 24,
  opacity: 0,
  duration: 0.5,
  stagger: 0.08, // 80ms de retraso entre cada tarjeta
  ease: 'power2.out'
});
```

#### d) `gsap.timeline()` — Secuencias encadenadas
Ejecuta animaciones una tras otra de forma ordenada:
```js
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: 'power2.out' } });

tl.from('.navbar', { y: -40, opacity: 0 })
  .from('.hero-title', { y: 20, opacity: 0 }, '-=0.2') // empieza 0.2s antes de que acabe la anterior
  .from('.hero-cta', { scale: 0.8, opacity: 0 });
```

#### e) `ScrollTrigger` — Animar al hacer scroll
```js
gsap.registerPlugin(ScrollTrigger);

gsap.from('.stats-section', {
  y: 40,
  opacity: 0,
  duration: 0.7,
  scrollTrigger: {
    trigger: '.stats-section',
    start: 'top 80%', // empieza cuando el top del elemento llega al 80% de la pantalla
    once: true        // solo se anima una vez
  }
});
```

---

## 3. Lucide (`^1.80.0`)

Ideal para **iconos SVG ligeros** en el navbar, botones del carrito, tarjetas de partidos y estadísticas.

### Cómo cargarlo en HTML
```html
<script src="/node_modules/lucide/dist/umd/lucide.min.js"></script>
```
*(Queda disponible globalmente como `lucide`).*

### Funciones más útiles

#### a) `lucide.createIcons()` — Renderizar iconos en el HTML
Coloca etiquetas `<i data-lucide="nombre-icono"></i>` en tu HTML y llama a `createIcons()` para convertirlas en `<svg>`:
```html
<button class="btn-cart">
  <i data-lucide="shopping-bag"></i>
  <span>Carrito</span>
</button>

<i data-lucide="trophy"></i>
<i data-lucide="calendar"></i>
<i data-lucide="users"></i>
```
```js
lucide.createIcons();
```

#### b) Personalizar tamaño, grosor y color
Puedes usar CSS normal (los iconos heredan `currentColor`) o pasar opciones globales a `createIcons()`:
```js
lucide.createIcons({
  attrs: {
    'stroke-width': 1.75,
    width: 20,
    height: 20
  }
});
```

#### c) Re-renderizar tras cargar datos de la API
Cuando insertas HTML dinámico con `innerHTML` (por ejemplo, tarjetas de jugadores o filas de clasificación), los nuevos `<i data-lucide="...">` no se convierten solos: vuelve a llamar a `createIcons()` pasando el contenedor como `root` para no procesar toda la página:
```js
const contenedor = document.getElementById('lista-partidos');
contenedor.innerHTML = partidosHTML;

lucide.createIcons({ root: contenedor });
```

#### d) `lucide.createElement()` — Crear un icono por código JS
Útil si construyes nodos con `document.createElement` en lugar de `innerHTML`:
```js
const iconoTrofeo = lucide.createElement(lucide.Trophy, {
  width: 24,
  height: 24,
  'stroke-width': 2
});

document.getElementById('mvp-badge').appendChild(iconoTrofeo);
```
