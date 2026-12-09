import { apiRequest } from './apiClient.js';

export function getStandings(search = '') {
  const params = new URLSearchParams();
  if (search && search.trim()) {
    params.set('search', search.trim());
  }
  const query = params.toString();
  return apiRequest(`/clasificacion${query ? `?${query}` : ''}`);
}
