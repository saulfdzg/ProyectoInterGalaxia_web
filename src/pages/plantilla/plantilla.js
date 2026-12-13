import {
  addPlayerStats,
  createPlayer,
  deletePlayer,
  getPlayerById,
  getPlayerRankings,
  getPlayers,
  updatePlayer
} from '../../services/playerService.js';
import { escapeHtml, renderPagination, showToast } from '../../utils/uiHelpers.js';

const POSITION_MAP = {
  Portero: 'PORTERO',
  Cierre: 'CIERRE',
  Ala: 'ALA',
  Pívot: 'PIVOT'
};

const PAGE_SIZE = 8;

const state = {
  filter: 'all',
  page: 0,
  selectedPlayer: null,
  playerToDelete: null
};

let teamChartInstance = null;
let radarChartInstance = null;

async function initPlantilla() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupFilters();
  setupPlayerModal();
  setupPlayerFormModal();
  setupPlayerStatsModal();
  setupDeletePlayerModal();

  try {
    await Promise.all([loadPlayers(state.filter, state.page), loadRankingsAndChart()]);
  } catch (error) {
    console.error('Error cargando la plantilla:', error);
    showToast(error.message || 'No se pudo cargar la plantilla', 'danger');
  }
}

async function loadPlayers(positionFilter = state.filter, page = 0) {
  state.filter = positionFilter;
  state.page = page;

  const posicion = POSITION_MAP[positionFilter] || '';
  const pageData = await getPlayers({ page, size: PAGE_SIZE, posicion });
  renderPlayers(pageData.content || []);

  const paginationEl = document.getElementById('players-pagination');
  renderPagination(paginationEl, pageData, (nextPage) => {
    loadPlayers(state.filter, nextPage).catch((err) => {
      showToast(err.message || 'Error al cambiar de página', 'danger');
    });
  });
}

async function loadRankingsAndChart() {
  const [rankings, allPlayersPage] = await Promise.all([
    getPlayerRankings(),
    getPlayers({ page: 0, size: 50 })
  ]);
  renderRankings(rankings);
  renderTeamChart(allPlayersPage.content || []);
}

async function refreshAll() {
  await Promise.all([loadPlayers(state.filter, state.page), loadRankingsAndChart()]);
}

function renderPlayers(players) {
  const grid = document.getElementById('players-grid');
  if (!grid) return;

  if (players.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="card p-5 text-center text-muted">No hay jugadores registrados para este filtro.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = players
    .map(
      (player) => `
      <div class="col-sm-6 col-lg-3 player-col">
        <article class="card player-card h-100" data-player-id="${player.id}">
          <div class="player-header">
            <span class="player-dorsal">#${player.dorsal}</span>
            <div class="player-card-actions">
              <button type="button" class="btn player-action-btn" data-action="edit" data-player-id="${player.id}" title="Editar jugador" aria-label="Editar jugador">
                <i data-lucide="pencil" width="14" height="14"></i>
              </button>
              <button type="button" class="btn player-action-btn" data-action="delete" data-player-id="${player.id}" data-player-name="${escapeHtml(player.fullName)}" title="Eliminar jugador" aria-label="Eliminar jugador">
                <i data-lucide="trash-2" width="14" height="14"></i>
              </button>
            </div>
            <div class="player-avatar">
              <i data-lucide="user" width="34" height="34"></i>
            </div>
          </div>
          <div class="card-body d-flex flex-column justify-content-between">
            <div class="mb-3">
              <span class="badge text-bg-primary mb-2">${escapeHtml(player.positionLabel)}</span>
              <h2 class="h6 fw-bold mb-0">${escapeHtml(player.fullName)}</h2>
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

  grid.querySelectorAll('.player-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      const actionBtn = event.target.closest('button[data-action]');
      const playerId = Number(card.dataset.playerId);

      if (actionBtn) {
        event.stopPropagation();
        if (actionBtn.dataset.action === 'edit') {
          openEditPlayerById(playerId);
        } else if (actionBtn.dataset.action === 'delete') {
          openDeleteConfirm({ id: playerId, fullName: actionBtn.dataset.playerName });
        }
        return;
      }

      openPlayerDetailModal(playerId);
    });
  });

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
    scorersEl.innerHTML = (rankings?.topScorers || [])
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${escapeHtml(p.fullName)}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.goals} goles</span>
        </li>
      `
      )
      .join('');
  }

  if (assistsEl) {
    assistsEl.innerHTML = (rankings?.topAssists || [])
      .map(
        (p, i) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${escapeHtml(p.fullName)}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.assists} asist.</span>
        </li>
      `
      )
      .join('');
  }

  if (disciplineEl) {
    disciplineEl.innerHTML = (rankings?.byMatches || [])
      .map(
        (p) => `
        <li class="ranking-item d-flex justify-content-between align-items-center">
          <span>#${p.dorsal} ${escapeHtml(p.fullName)}</span>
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
      labels: players.map((p) => `#${p.dorsal} ${(p.fullName || '').split(' ')[0]}`),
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

      try {
        await loadPlayers(btn.dataset.position, 0);
      } catch (error) {
        showToast(error.message || 'Error filtrando jugadores', 'danger');
      }
    });
  });
}

async function openPlayerDetailModal(playerId) {
  const modalEl = document.getElementById('playerModal');
  if (!modalEl) return;

  try {
    const player = await getPlayerById(playerId);
    state.selectedPlayer = player;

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

    window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
  } catch (error) {
    console.error('Error cargando detalle del jugador:', error);
    showToast(error.message || 'No se pudo cargar el jugador', 'danger');
  }
}

function setupPlayerModal() {
  const modalEl = document.getElementById('playerModal');
  if (!modalEl) return;

  const editBtn = document.getElementById('modal-edit-player-btn');
  const statsBtn = document.getElementById('modal-stats-player-btn');
  const deleteBtn = document.getElementById('modal-delete-player-btn');

  editBtn?.addEventListener('click', () => {
    if (!state.selectedPlayer) return;
    window.bootstrap?.Modal.getInstance(modalEl)?.hide();
    openPlayerForm(state.selectedPlayer);
  });

  statsBtn?.addEventListener('click', () => {
    if (!state.selectedPlayer) return;
    window.bootstrap?.Modal.getInstance(modalEl)?.hide();
    openStatsForm(state.selectedPlayer);
  });

  deleteBtn?.addEventListener('click', () => {
    if (!state.selectedPlayer) return;
    window.bootstrap?.Modal.getInstance(modalEl)?.hide();
    openDeleteConfirm(state.selectedPlayer);
  });
}

async function openEditPlayerById(playerId) {
  try {
    const player = await getPlayerById(playerId);
    openPlayerForm(player);
  } catch (error) {
    showToast(error.message || 'No se pudieron obtener los datos del jugador', 'danger');
  }
}

function openPlayerForm(player = null) {
  const modalEl = document.getElementById('playerFormModal');
  const form = document.getElementById('player-form');
  if (!modalEl || !form) return;

  form.reset();

  const titleEl = document.getElementById('playerFormModalTitle');
  const idInput = document.getElementById('player-form-id');
  const firstInput = document.getElementById('player-firstName');
  const lastInput = document.getElementById('player-lastName');
  const dorsalInput = document.getElementById('player-dorsal');
  const posInput = document.getElementById('player-position');
  const ratingInputs = [
    document.getElementById('rating-goals'),
    document.getElementById('rating-assists'),
    document.getElementById('rating-defense'),
    document.getElementById('rating-shots'),
    document.getElementById('rating-minutes')
  ];

  if (player) {
    titleEl.textContent = `Editar jugador · #${player.dorsal}`;
    idInput.value = String(player.id);

    const [derivedFirst, ...derivedRest] = (player.fullName || '').trim().split(/\s+/);
    firstInput.value = player.firstName ?? derivedFirst ?? '';
    lastInput.value = player.lastName ?? derivedRest.join(' ') ?? '';
    dorsalInput.value = player.dorsal ?? '';
    posInput.value = player.position || POSITION_MAP[player.positionLabel] || 'ALA';

    const ratings = Array.isArray(player.rating) && player.rating.length === 5 ? player.rating : [70, 70, 70, 70, 70];
    ratingInputs.forEach((input, idx) => {
      if (input) input.value = ratings[idx];
    });
  } else {
    titleEl.textContent = 'Nuevo jugador';
    idInput.value = '';
    posInput.value = 'ALA';
    ratingInputs.forEach((input) => {
      if (input) input.value = 70;
    });
  }

  window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupPlayerFormModal() {
  const addBtn = document.getElementById('add-player-btn');
  const form = document.getElementById('player-form');
  const modalEl = document.getElementById('playerFormModal');

  addBtn?.addEventListener('click', () => openPlayerForm(null));

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = document.getElementById('player-form-id').value;
    const payload = {
      firstName: document.getElementById('player-firstName').value.trim(),
      lastName: document.getElementById('player-lastName').value.trim(),
      dorsal: Number(document.getElementById('player-dorsal').value),
      position: document.getElementById('player-position').value,
      rating: [
        Number(document.getElementById('rating-goals').value),
        Number(document.getElementById('rating-assists').value),
        Number(document.getElementById('rating-defense').value),
        Number(document.getElementById('rating-shots').value),
        Number(document.getElementById('rating-minutes').value)
      ]
    };

    try {
      if (id) {
        await updatePlayer(Number(id), payload);
        showToast('Jugador actualizado correctamente');
      } else {
        await createPlayer(payload);
        state.page = 0;
        showToast('Jugador creado correctamente');
      }

      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'No se pudo guardar el jugador', 'danger');
    }
  });
}

function openStatsForm(player) {
  const modalEl = document.getElementById('playerStatsModal');
  const form = document.getElementById('player-stats-form');
  if (!modalEl || !form) return;

  form.reset();
  document.getElementById('player-stats-id').value = String(player.id);
  document.getElementById('playerStatsModalTitle').textContent = `Sumar estadísticas · #${player.dorsal} ${player.fullName}`;
  document.getElementById('stats-goals').value = 0;
  document.getElementById('stats-assists').value = 0;
  document.getElementById('stats-yellow').value = 0;
  document.getElementById('stats-red').value = 0;

  window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupPlayerStatsModal() {
  const form = document.getElementById('player-stats-form');
  const modalEl = document.getElementById('playerStatsModal');

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = Number(document.getElementById('player-stats-id').value);
    const payload = {
      goals: Number(document.getElementById('stats-goals').value),
      assists: Number(document.getElementById('stats-assists').value),
      yellowCards: Number(document.getElementById('stats-yellow').value),
      redCards: Number(document.getElementById('stats-red').value)
    };

    try {
      await addPlayerStats(id, payload);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      showToast('Estadísticas sumadas al jugador');
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'No se pudieron guardar las estadísticas', 'danger');
    }
  });
}

function openDeleteConfirm(player) {
  state.playerToDelete = player;
  const modalEl = document.getElementById('deletePlayerModal');
  const nameEl = document.getElementById('delete-player-name');
  if (nameEl) nameEl.textContent = player.fullName || `#${player.id}`;
  if (modalEl) window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupDeletePlayerModal() {
  const confirmBtn = document.getElementById('confirm-delete-player-btn');
  const modalEl = document.getElementById('deletePlayerModal');

  confirmBtn?.addEventListener('click', async () => {
    if (!state.playerToDelete) return;

    try {
      await deletePlayer(state.playerToDelete.id);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      showToast('Jugador eliminado de la plantilla');

      const remainingOnPage = document.querySelectorAll('#players-grid .player-col').length - 1;
      if (remainingOnPage <= 0 && state.page > 0) {
        state.page -= 1;
      }

      state.playerToDelete = null;
      await refreshAll();
    } catch (error) {
      showToast(error.message || 'No se pudo eliminar el jugador', 'danger');
    }
  });
}

document.addEventListener('DOMContentLoaded', initPlantilla);
