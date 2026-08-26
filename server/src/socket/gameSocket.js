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
 *   Recarga: aplica el Flujo de Efectivo Mensual completo en flujo_caja segun ciclo economico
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

const defaultActivos   = () => ACTIVO_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))

// ── Helper: obtener y emitir actualizacion financiera ─────────────────────────

async function patchFS(io, spId, field, value) {
  await pool.query(
    `UPDATE financial_statements SET "${field}" = $1 WHERE session_player_id = $2`,
    [typeof value === 'object' ? JSON.stringify(value) : value, spId]
  )
  io.to(`player:${spId}`).emit('financial:update', { field, value })
}

// Saldo acumulado de flujo_caja — mismo calculo que "Ahorro" en FinancialStatement.jsx.
export function computeAhorro(flujoCaja) {
  let saldo = 0
  for (const row of Array.isArray(flujoCaja) ? flujoCaja : []) {
    saldo += (Number(row.entrada) || 0) - (Number(row.salida) || 0)
  }
  return saldo
}

// Ingreso activo de un negocio (Emprendimientos/Servicios Profesionales):
// con 3+ negocios activos el ingreso pasa a "renta" (ver business_income/
// professional_income) y deja de contar aqui.
function sumaNegocioActivo(rows) {
  const active = (Array.isArray(rows) ? rows : []).filter(r => r.descripcion || r.costo_total || r.saldo || r.flujo_caja_mensual)
  if (active.length >= 3) return 0
  return active.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
}

// Negocios Percepcion 1: sin umbral, siempre ingreso activo.
function sumaNegociosPercepcion(rows) {
  const active = (Array.isArray(rows) ? rows : []).filter(r => r.descripcion || r.costo_total || r.saldo || r.flujo_caja_mensual)
  return active.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
}

// Flujo de Efectivo Mensual completo (ingresos totales - gastos totales) —
// replica el subconjunto necesario del useMemo `c` de FinancialStatement.jsx
// para poder usarlo en la Recarga. IMPORTANTE: no hay paquete compartido
// entre client/ y server/ — si cambia una formula de ingresos/gastos en esa
// hoja, hay que actualizarla tambien aqui.
function computeFlujoMensual(fs) {
  const totalIngresos =
    (Number(fs.salario) || 0) +
    sumaNegocioActivo(fs.emprendimientos) +
    sumaNegocioActivo(fs.servicios_profesionales) +
    sumaNegociosPercepcion(fs.negocios_percepcion_1) +
    (Number(fs.real_estate_income)  || 0) +
    (Number(fs.business_income)     || 0) +
    (Number(fs.professional_income) || 0) +
    (Number(fs.dividend_income)     || 0)

  const pasivoEstudiantil        = (fs.pasivos_buena || []).find(r => r.desc === 'Crédito Estudiantil')?.saldo || 0
  const pasivoPrestamosBancarios = (fs.pasivos_buena || []).find(r => r.desc === 'Préstamos Bancarios')?.saldo || 0
  const pasivoDeudasTerceros     = (fs.pasivos_buena || []).find(r => r.desc === 'Deudas Terceros')?.saldo || 0
  const pasivoPrestamoPersonal   = (fs.pasivos_mala  || []).find(r => r.desc === 'Préstamo Bancario Personal')?.saldo || 0

  const totalGastos =
    (Number(fs.salary_tax) || 0) + (Number(fs.rent) || 0) + (Number(fs.clothing) || 0) + (Number(fs.food) || 0) +
    (pasivoEstudiantil * 0.006) + (Number(fs.transport) || 0) + ((Number(fs.hijos) || 0) * (Number(fs.costo_por_hijo) || 0)) +
    (Number(fs.mortgage) || 0) + (Number(fs.car_payment) || 0) + (Number(fs.credit_cards) || 0) + (Number(fs.personal_loan) || 0) +
    (Number(fs.recreacion_familiar) || 0) + (Number(fs.recreacion_personal) || 0) + (Number(fs.caprichos) || 0) +
    (pasivoPrestamoPersonal * 0.015) +
    (pasivoPrestamosBancarios * 0.015) + (pasivoDeudasTerceros * 0.03)

  return totalIngresos - totalGastos
}

// Recalcula y emite los totales (ingresos de renta / gastos / ahorro) al lobby
// completo, para que el resumen del moderador no quede desactualizado tras
// una carta o una Recarga.
async function emitFinancialTotals(io, code, spId) {
  try {
    const result = await pool.query(
      `SELECT flujo_caja,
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
    const { total_rent_income, total_expenses, flujo_caja } = result.rows[0]
    const ahorro = computeAhorro(flujo_caja)
    io.to(code).emit('financial:totals', { sessionPlayerId: spId, total_rent_income, total_expenses, ahorro })
  } catch (e) { console.warn('emitFinancialTotals:', e.message) }
}

// Aplica los efectos financieros de una carta sobre el estado del jugador.
// extraFee > 0 cuando el jugador reclama una carta cedida (debe pagar la cuota primero).
// Devuelve { ok, message } — ok:false si no hay fondos, sin aplicar ningun efecto.
async function applyCardEffects(io, code, spId, card, extraFee = 0) {
  let fs
  try {
    const result = await pool.query(
      `SELECT * FROM financial_statements WHERE session_player_id = $1`, [spId]
    )
    if (result.rows.length === 0) return { ok: false, message: 'Estado financiero no encontrado' }
    fs = result.rows[0]
  } catch (err) {
    console.warn('applyCardEffects: no se pudo leer estado financiero:', err.message)
    return { ok: false, message: 'Error al leer el estado financiero' }
  }

  // ── Validacion de fondos — solo compras de Mercado (inmobiliario/acciones) ──
  // El pago inicial (inmobiliario) o el costo total (acciones) debe salir del
  // ahorro actual; si el jugador reclama una carta cedida, tambien debe cubrir
  // la cuota de reclamo. Impulso/Destino no son decisiones de compra.
  let costoRequerido = 0
  if (card.type === 'mercado1' || card.type === 'mercado2') {
    if (card.category === 'inmobiliario') costoRequerido = Number(card.numbers?.inicial) || 0
    else if (card.category === 'acciones') costoRequerido = (Number(card.numbers?.cantidad) || 1) * (Number(card.numbers?.precio) || 0)
  }
  const totalRequerido = costoRequerido + extraFee
  if (totalRequerido > 0) {
    const ahorro = computeAhorro(fs.flujo_caja)
    if (ahorro < totalRequerido) {
      return {
        ok: false,
        message: `Fondos insuficientes: necesita $${totalRequerido.toLocaleString('es-CO')} y su ahorro actual es $${ahorro.toLocaleString('es-CO')}. Considere tomar un préstamo bancario o ceda la carta.`,
      }
    }
  }

  // ── flujo_caja: se modifica en memoria y se actualiza de una sola vez al final ──
  // Lista dinamica — cada movimiento se agrega al final, sin limite de filas.
  const fc    = Array.isArray(fs.flujo_caja) ? [...fs.flujo_caja] : []
  let fcDirty = false

  const addFC = (concepto, entrada, salida) => {
    fc.push({ concepto, entrada, salida })
    fcDirty = true
  }

  // Cuota de reclamo (se aplica antes que los efectos de la carta)
  if (extraFee > 0) addFC('Cuota reclamar carta', 0, extraFee)

  if (card.type === 'impulso' && card.numbers?.pague) {
    addFC(card.title, 0, card.numbers.pague)
  }

  // ── Inmobiliario (mercado1/2 — category: inmobiliario) ────────────────────
  // Cada carta agrega una fila nueva a bienes_raices (una propiedad por carta,
  // igual que la sub-hoja "Bienes Raíces" del Excel). Los totales de
  // activos_renta / pasivos_buena para "Bienes Raíces" se calculan en el
  // cliente a partir de esta lista — aquí solo se persiste la lista y el
  // espejo de real_estate_income que necesita el resumen del moderador. El
  // pago inicial sale del ahorro (el resto queda financiado via hip_rem).
  if ((card.type === 'mercado1' || card.type === 'mercado2') && card.category === 'inmobiliario' && card.numbers?.costo) {
    if (card.numbers.inicial) addFC(card.title, 0, card.numbers.inicial)
    try {
      const rows = Array.isArray(fs.bienes_raices) ? [...fs.bienes_raices] : []
      rows.push({
        descripcion:        card.title,
        costo_total:        card.numbers.costo,
        pago_inicial:       card.numbers.inicial,
        hipoteca:           card.numbers.hip_rem || 0,
        flujo_caja_mensual: card.numbers.ingreso,
      })
      await patchFS(io, spId, 'bienes_raices', rows)

      const totalIngreso = rows.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
      await patchFS(io, spId, 'real_estate_income', totalIngreso)
    } catch (e) { console.warn('applyCardEffects bienes_raices:', e.message) }
  }

  // ── Acciones (mercado1/2 — category: acciones) ────────────────────────────
  // El costo de la compra y el dividendo (si la accion paga) dependen de
  // cuantas acciones trae la carta: costo_total = cantidad * precio,
  // dividendo total = cantidad * dividendo_por_accion. El costo total sale
  // del ahorro (no hay financiamiento para acciones).
  // Con dividendos: cuenta como ingreso de renta y va a activos_renta (igual
  // que Acciones!D27/E26 en el Excel). Sin dividendos: capital puro, activos_capital.
  if ((card.type === 'mercado1' || card.type === 'mercado2') && card.category === 'acciones' && card.numbers?.ticker) {
    const tieneDividendos = card.numbers.dividendos === true
    const activoField = tieneDividendos ? 'activos_renta' : 'activos_capital'
    const cantidad  = Number(card.numbers.cantidad) || 1
    const costoTotal = (Number(card.numbers.precio) || 0) * cantidad
    if (costoTotal > 0) addFC(card.title, 0, costoTotal)
    try {
      const rows  = Array.isArray(fs[activoField]) && fs[activoField].length > 0
        ? [...fs[activoField]]
        : defaultActivos()
      const idx   = rows.findIndex(r => r.tipo === 'Acciones')
      if (idx !== -1) {
        rows[idx] = {
          ...rows[idx],
          costo_compra:  (Number(rows[idx].costo_compra)  || 0) + costoTotal,
          costo_inicial: (Number(rows[idx].costo_inicial) || 0) + costoTotal,
        }
        await patchFS(io, spId, activoField, rows)
      }
    } catch (e) { console.warn(`applyCardEffects ${activoField}:`, e.message) }

    if (tieneDividendos && card.numbers.dividendo_por_accion) {
      try {
        const dividendoTotal = cantidad * Number(card.numbers.dividendo_por_accion)
        const newDividend = (Number(fs.dividend_income) || 0) + dividendoTotal
        await patchFS(io, spId, 'dividend_income', newDividend)
      } catch (e) { console.warn('applyCardEffects dividend_income:', e.message) }
    }
  }

  // Destino: sin efectos automaticos — el moderador gestiona manualmente

  if (fcDirty) {
    try { await patchFS(io, spId, 'flujo_caja', fc) }
    catch (e) { console.warn('applyCardEffects flujo_caja:', e.message) }
  }

  await emitFinancialTotals(io, code, spId)
  return { ok: true }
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

          // Aplicar el Flujo de Efectivo Mensual completo en flujo_caja (no solo el salario)
          try {
            const fsRes = await pool.query(
              `SELECT * FROM financial_statements WHERE session_player_id = $1`,
              [sp.id]
            )
            if (fsRes.rows.length > 0) {
              const monto = Math.abs(computeFlujoMensual(fsRes.rows[0]))
              if (monto !== 0) {
                const fc    = Array.isArray(fsRes.rows[0].flujo_caja) ? [...fsRes.rows[0].flujo_caja] : []
                const label = cycle === 'positive' ? 'Recarga (ciclo +)' : 'Recarga (ciclo -)'
                fc.push({ concepto: label, entrada: cycle === 'positive' ? monto : 0, salida: cycle === 'negative' ? monto : 0 })
                await patchFS(io, sp.id, 'flujo_caja', fc)
                await emitFinancialTotals(io, code, sp.id)
              }
            }
          } catch (fsErr) {
            console.warn('Recarga: no se pudo aplicar el flujo mensual:', fsErr.message)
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
    // Si no tiene fondos suficientes, la carta NO se descarta — el jugador puede pasarla.
    socket.on('game:card:accept', async ({ card }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code || !card) return

      try {
        const result = await applyCardEffects(io, code, user.sessionPlayerId, card, 0)
        if (!result.ok) {
          socket.emit('game:card:funds_error', { message: result.message })
          return
        }
      } catch (err) {
        console.error('Error en game:card:accept:', err)
        return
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
    // Si no tiene fondos para la cuota + el costo, la carta sigue cedida.
    socket.on('game:card:claim', async ({ card }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code || !card) return

      try {
        const result = await applyCardEffects(io, code, user.sessionPlayerId, card, CLAIM_FEE)
        if (!result.ok) {
          socket.emit('game:card:funds_error', { message: result.message })
          return
        }
      } catch (err) {
        console.error('Error en game:card:claim:', err)
        return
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
