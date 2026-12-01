/*
 * gameSocket.js
 * Logica de turnos del juego Perception.
 * Estado en memoria por sesion — se reinicia si el servidor reinicia.
 *
 * Fichas compartidas por color: todos los session_players de un color mueven
 * la misma ficha (el UPDATE de position afecta a todo el color) y cualquiera
 * de ellos puede tirar en el turno del color (solo un tiro por turno).
 *
 * Flujo de turno:
 *   game:turn:start { color, deadline, destino } (broadcast) → color de turno ve boton (20s)
 *   game:roll → servidor valida turno, lanza dado, actualiza posicion del color en DB
 *   game:rolled { sessionPlayerId, name, color, diceResult, dice, libertad, oldPosition,
 *                 newPosition, casilla, jumped, rechargeDice: {count, values}|null, rechargeDelta|null }
 *   Libertad Financiera (computeTotals: ingresos de renta > gastos totales): el que tira
 *     lanza FREEDOM_DICE dados y avanza la suma (diceResult = suma, dice = valores)
 *   Salto: posicion corregida al inicio de la siguiente temporada
 *   Recarga: segun temporada (Math.floor(pos/6)): 0/1 suman, 2/3 restan; 0/2 un dado,
 *     1/3 dos dados; delta = suma dados x 100. A cada jugador del color se le agregan
 *     2 filas en flujo_caja: "Recarga — flujo mensual" (con su propio flujo, omitida
 *     si es 0) y "Recarga — dados" (delta como entrada o salida)
 *   Despues de 1.8s: siguiente turno automaticamente
 *   Cartas: cuentan solo los jugadores online del color (presence.js); reevaluateCards
 *     las cierra cuando alguien se desconecta
 *   Si el color no rueda en 20s: turno se pasa automaticamente
 *
 * Cartas (el servidor elige la carta y es la unica fuente de verdad):
 *   Casillas Mercado 1/2, Impulsos y Destino sacan una carta al azar del pool
 *   type + nivel de percepcion del que tiro (default 1). Estado en memoria:
 *     cardSet: { ownerColor, cards: [{ uid, card, status, decisions: { [spId]: 'accepted'|'passed' } }] } | null
 *     status: 'awaiting_answer' | 'open' | 'passed' | 'blocked' | 'done'
 *   Destino por color (destino: { [color]: { mode: 'double'|'blocked', turns } }):
 *     en Mercado 1/2 'double' saca 2 cartas y 'blocked' las saca bloqueadas;
 *     cada tiro del color descuenta un turno.
 *
 *   Cliente → servidor:
 *     game:card:answer  { uid, correct } → moderador valida una carta 'awaiting_answer'
 *     game:card:accept  { uid, cantidad? } → jugador del color dueno toma la carta
 *                                            (cantidad obligatoria en acciones)
 *                       opcionales en accept/claim: operacion 'comprar'|'vender',
 *                       ticker (Indices de la Bolsa), propiedadIdx + propiedadDesc
 *                       (+ precioVenta en la venta generica de Mercado 2 DEMANDA),
 *                       negocioIdx + negocioDesc (efectos de cartas especificas)
 *     game:card:pass    { uid }          → jugador del color dueno la pasa
 *     game:card:claim   { uid, cantidad? } → jugador de otro color reclama una carta
 *                                            'passed' pagando CLAIM_FEE
 *     game:card:dismiss { uid? }         → moderador descarta una carta (o todas sin uid)
 *   Servidor → cliente:
 *     game:card:state   { ownerColor, cards } → tras roll, cada decision y lobby:join
 *                                              (cards sin las entradas 'done')
 *     game:destino:state { destino }      → tras una respuesta del moderador que cambia destino
 *     game:card:funds_error { message }   → solo al socket, sin registrar la decision
 */

import pool from '../config/db.js'
import { CARDS } from '../data/cards.js'
import {
  buyAcciones, sellAcciones, sellPropiedad,
  resolveEfectos, tieneNegocioExclusivo, negocioRentaMirror,
} from './cardEngine.js'
import { isPlayerOnline } from './presence.js'

// code → { status, turnOrder, currentIdx, deadline, timerId, pausedTimeLeft,
//          turnRolled, perception, destino, cardSet, cardSeq }
export const gameStates = new Map()

export const TURN_ORDER = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
const TURN_MS     = 20000
const TOTAL_POS   = 24
const CLAIM_FEE   = 1000
// Dados de movimiento de un jugador con Libertad Financiera (avanza la suma).
// Pendiente confirmar en reunion.
const FREEDOM_DICE = 2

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

// ── Cartas: seleccion y estado ────────────────────────────────────────────────

const CASILLA_CARD_TYPE = {
  'Mercado 1': 'mercado1',
  'Mercado 2': 'mercado2',
  'Impulsos':  'impulso',
  'Destino':   'destino',
}

// Subtipos sin efecto automatico — se ajustan a mano en la hoja financiera
const NO_EFFECT_SUBTYPES = ['demanda', 'problema', 'valores', 'no_interesado']

// Carta al azar del pool type + perception; si ese nivel no tiene cartas, usa
// cualquier nivel del mismo type. excludeIds evita repetir carta en un mismo tiro.
function pickCard(type, perception, excludeIds = []) {
  const ofType = CARDS.filter(c => c.type === type && !excludeIds.includes(c.id))
  const byLevel = ofType.filter(c => c.perception === perception)
  const candidates = byLevel.length > 0 ? byLevel : ofType
  if (candidates.length === 0) return null
  return candidates[Math.floor(Math.random() * candidates.length)]
}

// Payload de game:card:state — sin entradas 'done' ni campos internos.
// waitingAnswer: el cronometro esta detenido hasta que el moderador responda.
export function cardStatePayload(state) {
  const waitingAnswer = !!state?.waitingAnswer
  if (!state?.cardSet) return { ownerColor: null, cards: [], waitingAnswer }
  return {
    ownerColor: state.cardSet.ownerColor,
    cards: state.cardSet.cards
      .filter(e => e.status !== 'done')
      .map(({ uid, card, status, decisions }) => ({ uid, card, status, decisions })),
    waitingAnswer,
  }
}

function hasAwaitingAnswer(state) {
  return !!state?.cardSet?.cards.some(e => e.status === 'awaiting_answer')
}

// Libera la espera de respuesta cuando ya no quedan cartas 'awaiting_answer':
// el turno avanza (con el mismo margen de 1.8s que tras un tiro normal). Si la
// partida esta en pausa, el avance queda pendiente para cuando se reanude.
function releaseAnswerHold(io, code) {
  const state = gameStates.get(code)
  if (!state?.waitingAnswer || hasAwaitingAnswer(state)) return
  state.waitingAnswer = false
  if (state.status === 'active') setTimeout(() => advanceTurn(io, code), 1800)
  else state.pendingAdvance = true
}

function emitCardState(io, code) {
  io.to(code).emit('game:card:state', cardStatePayload(gameStates.get(code)))
}

// Ids de todos los session_players de un color en la sesion
async function getColorPlayerIds(code, color) {
  const res = await pool.query(
    `SELECT sp.id FROM session_players sp
     JOIN game_sessions gs ON gs.id = sp.session_id
     WHERE gs.code = $1 AND sp.color = $2`,
    [code, color]
  )
  return res.rows.map(r => r.id)
}

// Cierra la carta cuando todos los jugadores ONLINE del color dueno decidieron
// (un desconectado no la deja trabada): si nadie la tomo queda cedida al lobby
// ('passed'), si alguien la tomo se descarta. Sin nadie del color online no se cierra.
async function closeIfAllDecided(code, entry, ownerColor) {
  const ids = (await getColorPlayerIds(code, ownerColor)).filter(id => isPlayerOnline(code, id))
  if (ids.length === 0 || !ids.every(id => entry.decisions[id])) return
  const anyAccepted = Object.values(entry.decisions).includes('accepted')
  entry.status = anyAccepted ? 'done' : 'passed'
}

// Re-evalua las cartas abiertas tras una desconexion/salida de un jugador: cierra las
// que ya cumplen la condicion (todos los online del color decidieron) y reemite el estado.
export async function reevaluateCards(io, code) {
  const state = gameStates.get(code)
  const cardSet = state?.cardSet
  if (!cardSet) return
  try {
    let changed = false
    for (const entry of cardSet.cards) {
      if (entry.status !== 'open') continue
      await closeIfAllDecided(code, entry, cardSet.ownerColor)
      if (entry.status !== 'open') changed = true
    }
    if (changed) emitCardState(io, code)
  } catch (err) {
    console.error('Error en reevaluateCards:', err)
  }
}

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

const num = v => Number(v) || 0

// Filas "activas" de una lista de la hoja (mismo filtro que FinancialStatement.jsx;
// bienes raices usa hipoteca en vez de saldo).
function activeRows(rows, deudaKey = 'saldo') {
  return (Array.isArray(rows) ? rows : []).filter(r => r.descripcion || r.costo_total || r[deudaKey] || r.flujo_caja_mensual)
}

function sumaFlujo(rows) {
  return rows.reduce((a, r) => a + num(r.flujo_caja_mensual), 0)
}

// Emprendimientos / Servicios Profesionales (computeNegocioIncome del cliente):
// con 3+ activos el flujo se duplica y pasa a renta; con menos cuenta como ingreso activo.
function negocioIncome(rows) {
  const active = activeRows(rows)
  const suma   = sumaFlujo(active)
  return active.length >= 3 ? { activo: 0, renta: suma * 2 } : { activo: suma, renta: 0 }
}

function pasivoSaldo(rows, desc) {
  return num((Array.isArray(rows) ? rows : []).find(r => r.desc === desc)?.saldo)
}

// Totales de la hoja — replica EXACTA del useMemo `c` de FinancialStatement.jsx
// (ver docs/context/financial-statement.md). Ingresos de renta desde las listas
// (no desde los espejos real_estate_income/business_income/professional_income).
// IMPORTANTE: no hay paquete compartido entre client/ y server/ — si cambia una
// formula en la hoja, hay que actualizarla tambien aqui.
//   ingresosRenta = total_ingresos_pasivos, gastosTotales = gastos_totales,
//   flujoMensual  = flujo_mensual, libertad = total_ingresos_pasivos > gastos_totales
export function computeTotals(fs) {
  const d   = fs || {}
  const emp = negocioIncome(d.emprendimientos)
  const sp  = negocioIncome(d.servicios_profesionales)
  const np  = sumaFlujo(activeRows(d.negocios_percepcion_1))
  const br  = sumaFlujo(activeRows(d.bienes_raices, 'hipoteca'))

  const totalIngresos = num(d.salario) + emp.activo + sp.activo + np
  const ingresosRenta = br + emp.renta + sp.renta + num(d.dividend_income)

  const gastosRecurrentes = (Array.isArray(d.gastos_recurrentes) ? d.gastos_recurrentes : [])
    .reduce((a, g) => a + num(g.cuota_mensual), 0)

  const mantenimiento = num(d.salary_tax) + num(d.rent) + num(d.clothing) + num(d.food) +
    pasivoSaldo(d.pasivos_buena, 'Crédito Estudiantil') * 0.006 + num(d.transport) +
    num(d.hijos) * num(d.costo_por_hijo)
  const emocionales = num(d.mortgage) + num(d.car_payment) + num(d.credit_cards) + num(d.personal_loan) +
    num(d.recreacion_familiar) + num(d.recreacion_personal) + num(d.caprichos) +
    pasivoSaldo(d.pasivos_mala, 'Préstamo Bancario Personal') * 0.015 + gastosRecurrentes
  const inversion = pasivoSaldo(d.pasivos_buena, 'Préstamos Bancarios') * 0.015 +
    pasivoSaldo(d.pasivos_buena, 'Deudas Terceros') * 0.03
  const gastosTotales = mantenimiento + emocionales + inversion

  return {
    ingresosRenta,
    gastosTotales,
    flujoMensual: totalIngresos + ingresosRenta - gastosTotales,
    libertad:     ingresosRenta > gastosTotales,
  }
}

// Flujo de Efectivo Mensual completo (ingresos totales - gastos totales), usado en la Recarga.
function computeFlujoMensual(fs) {
  return computeTotals(fs).flujoMensual
}

// Resumen para el moderador (financial:totals y lobby:state): mismos nombres de
// campo de siempre, ahora calculados con las formulas exactas de la hoja.
export function financialSummary(fs) {
  const t = computeTotals(fs)
  return {
    total_rent_income: t.ingresosRenta,
    total_expenses:    t.gastosTotales,
    ahorro:            computeAhorro(fs?.flujo_caja),
    libertad:          t.libertad,
  }
}

// Recalcula y emite los totales (ingresos de renta / gastos / ahorro / libertad) al
// lobby completo, para que el resumen del moderador no quede desactualizado tras
// una carta o una Recarga.
async function emitFinancialTotals(io, code, spId) {
  try {
    const result = await pool.query(
      `SELECT * FROM financial_statements WHERE session_player_id = $1`,
      [spId]
    )
    if (result.rows.length === 0) return
    io.to(code).emit('financial:totals', { sessionPlayerId: spId, ...financialSummary(result.rows[0]) })
  } catch (e) { console.warn('emitFinancialTotals:', e.message) }
}

// Aplica los efectos financieros de una carta sobre el estado del jugador.
// extraFee > 0 cuando el jugador reclama una carta cedida (debe pagar la cuota primero).
// opts: { cantidad, operacion, ticker, propiedadIdx, propiedadDesc, precioVenta, negocioIdx, negocioDesc }
//   cantidad     → numero de acciones (cartas de acciones, compra o venta; entero > 0)
//   operacion    → 'comprar' (default) | 'vender'. En acciones vende el holding del
//                  ticker; en cartas mercado2 + demanda vende una propiedad del jugador
//   ticker       → activo elegido en cartas con numbers.activos (Indices de la Bolsa)
//   propiedadIdx/propiedadDesc → fila de bienes_raices elegida y la descripcion que vio
//                  el cliente (si no coincide con la fila actual se rechaza)
//   precioVenta  → precio de la venta generica de propiedad (entero > 0)
//   negocioIdx/negocioDesc → fila de emprendimientos elegida (efectos de negocio)
// Cartas con numbers.efectos (spec en docs/context/tools/card-effects-spec.md): los pasos
// se resuelven en cardEngine.resolveEfectos y reemplazan la rama sin efecto y la venta
// generica de propiedad; en compras de negocio se aplican antes de la compra.
// Devuelve { ok, message } — ok:false si no hay fondos o datos invalidos, sin aplicar ningun
// efecto; con ok:true, message es informativo (p.ej. "No tiene propiedades arrendadas").
async function applyCardEffects(io, code, spId, card, extraFee = 0, opts = {}) {
  const numbers   = card.numbers || {}
  const vender    = opts.operacion === 'vender'
  const isMercado = card.type === 'mercado1' || card.type === 'mercado2'
  const noEffect  = NO_EFFECT_SUBTYPES.includes(card.subtype) || card.type === 'destino'
  const isAcciones = !noEffect && isMercado && card.category === 'acciones' && numbers.ticker
  const isNegocio  = !noEffect && card.category === 'negocio' && numbers.costo
  const isImpulso  = !noEffect && !isNegocio && card.type === 'impulso'
  const efectos = Array.isArray(numbers.efectos) ? numbers.efectos : []
  // Las cartas DEMANDA de Mercado 2 son una oferta de compra por una propiedad:
  // solo tienen efecto si el jugador elige vender una de las suyas (las que traen
  // numbers.efectos usan venta_propiedad a precio fijo en su lugar).
  const isVentaPropiedad = efectos.length === 0 && vender && card.type === 'mercado2' && card.subtype === 'demanda'

  const cantidad = Number(opts.cantidad)
  if (isAcciones && !(Number.isInteger(cantidad) && cantidad > 0)) {
    return { ok: false, message: `Indique cuantas acciones desea ${vender ? 'vender' : 'comprar'} (numero entero mayor a 0).` }
  }
  // Precio de venta: si la carta trae la oferta (numbers.ofrece), manda el
  // servidor y se ignora lo que envie el cliente. Si no (cartas de "ganancia
  // esperada", pendientes de regla — ver cartas-ambiguas.md), el precio del
  // cliente se acota mas abajo a 2x el costo_total de la propiedad elegida.
  const ofreceCarta = Number(card.numbers?.ofrece) || 0
  const precioVenta = ofreceCarta > 0 ? ofreceCarta : Number(opts.precioVenta)
  if (isVentaPropiedad && !(Number.isInteger(precioVenta) && precioVenta > 0)) {
    return { ok: false, message: 'Indique el precio de venta de la propiedad (numero entero mayor a 0).' }
  }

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

  // Negocio de dedicacion exclusiva: bloquea cualquier otra compra de negocio
  if (isNegocio && tieneNegocioExclusivo(fs)) {
    return { ok: false, message: 'Tiene un negocio de dedicación exclusiva; no puede adquirir otros negocios.' }
  }

  // ── Efectos especificos (numbers.efectos) — puros en cardEngine ──
  // Si un paso exige un negocio/propiedad que el jugador no tiene, no se aplica nada.
  let efx = null
  if (efectos.length > 0) {
    efx = resolveEfectos(fs, efectos, {
      titulo:        card.title,
      negocioIdx:    opts.negocioIdx,
      negocioDesc:   opts.negocioDesc,
      propiedadIdx:  opts.propiedadIdx,
      propiedadDesc: opts.propiedadDesc,
    })
    if (!efx.ok) return { ok: false, message: efx.message }
  }

  // ── Compra/venta de acciones y venta de propiedades: logica pura en cardEngine ──
  // Se resuelve antes de validar fondos para conocer el costo de la compra.
  // Indices de la Bolsa traen numbers.activos: el jugador elige el ticker.
  let activo = null
  let engine = null
  if (isAcciones) {
    const activos = Array.isArray(numbers.activos) ? numbers.activos : []
    activo = activos.find(a => a.ticker === opts.ticker) || { ticker: numbers.ticker, precio: numbers.precio }
    engine = vender
      ? sellAcciones(fs, { ticker: activo.ticker, precio: activo.precio, cantidad })
      : buyAcciones(fs, {
          ticker: activo.ticker, precio: activo.precio, cantidad,
          dividendos: numbers.dividendos, rendimientoPct: numbers.rendimiento_pct,
        })
  } else if (isVentaPropiedad) {
    const filaVenta = Array.isArray(fs.bienes_raices) ? fs.bienes_raices[Number(opts.propiedadIdx)] : null
    const topeVenta = 2 * (Number(filaVenta?.costo_total) || 0)
    if (ofreceCarta === 0 && filaVenta && precioVenta > topeVenta) {
      return { ok: false, message: `El precio de venta no puede superar $${topeVenta.toLocaleString('es-CO')} (2 veces el costo de la propiedad).` }
    }
    engine = sellPropiedad(fs, { index: opts.propiedadIdx, precio: precioVenta, descripcion: opts.propiedadDesc })
  }
  if (engine && !engine.ok) return { ok: false, message: engine.message }

  // ── Validacion de fondos — compras de Mercado (inmobiliario/acciones) y negocios ──
  // El pago inicial (inmobiliario/negocio) o el costo total (acciones) debe
  // salir del ahorro actual; si el jugador reclama una carta cedida, tambien
  // debe cubrir la cuota de reclamo. Ventas e Impulsos no exigen fondos (salvo la cuota).
  // Las entradas de los efectos (p.ej. el reembolso de devolver_negocios) cuentan como ahorro.
  let costoRequerido = 0
  if (!noEffect && isMercado && card.category === 'inmobiliario') costoRequerido = Number(numbers.inicial) || 0
  else if (engine)    costoRequerido = engine.costoRequerido
  else if (isNegocio) costoRequerido = Number(numbers.inicial) || 0
  const totalRequerido = costoRequerido + extraFee
  if (totalRequerido > 0) {
    const ahorro = computeAhorro(fs.flujo_caja) + (efx ? efx.entrada : 0)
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

  // Campos de listas de negocios/propiedades (y sus espejos) cambiados por efectos o
  // por la compra de negocio: se persisten al final, una vez por campo
  const pending = new Map()
  if (efx) {
    for (const row of efx.fc) addFC(row.concepto, row.entrada, row.salida)
    for (const { campo, valor } of efx.patches) pending.set(campo, valor)
  }

  // ── Impulso: pague sale del ahorro; pago_mes queda como gasto recurrente ──
  // Colectivo (avioneta/velero en copropiedad): pague y pago_mes se dividen
  // entre TODOS los jugadores de la sesion, no solo quien la toma.
  if (isImpulso) {
    let pague = Number(numbers.pague)    || 0
    let cuota = Number(numbers.pago_mes) || 0
    if (numbers.colectivo === true) {
      let ids = [spId]
      try {
        const res = await pool.query(
          `SELECT sp.id FROM session_players sp
           JOIN game_sessions gs ON gs.id = sp.session_id
           WHERE gs.code = $1`,
          [code]
        )
        if (res.rows.length > 0) ids = res.rows.map(r => r.id)
      } catch (e) { console.warn('applyCardEffects colectivo (jugadores):', e.message) }

      // Redondeo a centavos para no arrastrar decimales infinitos en la hoja
      pague = Math.round(pague / ids.length * 100) / 100
      cuota = Math.round(cuota / ids.length * 100) / 100

      for (const id of ids) {
        if (id === spId) continue // quien la toma se procesa abajo con su fs en memoria
        try {
          const r = await pool.query(
            `SELECT flujo_caja, gastos_recurrentes FROM financial_statements WHERE session_player_id = $1`, [id]
          )
          if (r.rows.length === 0) continue
          if (pague) {
            const otraFc = Array.isArray(r.rows[0].flujo_caja) ? [...r.rows[0].flujo_caja] : []
            otraFc.push({ concepto: card.title, entrada: 0, salida: pague })
            await patchFS(io, id, 'flujo_caja', otraFc)
          }
          if (cuota) {
            const otrosGastos = Array.isArray(r.rows[0].gastos_recurrentes) ? [...r.rows[0].gastos_recurrentes] : []
            otrosGastos.push({ concepto: card.title, cuota_mensual: cuota })
            await patchFS(io, id, 'gastos_recurrentes', otrosGastos)
          }
          await emitFinancialTotals(io, code, id)
        } catch (e) { console.warn(`applyCardEffects colectivo jugador ${id}:`, e.message) }
      }
    }

    if (pague) addFC(card.title, 0, pague)
    if (cuota) {
      try {
        const gastos = Array.isArray(fs.gastos_recurrentes) ? [...fs.gastos_recurrentes] : []
        gastos.push({ concepto: card.title, cuota_mensual: cuota })
        await patchFS(io, spId, 'gastos_recurrentes', gastos)
      } catch (e) { console.warn('applyCardEffects gastos_recurrentes:', e.message) }
    }
  }

  // ── Negocio (category: negocio): una fila nueva en emprendimientos ─────────
  // El pago inicial sale del ahorro; el resto queda como saldo financiado. Parte de
  // la lista ya modificada por los efectos (devolver_negocios la vacia) y marca la
  // fila exclusivo:true si la carta trae negocio_exclusivo. Recalcula el espejo
  // business_income (regla de 3+ negocios).
  if (isNegocio) {
    if (numbers.inicial) addFC(card.title, 0, Number(numbers.inicial) || 0)
    const base = efx ? efx.fs.emprendimientos : fs.emprendimientos
    const rows = Array.isArray(base) ? [...base] : []
    rows.push({
      descripcion:        card.title,
      costo_total:        numbers.costo,
      saldo:              numbers.saldo || 0,
      flujo_caja_mensual: numbers.ingreso || 0,
      ...(efx?.exclusivo ? { exclusivo: true } : {}),
    })
    pending.set('emprendimientos', rows)
    pending.set('business_income', negocioRentaMirror(rows))
  }

  // ── Inmobiliario (mercado1/2 — category: inmobiliario) ────────────────────
  // Cada carta agrega una fila nueva a bienes_raices (una propiedad por carta,
  // igual que la sub-hoja "Bienes Raíces" del Excel). Los totales de
  // activos_renta / pasivos_buena para "Bienes Raíces" se calculan en el
  // cliente a partir de esta lista — aquí solo se persiste la lista y el
  // espejo de real_estate_income que necesita el resumen del moderador. El
  // pago inicial sale del ahorro (el resto queda financiado via hip_rem).
  if (!noEffect && isMercado && card.category === 'inmobiliario' && numbers.costo) {
    if (numbers.inicial) addFC(card.title, 0, numbers.inicial)
    try {
      const rows = Array.isArray(fs.bienes_raices) ? [...fs.bienes_raices] : []
      rows.push({
        descripcion:        card.title,
        costo_total:        numbers.costo,
        pago_inicial:       numbers.inicial,
        hipoteca:           numbers.hip_rem || 0,
        flujo_caja_mensual: numbers.ingreso,
      })
      await patchFS(io, spId, 'bienes_raices', rows)

      const totalIngreso = rows.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
      await patchFS(io, spId, 'real_estate_income', totalIngreso)
    } catch (e) { console.warn('applyCardEffects bienes_raices:', e.message) }
  }

  // ── Acciones (compra/venta) y venta de propiedad — patches de cardEngine ──
  // Acciones con dividendos van a activos_renta y suman su dividendo mensual a
  // dividend_income (Acciones!D27/E26 del Excel); sin dividendos, activos_capital.
  if (engine) {
    // Descripcion de la propiedad vendida, leida antes de reemplazar bienes_raices
    const propiedadVendida = isVentaPropiedad ? fs.bienes_raices?.[Number(opts.propiedadIdx)]?.descripcion : null
    try {
      for (const { campo, valor } of engine.patches) {
        await patchFS(io, spId, campo, valor)
        // Vender una propiedad cambia el espejo real_estate_income del moderador
        if (campo === 'bienes_raices') {
          const totalIngreso = valor.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
          await patchFS(io, spId, 'real_estate_income', totalIngreso)
        }
      }
      if (engine.dividendDelta) {
        const newDividend = Math.max(0, (Number(fs.dividend_income) || 0) + engine.dividendDelta)
        await patchFS(io, spId, 'dividend_income', newDividend)
      }
    } catch (e) { console.warn('applyCardEffects cardEngine:', e.message) }

    if (isAcciones && vender) addFC(`Venta ${activo.ticker}`, engine.entrada, 0)
    else if (isAcciones)      addFC(`${card.title} (${activo.ticker})`, 0, engine.salida)
    else if (isVentaPropiedad) addFC(`Venta ${propiedadVendida || 'propiedad'}`, engine.entrada, 0)
  }

  // Destino y subtipos demanda (sin venta)/problema/valores/no_interesado sin
  // numbers.efectos: sin efectos automaticos — se ajustan a mano en la hoja financiera

  for (const [campo, valor] of pending) {
    try { await patchFS(io, spId, campo, valor) }
    catch (e) { console.warn(`applyCardEffects ${campo}:`, e.message) }
  }

  if (fcDirty) {
    try { await patchFS(io, spId, 'flujo_caja', fc) }
    catch (e) { console.warn('applyCardEffects flujo_caja:', e.message) }
  }

  await emitFinancialTotals(io, code, spId)
  return { ok: true, message: efx?.message }
}

// ── Turnos ────────────────────────────────────────────────────────────────────

// ms: tiempo hasta el auto-skip (al reanudar una pausa se usa el tiempo restante)
function scheduleAutoSkip(io, code, ms = TURN_MS) {
  const state = gameStates.get(code)
  if (!state) return
  if (state.timerId) clearTimeout(state.timerId)

  state.timerId = setTimeout(() => {
    const s = gameStates.get(code)
    if (!s || s.status !== 'active') return
    io.to(code).emit('game:turn:skipped', { color: getCurrentColor(s) })
    advanceTurn(io, code)
  }, ms)
}

// Termina la partida en memoria: limpia el timer y borra el estado (session:finish)
export function endGame(code) {
  const state = gameStates.get(code)
  if (state?.timerId) clearTimeout(state.timerId)
  gameStates.delete(code)
}

export function advanceTurn(io, code) {
  const state = gameStates.get(code)
  if (!state) return
  if (state.timerId) { clearTimeout(state.timerId); state.timerId = null }
  state.waitingAnswer  = false
  state.pendingAdvance = false

  state.currentIdx = (state.currentIdx + 1) % state.turnOrder.length
  state.deadline   = Date.now() + TURN_MS
  state.turnRolled = false

  io.to(code).emit('game:turn:start', {
    color:    getCurrentColor(state),
    deadline: state.deadline,
    destino:  state.destino,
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
    turnRolled:      false,  // evita doble tiro cuando varios jugadores comparten color
    perception:      {},     // { [spId]: 1|2|3 }
    destino:         {},     // { [color]: { mode: 'double'|'blocked', turns } }
    cardSet:         null,   // { ownerColor, cards: [{ uid, card, status, decisions }] }
    cardSeq:         0,      // contador para uid unico de cada carta sacada
  }
  gameStates.set(code, state)

  io.to(code).emit('game:turn:start', {
    color:    getCurrentColor(state),
    deadline: state.deadline,
    destino:  state.destino,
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
          `SELECT id, session_id, name, color, position FROM session_players WHERE id = $1`,
          [user.sessionPlayerId]
        )
        if (spResult.rows.length === 0) return

        const sp = spResult.rows[0]
        if (sp.color !== currentColor || getCurrentColor(state) !== currentColor) {
          socket.emit('game:error', { message: 'No es tu turno' })
          return
        }
        // Un solo tiro por turno aunque varios jugadores compartan el color
        if (state.turnRolled) return
        state.turnRolled = true

        // Detener timer antes de procesar
        if (state.timerId) { clearTimeout(state.timerId); state.timerId = null }

        // Libertad Financiera del que tira (ingresos de renta > gastos totales) →
        // FREEDOM_DICE dados de movimiento en vez de 1; avanza la suma.
        const fsRoller = await pool.query(
          `SELECT * FROM financial_statements WHERE session_player_id = $1`,
          [sp.id]
        )
        const libertad = computeTotals(fsRoller.rows[0]).libertad

        // Dado(s) de movimiento
        const dice        = Array.from({ length: libertad ? FREEDOM_DICE : 1 }, () => Math.floor(Math.random() * 6) + 1)
        const diceResult  = dice.reduce((a, v) => a + v, 0)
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

        // Actualizar posicion en DB — la ficha es compartida por todo el color
        await pool.query(
          `UPDATE session_players SET position = $1 WHERE session_id = $2 AND color = $3`,
          [newPosition, sp.session_id, sp.color]
        )

        // Recarga por temporada (ver tabla en la cabecera): 0/1 suman, 2/3 restan;
        // 0/2 lanzan un dado, 1/3 dos dados. Se aplica a cada jugador del color,
        // cada uno con su propio Flujo de Efectivo Mensual.
        let rechargeDice  = null
        let rechargeDelta = null
        if (casilla === 'Recarga') {
          const season = Math.floor(newPosition / 6)
          const sign   = season <= 1 ? 1 : -1
          const count  = season % 2 === 0 ? 1 : 2
          const values = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1)
          rechargeDice  = { count, values }
          rechargeDelta = sign * values.reduce((a, v) => a + v, 0) * 100

          try {
            const fsRes = await pool.query(
              `SELECT fs.* FROM financial_statements fs
               JOIN session_players sp ON sp.id = fs.session_player_id
               WHERE sp.session_id = $1 AND sp.color = $2`,
              [sp.session_id, sp.color]
            )
            for (const row of fsRes.rows) {
              const flujo = computeFlujoMensual(row)
              const fc    = Array.isArray(row.flujo_caja) ? [...row.flujo_caja] : []
              if (flujo !== 0) {
                fc.push({ concepto: 'Recarga — flujo mensual', entrada: Math.max(flujo, 0), salida: Math.max(-flujo, 0) })
              }
              fc.push({ concepto: 'Recarga — dados', entrada: Math.max(rechargeDelta, 0), salida: Math.max(-rechargeDelta, 0) })
              await patchFS(io, row.session_player_id, 'flujo_caja', fc)
              await emitFinancialTotals(io, code, row.session_player_id)
            }
          } catch (fsErr) {
            console.warn('Recarga: no se pudo aplicar el flujo mensual:', fsErr.message)
          }
        }

        // Cartas: el servidor elige; un tiro nuevo reemplaza el set anterior.
        // Destino del color solo aplica en Mercado 1/2 y descuenta un turno por tiro.
        const cardType = CASILLA_CARD_TYPE[casilla]
        const destino  = state.destino[sp.color]
        const isMercadoCasilla = casilla === 'Mercado 1' || casilla === 'Mercado 2'
        state.cardSet = null
        if (cardType) {
          const perception = state.perception[sp.id] ?? 1
          const howMany    = destino?.mode === 'double' && isMercadoCasilla ? 2 : 1
          const blocked    = destino?.mode === 'blocked' && isMercadoCasilla
          const cards = []
          for (let i = 0; i < howMany; i++) {
            const card = pickCard(cardType, perception, cards.map(e => e.card.id))
            if (!card) break
            state.cardSeq += 1
            cards.push({
              uid:       `${code}-${state.cardSeq}`,
              card,
              status:    blocked ? 'blocked'
                       : (card.requiresAnswer || card.destinoReward) ? 'awaiting_answer'
                       : 'open',
              decisions: {},
            })
          }
          if (cards.length > 0) state.cardSet = { ownerColor: sp.color, cards }
        }
        if (destino) {
          destino.turns -= 1
          if (destino.turns <= 0) delete state.destino[sp.color]
        }

        // Broadcast resultado
        io.to(code).emit('game:rolled', {
          sessionPlayerId: sp.id,
          color:           sp.color,
          name:            sp.name,
          diceResult,
          dice,
          libertad,
          oldPosition,
          newPosition,
          casilla,
          jumped,
          rechargeDice,
          rechargeDelta,
        })
        // Carta con pregunta: el cronometro queda detenido (sin auto-skip ni
        // avance de turno) hasta que el moderador marque la respuesta o la
        // descarte — ver releaseAnswerHold. Asi el jugador piensa sin presion.
        state.waitingAnswer = hasAwaitingAnswer(state)
        emitCardState(io, code)

        // Avanzar turno despues de que el cliente procese la animacion
        if (!state.waitingAnswer) setTimeout(() => advanceTurn(io, code), 1800)

      } catch (err) {
        console.error('Error en game:roll:', err)
        socket.emit('game:error', { message: 'Error al procesar el turno' })
        // Liberar el turno para que el auto-skip no quede detenido
        if (state.turnRolled && getCurrentColor(state) === currentColor) {
          state.turnRolled = false
          scheduleAutoSkip(io, code)
        }
      }
    })

    // Jugador cambia su nivel de percepcion (define el pool de cartas de sus tiros)
    socket.on('game:perception:set', ({ level }) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code) return
      if (![1, 2, 3].includes(level)) return
      const state = gameStates.get(code)
      if (state) state.perception[user.sessionPlayerId] = level
      io.to(code).emit('game:perception:updated', {
        sessionPlayerId: user.sessionPlayerId,
        level,
      })
    })

    // Busca la carta por uid y el color del jugador que actua (desde la DB, no del cliente).
    // Devuelve null si el socket no es de un jugador o la carta no existe.
    async function getPlayerCardContext(uid) {
      const { user, code } = socket.data
      if (!user || user.role !== 'player' || !code || !uid) return null
      const state = gameStates.get(code)
      const entry = state?.cardSet?.cards.find(e => e.uid === uid)
      if (!entry) return null
      const res = await pool.query(`SELECT color FROM session_players WHERE id = $1`, [user.sessionPlayerId])
      if (res.rows.length === 0) return null
      return { code, state, entry, spId: user.sessionPlayerId, color: res.rows[0].color, ownerColor: state.cardSet.ownerColor }
    }

    // Opciones de compra/venta que el cliente puede mandar al tomar/reclamar una carta
    // (se validan en applyCardEffects contra la carta del servidor)
    const cardOpts = ({ cantidad, operacion, ticker, propiedadIdx, propiedadDesc, precioVenta, negocioIdx, negocioDesc }) =>
      ({ cantidad, operacion, ticker, propiedadIdx, propiedadDesc, precioVenta, negocioIdx, negocioDesc })

    // Jugador del color dueno toma la carta — aplica efectos con la carta del servidor.
    // Si faltan fondos (o la cantidad de acciones es invalida) no se registra la
    // decision: la carta sigue abierta para que pueda pasarla. Una carta colectiva
    // ya cobro a toda la mesa al aplicarse una vez: se cierra para no cobrar de nuevo.
    socket.on('game:card:accept', async ({ uid, ...payload } = {}) => {
      try {
        const ctx = await getPlayerCardContext(uid)
        if (!ctx) return
        const { code, entry, spId, color, ownerColor } = ctx
        if (entry.status !== 'open' || color !== ownerColor || entry.decisions[spId]) return
        // Evita aplicar dos veces si el jugador hace doble clic
        entry.busy = entry.busy || new Set()
        if (entry.busy.has(spId)) return
        entry.busy.add(spId)

        let result
        try {
          result = await applyCardEffects(io, code, spId, entry.card, 0, cardOpts(payload))
        } finally {
          entry.busy.delete(spId)
        }
        if (!result.ok) {
          socket.emit('game:card:funds_error', { message: result.message })
          return
        }
        // Aviso informativo con la carta ya aplicada (p.ej. "No tiene propiedades arrendadas")
        if (result.message) socket.emit('game:card:funds_error', { message: result.message })

        entry.decisions[spId] = 'accepted'
        if (entry.card.numbers?.colectivo === true) entry.status = 'done'
        else await closeIfAllDecided(code, entry, ownerColor)
        emitCardState(io, code)
      } catch (err) {
        console.error('Error en game:card:accept:', err)
      }
    })

    // Jugador del color dueno pasa la carta — si todo el color pasa, queda cedida al lobby
    socket.on('game:card:pass', async ({ uid } = {}) => {
      try {
        const ctx = await getPlayerCardContext(uid)
        if (!ctx) return
        const { code, entry, spId, color, ownerColor } = ctx
        if (entry.status !== 'open' || color !== ownerColor || entry.decisions[spId]) return
        if (entry.busy?.has(spId)) return

        entry.decisions[spId] = 'passed'
        await closeIfAllDecided(code, entry, ownerColor)
        emitCardState(io, code)
      } catch (err) {
        console.error('Error en game:card:pass:', err)
      }
    })

    // Jugador de otro color reclama una carta cedida (paga la cuota y recibe sus efectos).
    // Si no tiene fondos para la cuota + el costo, la carta sigue cedida.
    socket.on('game:card:claim', async ({ uid, ...payload } = {}) => {
      try {
        const ctx = await getPlayerCardContext(uid)
        if (!ctx) return
        const { code, entry, spId, color, ownerColor } = ctx
        if (entry.status !== 'passed' || color === ownerColor || entry.claiming) return
        entry.claiming = true

        let result
        try {
          result = await applyCardEffects(io, code, spId, entry.card, CLAIM_FEE, cardOpts(payload))
        } finally {
          entry.claiming = false
        }
        if (!result.ok) {
          socket.emit('game:card:funds_error', { message: result.message })
          return
        }
        // Aviso informativo con la carta ya aplicada (p.ej. "No tiene propiedades arrendadas")
        if (result.message) socket.emit('game:card:funds_error', { message: result.message })

        entry.status = 'done'
        emitCardState(io, code)
      } catch (err) {
        console.error('Error en game:card:claim:', err)
      }
    })

    // Moderador valida la respuesta de una carta con pregunta.
    // Correcta → la carta queda abierta (Destino con recompensa: 2 cartas en los
    // proximos 2 turnos de Mercado y la carta se cierra). Incorrecta → se descarta
    // (Destino con recompensa: cartas bloqueadas los proximos 2 turnos de Mercado).
    socket.on('game:card:answer', ({ uid, correct } = {}) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'moderator' || !code) return
      const state = gameStates.get(code)
      const entry = state?.cardSet?.cards.find(e => e.uid === uid)
      if (!entry || entry.status !== 'awaiting_answer') return

      const ownerColor = state.cardSet.ownerColor
      if (entry.card.destinoReward) {
        state.destino[ownerColor] = { mode: correct ? 'double' : 'blocked', turns: 2 }
        entry.status = 'done'
        io.to(code).emit('game:destino:state', { destino: state.destino })
      } else {
        entry.status = correct ? 'open' : 'done'
      }
      releaseAnswerHold(io, code)
      emitCardState(io, code)
    })

    // Moderador descarta una carta (con uid) o todas (sin uid), sin efectos financieros
    socket.on('game:card:dismiss', ({ uid } = {}) => {
      const { user, code } = socket.data
      if (!user || user.role !== 'moderator' || !code) return
      const state = gameStates.get(code)
      if (!state) return
      if (uid) {
        const entry = state.cardSet?.cards.find(e => e.uid === uid)
        if (!entry) return
        entry.status = 'done'
      } else {
        state.cardSet = null
      }
      releaseAnswerHold(io, code)
      emitCardState(io, code)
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
      } else if (state.waitingAnswer || state.pendingAdvance) {
        // Reanudar durante la espera de respuesta: sigue detenido hasta que el
        // moderador responda. Si ya respondio estando en pausa, avanza el turno.
        state.status         = 'active'
        state.pausedTimeLeft = null
        io.to(code).emit('game:paused', { paused: false })
        if (state.pendingAdvance) {
          state.pendingAdvance = false
          advanceTurn(io, code)
        }
      } else {
        // Reanuda con el tiempo que quedaba (deadline y timer de auto-skip)
        const timeLeft = state.pausedTimeLeft ?? TURN_MS
        state.status         = 'active'
        state.deadline       = Date.now() + timeLeft
        state.pausedTimeLeft = null
        io.to(code).emit('game:paused',     { paused: false })
        io.to(code).emit('game:turn:start', {
          color:    getCurrentColor(state),
          deadline: state.deadline,
          destino:  state.destino,
        })
        scheduleAutoSkip(io, code, timeLeft)
      }
    })

  })
}
