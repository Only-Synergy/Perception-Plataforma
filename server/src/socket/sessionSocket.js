/*
 * sessionSocket.js
 * Gestiona la comunicacion en tiempo real del lobby y tablero de sesiones.
 * Autenticacion via JWT en el handshake — conexiones sin token valido son rechazadas.
 * Cada sesion tiene su propia room identificada por el codigo de sesion.
 *
 * Tracking de conexiones activas: Map { sessionCode -> Map { sessionPlayerId -> socketId } }
 *
 * Eventos entrantes:
 *   lobby:join     — unirse a la room (lobby o tablero)
 *   lobby:leave    — salir voluntariamente
 *   session:start  — moderador inicia la partida
 *   cycle:set      — moderador cambia el ciclo (solo en espera)
 *
 * Eventos salientes:
 *   lobby:state     — estado completo al conectarse
 *   player:joined   — nuevo jugador
 *   player:left     — jugador desconectado
 *   session:started — partida iniciada
 *   cycle:updated   — ciclo actualizado
 *   game:turn:start — turno actual al reconectar a una sesion activa
 *   session:error   — error de sesion
 */

import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
import { gameStates, getCurrentColor, startGame } from './gameSocket.js'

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

// Query de jugadores con estado financiero (para sesiones activas)
const PLAYERS_WITH_FINANCIALS = `
  SELECT sp.id, sp.name, sp.color, sp.position,
         COALESCE(fs.savings, 0)              AS savings,
         COALESCE(fs.real_estate_income, 0)   AS real_estate_income,
         COALESCE(fs.business_income, 0)      AS business_income,
         COALESCE(fs.professional_income, 0)  AS professional_income,
         COALESCE(fs.dividend_income, 0)      AS dividend_income,
         COALESCE(fs.salary_tax, 0)           AS salary_tax,
         COALESCE(fs.rent, 0)                 AS rent,
         COALESCE(fs.food, 0)                 AS food,
         COALESCE(fs.transport, 0)            AS transport,
         COALESCE(fs.clothing, 0)             AS clothing,
         COALESCE(fs.mortgage, 0)             AS mortgage,
         COALESCE(fs.credit_cards, 0)         AS credit_cards,
         COALESCE(fs.car_payment, 0)          AS car_payment,
         COALESCE(fs.personal_loan, 0)        AS personal_loan,
         (COALESCE(fs.real_estate_income, 0) + COALESCE(fs.business_income, 0) +
          COALESCE(fs.professional_income, 0) + COALESCE(fs.dividend_income, 0))
                                              AS total_rent_income,
         (COALESCE(fs.salary_tax, 0) + COALESCE(fs.rent, 0) +
          COALESCE(fs.food, 0) + COALESCE(fs.transport, 0) +
          COALESCE(fs.clothing, 0) + COALESCE(fs.mortgage, 0) +
          COALESCE(fs.credit_cards, 0) + COALESCE(fs.car_payment, 0) +
          COALESCE(fs.personal_loan, 0))      AS total_expenses
  FROM session_players sp
  LEFT JOIN financial_statements fs ON fs.session_player_id = sp.id
  WHERE sp.session_id = $1
  ORDER BY sp.joined_at ASC
`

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

    // Room personal para financial:update — independiente de lobby:join,
    // asi la ventana de estado financiero (que no conoce el codigo de sesion)
    // tambien recibe sus actualizaciones en tiempo real.
    const { user } = socket.data
    if (user?.role === 'player' && user.sessionPlayerId) {
      socket.join(`player:${user.sessionPlayerId}`)
    }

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

        // Para jugadores: registrar conexion activa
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
            // Room personal para emitir financial:update a este jugador especificamente
            socket.join(`player:${sp.id}`)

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

        // Lista de jugadores — incluye financials si la sesion esta activa
        const playersResult = await pool.query(
          session.status === 'active'
            ? PLAYERS_WITH_FINANCIALS
            : `SELECT id, name, color, position FROM session_players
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

        // Si la sesion esta activa, enviar estado del turno actual para reconexion
        const gameState = gameStates.get(upperCode)
        if (gameState && session.status === 'active') {
          socket.emit('game:turn:start', {
            color:    getCurrentColor(gameState),
            deadline: gameState.status === 'active' ? gameState.deadline : null,
            paused:   gameState.status === 'paused',
          })
        }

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

        // Inicializar estado del juego con los colores presentes
        const colorsResult = await pool.query(
          `SELECT DISTINCT color FROM session_players WHERE session_id = $1`,
          [result.rows[0].id]
        )
        const colors = colorsResult.rows.map(r => r.color)
        startGame(io, code, colors)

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
