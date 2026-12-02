// Datos de ejemplo de la clasificación (listos para conectar a la API)
const standings = [
  { pos: 1, team: 'Aor Distrito XV', pj: 4, g: 4, e: 0, p: 0, gf: 30, gc: 4, pts: 12, form: ['V', 'V', 'V', 'V'] },
  { pos: 2, team: 'Inter Galaxia FS', pj: 5, g: 4, e: 0, p: 1, gf: 30, gc: 12, pts: 12, form: ['V', 'V', 'V', 'V', 'D'], isClub: true },
  { pos: 3, team: 'Exploracione', pj: 5, g: 4, e: 0, p: 1, gf: 17, gc: 6, pts: 12, form: ['D', 'V', 'V', 'V', 'V'] },
  { pos: 4, team: 'Racing San Blas', pj: 5, g: 3, e: 1, p: 1, gf: 15, gc: 7, pts: 10, form: ['E', 'D', 'V', 'V', 'V'] },
  { pos: 5, team: 'Futbol Champagne', pj: 5, g: 3, e: 1, p: 1, gf: 20, gc: 15, pts: 10, form: ['E', 'V', 'V', 'D', 'V'] },
  { pos: 6, team: 'Nueva Orleans', pj: 5, g: 2, e: 1, p: 2, gf: 12, gc: 18, pts: 7, form: ['D', 'D', 'V', 'V', 'E'] },
  { pos: 7, team: 'Cultural Mayonesa', pj: 5, g: 2, e: 0, p: 3, gf: 14, gc: 13, pts: 6, form: ['V', 'V', 'D', 'D'] },
  { pos: 8, team: 'Ratata CF', pj: 4, g: 1, e: 0, p: 3, gf: 5, gc: 13, pts: 3, form: ['V', 'D', 'D', 'D'] },
  { pos: 9, team: 'CDE Amet', pj: 4, g: 1, e: 0, p: 3, gf: 6, gc: 15, pts: 3, form: ['D', 'V', 'D', 'D'] },
  { pos: 10, team: 'Salken FC', pj: 4, g: 0, e: 1, p: 3, gf: 8, gc: 16, pts: 1, form: ['D', 'D', 'D', 'E'] },
  { pos: 11, team: 'Rayo Patio CF', pj: 6, g: 0, e: 0, p: 6, gf: 5, gc: 43, pts: 0, form: ['D', 'D', 'D', 'D', 'D', 'D'] }
];

let standingsChartInstance = null;

function initClasificacion() {
  if (window.lucide) {
    lucide.createIcons();
  }

  renderClubSummary();
  renderTable(standings);
  renderPointsChart();
  setupSearch();
}

function renderClubSummary() {
  const club = standings.find((item) => item.isClub);
  if (!club) return;

  const gd = club.gf - club.gc;
  document.getElementById('club-rank').textContent = `${club.pos}º`;
  document.getElementById('club-points').textContent = club.pts;
  document.getElementById('club-gd').textContent = gd >= 0 ? `+${gd}` : gd;
  document.getElementById('club-gf').textContent = club.gf;
}

function renderFormBadges(form) {
  return form
    .map((res) => {
      const cls = res === 'V' ? 'form-v' : res === 'E' ? 'form-e' : 'form-d';
      return `<span class="form-pill ${cls}">${res}</span>`;
    })
    .join(' ');
}

function renderTable(rows) {
  const tbody = document.getElementById('standings-body');
  if (!tbody) return;

  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="11" class="text-center text-muted py-4">No se encontraron equipos con ese nombre.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = rows
    .map((row) => {
      const gd = row.gf - row.gc;
      const gdText = gd > 0 ? `+${gd}` : gd;

      let zoneClass = '';
      if (row.pos <= 2) zoneClass = 'zone-top-cell';
      else if (row.pos >= 10) zoneClass = 'zone-relegation-cell';

      return `
        <tr class="${row.isClub ? 'ig-row-highlight' : ''} standing-row">
          <td class="ps-4">
            <span class="zone-badge ${zoneClass}">${row.pos}</span>
          </td>
          <td class="${row.isClub ? 'fw-bold text-primary' : 'fw-semibold'}">
            ${row.team}
          </td>
          <td class="text-center">${row.pj}</td>
          <td class="text-center">${row.g}</td>
          <td class="text-center">${row.e}</td>
          <td class="text-center">${row.p}</td>
          <td class="text-center">${row.gf}</td>
          <td class="text-center">${row.gc}</td>
          <td class="text-center">${gdText}</td>
          <td class="text-center d-none d-md-table-cell">
            <div class="d-inline-flex gap-1">${renderFormBadges(row.form)}</div>
          </td>
          <td class="text-end pe-4 fw-bold ${row.isClub ? 'text-primary' : ''}">${row.pts}</td>
        </tr>
      `;
    })
    .join('');

  if (window.gsap) {
    gsap.fromTo(
      tbody.querySelectorAll('.standing-row'),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'power2.out' }
    );
  }
}

function renderPointsChart() {
  const canvas = document.getElementById('standingsChart');
  if (!canvas || !window.Chart) return;

  if (standingsChartInstance) {
    standingsChartInstance.destroy();
  }

  standingsChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: standings.map((s) => s.team),
      datasets: [
        {
          label: 'Puntos',
          data: standings.map((s) => s.pts),
          backgroundColor: standings.map((s) =>
            s.isClub ? 'rgba(255, 0, 17, 0.85)' : 'rgba(161, 161, 170, 0.45)'
          ),
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: '#a1a1aa' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#a1a1aa', stepSize: 3 },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        }
      }
    }
  });
}

function setupSearch() {
  const input = document.getElementById('team-search');
  if (!input) return;

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    const filtered = standings.filter((row) =>
      row.team.toLowerCase().includes(query)
    );
    renderTable(filtered);
  });
}

document.addEventListener('DOMContentLoaded', initClasificacion);
