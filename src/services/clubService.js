import { apiRequest } from './apiClient.js';

export function getClubSummary() {
  return apiRequest('/club/resumen');
}
