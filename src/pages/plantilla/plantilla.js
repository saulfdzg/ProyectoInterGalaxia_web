// Datos de ejemplo de la plantilla (listos para sustituir por llamada a la API)
const players = [
  { id: 1, dorsal: 27, name: 'Alejandro Vega', position: 'Portero', matches: 5, goals: 0, assists: 0, yellowCards: 0, redCards: 0, rating: [45, 50, 92, 85, 90] },
  { id: 2, dorsal: 11, name: 'Rubén Sánchez', position: 'Cierre', matches: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0, rating: [65, 80, 88, 72, 85] },
  { id: 3, dorsal: 10, name: 'David Sánchez', position: 'Ala', matches: 4, goals: 4, assists: 2, yellowCards: 1, redCards: 0, rating: [88, 78, 68, 86, 82] },
  { id: 4, dorsal: 20, name: 'Álvaro García', position: 'Ala', matches: 5, goals: 4, assists: 5, yellowCards: 1, redCards: 0, rating: [78, 94, 72, 82, 88] },
  { id: 5, dorsal: 7, name: 'Martín Gordon', position: 'Pívot', matches: 5, goals: 8, assists: 7, yellowCards: 0, redCards: 0, rating: [85, 65, 58, 88, 76] },
  { id: 6, dorsal: 29, name: 'Héctor Gutiérrez', position: 'Ala', matches: 5, goals: 4, assists: 3, yellowCards: 0, redCards: 0, rating: [96, 86, 65, 94, 90] },
  { id: 7, dorsal: 14, name: 'Saúl Fernández', position: 'Ala', matches: 5, goals: 8, assists: 4, yellowCards: 0, redCards: 0, rating: [60, 72, 86, 68, 74] },
  { id: 8, dorsal: 93, name: 'Iván Ódena', position: 'Cierre', matches: 4, goals: 2, assists: 1, yellowCards: 0, redCards: 0, rating: [40, 48, 86, 78, 65] },
  { id: 9, dorsal: 0, name: 'Diego Monsalve', position: 'Cierre', matches: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0, rating: [40, 48, 86, 78, 65] },
  { id: 10, dorsal: 8, name: 'Álvaro López', position: 'Pívot', matches: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0, rating: [40, 48, 86, 78, 65] }
];

let teamChartInstance = null;
let radarChartInstance = null;

function initPlantilla() {
  renderPlayers('all');
  renderRankings();
  renderTeamChart();
  setupFilters();
  setupPlayerModal();
}

function renderPlayers(positionFilter) {
  const grid = document.getElementById('players-grid');
  if (!grid) return;

  const filtered =
    positionFilter === 'all'
      ? players
      : players.filter((p) => p.position === positionFilter);

  grid.innerHTML = filtered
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
              <span class="badge text-bg-primary mb-2">${player.position}</span>
              <h2 class="h6 fw-bold mb-0">${player.name}</h2>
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

function renderRankings() {
  const scorersEl = document.getElementById('scorers-ranking');
  const assistsEl = document.getElementById('assists-ranking');
  const disciplineEl = document.getElementById('discipline-ranking');

  const topScorers = [...players].sort((a, b) => b.goals - a.goals).slice(0, 5);
  const topAssists = [...players].sort((a, b) => b.assists - a.assists).slice(0, 5);
  const byMatches = [...players].sort((a, b) => b.matches - a.matches || a.yellowCards - b.yellowCards).slice(0, 5);

  if (scorersEl) {
    scorersEl.innerHTML = topScorers
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.name}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.goals} goles</span>
        </li>
      `
      )
      .join('');
  }

  if (assistsEl) {
    assistsEl.innerHTML = topAssists
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.name}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.assists} asist.</span>
        </li>
      `
      )
      .join('');
  }

  if (disciplineEl) {
    disciplineEl.innerHTML = byMatches
      .map(
        (p) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span>#${p.dorsal} ${p.name}</span>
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

function renderTeamChart() {
  const canvas = document.getElementById('teamStatsChart');
  if (!canvas || !window.Chart) return;

  if (teamChartInstance) {
    teamChartInstance.destroy();
  }

  teamChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: players.map((p) => `#${p.dorsal} ${p.name.split(' ')[0]}`),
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
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      renderPlayers(btn.dataset.position);
    });
  });
}

function setupPlayerModal() {
  const modalEl = document.getElementById('playerModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', (event) => {
    const card = event.relatedTarget;
    if (!card) return;

    const playerId = Number(card.dataset.playerId);
    const player = players.find((p) => p.id === playerId);
    if (!player) return;

    document.getElementById('playerModalDorsal').textContent = `#${player.dorsal}`;
    document.getElementById('playerModalName').textContent = player.name;
    document.getElementById('playerModalPosition').textContent = player.position;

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
              label: player.name,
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
  });
}

document.addEventListener('DOMContentLoaded', initPlantilla);
