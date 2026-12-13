import {
  createMatch,
  deleteMatch,
  getMatchById,
  getMatches,
  recordMatchResult,
  updateMatch,
  voteMatchMvp
} from '../../services/matchService.js';
import { getPlayers } from '../../services/playerService.js';
import { escapeHtml, renderPagination, showToast } from '../../utils/uiHelpers.js';

const CLUB_NAME = 'Inter Galaxia FS';
const PAGE_SIZE = 8;

const state = {
  round: 'all',
  status: 'all',
  onlyClub: false,
  page: 0,
  matchesById: new Map(),
  players: [],
  selectedMatch: null,
  matchToDelete: null
};

async function initCalendario() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupFilters();
  setupMatchModal();
  setupMatchFormModal();
  setupMatchResultModal();
  setupDeleteMatchModal();

  try {
    const [, playersPage] = await Promise.all([
      refreshRoundsAndMatches(true),
      getPlayers({ page: 0, size: 50 }).catch(() => ({ content: [] }))
    ]);
    state.players = playersPage?.content || [];
  } catch (error) {
    console.error('Error cargando calendario:', error);
    showToast(error.message || 'No se pudo cargar el calendario', 'danger');
  }
}

async function refreshRoundsAndMatches(resetPage = false) {
  if (resetPage) state.page = 0;

  const allForRounds = await getMatches({ page: 0, size: 100 });
  populateRoundOptions(allForRounds.content || []);
  await fetchAndRenderMatches();
}

function populateRoundOptions(matches) {
  const select = document.getElementById('round-filter');
  if (!select) return;

  const previous = select.value;
  select.innerHTML = '<option value="all">Todas las jornadas</option>';

  const rounds = [...new Set(matches.map((m) => m.round))].sort((a, b) => a - b);
  rounds.forEach((r) => {
    const option = document.createElement('option');
    option.value = String(r);
    option.textContent = `Jornada ${r}`;
    select.appendChild(option);
  });

  if (previous === 'all' || rounds.includes(Number(previous))) {
    select.value = previous;
  } else {
    state.round = 'all';
    select.value = 'all';
  }
}

async function fetchAndRenderMatches() {
  try {
    const pageData = await getMatches({
      page: state.page,
      size: PAGE_SIZE,
      jornada: state.round,
      estado: state.status,
      soloClub: state.onlyClub
    });

    const matches = pageData.content || [];
    state.matchesById = new Map(matches.map((m) => [m.id, m]));
    renderMatches(matches);

    const paginationEl = document.getElementById('calendar-pagination');
    renderPagination(paginationEl, pageData, (nextPage) => {
      state.page = nextPage;
      fetchAndRenderMatches();
    });
  } catch (error) {
    console.error('Error filtrando partidos:', error);
    showToast(error.message || 'Error al cargar los partidos', 'danger');
  }
}

function renderMatches(matches) {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  if (matches.length === 0) {
    container.innerHTML = `
      <div class="card round-card p-5 text-center text-muted">
        No hay partidos que coincidan con los filtros seleccionados.
      </div>
    `;
    return;
  }

  const grouped = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {});

  container.innerHTML = Object.entries(grouped)
    .map(([round, roundMatches]) => {
      const allPlayed = roundMatches.every((m) => m.played);
      return `
        <article class="card round-card">
          <div class="card-header bg-transparent border-secondary border-opacity-25 px-4 py-3 d-flex justify-content-between align-items-center">
            <h2 class="h5 fw-bold mb-0 d-flex align-items-center gap-2">
              <i data-lucide="calendar-days" width="18" height="18" class="text-primary"></i>
              <span>Jornada ${round}</span>
            </h2>
            <span class="badge ${allPlayed ? 'text-bg-secondary' : 'text-bg-primary'}">
              ${allPlayed ? 'Disputada' : 'Próxima'}
            </span>
          </div>
          <div class="card-body p-3 p-md-4 d-flex flex-column gap-3">
            ${roundMatches.map(renderMatchRow).join('')}
          </div>
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('button[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const matchId = Number(btn.dataset.matchId);
      const action = btn.dataset.action;
      const match = state.matchesById.get(matchId);

      if (action === 'detail') {
        openMatchDetail(matchId);
      } else if (action === 'result') {
        openResultModal(match);
      } else if (action === 'edit') {
        openMatchForm(match);
      } else if (action === 'delete') {
        openDeleteMatchModal(match);
      }
    });
  });

  if (window.lucide) {
    lucide.createIcons({ root: container });
  }

  if (window.gsap) {
    gsap.fromTo(
      container.querySelectorAll('.match-row'),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.03, ease: 'power2.out' }
    );
  }
}

function renderMatchRow(match) {
  const isClubMatch = match.homeTeam === CLUB_NAME || match.awayTeam === CLUB_NAME;
  const homeClass = match.homeTeam === CLUB_NAME ? 'text-primary fw-bold' : 'fw-semibold';
  const awayClass = match.awayTeam === CLUB_NAME ? 'text-primary fw-bold' : 'fw-semibold';
  const formattedTime = match.time ? match.time.slice(0, 5) : '';

  const centerContent = match.played
    ? `<span class="score-pill is-played">${match.homeScore} - ${match.awayScore}</span>`
    : `<span class="score-pill text-muted">VS</span>`;

  const primaryAction = match.played
    ? `<button type="button" class="btn btn-outline-light btn-sm" data-action="detail" data-match-id="${match.id}">
         Ver datos / MVP
       </button>`
    : `<button type="button" class="btn btn-outline-primary btn-sm" data-action="result" data-match-id="${match.id}">
         Resultado
       </button>`;

  return `
    <div class="match-row ${isClubMatch ? 'match-club-highlight' : ''}">
      <div class="row align-items-center g-2 text-center text-md-start">
        <div class="col-md-3 small text-muted">
          <div class="d-inline-flex align-items-center gap-1 me-2">
            <i data-lucide="clock" width="14" height="14"></i>
            <span>${escapeHtml(match.date)} · ${escapeHtml(formattedTime)}</span>
          </div>
          <div class="text-truncate">
            <i data-lucide="map-pin" width="14" height="14" class="me-1"></i>${escapeHtml(match.venue)}
          </div>
        </div>

        <div class="col-md-6">
          <div class="d-flex align-items-center justify-content-center gap-3">
            <span class="flex-grow-1 text-end ${homeClass}">${escapeHtml(match.homeTeam)}</span>
            ${centerContent}
            <span class="flex-grow-1 text-start ${awayClass}">${escapeHtml(match.awayTeam)}</span>
          </div>
        </div>

        <div class="col-md-3 d-flex justify-content-center justify-content-md-end align-items-center gap-1">
          ${primaryAction}
          <button type="button" class="btn btn-outline-secondary btn-sm match-action-btn" data-action="edit" data-match-id="${match.id}" title="Editar partido" aria-label="Editar partido">
            <i data-lucide="pencil" width="14" height="14"></i>
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm match-action-btn" data-action="delete" data-match-id="${match.id}" title="Eliminar partido" aria-label="Eliminar partido">
            <i data-lucide="trash-2" width="14" height="14"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function setupFilters() {
  const roundSelect = document.getElementById('round-filter');
  const statusButtons = document.querySelectorAll('.status-filters button[data-status]');
  const onlyClubBtn = document.getElementById('only-club-btn');

  roundSelect?.addEventListener('change', () => {
    state.round = roundSelect.value;
    state.page = 0;
    fetchAndRenderMatches();
  });

  statusButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusButtons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      state.status = btn.dataset.status;
      state.page = 0;
      fetchAndRenderMatches();
    });
  });

  onlyClubBtn?.addEventListener('click', () => {
    state.onlyClub = !state.onlyClub;
    onlyClubBtn.setAttribute('aria-pressed', String(state.onlyClub));
    onlyClubBtn.classList.toggle('btn-primary', state.onlyClub);
    onlyClubBtn.classList.toggle('btn-outline-secondary', !state.onlyClub);
    state.page = 0;
    fetchAndRenderMatches();
  });
}

function normalizeMvpEntries(mvpVotes) {
  if (!mvpVotes) return [];

  const playersById = new Map(state.players.map((p) => [String(p.id), p]));

  if (Array.isArray(mvpVotes)) {
    return mvpVotes
      .map((entry) => {
        if (typeof entry === 'string') return { label: entry, votes: 1 };
        const matched = entry.playerId != null ? playersById.get(String(entry.playerId)) : null;
        const label =
          entry.playerName ||
          entry.fullName ||
          entry.name ||
          (matched ? `#${matched.dorsal} ${matched.fullName}` : `Jugador #${entry.playerId}`);
        return { label, votes: Number(entry.votes ?? entry.count ?? 0) };
      })
      .sort((a, b) => b.votes - a.votes);
  }

  if (typeof mvpVotes === 'object') {
    return Object.entries(mvpVotes)
      .map(([key, votes]) => {
        const matched = playersById.get(String(key));
        const label = matched ? `#${matched.dorsal} ${matched.fullName}` : key;
        return { label, votes: Number(votes ?? 0) };
      })
      .sort((a, b) => b.votes - a.votes);
  }

  return [];
}

async function renderMatchDetailBody(match) {
  const formattedTime = match.time ? match.time.slice(0, 5) : '';

  document.getElementById('matchModalRound').textContent = `Jornada ${match.round}`;
  document.getElementById('matchModalTitle').textContent = `${match.homeTeam} vs ${match.awayTeam}`;

  const scorersHtml =
    match.scorers && match.scorers.length > 0
      ? `<ul class="list-unstyled mb-0 mt-2 d-flex flex-column gap-1">
           ${match.scorers.map((s) => `<li class="small">⚽ ${escapeHtml(s)}</li>`).join('')}
         </ul>`
      : '<p class="small text-muted mb-0 mt-2">Sin goleadores registrados para este encuentro.</p>';

  const mvpEntries = normalizeMvpEntries(match.mvpVotes);
  const mvpListHtml =
    mvpEntries.length > 0
      ? `<ul class="list-unstyled mb-3 mt-2 d-flex flex-column gap-2">
           ${mvpEntries
             .map(
               (item, idx) => `
               <li class="mvp-vote-item d-flex justify-content-between align-items-center small">
                 <span>
                   <strong class="${idx === 0 ? 'text-primary' : 'text-muted'} me-2">${idx === 0 ? '★' : `${idx + 1}.`}</strong>
                   ${escapeHtml(item.label)}
                 </span>
                 <span class="badge ${idx === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${item.votes} ${item.votes === 1 ? 'voto' : 'votos'}</span>
               </li>
             `
             )
             .join('')}
         </ul>`
      : '<p class="small text-muted mb-3 mt-2">Todavía no hay votos MVP registrados.</p>';

  if (state.players.length === 0) {
    try {
      const playersPage = await getPlayers({ page: 0, size: 50 });
      state.players = playersPage?.content || [];
    } catch {
      state.players = [];
    }
  }

  const playerOptions = state.players
    .map((p) => `<option value="${p.id}">#${p.dorsal} ${escapeHtml(p.fullName)}</option>`)
    .join('');

  const voteFormHtml =
    match.played && playerOptions
      ? `
        <form id="mvp-vote-form" class="d-flex gap-2 align-items-center">
          <select class="form-select form-select-sm ig-form-select" id="mvp-player-select" required aria-label="Seleccionar jugador MVP">
            <option value="" disabled selected>Elige jugador para MVP...</option>
            ${playerOptions}
          </select>
          <button type="submit" class="btn btn-primary btn-sm text-nowrap">Votar MVP</button>
        </form>
      `
      : '';

  const bodyEl = document.getElementById('matchModalBody');
  bodyEl.innerHTML = `
    <div class="text-center mb-4">
      <div class="d-flex justify-content-center align-items-center gap-3 fs-5 fw-bold">
        <span>${escapeHtml(match.homeTeam)}</span>
        <span class="score-pill is-played fs-4">${match.homeScore} - ${match.awayScore}</span>
        <span>${escapeHtml(match.awayTeam)}</span>
      </div>
      <small class="text-muted d-block mt-2">${escapeHtml(match.date)} · ${escapeHtml(formattedTime)} · ${escapeHtml(match.venue)}</small>
    </div>

    <div class="border-top border-secondary border-opacity-25 pt-3 mb-4">
      <h3 class="h6 fw-bold text-uppercase text-muted mb-0">Goleadores de Inter Galaxia FS</h3>
      ${scorersHtml}
    </div>

    <div class="border-top border-secondary border-opacity-25 pt-3">
      <h3 class="h6 fw-bold text-uppercase text-muted mb-0">MVP del Partido</h3>
      ${mvpListHtml}
      ${voteFormHtml}
    </div>
  `;

  const voteForm = document.getElementById('mvp-vote-form');
  voteForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const playerId = Number(document.getElementById('mvp-player-select').value);
    if (!playerId) return;

    try {
      await voteMatchMvp(match.id, playerId);
      const updated = await getMatchById(match.id);
      state.selectedMatch = updated;
      await renderMatchDetailBody(updated);
      showToast('Voto MVP registrado');
    } catch (error) {
      showToast(error.message || 'No se pudo registrar el voto MVP', 'danger');
    }
  });
}

async function openMatchDetail(matchId) {
  const modalEl = document.getElementById('matchModal');
  if (!modalEl) return;

  try {
    const match = await getMatchById(matchId);
    state.selectedMatch = match;
    await renderMatchDetailBody(match);
    window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
  } catch (error) {
    console.error('Error cargando detalle del partido:', error);
    showToast(error.message || 'No se pudo cargar el detalle del partido', 'danger');
  }
}

function setupMatchModal() {
  const modalEl = document.getElementById('matchModal');
  const editResultBtn = document.getElementById('modal-edit-result-btn');

  editResultBtn?.addEventListener('click', () => {
    if (!state.selectedMatch) return;
    window.bootstrap?.Modal.getInstance(modalEl)?.hide();
    openResultModal(state.selectedMatch);
  });
}

function openMatchForm(match = null) {
  const modalEl = document.getElementById('matchFormModal');
  const form = document.getElementById('match-form');
  if (!modalEl || !form) return;

  form.reset();

  const titleEl = document.getElementById('matchFormModalTitle');
  const idInput = document.getElementById('match-form-id');

  if (match) {
    titleEl.textContent = `Editar partido · Jornada ${match.round}`;
    idInput.value = String(match.id);
    document.getElementById('match-round').value = match.round ?? '';
    document.getElementById('match-date').value = match.date ?? '';
    document.getElementById('match-time').value = match.time ? match.time.slice(0, 5) : '';
    document.getElementById('match-home').value = match.homeTeam ?? '';
    document.getElementById('match-away').value = match.awayTeam ?? '';
    document.getElementById('match-venue').value = match.venue ?? '';
  } else {
    titleEl.textContent = 'Nuevo partido';
    idInput.value = '';
    document.getElementById('match-home').value = CLUB_NAME;
    document.getElementById('match-venue').value = 'Pabellón Municipal';
  }

  window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupMatchFormModal() {
  const addBtn = document.getElementById('add-match-btn');
  const form = document.getElementById('match-form');
  const modalEl = document.getElementById('matchFormModal');

  addBtn?.addEventListener('click', () => openMatchForm(null));

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = document.getElementById('match-form-id').value;
    const rawTime = document.getElementById('match-time').value;
    const formattedTime = rawTime.length === 5 ? `${rawTime}:00` : rawTime;

    const payload = {
      round: Number(document.getElementById('match-round').value),
      date: document.getElementById('match-date').value,
      time: formattedTime,
      homeTeam: document.getElementById('match-home').value.trim(),
      awayTeam: document.getElementById('match-away').value.trim(),
      venue: document.getElementById('match-venue').value.trim()
    };

    try {
      if (id) {
        await updateMatch(Number(id), payload);
        showToast('Partido actualizado correctamente');
      } else {
        await createMatch(payload);
        state.page = 0;
        showToast('Partido añadido al calendario');
      }

      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      await refreshRoundsAndMatches(false);
    } catch (error) {
      showToast(error.message || 'No se pudo guardar el partido', 'danger');
    }
  });
}

function openResultModal(match) {
  if (!match) return;
  const modalEl = document.getElementById('matchResultModal');
  const form = document.getElementById('match-result-form');
  if (!modalEl || !form) return;

  form.reset();
  document.getElementById('match-result-id').value = String(match.id);
  document.getElementById('match-result-teams').textContent = `Jornada ${match.round} · ${match.homeTeam} vs ${match.awayTeam}`;
  document.getElementById('match-home-score-label').textContent = `Goles ${match.homeTeam}`;
  document.getElementById('match-away-score-label').textContent = `Goles ${match.awayTeam}`;
  document.getElementById('match-home-score').value = match.played ? match.homeScore : 0;
  document.getElementById('match-away-score').value = match.played ? match.awayScore : 0;
  document.getElementById('match-scorers').value = Array.isArray(match.scorers) ? match.scorers.join('\n') : '';

  window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupMatchResultModal() {
  const form = document.getElementById('match-result-form');
  const modalEl = document.getElementById('matchResultModal');

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = Number(document.getElementById('match-result-id').value);
    const rawScorers = document.getElementById('match-scorers').value;
    const scorers = rawScorers
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      homeScore: Number(document.getElementById('match-home-score').value),
      awayScore: Number(document.getElementById('match-away-score').value),
      scorers
    };

    try {
      await recordMatchResult(id, payload);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      showToast('Resultado del partido guardado');
      await fetchAndRenderMatches();
    } catch (error) {
      showToast(error.message || 'No se pudo guardar el resultado', 'danger');
    }
  });
}

function openDeleteMatchModal(match) {
  if (!match) return;
  state.matchToDelete = match;
  const modalEl = document.getElementById('deleteMatchModal');
  const labelEl = document.getElementById('delete-match-label');
  if (labelEl) {
    labelEl.textContent = `Jornada ${match.round}: ${match.homeTeam} vs ${match.awayTeam}`;
  }
  if (modalEl) window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupDeleteMatchModal() {
  const confirmBtn = document.getElementById('confirm-delete-match-btn');
  const modalEl = document.getElementById('deleteMatchModal');

  confirmBtn?.addEventListener('click', async () => {
    if (!state.matchToDelete) return;

    try {
      await deleteMatch(state.matchToDelete.id);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      showToast('Partido eliminado del calendario');

      if (state.matchesById.size <= 1 && state.page > 0) {
        state.page -= 1;
      }

      state.matchToDelete = null;
      await refreshRoundsAndMatches(false);
    } catch (error) {
      showToast(error.message || 'No se pudo eliminar el partido', 'danger');
    }
  });
}

document.addEventListener('DOMContentLoaded', initCalendario);
