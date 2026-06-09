/*
 * gameSocket.js
 * Logica de turnos del juego Perception.
 * Estado en memoria por sesion — se reinicia si el servidor reinicia.
 *
 * Flujo de turno:
 *   game:turn:start (broadcast) → jugador de turno ve boton habilitado (20s)
 *   game:roll → servidor valida turno, lanza dado, actualiza posicion en DB
 *   game:rolled (broadcast) → todos ven resultado y posicion nueva
 *   Salto: posicion corregida al inicio de la siguiente temporada
 *   Recarga: dados adicionales segun ciclo economico (1 alza, 2 baja)
 *   Despues de 1.8s: siguiente turno automaticamente
 *   Si el jugador no rueda en 20s: turno se pasa automaticamente
 */

import pool from '../config/db.js'

// code → { status, turnOrder, currentIdx, deadline, timerId, pausedTimeLeft }
export const gameStates = new Map()

export const TURN_ORDER = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
const TURN_MS   = 20000
const TOTAL_POS = 24

const SEASONS = [
  ['Salto', 'Mercado 1', 'Mercado 2', 'Mercado 1', 'Recarga', 'Mercado 2'],
  ['Salto', 'Mercado 1', 'Mercado 2', 'Mercado 1', 'Recarga', 'Mercado 2'],
  ['Salto', 'Mercado 1', 'Destino',   'Mercado 2', 'Recarga', 'Impulsos' ],
  ['Salto', 'Mercado 1', 'Destino',   'Mercado 2', 'Recarga', 'Impulsos' ],
]

export function getCasillaType(position) {
  return SEASONS[Math.floor(position / 6)][position % 6]
}

export function getCurrentColor(state) {
  return state.turnOrder[state.currentIdx % state.turnOrder.length]
}

function scheduleAutoSkip(io, code) {
  const state = gameStates.get(code)
  if (!state) return
  if (state.timerId) clearTimeout(state.timerId)

  state.timerId = setTimeout(() => {
    const s = gameStates.get(code)
    if (!s || s.status !== 'active') return
    io.to(code).emit('game:turn:skipped', { color: getCurrentColor(s) })
    advanceTurn(io, code)
  }, TURN_MS)
}

export function advanceTurn(io, code) {
  const state = gameStates.get(code)
  if (!state) return
  if (state.timerId) { clearTimeout(state.timerId); state.timerId = null }

  state.currentIdx = (state.currentIdx + 1) % state.turnOrder.length
  state.deadline   = Date.now() + TURN_MS

  io.to(code).emit('game:turn:start', {
    color:    getCurrentColor(state),
    deadline: state.deadline,
  })
  scheduleAutoSkip(io, code)
}

// Inicializa el estado del juego y emite el primer turno
export function startGame(io, code, playerColors) {
  const presentColors = TURN_ORDER.filter(c => playerColors.includes(c))
  if (presentColors.length === 0) return

  if (gameStates.has(code)) {
    const existing = gameStates.get(code)
    if (existing.timerId) clearTimeout(existing.timerId)
  }

  const state = {
    status:          'active',
    turnOrder:       presentColors,
    currentIdx:      0,
    deadline:        Date.now() + TURN_MS,
    timerId:         null,
    pausedTimeLeft:  null,
  }
  gameStates.set(code, state)

  io.to(code).emit('game:turn:start', {
    color:    getCurrentColor(state),
    deadline: state.deadline,
  })
  scheduleAutoSkip(io, code)
}

export const registerGameSocket = (io) => {
  io.on('connection', (socket) => {

    // Jugador lanza dado de movimiento
    socket.on('game:roll', async () => {
      const { user, code } = socket.data
      if (!user || !code || user.role !== 'player') return

      const state = gameStates.get(code)
      if (!state || state.status !== 'active') return

      const currentColor = getCurrentColor(state)

      try {
        const spResult = await pool.query(
          `SELECT id, name, color, position FROM session_players WHERE id = $1`,
          [user.sessionPlayerId]
        )
        if (spResult.rows.length === 0) return

        const sp = spResult.rows[0]
        if (sp.color !== currentColor) {
          socket.emit('game:error', { message: 'No es tu turno' })
          return
        }

        // Detener timer antes de procesar
        if (state.timerId) { clearTimeout(state.timerId); state.timerId = null }

        // Dado de movimiento (siempre 1)
        const diceResult  = Math.floor(Math.random() * 6) + 1
        const oldPosition = sp.position ?? 0
        let   newPosition = (oldPosition + diceResult) % TOTAL_POS
        let   casilla     = getCasillaType(newPosition)
        let   jumped      = false

        // Salto: ir al inicio de la siguiente temporada
        if (casilla === 'Salto') {
          const season = Math.floor(newPosition / 6)
          newPosition  = ((season + 1) % 4) * 6
          casilla      = getCasillaType(newPosition)
          jumped       = true
        }

        // Recarga: dados adicionales segun ciclo economico
        let rechargeDice = null
        if (casilla === 'Recarga') {
          const sessionRes = await pool.query(
            `SELECT economic_cycle FROM game_sessions WHERE code = $1`, [code]
          )
          const cycle  = sessionRes.rows[0]?.economic_cycle ?? 'positive'
          const count  = cycle === 'negative' ? 2 : 1
          rechargeDice = {
            count,
            values: Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1),
          }
          // TODO: aplicar impacto financiero cuando se definan los valores exactos de recarga
        }

        // Actualizar posicion en DB
        await pool.query(
          `UPDATE session_players SET position = $1 WHERE id = $2`,
          [newPosition, sp.id]
        )

        // Broadcast resultado
        io.to(code).emit('game:rolled', {
          sessionPlayerId: sp.id,
          color:           sp.color,
          name:            sp.name,
          diceResult,
          oldPosition,
          newPosition,
          casilla,
          jumped,
          rechargeDice,
        })

        // Avanzar turno despues de que el cliente procese la animacion
        setTimeout(() => advanceTurn(io, code), 1800)

      } catch (err) {
        console.error('Error en game:roll:', err)
        socket.emit('game:error', { message: 'Error al procesar el turno' })
      }
    })

    // Jugador cambia su nivel de percepcion
    socket.on('game:perception:set', ({ level }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code) return
      if (![1, 2, 3].includes(level)) return
      io.to(code).emit('game:perception:updated', {
        sessionPlayerId: user.sessionPlayerId,
        level,
      })
    })

    // Moderador pausa o reanuda la partida
    socket.on('game:pause', () => {
      const { user, code } = socket.data
      if (!user || user.role !== 'moderator' || !code) return

      const state = gameStates.get(code)
      if (!state) return

      if (state.status === 'active') {
        state.status         = 'paused'
        state.pausedTimeLeft = Math.max(0, state.deadline - Date.now())
        if (state.timerId) { clearTimeout(state.timerId); state.timerId = null }
        io.to(code).emit('game:paused', { paused: true })
      } else {
        state.status   = 'active'
        state.deadline = Date.now() + (state.pausedTimeLeft ?? TURN_MS)
        io.to(code).emit('game:paused',     { paused: false })
        io.to(code).emit('game:turn:start', {
          color:    getCurrentColor(state),
          deadline: state.deadline,
        })
        scheduleAutoSkip(io, code)
      }
    })

  })
}
