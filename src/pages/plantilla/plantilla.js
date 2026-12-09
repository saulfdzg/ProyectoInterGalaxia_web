import { getPlayerById, getPlayerRankings, getPlayers } from '../../services/playerService.js';

const POSITION_MAP = {
  Portero: 'PORTERO',
  Cierre: 'CIERRE',
  Ala: 'ALA',
  Pívot: 'PIVOT'
};

let teamChartInstance = null;
let radarChartInstance = null;

async function initPlantilla() {
  setupFilters();
  setupPlayerModal();

  try {
    await Promise.all([loadPlayers('all'), loadRankingsAndChart()]);
  } catch (error) {
    console.error('Error cargando la plantilla:', error);
  }
}

async function loadPlayers(positionFilter) {
  const posicion = POSITION_MAP[positionFilter] || '';
  const pageData = await getPlayers({ page: 0, size: 50, posicion });
  renderPlayers(pageData.content);
}

async function loadRankingsAndChart() {
  const [rankings, allPlayersPage] = await Promise.all([
    getPlayerRankings(),
    getPlayers({ page: 0, size: 50 })
  ]);
  renderRankings(rankings);
  renderTeamChart(allPlayersPage.content);
}

function renderPlayers(players) {
  const grid = document.getElementById('players-grid');
  if (!grid) return;

  grid.innerHTML = players
    .map(
      (player) => `
      <div class="col-sm-6 col-lg-3 player-col">
        <article class="card player-card h-100" data-player-id="${player.id}" data-bs-toggle="modal" data-bs-target="#playerModal">
          <div class="player-header">
            <span class="player-dorsal">#${player.dorsal}</span>
            <div class="player-avatar">
              <i data-lucide="user" width="34" height="34"></i>
            </div>
          </div>
          <div class="card-body d-flex flex-column justify-content-between">
            <div class="mb-3">
              <span class="badge text-bg-primary mb-2">${player.positionLabel}</span>
              <h2 class="h6 fw-bold mb-0">${player.fullName}</h2>
            </div>

            <div class="player-mini-stats">
              <div class="mini-stat-box">
                <small class="text-muted d-block">PJ</small>
                <span class="fw-bold">${player.matches}</span>
              </div>
              <div class="mini-stat-box">
                <small class="text-muted d-block">Goles</small>
                <span class="fw-bold text-primary">${player.goals}</span>
              </div>
              <div class="mini-stat-box">
                <small class="text-muted d-block">Asist.</small>
                <span class="fw-bold">${player.assists}</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    `
    )
    .join('');

  if (window.lucide) {
    lucide.createIcons({ root: grid });
  }

  if (window.gsap) {
    gsap.fromTo(
      grid.querySelectorAll('.player-col'),
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
    );
  }
}

function renderRankings(rankings) {
  const scorersEl = document.getElementById('scorers-ranking');
  const assistsEl = document.getElementById('assists-ranking');
  const disciplineEl = document.getElementById('discipline-ranking');

  if (scorersEl) {
    scorersEl.innerHTML = rankings.topScorers
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.fullName}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.goals} goles</span>
        </li>
      `
      )
      .join('');
  }

  if (assistsEl) {
    assistsEl.innerHTML = rankings.topAssists
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.fullName}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.assists} asist.</span>
        </li>
      `
      )
      .join('');
  }

  if (disciplineEl) {
    disciplineEl.innerHTML = rankings.byMatches
      .map(
        (p) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span>#${p.dorsal} ${p.fullName}</span>
          <span class="small text-muted">
            <strong class="text-light">${p.matches} PJ</strong> · ${p.yellowCards} TA · ${p.redCards} TR
          </span>
        </li>
      `
      )
      .join('');
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

function renderTeamChart(players) {
  const canvas = document.getElementById('teamStatsChart');
  if (!canvas || !window.Chart) return;

  if (teamChartInstance) {
    teamChartInstance.destroy();
  }

  teamChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: players.map((p) => `#${p.dorsal} ${p.fullName.split(' ')[0]}`),
      datasets: [
        {
          label: 'Goles',
          data: players.map((p) => p.goals),
          backgroundColor: 'rgba(255, 0, 17, 0.8)',
          borderRadius: 6
        },
        {
          label: 'Asistencias',
          data: players.map((p) => p.assists),
          backgroundColor: 'rgba(161, 161, 170, 0.55)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#f5f5f5' }
        }
      },
      scales: {
        x: {
          ticks: { color: '#a1a1aa' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#a1a1aa', stepSize: 1 },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        }
      }
    }
  });
}

function setupFilters() {
  const buttons = document.querySelectorAll('.squad-filters button[data-position]');

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      buttons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      await loadPlayers(btn.dataset.position);
    });
  });
}

function setupPlayerModal() {
  const modalEl = document.getElementById('playerModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', async (event) => {
    const card = event.relatedTarget;
    if (!card) return;

    const playerId = Number(card.dataset.playerId);
    try {
      const player = await getPlayerById(playerId);

      document.getElementById('playerModalDorsal').textContent = `#${player.dorsal}`;
      document.getElementById('playerModalName').textContent = player.fullName;
      document.getElementById('playerModalPosition').textContent = player.positionLabel;

      document.getElementById('playerModalStats').innerHTML = `
        <div class="col-6"><div class="modal-stat-tile"><small class="text-muted d-block">Partidos</small><strong class="fs-5">${player.matches}</strong></div></div>
        <div class="col-6"><div class="modal-stat-tile"><small class="text-muted d-block">Goles</small><strong class="fs-5 text-primary">${player.goals}</strong></div></div>
        <div class="col-6"><div class="modal-stat-tile"><small class="text-muted d-block">Asistencias</small><strong class="fs-5">${player.assists}</strong></div></div>
        <div class="col-6"><div class="modal-stat-tile"><small class="text-muted d-block">Tarjetas (A/R)</small><strong class="fs-5">${player.yellowCards}/${player.redCards}</strong></div></div>
      `;

      const radarCanvas = document.getElementById('playerRadarChart');
      if (radarCanvas && window.Chart) {
        if (radarChartInstance) {
          radarChartInstance.destroy();
        }

        radarChartInstance = new Chart(radarCanvas, {
          type: 'radar',
          data: {
            labels: ['Goles', 'Asistencias', 'Defensa', 'Tiros', 'Minutos'],
            datasets: [
              {
                label: player.fullName,
                data: player.rating,
                backgroundColor: 'rgba(255, 0, 17, 0.25)',
                borderColor: '#ff0011',
                pointBackgroundColor: '#ff0011'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { color: '#f5f5f5' } }
            },
            scales: {
              r: {
                beginAtZero: true,
                max: 100,
                ticks: { display: false },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                pointLabels: { color: '#a1a1aa' }
              }
            }
          }
        });
      }
    } catch (error) {
      console.error('Error cargando detalle del jugador:', error);
    }
  });
}

document.addEventListener('DOMContentLoaded', initPlantilla);
