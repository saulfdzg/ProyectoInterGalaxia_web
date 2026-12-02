// Datos de ejemplo del calendario de liga (listos para conectar a la API)
const CLUB_NAME = 'Inter Galaxia FS';

const matches = [
  // Jornada 1 (Jugada)
  { id: 1, round: 1, date: '03/10/2026', time: '18:00', venue: 'Pabellón Municipal', home: 'Inter Galaxia FS', away: 'Unión Sur FS', played: true, homeScore: 8, awayScore: 2, scorers: ['Álex Romero (3)', 'Mateo Silva (2)', 'Dani Ortega (2)', 'Lucas Torres'] },
  { id: 2, round: 1, date: '03/10/2026', time: '19:30', venue: 'Pabellón Norte', home: 'Atlético Sala', away: 'Estrella Roja', played: true, homeScore: 9, awayScore: 2, scorers: [] },
  { id: 3, round: 1, date: '04/10/2026', time: '11:00', venue: 'Polideportivo Centro', home: 'Rayo Futsal', away: 'Sporting Centro', played: true, homeScore: 5, awayScore: 3, scorers: [] },
  { id: 4, round: 1, date: '04/10/2026', time: '12:30', venue: 'Pabellón Municipal', home: 'Deportivo Norte', away: 'Real Pabellón', played: true, homeScore: 6, awayScore: 1, scorers: [] },

  // Jornada 2 (Jugada)
  { id: 5, round: 2, date: '10/10/2026', time: '18:30', venue: 'Pabellón Municipal', home: 'Inter Galaxia FS', away: 'Real Pabellón', played: true, homeScore: 11, awayScore: 3, scorers: ['Álex Romero (4)', 'Mateo Silva (2)', 'Dani Ortega (2)', 'Lucas Torres (2)', 'Hugo Navarro'] },
  { id: 6, round: 2, date: '10/10/2026', time: '20:00', venue: 'Pabellón Sur', home: 'Unión Sur FS', away: 'Deportivo Norte', played: true, homeScore: 4, awayScore: 4, scorers: [] },
  { id: 7, round: 2, date: '11/10/2026', time: '11:30', venue: 'Polideportivo Centro', home: 'Sporting Centro', away: 'Atlético Sala', played: true, homeScore: 2, awayScore: 7, scorers: [] },
  { id: 8, round: 2, date: '11/10/2026', time: '13:00', venue: 'Pabellón Este', home: 'Estrella Roja', away: 'Rayo Futsal', played: true, homeScore: 2, awayScore: 6, scorers: [] },

  // Jornada 3 (Jugada)
  { id: 9, round: 3, date: '17/10/2026', time: '17:30', venue: 'Pabellón Norte', home: 'Deportivo Norte', away: 'Inter Galaxia FS', played: true, homeScore: 4, awayScore: 6, scorers: ['Álex Romero (2)', 'Lucas Torres', 'Dani Ortega', 'Hugo Navarro', 'Javi Ruiz'] },
  { id: 10, round: 3, date: '17/10/2026', time: '19:00', venue: 'Pabellón Sur', home: 'Real Pabellón', away: 'Estrella Roja', played: true, homeScore: 3, awayScore: 3, scorers: [] },
  { id: 11, round: 3, date: '18/10/2026', time: '10:30', venue: 'Pabellón Municipal', home: 'Atlético Sala', away: 'Rayo Futsal', played: true, homeScore: 6, awayScore: 4, scorers: [] },
  { id: 12, round: 3, date: '18/10/2026', time: '12:00', venue: 'Polideportivo Centro', home: 'Sporting Centro', away: 'Unión Sur FS', played: true, homeScore: 5, awayScore: 2, scorers: [] },

  // Jornada 4 (Jugada)
  { id: 13, round: 4, date: '24/10/2026', time: '18:30', venue: 'Pabellón Municipal', home: 'Inter Galaxia FS', away: 'Rayo Futsal', played: true, homeScore: 5, awayScore: 3, scorers: ['Mateo Silva (2)', 'Álex Romero', 'Javi Ruiz', 'Lucas Torres'] },
  { id: 14, round: 4, date: '24/10/2026', time: '20:00', venue: 'Pabellón Norte', home: 'Deportivo Norte', away: 'Sporting Centro', played: true, homeScore: 4, awayScore: 2, scorers: [] },
  { id: 15, round: 4, date: '25/10/2026', time: '11:00', venue: 'Pabellón Este', home: 'Estrella Roja', away: 'Unión Sur FS', played: true, homeScore: 3, awayScore: 4, scorers: [] },
  { id: 16, round: 4, date: '25/10/2026', time: '12:30', venue: 'Pabellón Sur', home: 'Real Pabellón', away: 'Atlético Sala', played: true, homeScore: 1, awayScore: 10, scorers: [] },

  // Jornada 5 (Próxima)
  { id: 17, round: 5, date: '05/12/2026', time: '18:30', venue: 'Pabellón Municipal', home: 'Inter Galaxia FS', away: 'Atlético Sala', played: false },
  { id: 18, round: 5, date: '05/12/2026', time: '20:00', venue: 'Polideportivo Centro', home: 'Rayo Futsal', away: 'Deportivo Norte', played: false },
  { id: 19, round: 5, date: '06/12/2026', time: '11:00', venue: 'Pabellón Sur', home: 'Unión Sur FS', away: 'Real Pabellón', played: false },
  { id: 20, round: 5, date: '06/12/2026', time: '12:30', venue: 'Polideportivo Centro', home: 'Sporting Centro', away: 'Estrella Roja', played: false },

  // Jornada 6 (Próxima)
  { id: 21, round: 6, date: '12/12/2026', time: '18:00', venue: 'Polideportivo Centro', home: 'Sporting Centro', away: 'Inter Galaxia FS', played: false },
  { id: 22, round: 6, date: '12/12/2026', time: '19:30', venue: 'Pabellón Norte', home: 'Atlético Sala', away: 'Deportivo Norte', played: false },
  { id: 23, round: 6, date: '13/12/2026', time: '11:30', venue: 'Pabellón Sur', home: 'Rayo Futsal', away: 'Unión Sur FS', played: false },
  { id: 24, round: 6, date: '13/12/2026', time: '13:00', venue: 'Pabellón Este', home: 'Estrella Roja', away: 'Real Pabellón', played: false }
];

const state = {
  round: 'all',
  status: 'all',
  onlyClub: false
};

function initCalendario() {
  populateRoundOptions();
  renderMatches();
  setupFilters();
  setupMatchModal();
}

function populateRoundOptions() {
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

function getFilteredMatches() {
  return matches.filter((m) => {
    if (state.round !== 'all' && m.round !== Number(state.round)) return false;
    if (state.status === 'played' && !m.played) return false;
    if (state.status === 'upcoming' && m.played) return false;
    if (state.onlyClub && m.home !== CLUB_NAME && m.away !== CLUB_NAME) return false;
    return true;
  });
}

function renderMatches() {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  const filtered = getFilteredMatches();

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card round-card p-5 text-center text-muted">
        No hay partidos que coincidan con los filtros seleccionados.
      </div>
    `;
    return;
  }

  // Agrupar por jornada
  const grouped = filtered.reduce((acc, match) => {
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
  const isClubMatch = match.home === CLUB_NAME || match.away === CLUB_NAME;
  const homeClass = match.home === CLUB_NAME ? 'text-primary fw-bold' : 'fw-semibold';
  const awayClass = match.away === CLUB_NAME ? 'text-primary fw-bold' : 'fw-semibold';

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
            <span>${match.date} · ${match.time}</span>
          </div>
          <div class="text-truncate">
            <i data-lucide="map-pin" width="14" height="14" class="me-1"></i>${match.venue}
          </div>
        </div>

        <div class="col-md-7">
          <div class="d-flex align-items-center justify-content-center gap-3">
            <span class="flex-grow-1 text-end ${homeClass}">${match.home}</span>
            ${centerContent}
            <span class="flex-grow-1 text-start ${awayClass}">${match.away}</span>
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
      renderMatches();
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
      renderMatches();
    });
  });

  if (onlyClubBtn) {
    onlyClubBtn.addEventListener('click', () => {
      state.onlyClub = !state.onlyClub;
      onlyClubBtn.setAttribute('aria-pressed', String(state.onlyClub));
      onlyClubBtn.classList.toggle('btn-primary', state.onlyClub);
      onlyClubBtn.classList.toggle('btn-outline-secondary', !state.onlyClub);
      renderMatches();
    });
  }
}

function setupMatchModal() {
  const modalEl = document.getElementById('matchModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', (event) => {
    const trigger = event.relatedTarget;
    if (!trigger) return;

    const matchId = Number(trigger.dataset.matchId);
    const match = matches.find((m) => m.id === matchId);
    if (!match) return;

    document.getElementById('matchModalRound').textContent = `Jornada ${match.round}`;
    document.getElementById('matchModalTitle').textContent = `${match.home} vs ${match.away}`;

    const scorersHtml =
      match.scorers && match.scorers.length > 0
        ? `<ul class="list-unstyled mb-0 mt-2 d-flex flex-column gap-1">
             ${match.scorers.map((s) => `<li class="small">⚽ ${s}</li>`).join('')}
           </ul>`
        : '<p class="small text-muted mb-0 mt-2">Sin goleadores registrados para este encuentro.</p>';

    document.getElementById('matchModalBody').innerHTML = `
      <div class="text-center mb-4">
        <div class="d-flex justify-content-center align-items-center gap-3 fs-5 fw-bold">
          <span>${match.home}</span>
          <span class="score-pill is-played fs-4">${match.homeScore} - ${match.awayScore}</span>
          <span>${match.away}</span>
        </div>
        <small class="text-muted d-block mt-2">${match.date} · ${match.time} · ${match.venue}</small>
      </div>
      <div class="border-top border-secondary border-opacity-25 pt-3">
        <h3 class="h6 fw-bold text-uppercase text-muted mb-0">Goleadores de Inter Galaxia FS</h3>
        ${scorersHtml}
      </div>
    `;
  });
}

document.addEventListener('DOMContentLoaded', initCalendario);
