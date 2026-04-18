/*
 * sessionSocket.js
 * Gestiona la comunicacion en tiempo real del lobby de sesiones.
 * Autenticacion via JWT en el handshake — conexiones sin token valido son rechazadas.
 * Cada sesion tiene su propia room identificada por el codigo de sesion.
 *
 * Eventos entrantes (cliente -> servidor):
 *   lobby:join     — unirse a la room de una sesion especifica
 *   lobby:leave    — salir del lobby voluntariamente
 *   session:start  — el moderador inicia la partida
 *   cycle:set      — el moderador cambia el ciclo economico
 *
 * Eventos salientes (servidor -> cliente):
 *   lobby:state    — estado completo al conectarse (lista de jugadores actual)
 *   player:joined  — nuevo jugador se unio a la sesion
 *   player:left    — jugador se desconecto o salio
 *   session:started — la partida inicio, redirigir al tablero
 *   cycle:updated  — el moderador cambio el ciclo economico
 *   session:error  — error de sesion (codigo invalido, permisos insuficientes, etc.)
 */

import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

export const registerSessionSocket = (io) => {
  // Middleware de autenticacion en el handshake
  // Seguridad: rechaza conexiones sin JWT valido antes de permitir cualquier evento
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) {
      return next(new Error('Token requerido para conectarse'))
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.data.user = decoded
      next()
    } catch {
      next(new Error('Token invalido o expirado'))
    }
  })

  io.on('connection', (socket) => {
    // El usuario entra al lobby de una sesion especifica
    socket.on('lobby:join', async ({ code }) => {
      try {
        const upperCode = code.toUpperCase()
        socket.data.code = upperCode

        const sessionResult = await pool.query(
          `SELECT id, code, status FROM game_sessions WHERE code = $1`,
          [upperCode]
        )

        if (sessionResult.rows.length === 0) {
          socket.emit('session:error', { message: 'Sesion no encontrada' })
          return
        }

        const session = sessionResult.rows[0]
        socket.join(upperCode)

        // Obtener lista actual de jugadores
        const playersResult = await pool.query(
          `SELECT id, name, color FROM session_players WHERE session_id = $1 ORDER BY joined_at ASC`,
          [session.id]
        )

        // Enviar estado completo al recien conectado
        socket.emit('lobby:state', {
          session: { id: session.id, code: session.code, status: session.status },
          players: playersResult.rows
        })

        // Notificar al resto de la room solo si es un jugador nuevo
        const { user } = socket.data
        if (user.role === 'player') {
          socket.to(upperCode).emit('player:joined', {
            id: user.id,
            name: user.name,
            color: user.color
          })
        }
      } catch (err) {
        console.error('Error en lobby:join:', err)
        socket.emit('session:error', { message: 'Error al unirse al lobby' })
      }
    })

    // El moderador inicia la sesion — actualiza el estado y notifica a todos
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

        // Notificar a todos en la room — incluido el moderador
        io.to(code).emit('session:started', { code })
      } catch (err) {
        console.error('Error en session:start:', err)
        socket.emit('session:error', { message: 'Error al iniciar la sesion' })
      }
    })

    // El moderador establece el ciclo economico — persiste en DB y notifica a todos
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

    // El usuario sale del lobby voluntariamente
    socket.on('lobby:leave', () => {
      const { code, user } = socket.data
      if (!code || !user) return

      socket.leave(code)

      if (user.role === 'player') {
        socket.to(code).emit('player:left', { id: user.id, name: user.name })
      }
    })

    // Desconexion inesperada (cierre de pestana, perdida de red, etc.)
    socket.on('disconnect', () => {
      const { code, user } = socket.data
      if (code && user && user.role === 'player') {
        socket.to(code).emit('player:left', { id: user.id, name: user.name })
      }
    })
  })
}
