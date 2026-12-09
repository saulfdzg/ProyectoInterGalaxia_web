import { apiRequest } from './apiClient.js';

export function getGallery({ page = 0, size = 6, tipo = '' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size)
  });
  if (tipo && tipo !== 'all') {
    params.set('tipo', tipo);
  }
  return apiRequest(`/galeria?${params.toString()}`);
}

export function createGalleryItem(item) {
  return apiRequest('/galeria', {
    method: 'POST',
    body: JSON.stringify(item)
  });
}

export function deleteGalleryItem(id) {
  return apiRequest(`/galeria/${id}`, {
    method: 'DELETE'
  });
}
