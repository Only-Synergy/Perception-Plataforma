/*
 * presence.js
 * Registro en memoria de los jugadores conectados por sesion.
 * Map { sessionCode -> Map { sessionPlayerId -> socketId } }
 * Modulo aparte para que sessionSocket.js y gameSocket.js lo compartan sin
 * importarse en circulo (gameSocket lo usa para cerrar cartas solo con
 * los jugadores online del color).
 */

const activePlayers = new Map()

export function addActivePlayer(code, sessionPlayerId, socketId) {
  if (!activePlayers.has(code)) activePlayers.set(code, new Map())
  activePlayers.get(code).set(sessionPlayerId, socketId)
}

// Con socketId solo borra si es el socket registrado (una pestana vieja que
// se cierra no deja offline al jugador que sigue conectado en otra).
// Devuelve true si el jugador quedo offline.
export function removeActivePlayer(code, sessionPlayerId, socketId) {
  const players = activePlayers.get(code)
  if (!players?.has(sessionPlayerId)) return false
  if (socketId && players.get(sessionPlayerId) !== socketId) return false
  players.delete(sessionPlayerId)
  return true
}

export function isPlayerOnline(code, sessionPlayerId) {
  return activePlayers.get(code)?.has(sessionPlayerId) ?? false
}
