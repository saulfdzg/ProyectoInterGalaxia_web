import { getStandings } from '../../services/standingService.js';
import { escapeHtml, showToast } from '../../utils/uiHelpers.js';

let standingsChartInstance = null;

async function initClasificacion() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupSearch();

  try {
    const standings = await getStandings();
    renderClubSummary(standings);
    renderTable(standings);
    renderPointsChart(standings);
  } catch (error) {
    console.error('Error cargando la clasificación:', error);
    showToast(error.message || 'No se pudo cargar la clasificación', 'danger');
  }
}

function renderClubSummary(standings) {
  const club = standings.find((item) => item.club);
  if (!club) return;

  const gd = club.goalDifference;
  document.getElementById('club-rank').textContent = `${club.position}º`;
  document.getElementById('club-points').textContent = club.points;
  document.getElementById('club-gd').textContent = gd >= 0 ? `+${gd}` : gd;
  document.getElementById('club-gf').textContent = club.goalsFor;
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
      const gd = row.goalDifference;
      const gdText = gd > 0 ? `+${gd}` : gd;

      let zoneClass = '';
      if (row.position <= 2) zoneClass = 'zone-top-cell';
      else if (row.position >= 10) zoneClass = 'zone-relegation-cell';

      return `
        <tr class="${row.club ? 'ig-row-highlight' : ''} standing-row">
          <td class="ps-4">
            <span class="zone-badge ${zoneClass}">${row.position}</span>
          </td>
          <td class="${row.club ? 'fw-bold text-primary' : 'fw-semibold'}">
            ${escapeHtml(row.team)}
          </td>
          <td class="text-center">${row.played}</td>
          <td class="text-center">${row.won}</td>
          <td class="text-center">${row.drawn}</td>
          <td class="text-center">${row.lost}</td>
          <td class="text-center">${row.goalsFor}</td>
          <td class="text-center">${row.goalsAgainst}</td>
          <td class="text-center">${gdText}</td>
          <td class="text-center d-none d-md-table-cell">
            <div class="d-inline-flex gap-1">${renderFormBadges(row.form)}</div>
          </td>
          <td class="text-end pe-4 fw-bold ${row.club ? 'text-primary' : ''}">${row.points}</td>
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

function renderPointsChart(standings) {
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
          data: standings.map((s) => s.points),
          backgroundColor: standings.map((s) =>
            s.club ? 'rgba(255, 0, 17, 0.85)' : 'rgba(161, 161, 170, 0.45)'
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

  input.addEventListener('input', async () => {
    try {
      const filtered = await getStandings(input.value);
      renderTable(filtered);
    } catch (error) {
      console.error('Error buscando equipos:', error);
      showToast(error.message || 'Error al buscar equipos', 'danger');
    }
  });
}

document.addEventListener('DOMContentLoaded', initClasificacion);
