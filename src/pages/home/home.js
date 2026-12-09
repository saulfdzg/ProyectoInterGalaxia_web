import { getClubSummary } from '../../services/clubService.js';
import { getStandings } from '../../services/standingService.js';
import { getPlayerRankings } from '../../services/playerService.js';

async function initHome() {
  if (window.lucide) {
    lucide.createIcons();
  }

  try {
    const [summary, standings, rankings] = await Promise.all([
      getClubSummary(),
      getStandings(),
      getPlayerRankings()
    ]);

    renderClubSummary(summary);
    renderTopStandings(standings.slice(0, 4));
    renderTopLeaders(rankings);
  } catch (error) {
    console.error('Error cargando datos del Home:', error);
  }
}

function renderClubSummary(summary) {
  if (!summary) return;

  const posEl = document.getElementById('stat-position');
  const ptsEl = document.getElementById('stat-points');
  const goalsEl = document.getElementById('stat-goals');
  const winsEl = document.getElementById('stat-wins');

  if (posEl) posEl.textContent = `${summary.position}º`;
  if (ptsEl) ptsEl.textContent = summary.points;
  if (goalsEl) goalsEl.textContent = summary.goalsFor;
  if (winsEl) winsEl.textContent = summary.wins;

  if (summary.nextMatch) {
    const rival =
      summary.nextMatch.homeTeam === summary.clubName
        ? summary.nextMatch.awayTeam
        : summary.nextMatch.homeTeam;

    const jornada = document.getElementById('next-match-round');
    const awayEl = document.getElementById('next-match-away');
    const dateEl = document.getElementById('next-match-date');
    const venueEl = document.getElementById('next-match-venue');
    if (awayEl) awayEl.textContent = rival;
    if (dateEl) dateEl.textContent = `${summary.nextMatch.date} · ${summary.nextMatch.time.slice(0, 5)}`;
    if (venueEl) venueEl.textContent = summary.nextMatch.venue;
    if (jornada) jornada.textContent = `Jornada ${summary.nextMatch.round}`;
  }
}

function renderTopStandings(rows) {
  const tbody = document.getElementById('top-standings-body');
  if (!tbody) return;

  tbody.innerHTML = rows
    .map(
      (row) => `
      <tr class="${row.club ? 'ig-row-highlight' : ''}">
        <td class="fw-bold ${row.club ? 'text-primary' : ''}">${row.position}</td>
        <td class="${row.club ? 'fw-semibold' : ''}">${row.team}</td>
        <td class="text-center">${row.played}</td>
        <td class="text-end fw-bold ${row.club ? 'text-primary' : ''}">${row.points}</td>
      </tr>
    `
    )
    .join('');
}

function renderTopLeaders(rankings) {
  const scorersEl = document.getElementById('top-scorers-list');
  const assistsEl = document.getElementById('top-assists-list');

  if (scorersEl && rankings?.topScorers) {
    scorersEl.innerHTML = rankings.topScorers
      .slice(0, 3)
      .map(
        (p, i) => `
        <li class="leader-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.firstName}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.goals} goles</span>
        </li>
      `
      )
      .join('');
  }

  if (assistsEl && rankings?.topAssists) {
    assistsEl.innerHTML = rankings.topAssists
      .slice(0, 3)
      .map(
        (p, i) => `
        <li class="leader-item d-flex justify-content-between align-items-center">
          <span><strong class="${i === 0 ? 'text-primary' : 'text-muted'} me-2">${i + 1}.</strong>${p.firstName}</span>
          <span class="badge ${i === 0 ? 'text-bg-primary' : 'text-bg-secondary'}">${p.assists} asist.</span>
        </li>
      `
      )
      .join('');
  }
}

document.addEventListener('DOMContentLoaded', initHome);
