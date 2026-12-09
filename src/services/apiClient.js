export const API_ORIGIN = 'http://localhost:8080';
const BASE_URL = `${API_ORIGIN}/api`;

/**
 * Cliente HTTP genérico para comunicarse con la API de Spring Boot.
 */
export async function apiRequest(endpoint, options = {}) {
  const { headers = {}, ...rest } = options;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    ...rest
  });

  if (!response.ok) {
    let message = `Error ${response.status} al llamar a ${endpoint}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // Sin cuerpo JSON en el error
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
