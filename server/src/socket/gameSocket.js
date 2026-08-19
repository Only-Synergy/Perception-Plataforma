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
 *   Recarga: aplica salario en flujo_caja segun ciclo economico
 *   Despues de 1.8s: siguiente turno automaticamente
 *   Si el jugador no rueda en 20s: turno se pasa automaticamente
 *
 * Cartas:
 *   game:card:accept { card } → aplica efectos financieros al jugador dueno
 *   game:card:claim  { card } → aplica efectos + cuota al jugador que reclama
 *   game:card:pass           → cede la carta al lobby
 *   game:card:dismiss        → moderador descarta (sin efectos)
 */

import pool from '../config/db.js'

// code → { status, turnOrder, currentIdx, deadline, timerId, pausedTimeLeft }
export const gameStates = new Map()

export const TURN_ORDER = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
const TURN_MS     = 20000
const TOTAL_POS   = 24
const CLAIM_FEE   = 1000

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

// ── Defaults para arrays JSONB ────────────────────────────────────────────────

const ACTIVO_LABELS      = ['Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales', 'Acciones']
const PASIVOS_MALA_LABELS = ['Hipoteca', 'Bancos Caprichos', 'Deudas Terceros Caprichos', 'Tarjetas de Crédito', 'Crédito Automóviles']

const defaultActivos   = () => ACTIVO_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))
const defaultPasMala   = () => PASIVOS_MALA_LABELS.map(desc => ({ desc, saldo: 0 }))
const defaultFC        = () => Array(15).fill(null).map((_, i) => ({ concepto: i === 0 ? 'Ahorros' : '', entrada: 0, salida: 0 }))

// ── Helper: obtener y emitir actualizacion financiera ─────────────────────────

async function patchFS(io, spId, field, value) {
  await pool.query(
    `UPDATE financial_statements SET "${field}" = $1 WHERE session_player_id = $2`,
    [typeof value === 'object' ? JSON.stringify(value) : value, spId]
  )
  io.to(`player:${spId}`).emit('financial:update', { field, value })
}

// Recalcula y emite los totales (ingresos de renta / gastos) al lobby completo,
// para que el resumen del moderador no quede desactualizado tras una carta.
async function emitFinancialTotals(io, code, spId) {
  try {
    const result = await pool.query(
      `SELECT
         (COALESCE(real_estate_income, 0) + COALESCE(business_income, 0) +
          COALESCE(professional_income, 0) + COALESCE(dividend_income, 0))
                                              AS total_rent_income,
         (COALESCE(salary_tax, 0) + COALESCE(rent, 0) +
          COALESCE(food, 0) + COALESCE(transport, 0) +
          COALESCE(clothing, 0) + COALESCE(mortgage, 0) +
          COALESCE(credit_cards, 0) + COALESCE(car_payment, 0) +
          COALESCE(personal_loan, 0))        AS total_expenses
       FROM financial_statements WHERE session_player_id = $1`,
      [spId]
    )
    if (result.rows.length === 0) return
    const { total_rent_income, total_expenses } = result.rows[0]
    io.to(code).emit('financial:totals', { sessionPlayerId: spId, total_rent_income, total_expenses })
  } catch (e) { console.warn('emitFinancialTotals:', e.message) }
}

// Aplica los efectos financieros de una carta sobre el estado del jugador.
// extraFee > 0 cuando el jugador reclama una carta cedida (debe pagar la cuota primero).
async function applyCardEffects(io, code, spId, card, extraFee = 0) {
  let fs
  try {
    const result = await pool.query(
      `SELECT * FROM financial_statements WHERE session_player_id = $1`, [spId]
    )
    if (result.rows.length === 0) return
    fs = result.rows[0]
  } catch (err) {
    console.warn('applyCardEffects: no se pudo leer estado financiero:', err.message)
    return
  }

  // ── flujo_caja: se modifica en memoria y se actualiza de una sola vez ──────
  const fc    = Array.isArray(fs.flujo_caja) && fs.flujo_caja.length === 15
    ? [...fs.flujo_caja]
    : defaultFC()
  let fcDirty = false

  const addFC = (concepto, entrada, salida) => {
    const idx = fc.findIndex(r => !r.concepto || r.concepto === '')
    if (idx === -1) return  // flujo_caja lleno
    fc[idx] = { concepto, entrada, salida }
    fcDirty  = true
  }

  // Cuota de reclamo (se aplica antes que los efectos de la carta)
  if (extraFee > 0) addFC('Cuota reclamar carta', 0, extraFee)

  if (card.type === 'impulso' && card.numbers?.pague) {
    addFC(card.title, 0, card.numbers.pague)
  }

  if (fcDirty) {
    try { await patchFS(io, spId, 'flujo_caja', fc) }
    catch (e) { console.warn('applyCardEffects flujo_caja:', e.message) }
  }

  // ── Inmobiliario (mercado1/2 — category: inmobiliario) ────────────────────
  if ((card.type === 'mercado1' || card.type === 'mercado2') && card.category === 'inmobiliario' && card.numbers?.costo) {
    // activos_renta — acumula en la fila "Bienes Raíces"
    try {
      const rows = Array.isArray(fs.activos_renta) && fs.activos_renta.length > 0
        ? [...fs.activos_renta]
        : defaultActivos()
      const idx  = rows.findIndex(r => r.tipo === 'Bienes Raíces')
      if (idx !== -1) {
        rows[idx] = {
          ...rows[idx],
          costo_compra:  (Number(rows[idx].costo_compra)  || 0) + card.numbers.costo,
          costo_inicial: (Number(rows[idx].costo_inicial) || 0) + card.numbers.inicial,
        }
        await patchFS(io, spId, 'activos_renta', rows)
      }
    } catch (e) { console.warn('applyCardEffects activos_renta:', e.message) }

    // real_estate_income — suma el ingreso mensual del inmueble
    try {
      const newIncome = (Number(fs.real_estate_income) || 0) + card.numbers.ingreso
      await patchFS(io, spId, 'real_estate_income', newIncome)
    } catch (e) { console.warn('applyCardEffects real_estate_income:', e.message) }

    // pasivos_mala — suma la hipoteca/remainder
    if (card.numbers.hip_rem) {
      try {
        const pasivos = Array.isArray(fs.pasivos_mala) && fs.pasivos_mala.length > 0
          ? [...fs.pasivos_mala]
          : defaultPasMala()
        const hipIdx = pasivos.findIndex(p => p.desc === 'Hipoteca')
        if (hipIdx !== -1) {
          pasivos[hipIdx] = {
            ...pasivos[hipIdx],
            saldo: (Number(pasivos[hipIdx].saldo) || 0) + card.numbers.hip_rem,
          }
          await patchFS(io, spId, 'pasivos_mala', pasivos)
        }
      } catch (e) { console.warn('applyCardEffects pasivos_mala:', e.message) }
    }
  }

  // ── Acciones (mercado1/2 — category: acciones) ────────────────────────────
  if ((card.type === 'mercado1' || card.type === 'mercado2') && card.category === 'acciones' && card.numbers?.ticker) {
    try {
      const rows  = Array.isArray(fs.activos_capital) && fs.activos_capital.length > 0
        ? [...fs.activos_capital]
        : defaultActivos()
      const idx   = rows.findIndex(r => r.tipo === 'Acciones')
      const valor = Number(card.numbers.precio) || 0
      if (idx !== -1) {
        rows[idx] = {
          ...rows[idx],
          costo_compra:  (Number(rows[idx].costo_compra)  || 0) + valor,
          costo_inicial: (Number(rows[idx].costo_inicial) || 0) + valor,
        }
        await patchFS(io, spId, 'activos_capital', rows)
      }
    } catch (e) { console.warn('applyCardEffects activos_capital:', e.message) }
  }

  // Destino: sin efectos automaticos — el moderador gestiona manualmente

  await emitFinancialTotals(io, code, spId)
}

// ── Turnos ────────────────────────────────────────────────────────────────────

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

// ── Registro de eventos de socket ─────────────────────────────────────────────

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

        // Dado de movimiento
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

        // Recarga: aplica salario en flujo_caja segun ciclo economico
        let rechargeDice = null
        if (casilla === 'Recarga') {
          const sessionRes = await pool.query(
            `SELECT economic_cycle FROM game_sessions WHERE code = $1`, [code]
          )
          const cycle = sessionRes.rows[0]?.economic_cycle ?? 'positive'
          const count = cycle === 'negative' ? 2 : 1
          rechargeDice = {
            count,
            values: Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1),
          }

          // Aplicar salario en flujo_caja
          try {
            const fsRes = await pool.query(
              `SELECT salario, flujo_caja FROM financial_statements WHERE session_player_id = $1`,
              [sp.id]
            )
            if (fsRes.rows.length > 0) {
              const salario = Number(fsRes.rows[0].salario) || 0
              if (salario > 0) {
                const fc    = Array.isArray(fsRes.rows[0].flujo_caja) && fsRes.rows[0].flujo_caja.length === 15
                  ? [...fsRes.rows[0].flujo_caja]
                  : defaultFC()
                const idx   = fc.findIndex(r => !r.concepto || r.concepto === '')
                const label = cycle === 'positive' ? 'Recarga (ciclo +)' : 'Recarga (ciclo -)'
                if (idx !== -1) {
                  fc[idx] = { concepto: label, entrada: cycle === 'positive' ? salario : 0, salida: cycle === 'negative' ? salario : 0 }
                  await patchFS(io, sp.id, 'flujo_caja', fc)
                }
              }
            }
          } catch (fsErr) {
            console.warn('Recarga: no se pudo aplicar salario:', fsErr.message)
          }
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

    // Jugador toma la carta (dueno original) — aplica efectos y descarta para todos
    socket.on('game:card:accept', async ({ card }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code || !card) return

      try {
        await applyCardEffects(io, code, user.sessionPlayerId, card, 0)
      } catch (err) {
        console.error('Error en game:card:accept:', err)
      }

      io.to(code).emit('game:card:dismissed')
    })

    // Jugador cede la carta — queda disponible para otros en el lobby
    socket.on('game:card:pass', () => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code) return
      io.to(code).emit('game:card:passed', { sessionPlayerId: user.sessionPlayerId })
    })

    // Otro jugador reclama la carta cedida (paga la cuota y recibe sus efectos)
    socket.on('game:card:claim', async ({ card }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code || !card) return

      try {
        await applyCardEffects(io, code, user.sessionPlayerId, card, CLAIM_FEE)
      } catch (err) {
        console.error('Error en game:card:claim:', err)
      }

      io.to(code).emit('game:card:claimed', { sessionPlayerId: user.sessionPlayerId })
    })

    // Moderador descarta la carta activa (sin efectos financieros)
    socket.on('game:card:dismiss', () => {
      const { user, code } = socket.data
      if (!user || user.role !== 'moderator' || !code) return
      io.to(code).emit('game:card:dismissed')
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
