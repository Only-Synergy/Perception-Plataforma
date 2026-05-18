/*
 * sessionSocket.js
 * Gestiona la comunicacion en tiempo real del lobby y tablero de sesiones.
 * Autenticacion via JWT en el handshake — conexiones sin token valido son rechazadas.
 * Cada sesion tiene su propia room identificada por el codigo de sesion.
 *
 * Tracking de conexiones activas: Map { sessionCode -> Map { sessionPlayerId -> socketId } }
 * Garantiza que player:joined/left usen session_players.id (consistente con lobby:state).
 *
 * Eventos entrantes (cliente -> servidor):
 *   lobby:join     — unirse a la room de una sesion especifica
 *   lobby:leave    — salir del lobby voluntariamente
 *   session:start  — el moderador inicia la partida
 *   cycle:set      — el moderador cambia el ciclo economico
 *
 * Eventos salientes (servidor -> cliente):
 *   lobby:state    — estado completo al conectarse (lista de jugadores con estado online)
 *   player:joined  — nuevo jugador se unio a la sesion
 *   player:left    — jugador se desconecto o salio
 *   session:started — la partida inicio, redirigir al tablero
 *   cycle:updated  — el moderador cambio el ciclo economico
 *   session:error  — error de sesion
 */

import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

// sessionCode -> Map<sessionPlayerId, socketId>
const activePlayers = new Map()

function addActivePlayer(code, sessionPlayerId, socketId) {
  if (!activePlayers.has(code)) activePlayers.set(code, new Map())
  activePlayers.get(code).set(sessionPlayerId, socketId)
}

function removeActivePlayer(code, sessionPlayerId) {
  activePlayers.get(code)?.delete(sessionPlayerId)
}

function isPlayerOnline(code, sessionPlayerId) {
  return activePlayers.get(code)?.has(sessionPlayerId) ?? false
}

export const registerSessionSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Token requerido para conectarse'))

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.data.user = decoded
      next()
    } catch {
      next(new Error('Token invalido o expirado'))
    }
  })

  io.on('connection', (socket) => {

    socket.on('lobby:join', async ({ code }) => {
      try {
        const upperCode = code.toUpperCase()
        socket.data.code = upperCode

        const sessionResult = await pool.query(
          `SELECT id, code, status, economic_cycle, economic_level FROM game_sessions WHERE code = $1`,
          [upperCode]
        )

        if (sessionResult.rows.length === 0) {
          socket.emit('session:error', { message: 'Sesion no encontrada' })
          return
        }

        const session = sessionResult.rows[0]
        socket.join(upperCode)

        const { user } = socket.data

        // Para jugadores: buscar su session_player y registrar conexion activa
        if (user.role === 'player') {
          const spResult = await pool.query(
            `SELECT id, name, color FROM session_players
             WHERE session_id = $1 AND player_id = $2`,
            [session.id, user.id]
          )

          if (spResult.rows.length > 0) {
            const sp = spResult.rows[0]
            socket.data.sessionPlayerId = sp.id
            socket.data.playerName      = sp.name
            socket.data.playerColor     = sp.color

            const wasOnline = isPlayerOnline(upperCode, sp.id)
            addActivePlayer(upperCode, sp.id, socket.id)

            // Notificar solo si es una reconexion real (no ya estaba conectado)
            if (!wasOnline) {
              socket.to(upperCode).emit('player:joined', {
                id:     sp.id,
                name:   sp.name,
                color:  sp.color,
                online: true,
              })
            }
          }
        }

        // Obtener lista de jugadores con estado online
        const playersResult = await pool.query(
          `SELECT id, name, color FROM session_players
           WHERE session_id = $1 ORDER BY joined_at ASC`,
          [session.id]
        )

        const players = playersResult.rows.map(p => ({
          ...p,
          online: isPlayerOnline(upperCode, p.id),
        }))

        socket.emit('lobby:state', {
          session: {
            id:             session.id,
            code:           session.code,
            status:         session.status,
            economic_cycle: session.economic_cycle,
            economic_level: session.economic_level,
          },
          players,
        })

      } catch (err) {
        console.error('Error en lobby:join:', err)
        socket.emit('session:error', { message: 'Error al unirse al lobby' })
      }
    })

    socket.on('session:start', async () => {
      const { user, code } = socket.data

      if (!user || user.role !== 'moderator') {
        socket.emit('session:error', { message: 'Sin permisos para iniciar la sesion' })
        return
      }
      if (!code) {
        socket.emit('session:error', { message: 'No estas en ninguna sesion' })
        return
      }

      try {
        const result = await pool.query(
          `UPDATE game_sessions SET status = 'active', updated_at = NOW()
           WHERE code = $1 AND status = 'waiting' RETURNING id`,
          [code]
        )

        if (result.rows.length === 0) {
          socket.emit('session:error', { message: 'La sesion no existe o ya fue iniciada' })
          return
        }

        io.to(code).emit('session:started', { code })
      } catch (err) {
        console.error('Error en session:start:', err)
        socket.emit('session:error', { message: 'Error al iniciar la sesion' })
      }
    })

    socket.on('cycle:set', async ({ cycle }) => {
      const { user, code } = socket.data

      if (!user || user.role !== 'moderator' || !code) return
      if (!['positive', 'negative'].includes(cycle)) return

      try {
        await pool.query(
          `UPDATE game_sessions SET economic_cycle = $1, updated_at = NOW()
           WHERE code = $2 AND status = 'waiting'`,
          [cycle, code]
        )
      } catch (err) {
        console.error('Error guardando ciclo economico:', err)
      }

      io.to(code).emit('cycle:updated', { cycle })
    })

    socket.on('lobby:leave', () => {
      const { code, user, sessionPlayerId, playerName } = socket.data
      if (!code || !user) return

      socket.leave(code)

      if (user.role === 'player' && sessionPlayerId) {
        removeActivePlayer(code, sessionPlayerId)
        socket.to(code).emit('player:left', { id: sessionPlayerId, name: playerName })
      }
    })

    socket.on('disconnect', () => {
      const { code, user, sessionPlayerId, playerName } = socket.data
      if (code && user && user.role === 'player' && sessionPlayerId) {
        removeActivePlayer(code, sessionPlayerId)
        socket.to(code).emit('player:left', { id: sessionPlayerId, name: playerName })
      }
    })
  })
}
