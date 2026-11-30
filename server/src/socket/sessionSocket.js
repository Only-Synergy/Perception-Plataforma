/*
 * sessionSocket.js
 * Gestiona la comunicacion en tiempo real del lobby y tablero de sesiones.
 * Autenticacion via JWT en el handshake — conexiones sin token valido son rechazadas.
 * Cada sesion tiene su propia room identificada por el codigo de sesion.
 *
 * Tracking de conexiones activas: presence.js (compartido con gameSocket.js)
 *
 * Eventos entrantes:
 *   lobby:join     — unirse a la room (lobby o tablero); reconstruye el estado de
 *                    juego si la sesion esta activa y el servidor se reinicio
 *   lobby:leave    — salir voluntariamente
 *   session:start  — moderador inicia la partida
 *   session:finish — moderador dueno finaliza la partida (status 'finished')
 *   cycle:set      — moderador cambia el ciclo (solo en espera)
 *
 * Eventos salientes:
 *   lobby:state     — estado completo al conectarse
 *   player:joined   — nuevo jugador
 *   player:left     — jugador desconectado
 *   session:started — partida iniciada
 *   session:finished { code } — partida finalizada (a la room, o al socket que
 *                     hace lobby:join a una sesion ya finalizada)
 *   cycle:updated   — ciclo actualizado
 *   game:turn:start — turno actual al reconectar a una sesion activa
 *                     { color, deadline, paused, destino }
 *   game:card:state — cartas en juego al reconectar ({ ownerColor, cards }, ver gameSocket.js)
 *   session:error   — error de sesion
 */

import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
import {
  gameStates, getCurrentColor, startGame, endGame, cardStatePayload,
  financialSummary, reevaluateCards,
} from './gameSocket.js'
import { addActivePlayer, removeActivePlayer, isPlayerOnline } from './presence.js'

// Query de jugadores con estado financiero (para sesiones activas).
// La fila completa de financial_statements viaja como jsonb (to_jsonb evita que
// fs.id pise sp.id) y los totales se calculan en JS con financialSummary
// (formulas exactas de la hoja); "fs" se descarta antes de mandarlo al cliente.
const PLAYERS_WITH_FINANCIALS = `
  SELECT sp.id, sp.name, sp.color, sp.position, to_jsonb(fs) AS fs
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
        if (typeof code !== 'string') return
        const upperCode = code.toUpperCase()

        const sessionResult = await pool.query(
          `SELECT id, code, status, economic_cycle, economic_level, moderator_id FROM game_sessions WHERE code = $1`,
          [upperCode]
        )

        if (sessionResult.rows.length === 0) {
          socket.emit('session:error', { message: 'Sesion no encontrada' })
          return
        }

        const session = sessionResult.rows[0]
        const { user } = socket.data

        // Autorizacion: el moderador debe ser el dueno de la sesion y el jugador
        // debe pertenecer a ella con el mismo session_player de su JWT. Solo
        // entonces se fija socket.data.code — todos los handlers de juego
        // (gameSocket.js) confian en ese codigo y en user.sessionPlayerId.
        let sp = null
        if (user.role === 'moderator') {
          if (session.moderator_id !== user.id) {
            socket.emit('session:error', { message: 'No tienes acceso a esta sesion' })
            return
          }
        } else if (user.role === 'player') {
          const spResult = await pool.query(
            `SELECT id, name, color FROM session_players
             WHERE session_id = $1 AND player_id = $2`,
            [session.id, user.id]
          )
          sp = spResult.rows[0] || null
          if (!sp || sp.id !== user.sessionPlayerId) {
            socket.emit('session:error', { message: 'No perteneces a esta sesion' })
            return
          }
        } else {
          return
        }
        socket.data.code = upperCode

        // Partida terminada: solo se avisa, sin unirlo a la room ni a los turnos
        if (session.status === 'finished') {
          socket.emit('session:finished', { code: upperCode })
          return
        }

        // Recuperacion tras reinicio del servidor: sesion activa sin estado en memoria.
        // Las posiciones siguen en DB; turno (vuelve al primer color), cartas,
        // destino y niveles de percepcion se reinician.
        if (session.status === 'active' && !gameStates.has(upperCode)) {
          const colorsResult = await pool.query(
            `SELECT DISTINCT color FROM session_players WHERE session_id = $1`,
            [session.id]
          )
          // Re-chequeo: otro lobby:join pudo reconstruirlo durante el await
          if (!gameStates.has(upperCode)) startGame(io, upperCode, colorsResult.rows.map(r => r.color))
        }

        socket.join(upperCode)

        // Para jugadores: registrar conexion activa (sp ya validado arriba)
        if (user.role === 'player') {
          if (sp) {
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

        // Con sesion activa: total_rent_income, total_expenses, ahorro y libertad
        const players = playersResult.rows.map(p => {
          const { fs, ...rest } = p
          return {
            ...rest,
            ...(session.status === 'active' ? financialSummary(fs) : {}),
            online: isPlayerOnline(upperCode, p.id),
          }
        })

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
        // (incluye el mapa de destino por color y el estado de las cartas)
        if (gameState && session.status === 'active') {
          socket.emit('game:turn:start', {
            color:    getCurrentColor(gameState),
            deadline: gameState.status === 'active' ? gameState.deadline : null,
            paused:   gameState.status === 'paused',
            destino:  gameState.destino ?? {},
          })
          socket.emit('game:card:state', cardStatePayload(gameState))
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

    // Moderador dueno de la sesion la finaliza: estado 'finished' en DB, se borra
    // el estado en memoria (timer incluido) y se avisa a toda la room.
    socket.on('session:finish', async () => {
      const { user, code } = socket.data

      if (!user || user.role !== 'moderator') {
        socket.emit('session:error', { message: 'Sin permisos para finalizar la sesion' })
        return
      }
      if (!code) {
        socket.emit('session:error', { message: 'No estas en ninguna sesion' })
        return
      }

      try {
        const result = await pool.query(
          `UPDATE game_sessions SET status = 'finished', updated_at = NOW()
           WHERE code = $1 AND moderator_id = $2 AND status IN ('active', 'waiting')
           RETURNING id`,
          [code, user.id]
        )

        if (result.rows.length === 0) {
          socket.emit('session:error', { message: 'La sesion no existe, no es tuya o ya finalizo' })
          return
        }

        endGame(code)
        io.to(code).emit('session:finished', { code })
      } catch (err) {
        console.error('Error en session:finish:', err)
        socket.emit('session:error', { message: 'Error al finalizar la sesion' })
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
      playerGone(code, user, sessionPlayerId, playerName)
    })

    socket.on('disconnect', () => {
      const { code, user, sessionPlayerId, playerName } = socket.data
      if (code && user) playerGone(code, user, sessionPlayerId, playerName)
    })

    // Jugador sale o se desconecta: offline (solo si era su socket registrado),
    // aviso al lobby y re-evaluacion de cartas que ya no esperan a nadie online.
    function playerGone(code, user, sessionPlayerId, playerName) {
      if (user.role !== 'player' || !sessionPlayerId) return
      if (!removeActivePlayer(code, sessionPlayerId, socket.id)) return
      socket.to(code).emit('player:left', { id: sessionPlayerId, name: playerName })
      reevaluateCards(io, code)
    }
  })
}
