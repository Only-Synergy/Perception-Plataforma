/*
 * api.js
 * Capa de comunicacion con el backend.
 * Centraliza todas las llamadas HTTP para que los componentes
 * no dependan directamente de fetch ni conozcan la URL base.
 * El token JWT se adjunta automaticamente en cada request que lo requiera.
 */

export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const getToken = () => sessionStorage.getItem('token')

const request = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json()

  if (!response.ok) {
    // Mensajes exactos que emite verifyToken (auth.js) cuando el JWT falta o ya no es
    // valido — distinto de un 401 de credenciales incorrectas en login/registro.
    const sessionExpired = (response.status === 401 || response.status === 403)
      && (data.error === 'Token requerido' || data.error === 'Token inválido o expirado')

    if (sessionExpired) {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      window.location.href = '/login'
    }

    throw new Error(data.error || 'Error en el servidor')
  }

  return data
}

// Endpoints de autenticacion de moderadores
export const authService = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Requiere JWT de jugador en el header — el nombre viene de la cuenta
  join: (code) =>
    request('/auth/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
}

// Endpoints de cuentas de jugadores
export const playerService = {
  register: (username, password) =>
    request('/players/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  login: (username, password) =>
    request('/players/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  // Perfil e historial del jugador autenticado
  getMe: () => request('/players/me'),
}

// Endpoints de sesiones
export const sessionService = {
  create: () =>
    request('/sessions', { method: 'POST' }),

  getByCode: (code) =>
    request(`/sessions/${code}`),

  getMySessions: () =>
    request('/sessions/my-sessions'),

  update: (code, fields) =>
    request(`/sessions/${code}`, {
      method: 'PATCH',
      body: JSON.stringify(fields),
    }),

  delete: (code) =>
    request(`/sessions/${code}`, { method: 'DELETE' }),

  start: (code) =>
    request(`/sessions/${code}/start`, { method: 'PATCH' }),
}

// Estado financiero de un jugador de sesion (lo usa el panel de cartas para
// listar sus propiedades al vender; la hoja standalone hace su propio fetch)
export const financialService = {
  get: (sessionPlayerId) =>
    request(`/financial-statements/${sessionPlayerId}`),
}
