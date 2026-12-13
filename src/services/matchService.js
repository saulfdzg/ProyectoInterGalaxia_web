import { apiRequest } from './apiClient.js';

export function getMatches({ page = 0, size = 8, jornada = '', estado = '', soloClub = false } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
    soloClub: String(soloClub)
  });
  if (jornada && jornada !== 'all') {
    params.set('jornada', String(jornada));
  }
  if (estado && estado !== 'all') {
    params.set('estado', estado);
  }
  return apiRequest(`/partidos?${params.toString()}`);
}

export function getMatchById(id) {
  return apiRequest(`/partidos/${id}`);
}

export function createMatch(match) {
  return apiRequest('/partidos', {
    method: 'POST',
    body: JSON.stringify(match)
  });
}

export function updateMatch(id, match) {
  return apiRequest(`/partidos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(match)
  });
}

export function deleteMatch(id) {
  return apiRequest(`/partidos/${id}`, {
    method: 'DELETE'
  });
}

export function recordMatchResult(id, result) {
  return apiRequest(`/partidos/${id}/resultado`, {
    method: 'PATCH',
    body: JSON.stringify(result)
  });
}

export function voteMatchMvp(id, playerId) {
  return apiRequest(`/partidos/${id}/mvp`, {
    method: 'POST',
    body: JSON.stringify({ playerId })
  });
}
