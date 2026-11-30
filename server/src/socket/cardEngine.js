/*
 * cardEngine.js
 * Logica pura de compra/venta de activos por cartas de mercado (acciones y
 * propiedades). No hace I/O: recibe el financial_statement leido de la DB,
 * calcula el resultado y devuelve los patches que gameSocket.js persiste via
 * patchFS. Nunca muta `fs` ni `card.numbers` (objetos compartidos del mazo).
 *
 * Todas las funciones devuelven:
 *   { ok, message?, costoRequerido, entrada, salida, dividendDelta, patches: [{ campo, valor }] }
 *   costoRequerido → monto que debe cubrir el ahorro (solo compras)
 *   entrada/salida → movimiento a registrar en flujo_caja
 *   dividendDelta  → cambio en dividend_income (positivo en compra, negativo en venta)
 *
 * Acciones: la fila 'Acciones' de activos_renta (con dividendos) o
 * activos_capital (sin dividendos) guarda `holdings`:
 *   [{ ticker, cantidad, costo_compra, dividendo_mensual }]
 * y su costo_compra/costo_inicial = suma de los holdings.
 *
 * Efectos de cartas especificas (numbers.efectos, 8 tipos): resolveEfectos()
 * aplica los pasos en orden y devuelve filas de flujo_caja + patches con los
 * espejos de ingresos recalculados (ver su docstring y card-effects-spec.md).
 */

const ACTIVO_LABELS = {
  activos_capital: ['Emprendimientos', 'Servicios Profesionales', 'Negocios Percepción 1', 'Acciones'],
  activos_renta:   ['Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales', 'Acciones'],
}

const defaultActivos = (field) => ACTIVO_LABELS[field].map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))

// Ticker centinela: filas 'Acciones' escritas antes de existir `holdings`
// acumulaban costo_compra directo. Al tocar esa fila por primera vez se
// convierte ese costo en un holding '__legacy__' para no perderlo al
// recalcular la suma desde holdings. Un ticker real nunca choca con este valor.
export const LEGACY_TICKER = '__legacy__'

const num = (x) => Number(x) || 0

const FILA_CAMBIO = 'La fila elegida ya no coincide con su estado financiero; vuelva a abrir el selector.'

const result = (extra) => ({ ok: true, costoRequerido: 0, entrada: 0, salida: 0, dividendDelta: 0, patches: [], ...extra })
const fail = (message) => ({ ...result({}), ok: false, message })

// Copia de las filas de activos (holdings incluidos) — nunca muta la original.
function cloneActivoRows(rows) {
  return rows.map(r => {
    if (Array.isArray(r.holdings)) return { ...r, holdings: r.holdings.map(h => ({ ...h })) }
    if (r.tipo !== 'Acciones') return { ...r }
    const costoPrevio = num(r.costo_compra)
    const holdings = costoPrevio > 0
      ? [{ ticker: LEGACY_TICKER, cantidad: 1, costo_compra: costoPrevio, dividendo_mensual: 0 }]
      : []
    return { ...r, holdings }
  })
}

// Filas de un campo de activos listas para editar, con la fila 'Acciones' garantizada.
function activoRowsWithAcciones(fs, field) {
  const source = Array.isArray(fs[field]) && fs[field].length > 0 ? fs[field] : defaultActivos(field)
  const rows = cloneActivoRows(source)
  let idx = rows.findIndex(r => r.tipo === 'Acciones')
  if (idx === -1) {
    rows.push({ tipo: 'Acciones', costo_compra: 0, costo_inicial: 0, holdings: [] })
    idx = rows.length - 1
  }
  if (!Array.isArray(rows[idx].holdings)) rows[idx].holdings = []
  return { rows, row: rows[idx] }
}

// costo_compra y costo_inicial de la fila = suma de holdings
function syncRowTotals(row) {
  row.costo_compra  = row.holdings.reduce((a, h) => a + num(h.costo_compra), 0)
  row.costo_inicial = row.costo_compra
}

/**
 * Compra `cantidad` acciones de `ticker` a `precio`. Con dividendos van a
 * activos_renta y generan dividendo mensual = cantidad × precio × rendimientoPct / 100.
 */
export function buyAcciones(fs, { ticker, precio, cantidad, dividendos, rendimientoPct }) {
  const n = num(cantidad)
  const p = num(precio)
  if (!ticker || !(Number.isInteger(n) && n > 0)) return fail('Cantidad de acciones invalida.')

  const field = dividendos === true ? 'activos_renta' : 'activos_capital'
  const { rows, row } = activoRowsWithAcciones(fs, field)

  const costoTotal = n * p
  const dividendoMensual = dividendos === true ? costoTotal * num(rendimientoPct) / 100 : 0

  const idx = row.holdings.findIndex(h => h.ticker === ticker)
  if (idx === -1) {
    row.holdings.push({ ticker, cantidad: n, costo_compra: costoTotal, dividendo_mensual: dividendoMensual })
  } else {
    const h = row.holdings[idx]
    row.holdings[idx] = {
      ...h,
      cantidad:          num(h.cantidad) + n,
      costo_compra:      num(h.costo_compra) + costoTotal,
      dividendo_mensual: num(h.dividendo_mensual) + dividendoMensual,
    }
  }
  syncRowTotals(row)

  return result({
    costoRequerido: costoTotal,
    salida:         costoTotal,
    dividendDelta:  dividendoMensual,
    patches:        [{ campo: field, valor: rows }],
  })
}

/**
 * Vende hasta `cantidad` acciones de `ticker` al `precio` de la carta. Busca
 * el holding en activos_renta y activos_capital. Venta parcial prorratea
 * costo_compra y dividendo_mensual; venta total elimina el holding.
 */
export function sellAcciones(fs, { ticker, precio, cantidad }) {
  const n = num(cantidad)
  if (!ticker || !(Number.isInteger(n) && n > 0)) return fail('Cantidad de acciones invalida.')

  for (const field of ['activos_renta', 'activos_capital']) {
    if (!Array.isArray(fs[field])) continue
    const accionesRow = fs[field].find(r => r.tipo === 'Acciones')
    if (!accionesRow || !Array.isArray(accionesRow.holdings)) continue
    if (!accionesRow.holdings.some(h => h.ticker === ticker && num(h.cantidad) > 0)) continue

    const { rows, row } = activoRowsWithAcciones(fs, field)
    const idx = row.holdings.findIndex(h => h.ticker === ticker)
    const h = row.holdings[idx]
    const tenida   = num(h.cantidad)
    const vendida  = Math.min(n, tenida)
    const restante = tenida - vendida
    const fraccionVendida = vendida / tenida
    const dividendoVendido = num(h.dividendo_mensual) * fraccionVendida

    if (restante > 0) {
      row.holdings[idx] = {
        ...h,
        cantidad:          restante,
        costo_compra:      num(h.costo_compra) * (restante / tenida),
        dividendo_mensual: num(h.dividendo_mensual) - dividendoVendido,
      }
    } else {
      row.holdings.splice(idx, 1)
    }
    syncRowTotals(row)

    return result({
      entrada:       vendida * num(precio),
      dividendDelta: -dividendoVendido,
      patches:       [{ campo: field, valor: rows }],
    })
  }

  return fail(`No tiene acciones de ${ticker} para vender.`)
}

/**
 * Vende la propiedad `index` de bienes_raices a `precio`. La entrada es el
 * precio menos la hipoteca de la fila (nunca negativa). Si llega `descripcion`
 * (la que vio el cliente), debe coincidir con la fila: evita vender otra
 * propiedad si la lista cambio desde que se abrio el selector.
 */
export function sellPropiedad(fs, { index, precio, descripcion }) {
  const rows = Array.isArray(fs.bienes_raices) ? fs.bienes_raices : []
  const i = Number(index)
  if (!Number.isInteger(i) || i < 0 || i >= rows.length) return fail('Propiedad no encontrada.')
  if (descripcion != null && (rows[i].descripcion || '') !== descripcion) return fail(FILA_CAMBIO)

  const fila = rows[i]
  return result({
    entrada: Math.max(0, num(precio) - num(fila.hipoteca)),
    patches: [{ campo: 'bienes_raices', valor: rows.filter((_, j) => j !== i).map(r => ({ ...r })) }],
  })
}

// ── Efectos de cartas especificas (numbers.efectos) ──────────────────────────
// Spec: docs/context/tools/card-effects-spec.md. Cada carta trae un array de
// pasos que se aplican en orden sobre una copia del estado financiero.

// Fila "activa" de una lista de negocios/propiedades — misma regla que la hoja
const isActiva = (r) => !!(r.descripcion || r.costo_total || r.saldo || r.hipoteca || r.flujo_caja_mensual)

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

const copyList = (x) => (Array.isArray(x) ? x.map(r => ({ ...r })) : [])

const round2 = (x) => Math.round(x * 100) / 100

// Espejo de Emprendimientos / Servicios Profesionales para el moderador y la
// Recarga: con 3+ negocios activos el ingreso se duplica y pasa a renta; con
// menos, es ingreso activo (no cuenta aqui). = computeNegocioIncome().ingresoRenta del cliente.
export function negocioRentaMirror(rows) {
  const active = (Array.isArray(rows) ? rows : []).filter(isActiva)
  if (active.length < 3) return 0
  return active.reduce((a, r) => a + num(r.flujo_caja_mensual), 0) * 2
}

// Espejo de Bienes Raices: real_estate_income = Σ flujo_caja_mensual
export function bienesRaicesMirror(rows) {
  return (Array.isArray(rows) ? rows : []).reduce((a, r) => a + num(r.flujo_caja_mensual), 0)
}

const MIRRORS = {
  emprendimientos:         ['business_income',     negocioRentaMirror],
  servicios_profesionales: ['professional_income', negocioRentaMirror],
  bienes_raices:           ['real_estate_income',  bienesRaicesMirror],
}

// true si el jugador ya tiene un negocio de dedicacion exclusiva (negocio_exclusivo)
export function tieneNegocioExclusivo(fs) {
  return [...copyList(fs.emprendimientos), ...copyList(fs.servicios_profesionales)].some(r => r.exclusivo === true)
}

// Elige la fila sobre la que actua un paso. `nombre` filtra por descripcion
// (null = cualquier fila). `idx` es el indice que eligio el cliente y `desc` la
// descripcion que vio: si no coinciden con la fila actual se rechaza. Sin idx
// se usa la primera fila que coincide.
function pickRow(rows, { nombre, idx, desc, noMatch }) {
  const matches = rows.map((r, i) => i).filter(i => nombre == null || sameName(rows[i].descripcion, nombre))
  if (matches.length === 0) return { ok: false, message: noMatch }
  if (idx == null || idx === '') return { ok: true, index: matches[0] }
  const i = Number(idx)
  if (!matches.includes(i)) return { ok: false, message: noMatch }
  if (desc != null && (rows[i].descripcion || '') !== desc) return { ok: false, message: FILA_CAMBIO }
  return { ok: true, index: i }
}

/**
 * Aplica los pasos de numbers.efectos sobre una copia de `fs`.
 * ctx: { titulo, negocioIdx, negocioDesc, propiedadIdx, propiedadDesc }
 * Devuelve { ok, message?, fs, fc: [{concepto, entrada, salida}], patches, exclusivo, entrada, salida }
 *   fs        → copia con los cambios (la usa la compra de negocio que sigue a devolver_negocios)
 *   fc        → filas a agregar a flujo_caja, en orden
 *   patches   → listas cambiadas + sus espejos (business_income, professional_income, real_estate_income)
 *   exclusivo → la fila del negocio que se compra debe llevar exclusivo: true
 *   message   → con ok:true es informativo (p.ej. "No tiene propiedades arrendadas")
 * Si un paso exige un negocio/propiedad que el jugador no tiene → ok:false y nada se aplica.
 */
export function resolveEfectos(fs, pasos, ctx = {}) {
  const w = { ...fs }
  const changed = new Set()
  const fc = []
  let exclusivo = false
  let message

  for (const paso of Array.isArray(pasos) ? pasos : []) {
    switch (paso.tipo) {
      // Bono por Recarga / multiplicador: cambian el flujo mensual del negocio
      case 'bono_recarga':
      case 'multiplicar_flujo_negocio': {
        const rows = copyList(w.emprendimientos)
        const pick = pickRow(rows, { nombre: paso.negocio, idx: ctx.negocioIdx, desc: ctx.negocioDesc, noMatch: `No tiene el negocio "${paso.negocio}".` })
        if (!pick.ok) return { ...fail(pick.message), fc: [] }
        const r = rows[pick.index]
        rows[pick.index] = paso.tipo === 'bono_recarga'
          ? { ...r, flujo_caja_mensual: num(r.flujo_caja_mensual) + num(paso.monto), inversionista: true }
          : { ...r, flujo_caja_mensual: num(r.flujo_caja_mensual) * num(paso.factor) }
        w.emprendimientos = rows
        changed.add('emprendimientos')
        break
      }

      // El comprador paga `precio` y asume el saldo pendiente: la fila desaparece con su deuda
      case 'venta_negocio': {
        const rows = copyList(w.emprendimientos)
        const pick = pickRow(rows, { nombre: paso.negocio, idx: ctx.negocioIdx, desc: ctx.negocioDesc, noMatch: `No tiene el negocio "${paso.negocio}".` })
        if (!pick.ok) return { ...fail(pick.message), fc: [] }
        fc.push({ concepto: `Venta ${rows[pick.index].descripcion}`, entrada: num(paso.precio), salida: 0 })
        w.emprendimientos = rows.filter((_, i) => i !== pick.index)
        changed.add('emprendimientos')
        break
      }

      // Venta a precio fijo de una propiedad del tipo que nombra la carta
      case 'venta_propiedad': {
        const rows = copyList(w.bienes_raices)
        const pick = pickRow(rows, { nombre: paso.propiedad, idx: ctx.propiedadIdx, desc: ctx.propiedadDesc, noMatch: `No tiene la propiedad "${paso.propiedad}".` })
        if (!pick.ok) return { ...fail(pick.message), fc: [] }
        const fila = rows[pick.index]
        fc.push({ concepto: `Venta ${fila.descripcion}`, entrada: Math.max(0, num(paso.precio) - num(fila.hipoteca)), salida: 0 })
        w.bienes_raices = rows.filter((_, i) => i !== pick.index)
        changed.add('bienes_raices')
        break
      }

      // Abogado / reparaciones: multiplo del flujo mensual (en valor absoluto)
      case 'pago_multiplo_flujo_propiedad': {
        const rows = copyList(w.bienes_raices)
        if (rows.length === 0) { message = 'No tiene propiedades arrendadas.'; break }
        let monto
        if (paso.alcance === 'todas') {
          monto = rows.reduce((a, r) => a + num(paso.multiplo) * Math.abs(num(r.flujo_caja_mensual)), 0)
        } else {
          if ((ctx.propiedadIdx == null || ctx.propiedadIdx === '') && rows.length > 1) {
            return { ...fail('Elija la propiedad afectada.'), fc: [] }
          }
          const pick = pickRow(rows, { nombre: null, idx: ctx.propiedadIdx, desc: ctx.propiedadDesc, noMatch: 'Propiedad no encontrada.' })
          if (!pick.ok) return { ...fail(pick.message), fc: [] }
          monto = num(paso.multiplo) * Math.abs(num(rows[pick.index].flujo_caja_mensual))
        }
        if (monto > 0) fc.push({ concepto: ctx.titulo || 'Pago propiedad', entrada: 0, salida: monto })
        break
      }

      // Hijo: % del salario como gasto mensual permanente
      case 'gasto_mensual_pct_salario': {
        const cuota = round2(num(w.salario) * num(paso.pct) / 100)
        if (cuota > 0) {
          w.gastos_recurrentes = [...copyList(w.gastos_recurrentes), { concepto: paso.concepto, cuota_mensual: cuota }]
          changed.add('gastos_recurrentes')
        }
        break
      }

      // Devuelve todos los Emprendimientos y Servicios Profesionales; el banco
      // reembolsa lo invertido (pago inicial = costo_total − saldo) y la deuda se cancela
      case 'devolver_negocios': {
        const rows = [...copyList(w.emprendimientos), ...copyList(w.servicios_profesionales)]
        const reembolso = rows.reduce((a, r) => a + Math.max(0, num(r.costo_total) - num(r.saldo)), 0)
        w.emprendimientos = []
        w.servicios_profesionales = []
        changed.add('emprendimientos')
        changed.add('servicios_profesionales')
        if (reembolso > 0) fc.push({ concepto: 'Devolución negocios', entrada: reembolso, salida: 0 })
        break
      }

      case 'negocio_exclusivo':
        exclusivo = true
        break

      default:
        return { ...fail(`Efecto de carta desconocido: ${paso.tipo}`), fc: [] }
    }
  }

  const patches = []
  for (const campo of changed) {
    patches.push({ campo, valor: w[campo] })
    if (MIRRORS[campo]) {
      const [espejo, calc] = MIRRORS[campo]
      w[espejo] = calc(w[campo])
      patches.push({ campo: espejo, valor: w[espejo] })
    }
  }

  return {
    ok: true,
    message,
    fs: w,
    fc,
    patches,
    exclusivo,
    entrada: fc.reduce((a, r) => a + r.entrada, 0),
    salida:  fc.reduce((a, r) => a + r.salida, 0),
  }
}
