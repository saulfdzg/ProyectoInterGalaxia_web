import { getMatchById, getMatches } from '../../services/matchService.js';

const CLUB_NAME = 'Inter Galaxia FS';

const state = {
  round: 'all',
  status: 'all',
  onlyClub: false
};

async function initCalendario() {
  setupFilters();
  setupMatchModal();

  try {
    const allMatchesPage = await getMatches({ page: 0, size: 100 });
    populateRoundOptions(allMatchesPage.content);
    renderMatches(allMatchesPage.content);
  } catch (error) {
    console.error('Error cargando calendario:', error);
  }
}

function populateRoundOptions(matches) {
  const select = document.getElementById('round-filter');
  if (!select) return;

  const rounds = [...new Set(matches.map((m) => m.round))];
  rounds.forEach((r) => {
    const option = document.createElement('option');
    option.value = String(r);
    option.textContent = `Jornada ${r}`;
    select.appendChild(option);
  });
}

async function fetchAndRenderMatches() {
  try {
    const pageData = await getMatches({
      page: 0,
      size: 100,
      jornada: state.round,
      estado: state.status,
      soloClub: state.onlyClub
    });
    renderMatches(pageData.content);
  } catch (error) {
    console.error('Error filtrando partidos:', error);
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

  const actionContent = match.played
    ? `<button type="button" class="btn btn-outline-light btn-sm" data-bs-toggle="modal" data-bs-target="#matchModal" data-match-id="${match.id}">
         Ver datos
       </button>`
    : `<span class="badge text-bg-dark border border-secondary border-opacity-25">Pendiente</span>`;

  return `
    <div class="match-row ${isClubMatch ? 'match-club-highlight' : ''}">
      <div class="row align-items-center g-2 text-center text-md-start">
        <div class="col-md-3 small text-muted">
          <div class="d-inline-flex align-items-center gap-1 me-2">
            <i data-lucide="clock" width="14" height="14"></i>
            <span>${match.date} · ${formattedTime}</span>
          </div>
          <div class="text-truncate">
            <i data-lucide="map-pin" width="14" height="14" class="me-1"></i>${match.venue}
          </div>
        </div>

        <div class="col-md-7">
          <div class="d-flex align-items-center justify-content-center gap-3">
            <span class="flex-grow-1 text-end ${homeClass}">${match.homeTeam}</span>
            ${centerContent}
            <span class="flex-grow-1 text-start ${awayClass}">${match.awayTeam}</span>
          </div>
        </div>

        <div class="col-md-2 text-md-end">
          ${actionContent}
        </div>
      </div>
    </div>
  `;
}

function setupFilters() {
  const roundSelect = document.getElementById('round-filter');
  const statusButtons = document.querySelectorAll('.status-filters button[data-status]');
  const onlyClubBtn = document.getElementById('only-club-btn');

  if (roundSelect) {
    roundSelect.addEventListener('change', () => {
      state.round = roundSelect.value;
      fetchAndRenderMatches();
    });
  }

  statusButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusButtons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      state.status = btn.dataset.status;
      fetchAndRenderMatches();
    });
  });

  if (onlyClubBtn) {
    onlyClubBtn.addEventListener('click', () => {
      state.onlyClub = !state.onlyClub;
      onlyClubBtn.setAttribute('aria-pressed', String(state.onlyClub));
      onlyClubBtn.classList.toggle('btn-primary', state.onlyClub);
      onlyClubBtn.classList.toggle('btn-outline-secondary', !state.onlyClub);
      fetchAndRenderMatches();
    });
  }
}

function setupMatchModal() {
  const modalEl = document.getElementById('matchModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', async (event) => {
    const trigger = event.relatedTarget;
    if (!trigger) return;

    const matchId = Number(trigger.dataset.matchId);
    try {
      const match = await getMatchById(matchId);
      const formattedTime = match.time ? match.time.slice(0, 5) : '';

      document.getElementById('matchModalRound').textContent = `Jornada ${match.round}`;
      document.getElementById('matchModalTitle').textContent = `${match.homeTeam} vs ${match.awayTeam}`;

      const scorersHtml =
        match.scorers && match.scorers.length > 0
          ? `<ul class="list-unstyled mb-0 mt-2 d-flex flex-column gap-1">
               ${match.scorers.map((s) => `<li class="small">⚽ ${s}</li>`).join('')}
             </ul>`
          : '<p class="small text-muted mb-0 mt-2">Sin goleadores registrados para este encuentro.</p>';

      document.getElementById('matchModalBody').innerHTML = `
        <div class="text-center mb-4">
          <div class="d-flex justify-content-center align-items-center gap-3 fs-5 fw-bold">
            <span>${match.homeTeam}</span>
            <span class="score-pill is-played fs-4">${match.homeScore} - ${match.awayScore}</span>
            <span>${match.awayTeam}</span>
          </div>
          <small class="text-muted d-block mt-2">${match.date} · ${formattedTime} · ${match.venue}</small>
        </div>
        <div class="border-top border-secondary border-opacity-25 pt-3">
          <h3 class="h6 fw-bold text-uppercase text-muted mb-0">Goleadores de Inter Galaxia FS</h3>
          ${scorersHtml}
        </div>
      `;
    } catch (error) {
      console.error('Error cargando detalle del partido:', error);
    }
  });
}

document.addEventListener('DOMContentLoaded', initCalendario);
