import { getApiBaseUrl } from './config';

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error('Nao foi possivel conectar ao backend. Confira a URL da API e o container do FastAPI.');
  }

  if (!response.ok) {
    let errorMessage = `Erro ${response.status} ao chamar o backend.`;

    try {
      const data = await response.json();

      if (typeof data.detail === 'string') {
        errorMessage = data.detail;
      } else if (Array.isArray(data.detail)) {
        errorMessage = data.detail.map((item) => item.msg).join(' | ');
      }
    } catch {
      errorMessage = `Nao foi possivel concluir a requisicao (${response.status}).`;
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function createUser(payload) {
  return request('/users/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function readUser(userId) {
  return request(`/users/${userId}`, {
    method: 'GET',
  });
}

export function updateUser(userId, payload) {
  return request(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteUser(userId) {
  return request(`/users/${userId}`, {
    method: 'DELETE',
  });
}

export function getRecentRooms(userId) {
  return request(`/rooms/recent/${userId}`, {
    method: 'GET',
  });
}

export function getAllRooms(userId) {
  return request(`/rooms/all/${userId}`, {
    method: 'GET',
  });
}

export function createRoom(userId, payload) {
  return request(`/rooms/${userId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateRoom(roomId, payload) {
  return request(`/rooms/${roomId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteRoom(roomId) {
  return request(`/rooms/${roomId}`, {
    method: 'DELETE',
  });
}
