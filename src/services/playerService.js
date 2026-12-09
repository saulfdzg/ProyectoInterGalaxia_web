import { apiRequest } from './apiClient.js';

export function getPlayers({ page = 0, size = 8, posicion = '' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size)
  });
  if (posicion && posicion !== 'all') {
    params.set('posicion', posicion);
  }
  return apiRequest(`/jugadores?${params.toString()}`);
}

export function getPlayerById(id) {
  return apiRequest(`/jugadores/${id}`);
}

export function getPlayerRankings() {
  return apiRequest('/jugadores/rankings');
}

export function createPlayer(player) {
  return apiRequest('/jugadores', {
    method: 'POST',
    body: JSON.stringify(player)
  });
}

export function updatePlayer(id, player) {
  return apiRequest(`/jugadores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(player)
  });
}

export function addPlayerStats(id, stats) {
  return apiRequest(`/jugadores/${id}/estadisticas`, {
    method: 'PATCH',
    body: JSON.stringify(stats)
  });
}

export function deletePlayer(id) {
  return apiRequest(`/jugadores/${id}`, {
    method: 'DELETE'
  });
}
