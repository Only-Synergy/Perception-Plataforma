/*
 * api.js
 * Capa de comunicacion con el backend.
 * Centraliza todas las llamadas HTTP para que los componentes
 * no dependan directamente de fetch ni conozcan la URL base.
 * El token JWT se adjunta automaticamente en cada request que lo requiera.
 */

const BASE_URL = 'http://localhost:3001/api'

// Obtiene el token guardado en localStorage
const getToken = () => localStorage.getItem('token')

// Funcion base para hacer requests al backend
const request = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  // Si hay token guardado, se adjunta al header de autorizacion
  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json()

  // Si el servidor responde con error, lo lanzamos para manejarlo en el componente
  if (!response.ok) {
    throw new Error(data.error || 'Error en el servidor')
  }

  return data
}

// Endpoints de autenticacion
export const authService = {
  // Login de moderador
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Unirse como jugador con codigo de sesion
  join: (code, name) =>
    request('/auth/join', {
      method: 'POST',
      body: JSON.stringify({ code, name }),
    }),
}

// Endpoints de sesiones
export const sessionService = {
  // Crear nueva sesion (moderador)
  create: () =>
    request('/sessions', { method: 'POST' }),

  // Obtener datos de una sesion por codigo
  getByCode: (code) =>
    request(`/sessions/${code}`),

  // Listar sesiones del moderador autenticado
  getMySessions: () =>
    request('/sessions/my-sessions'),

  // Iniciar una sesion en estado waiting
  start: (code) =>
    request(`/sessions/${code}/start`, { method: 'PATCH' }),
}