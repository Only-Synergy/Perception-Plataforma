/*
 * FinancialStatement.jsx
 * Pagina standalone que replica el formato de la hoja Excel del juego.
 * Se abre en ventana nueva: /financial-statement?id=SESSION_PLAYER_ID. El JWT
 * no va en la URL: se lee de sessionStorage ('token', igual que AuthContext),
 * que la ventana hereda del tablero al abrirse con window.open sin 'noopener'.
 * Los campos editables se guardan con debounce de 800ms via PATCH.
 * Los campos calculados se actualizan en tiempo real con useMemo.
 * Escucha financial:update via Socket.io para actualizaciones externas.
 *
 * Algunos gastos e ingresos ya no son campos libres — se calculan igual que
 * en la hoja Excel original (ver Hoja Básica.xlsx): los gastos de préstamos
 * salen de un % del saldo del pasivo correspondiente, y los ingresos de
 * Bienes Raíces / Emprendimientos / Servicios Profesionales / Negocios
 * Percepción 1 salen de listas de negocios individuales (una fila por
 * propiedad/negocio) en vez de un solo campo acumulado. Las cartas de
 * mercado inmobiliario agregan filas a esa lista automáticamente
 * (ver gameSocket.js) — el jugador también puede agregar filas a mano.
 * `gastos_recurrentes` (cuotas mensuales de cartas de Impulso) se muestra en
 * Gastos Emocionales como filas de solo lectura; la fila Acciones de activos
 * guarda `holdings` (compra/venta por ticker) que se conservan al editarla.
 */

import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import { BASE_URL as API } from '../services/api'
import { SOCKET_URL } from '../hooks/useSocket'

// Debounce por campo a nivel de modulo (no useRef): la hoja es una pagina
// standalone con una sola instancia por ventana, y asi el compilador de React no
// marca como "acceso a ref en render" los handlers que se pasan dentro de listas.
const debounceTimers = new Map()
function debounceByKey(key, fn, ms) {
  clearTimeout(debounceTimers.get(key))
  debounceTimers.set(key, setTimeout(fn, ms))
}

const fmt = (n) => {
  const num = Number(n)
  return isNaN(num) ? '0' : num.toLocaleString('es-CO')
}

// --- Valores por defecto para JSONB ---

// "Bienes Raíces" solo aparece en Activos de Renta (las cartas siempre generan
// renta); "Negocios Percepción 1" solo aparece en Activos de Capital — igual
// que en el Excel (no tiene columna de renta propia).
const ACTIVO_CAPITAL_LABELS = ['Emprendimientos', 'Servicios Profesionales', 'Negocios Percepción 1', 'Acciones']
const ACTIVO_RENTA_LABELS   = ['Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales', 'Acciones']
const DEFAULT_ACTIVOS_CAPITAL = ACTIVO_CAPITAL_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))
const DEFAULT_ACTIVOS_RENTA   = ACTIVO_RENTA_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))

const PASIVOS_BUENA_LABELS = [
  'Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales', 'Negocios Percepción 1',
  'Préstamos Bancarios', 'Deudas Terceros', 'Crédito Estudiantil',
]
const PASIVOS_MALA_LABELS = [
  'Hipoteca', 'Bancos Caprichos', 'Deudas Terceros Caprichos',
  'Tarjetas de Crédito', 'Crédito Automóviles', 'Préstamo Bancario Personal',
]
const DEFAULT_PASIVOS_BUENA = PASIVOS_BUENA_LABELS.map(desc => ({ desc, saldo: 0 }))
const DEFAULT_PASIVOS_MALA  = PASIVOS_MALA_LABELS.map(desc => ({ desc, saldo: 0 }))

const DEFAULT_EMPRENDIMIENTOS         = []
const DEFAULT_SERVICIOS_PROFESIONALES = []
const DEFAULT_NEGOCIOS_PERCEPCION_1   = []
const DEFAULT_BIENES_RAICES           = []
const NEGOCIO_ROW      = () => ({ descripcion: '', costo_total: 0, cuota_inicial: 0, saldo: 0, flujo_caja_mensual: 0 })
const BIENES_RAIZ_ROW  = () => ({ descripcion: '', costo_total: 0, pago_inicial: 0, hipoteca: 0, flujo_caja_mensual: 0 })

const INITIAL_FC = () => []

const DEFAULTS = {
  nombre: '', profesion: '',
  salario: 0,
  real_estate_income: 0, business_income: 0, professional_income: 0, dividend_income: 0,
  salary_tax: 0, rent: 0, food: 0, transport: 0, clothing: 0,
  hijos: 0, costo_por_hijo: 0,
  mortgage: 0, car_payment: 0, credit_cards: 0, personal_loan: 0,
  recreacion_familiar: 0, recreacion_personal: 0, caprichos: 0,
  activos_capital: DEFAULT_ACTIVOS_CAPITAL,
  activos_renta:   DEFAULT_ACTIVOS_RENTA,
  pasivos_buena:   DEFAULT_PASIVOS_BUENA,
  pasivos_mala:    DEFAULT_PASIVOS_MALA,
  bienes_raices:           DEFAULT_BIENES_RAICES,
  emprendimientos:         DEFAULT_EMPRENDIMIENTOS,
  servicios_profesionales: DEFAULT_SERVICIOS_PROFESIONALES,
  negocios_percepcion_1:   DEFAULT_NEGOCIOS_PERCEPCION_1,
  flujo_caja:      INITIAL_FC(),
  gastos_recurrentes: [],
}

// Agrega las filas de pasivos que falten (por datos guardados antes de un cambio de esquema)
function ensurePasivoRows(stored, labels) {
  const arr = Array.isArray(stored) ? [...stored] : []
  labels.forEach(desc => {
    if (!arr.some(r => r.desc === desc)) arr.push({ desc, saldo: 0 })
  })
  return arr
}

// Igual pero para activos_capital/activos_renta (clave "tipo")
function ensureActivoRows(stored, labels) {
  const arr = Array.isArray(stored) ? [...stored] : []
  labels.forEach(tipo => {
    if (!arr.some(r => r.tipo === tipo)) arr.push({ tipo, costo_compra: 0, costo_inicial: 0 })
  })
  return arr
}

// Regla del negocio (Emprendimientos / Servicios Profesionales): con 3 o más
// negocios activos el ingreso se duplica y pasa a Ingresos de Renta; con
// menos de 3, cuenta una sola vez como ingreso activo. Misma fuente alimenta
// las tablas de Activos (capital/renta) y el saldo en Pasivos (deuda buena).
function computeNegocioIncome(rows) {
  const active = (rows || []).filter(r => r.descripcion || r.costo_total || r.saldo || r.flujo_caja_mensual)
  const count       = active.length
  const sumaFlujo   = active.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0)
  const sumaCosto   = active.reduce((a, r) => a + (Number(r.costo_total) || 0), 0)
  const sumaInicial = active.reduce((a, r) => a + (Number(r.cuota_inicial) || 0), 0)
  const sumaSaldo   = active.reduce((a, r) => a + (Number(r.saldo) || 0), 0)
  const esRenta = count >= 3
  return {
    count,
    ingresoActivo:  esRenta ? 0 : sumaFlujo,
    ingresoRenta:   esRenta ? sumaFlujo * 2 : 0,
    costoCapital:   esRenta ? 0 : sumaCosto,
    inicialCapital: esRenta ? 0 : sumaInicial,
    costoRenta:     esRenta ? sumaCosto : 0,
    inicialRenta:   esRenta ? sumaInicial : 0,
    saldoPasivo:    sumaSaldo,
  }
}

// Negocios Percepción 1: sin regla de umbral — siempre cuenta una vez como
// ingreso activo y siempre va en Activos de Capital (no tiene lado "renta").
function computeNegociosPercepcion(rows) {
  const active = (rows || []).filter(r => r.descripcion || r.costo_total || r.saldo || r.flujo_caja_mensual)
  return {
    count:   active.length,
    ingreso: active.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0),
    costo:   active.reduce((a, r) => a + (Number(r.costo_total) || 0), 0),
    inicial: active.reduce((a, r) => a + (Number(r.cuota_inicial) || 0), 0),
    saldo:   active.reduce((a, r) => a + (Number(r.saldo) || 0), 0),
  }
}

// Bienes Raíces: siempre ingreso de renta (todas las cartas de inmobiliario
// generan flujo mensual), siempre en Activos de Renta y en Pasivos — Deuda
// Buena (la hipoteca de una propiedad de inversión no es la misma que la
// hipoteca de vivienda propia en Pasivos — Deuda Mala).
function computeBienesRaices(rows) {
  const active = (rows || []).filter(r => r.descripcion || r.costo_total || r.hipoteca || r.flujo_caja_mensual)
  return {
    count:    active.length,
    ingreso:  active.reduce((a, r) => a + (Number(r.flujo_caja_mensual) || 0), 0),
    costo:    active.reduce((a, r) => a + (Number(r.costo_total) || 0), 0),
    inicial:  active.reduce((a, r) => a + (Number(r.pago_inicial) || 0), 0),
    hipoteca: active.reduce((a, r) => a + (Number(r.hipoteca) || 0), 0),
  }
}

// --- Estilos inline (Excel-like) ---

const S = {
  page:  { background: '#fff', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 11, padding: '20px 28px', minHeight: '100vh', color: '#222' },
  table: { borderCollapse: 'collapse', width: '100%', marginBottom: 0 },
  th:    { background: '#8B0000', color: '#fff', fontWeight: 'bold', fontSize: 11, padding: '4px 7px', textAlign: 'left',  border: '1px solid #aaa' },
  tdh:   { background: '#BF8F00', color: '#fff', fontWeight: 'bold', fontSize: 11, padding: '4px 7px', textAlign: 'left',  border: '1px solid #aaa' },
  tg:    { background: '#70AD47', color: '#fff', fontWeight: 'bold', fontSize: 11, padding: '4px 7px', textAlign: 'left',  border: '1px solid #aaa' },
  thR:   { background: '#8B0000', color: '#fff', fontWeight: 'bold', fontSize: 11, padding: '4px 7px', textAlign: 'right', border: '1px solid #aaa' },
  td:    { fontSize: 11, padding: '2px 7px', border: '1px solid #ddd' },
  tdR:   { fontSize: 11, padding: '2px 7px', border: '1px solid #ddd', textAlign: 'right' },
  tdC:   { fontSize: 11, padding: '2px 7px', border: '1px solid #ddd', textAlign: 'right', background: '#e8e8e8', cursor: 'default' },
  inp:   { border: 'none', background: 'transparent', textAlign: 'right',  width: '100%', fontSize: 11, fontFamily: 'inherit', outline: 'none' },
  inpL:  { border: 'none', background: 'transparent', textAlign: 'left',   width: '100%', fontSize: 11, fontFamily: 'inherit', outline: 'none' },
  total: { background: '#c8dfc8', fontWeight: 'bold' },
  grand: { background: '#8aba8a', fontWeight: 'bold', fontSize: 12 },
  fPos:  { background: '#c8dfc8', fontWeight: 'bold', fontSize: 12 },
  fNeg:  { background: '#f0b8b8', fontWeight: 'bold', fontSize: 12 },
  alt:   (i) => ({ background: i % 2 === 0 ? '#fff' : '#f5f5f5' }),
  scrollBox: { maxHeight: 280, overflowY: 'auto', border: '1px solid #ddd', borderTop: 'none' },
  addBtn: { fontSize: 11, padding: '4px 10px', marginTop: 6, cursor: 'pointer', background: '#8B0000', color: '#fff', border: 'none', borderRadius: 2 },
  banner: { background: '#c8dfc8', border: '1px solid #6a9c6a', color: '#1a5c1a', fontWeight: 'bold', padding: '7px 12px', marginBottom: 12, fontSize: 12, borderRadius: 2 },
}

// Celda calculada (no editable)
const Calc = ({ value, style }) => (
  <td style={{ ...S.tdC, ...style }}>{fmt(value)}</td>
)

// Tabla editable y con scroll para listas de negocios (Emprendimientos,
// Servicios Profesionales, Negocios Percepción 1) — misma forma de fila.
function NegocioLedger({ title, badge, rows, update, add }) {
  return (
    <div>
      <div style={S.scrollBox}>
        <table style={S.table}>
          <thead>
            <tr><td colSpan={5} style={S.th}>{title}{badge}</td></tr>
            <tr>
              <td style={{ ...S.th, width: '32%' }}>Descripción</td>
              <td style={S.thR}>Costo Total</td>
              <td style={S.thR}>Cuota Inicial</td>
              <td style={S.thR}>Saldo</td>
              <td style={S.thR}>Flujo Mensual</td>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: '#999' }}>Sin negocios registrados</td></tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} style={S.alt(i)}>
                <td style={{ ...S.td, width: '32%' }}>
                  <input type="text" value={row.descripcion || ''} onChange={e => update(i, 'descripcion', e.target.value)} style={S.inpL} />
                </td>
                <td style={S.tdR}><input type="number" value={row.costo_total || 0} onChange={e => update(i, 'costo_total', e.target.value)} style={S.inp} /></td>
                <td style={S.tdR}><input type="number" value={row.cuota_inicial || 0} onChange={e => update(i, 'cuota_inicial', e.target.value)} style={S.inp} /></td>
                <td style={S.tdR}><input type="number" value={row.saldo || 0} onChange={e => update(i, 'saldo', e.target.value)} style={S.inp} /></td>
                <td style={S.tdR}><input type="number" value={row.flujo_caja_mensual || 0} onChange={e => update(i, 'flujo_caja_mensual', e.target.value)} style={S.inp} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={add} style={S.addBtn}>+ Agregar negocio</button>
    </div>
  )
}

export default function FinancialStatement() {
  const [params]         = useSearchParams()
  const sessionPlayerId  = params.get('id')
  // Token heredado del tablero (copia del sessionStorage de la ventana que la abrio)
  const [token]          = useState(() => sessionStorage.getItem('token'))
  const paramsError      = !sessionPlayerId || !token
    ? 'Abre el estado financiero desde el tablero del juego'
    : ''

  const [data,    setData]    = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  // Cargar datos iniciales
  useEffect(() => {
    if (paramsError) return

    fetch(`${API}/financial-statements/${sessionPlayerId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async r => {
        if (!r.ok) {
          const body = await r.text().catch(() => '')
          console.error(`[FinancialStatement] HTTP ${r.status}:`, body)
          throw new Error(`HTTP ${r.status}`)
        }
        return r.json()
      })
      .then(row => {
        // Filas de flujo_caja totalmente vacías (formato anterior, de tamaño fijo) se descartan al cargar.
        const fc = Array.isArray(row.flujo_caja)
          ? row.flujo_caja.filter(r => r.concepto || r.entrada || r.salida)
          : []
        setData({
          ...DEFAULTS,
          ...row,
          flujo_caja:      fc,
          activos_capital: ensureActivoRows(row.activos_capital, ACTIVO_CAPITAL_LABELS),
          activos_renta:   ensureActivoRows(row.activos_renta,   ACTIVO_RENTA_LABELS),
          pasivos_buena:   ensurePasivoRows(row.pasivos_buena, PASIVOS_BUENA_LABELS),
          pasivos_mala:    ensurePasivoRows(row.pasivos_mala,  PASIVOS_MALA_LABELS),
          bienes_raices:           Array.isArray(row.bienes_raices)           ? row.bienes_raices           : DEFAULT_BIENES_RAICES,
          emprendimientos:         Array.isArray(row.emprendimientos)         ? row.emprendimientos         : DEFAULT_EMPRENDIMIENTOS,
          servicios_profesionales: Array.isArray(row.servicios_profesionales) ? row.servicios_profesionales : DEFAULT_SERVICIOS_PROFESIONALES,
          negocios_percepcion_1:   Array.isArray(row.negocios_percepcion_1)   ? row.negocios_percepcion_1   : DEFAULT_NEGOCIOS_PERCEPCION_1,
          gastos_recurrentes:      Array.isArray(row.gastos_recurrentes)      ? row.gastos_recurrentes      : [],
        })
        setLoading(false)
      })
      .catch(err => { setError(`Error al cargar el estado financiero (${err.message})`); setLoading(false) })
  }, [sessionPlayerId, token, paramsError])

  // Socket — actualizaciones externas del servidor
  useEffect(() => {
    if (!token) return
    const socket = io(SOCKET_URL, { auth: { token } })
    socket.on('financial:update', ({ field, value }) => {
      setData(prev => ({ ...prev, [field]: value }))
    })
    return () => socket.disconnect()
  }, [token])

  // Persistir campo con debounce
  const save = (field, value) => {
    debounceByKey(field, () => {
      fetch(`${API}/financial-statements/${sessionPlayerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ field, value }),
      }).catch(console.error)
    }, 800)
  }

  const set    = (field, value)  => { setData(prev => ({ ...prev, [field]: value })); save(field, value) }
  const setNum = (field, val)    => set(field, Number(val) || 0)

  // Campos calculados con useMemo
  const c = useMemo(() => {
    const d  = data
    const br = computeBienesRaices(d.bienes_raices)
    const emp = computeNegocioIncome(d.emprendimientos)
    const sp  = computeNegocioIncome(d.servicios_profesionales)
    const np  = computeNegociosPercepcion(d.negocios_percepcion_1)

    const total_ingresos         = d.salario + emp.ingresoActivo + sp.ingresoActivo + np.ingreso
    const total_ingresos_pasivos = br.ingreso + emp.ingresoRenta + sp.ingresoRenta + d.dividend_income
    const ingresos_totales       = total_ingresos + total_ingresos_pasivos

    const pasivoEstudiantil       = (d.pasivos_buena || []).find(r => r.desc === 'Crédito Estudiantil')?.saldo || 0
    const pasivoPrestamosBancarios= (d.pasivos_buena || []).find(r => r.desc === 'Préstamos Bancarios')?.saldo || 0
    const pasivoDeudasTerceros    = (d.pasivos_buena || []).find(r => r.desc === 'Deudas Terceros')?.saldo || 0
    const pasivoPrestamoPersonal  = (d.pasivos_mala  || []).find(r => r.desc === 'Préstamo Bancario Personal')?.saldo || 0

    const gasto_prestamo_estudiantil     = pasivoEstudiantil * 0.006
    const gasto_prestamos_bancarios      = pasivoPrestamosBancarios * 0.015
    const gasto_deudas_terceros          = pasivoDeudasTerceros * 0.03
    const gasto_prestamo_personal        = pasivoPrestamoPersonal * 0.015
    // Cuotas mensuales permanentes que dejan las cartas de Impulso (pago_mes)
    const gastos_recurrentes             = (d.gastos_recurrentes || []).reduce((a, g) => a + (Number(g.cuota_mensual) || 0), 0)

    const gastos_mantenimiento   = d.salary_tax + d.rent + d.clothing + d.food + gasto_prestamo_estudiantil + d.transport + (d.hijos * d.costo_por_hijo)
    const gastos_emocionales     = d.mortgage + d.car_payment + d.credit_cards + d.personal_loan + d.recreacion_familiar + d.recreacion_personal + d.caprichos + gasto_prestamo_personal + gastos_recurrentes
    const gastos_inversion       = gasto_prestamos_bancarios + gasto_deudas_terceros
    const gastos_totales         = gastos_mantenimiento + gastos_emocionales + gastos_inversion
    const flujo_mensual          = ingresos_totales - gastos_totales
    const cuanto_falta           = Math.max(0, gastos_totales - total_ingresos_pasivos)
    const libertadFinanciera     = total_ingresos_pasivos > gastos_totales

    // Saldo acumulado fila a fila: Σ(entrada − salida)
    const fcRows = []
    let saldoAcum = 0
    for (const row of d.flujo_caja || []) {
      saldoAcum += (Number(row.entrada) || 0) - (Number(row.salida) || 0)
      fcRows.push({ ...row, saldo: saldoAcum })
    }
    const ahorro = fcRows.length ? fcRows[fcRows.length - 1].saldo : 0

    const totalActivosCapital = (d.activos_capital || []).reduce((a, r) => a + (Number(r.costo_compra) || 0) + (Number(r.costo_inicial) || 0), 0)
    const totalActivosRenta   = (d.activos_renta   || []).reduce((a, r) => a + (Number(r.costo_compra) || 0) + (Number(r.costo_inicial) || 0), 0)

    return {
      total_ingresos, total_ingresos_pasivos, ingresos_totales,
      gasto_prestamo_estudiantil, gasto_prestamos_bancarios, gasto_deudas_terceros, gasto_prestamo_personal, gastos_recurrentes,
      gastos_mantenimiento, gastos_emocionales, gastos_inversion, gastos_totales,
      flujo_mensual, cuanto_falta, libertadFinanciera,
      fcRows, ahorro, totalActivosCapital, totalActivosRenta,
      br, emp, sp, np,
    }
  }, [data])

  const updateFC = (idx, field, value) => {
    const updated = (data.flujo_caja || []).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'concepto' ? value : (Number(value) || 0) } : r
    )
    set('flujo_caja', updated)
  }
  const addFCRow = () => set('flujo_caja', [...(data.flujo_caja || []), { concepto: '', entrada: 0, salida: 0 }])

  const updateActivoCapital = (idx, field, val) => {
    const updated = (data.activos_capital || DEFAULT_ACTIVOS_CAPITAL).map((r, i) =>
      i === idx ? { ...r, [field]: Number(val) || 0 } : r
    )
    set('activos_capital', updated)
  }

  const updateActivoRenta = (idx, field, val) => {
    const updated = (data.activos_renta || DEFAULT_ACTIVOS_RENTA).map((r, i) =>
      i === idx ? { ...r, [field]: Number(val) || 0 } : r
    )
    set('activos_renta', updated)
  }

  const updatePasivoBuena = (idx, val) => {
    const updated = (data.pasivos_buena || DEFAULT_PASIVOS_BUENA).map((r, i) =>
      i === idx ? { ...r, saldo: Number(val) || 0 } : r
    )
    set('pasivos_buena', updated)
  }

  const updatePasivoMala = (idx, val) => {
    const updated = (data.pasivos_mala || DEFAULT_PASIVOS_MALA).map((r, i) =>
      i === idx ? { ...r, saldo: Number(val) || 0 } : r
    )
    set('pasivos_mala', updated)
  }

  // Los campos con espejo en DB (real_estate_income/business_income/professional_income)
  // no son editables directamente — el resumen del moderador los lee de la DB via SQL,
  // así que se recalculan y persisten cada vez que cambia la lista de negocios.
  const updateBienesRaiz = (idx, field, value) => {
    const updated = (data.bienes_raices || []).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'descripcion' ? value : (Number(value) || 0) } : r
    )
    set('bienes_raices', updated)
    set('real_estate_income', computeBienesRaices(updated).ingreso)
  }
  const addBienesRaiz = () => set('bienes_raices', [...(data.bienes_raices || []), BIENES_RAIZ_ROW()])

  const updateEmprendimiento = (idx, field, value) => {
    const updated = (data.emprendimientos || []).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'descripcion' ? value : (Number(value) || 0) } : r
    )
    set('emprendimientos', updated)
    set('business_income', computeNegocioIncome(updated).ingresoRenta)
  }
  const addEmprendimiento = () => set('emprendimientos', [...(data.emprendimientos || []), NEGOCIO_ROW()])

  const updateServicioProfesional = (idx, field, value) => {
    const updated = (data.servicios_profesionales || []).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'descripcion' ? value : (Number(value) || 0) } : r
    )
    set('servicios_profesionales', updated)
    set('professional_income', computeNegocioIncome(updated).ingresoRenta)
  }
  const addServicioProfesional = () => set('servicios_profesionales', [...(data.servicios_profesionales || []), NEGOCIO_ROW()])

  // Negocios Percepción 1 no alimenta ningún total que lea el moderador por
  // SQL (Excel lo cuenta como ingreso activo, no de renta) — no necesita espejo.
  const updateNegocioPercepcion = (idx, field, value) => {
    const updated = (data.negocios_percepcion_1 || []).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'descripcion' ? value : (Number(value) || 0) } : r
    )
    set('negocios_percepcion_1', updated)
  }
  const addNegocioPercepcion = () => set('negocios_percepcion_1', [...(data.negocios_percepcion_1 || []), NEGOCIO_ROW()])

  if (paramsError) return <div style={{ padding: 40, fontFamily: 'Arial', color: '#8B0000', textAlign: 'center' }}>{paramsError}</div>
  if (loading) return <div style={{ padding: 40, fontFamily: 'Arial', textAlign: 'center', color: '#555' }}>Cargando estado financiero...</div>
  if (error)   return <div style={{ padding: 40, fontFamily: 'Arial', color: '#8B0000', textAlign: 'center' }}>{error}</div>

  return (
    <div style={S.page}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14, gap: 12 }}>
        <h2 style={{ fontFamily: 'Arial', fontSize: 15, fontWeight: 'bold', color: '#8B0000', margin: 0 }}>
          Estado Financiero — Perception
        </h2>
        <span style={{ fontSize: 10, color: '#888' }}>Los cambios se guardan automáticamente</span>
      </div>

      {c.libertadFinanciera && (
        <div style={S.banner}>Felicitaciones, ya vive de la renta</div>
      )}

      {/* ── RESUMEN ───────────────────────────────────────────────────── */}
      <table style={S.table}>
        <tbody>
          <tr><td colSpan={4} style={S.th}>RESUMEN</td></tr>
          <tr>
            <td style={{ ...S.td, width: '18%', fontWeight: 'bold' }}>Nombre</td>
            <td style={{ ...S.td, width: '32%' }}>
              <input type="text" value={data.nombre} onChange={e => set('nombre', e.target.value)} style={S.inpL} />
            </td>
            <td style={{ ...S.td, width: '20%', fontWeight: 'bold' }}>Profesión</td>
            <td style={S.td}>
              <input type="text" value={data.profesion} onChange={e => set('profesion', e.target.value)} style={S.inpL} />
            </td>
          </tr>
          <tr style={S.alt(1)}>
            <td style={{ ...S.td, fontWeight: 'bold' }}>Ahorro</td>
            <Calc value={c.ahorro} />
            <td style={{ ...S.td, fontWeight: 'bold' }}>Total Ingresos Pasivos</td>
            <Calc value={c.total_ingresos_pasivos} />
          </tr>
          <tr>
            <td style={{ ...S.td, fontWeight: 'bold' }}>Total Gastos</td>
            <Calc value={c.gastos_totales} />
            <td style={{ ...S.td, fontWeight: 'bold' }}>Cuánto falta para vivir de la renta</td>
            <Calc value={c.cuanto_falta} />
          </tr>
        </tbody>
      </table>

      {/* ── ESTADOS FINANCIEROS (dos columnas) ───────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 20}}>

        {/* INGRESOS */}
        <table style={S.table}>
          <tbody>
            <tr><td colSpan={2} style={S.tg}>INGRESOS</td></tr>
            <tr style={S.alt(0)}>
              <td style={S.td}>Salario</td>
              <td style={S.tdR}><input type="number" value={data.salario} onChange={e => setNum('salario', e.target.value)} style={S.inp} /></td>
            </tr>
            <tr style={S.alt(1)}>
              <td style={S.td}>Emprendimientos (menos de 3)</td>
              <Calc value={c.emp.ingresoActivo} />
            </tr>
            <tr style={S.alt(2)}>
              <td style={S.td}>Servicios Profesionales (menos de 3)</td>
              <Calc value={c.sp.ingresoActivo} />
            </tr>
            <tr style={S.alt(3)}>
              <td style={S.td}>Negocios Percepción 1</td>
              <Calc value={c.np.ingreso} />
            </tr>
            <tr style={S.total}>
              <td style={{ ...S.td, fontWeight: 'bold' }}>Total Ingresos</td>
              <Calc value={c.total_ingresos} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
            </tr>

            <tr><td colSpan={2} style={{ ...S.tg, marginTop: 4 }}>INGRESOS DE RENTA</td></tr>
            <tr style={S.alt(0)}>
              <td style={S.td}>Bienes Raíces</td>
              <Calc value={c.br.ingreso} />
            </tr>
            <tr style={S.alt(1)}>
              <td style={S.td}>Emprendimientos (3+)</td>
              <Calc value={c.emp.ingresoRenta} />
            </tr>
            <tr style={S.alt(2)}>
              <td style={S.td}>Servicios Profesionales (3+)</td>
              <Calc value={c.sp.ingresoRenta} />
            </tr>
            <tr style={S.alt(3)}>
              <td style={S.td}>Dividendos Acciones</td>
              <td style={S.tdR}><input type="number" value={data.dividend_income} onChange={e => setNum('dividend_income', e.target.value)} style={S.inp} /></td>
            </tr>
            <tr style={S.total}>
              <td style={{ ...S.td, fontWeight: 'bold' }}>Total Ingresos Pasivos</td>
              <Calc value={c.total_ingresos_pasivos} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
            </tr>

            <tr style={S.grand}>
              <td style={{ ...S.td, fontWeight: 'bold', fontSize: 12 }}>INGRESOS TOTALES</td>
              <Calc value={c.ingresos_totales} style={{ background: '#8aba8a', fontWeight: 'bold', fontSize: 12 }} />
            </tr>
          </tbody>
        </table>

        {/* GASTOS */}
        <table style={S.table}>
          <tbody>
            <tr><td colSpan={2} style={S.th}>GASTOS MANUTENCIÓN</td></tr>
            {[
              ['Impuestos',          'salary_tax'],
              ['Alquiler',           'rent'],
              ['Vestuario',          'clothing'],
              ['Alimentación',       'food'],
              ['Préstamo Estudiantil (0.6% saldo)', null, c.gasto_prestamo_estudiantil],
              ['Transporte',         'transport'],
              ['Hijos (cantidad)',   'hijos'],
              ['Costo por hijo',     'costo_por_hijo'],
            ].map(([label, field, calcValue], i) => (
              <tr key={label} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                {field
                  ? <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
                  : <Calc value={calcValue} />}
              </tr>
            ))}

            <tr><td colSpan={2} style={S.th}>GASTOS EMOCIONALES</td></tr>
            {[
              ['Hipoteca',           'mortgage'],
              ['Pago Automóviles',   'car_payment'],
              ['Tarjetas de Crédito','credit_cards'],
              ['Deudas a Terceros',  'personal_loan'],
              ['Recreación Familiar','recreacion_familiar'],
              ['Recreación Personal','recreacion_personal'],
              ['Caprichos',          'caprichos'],
              ['Préstamo Bancario Personal (1.5% saldo)', null, c.gasto_prestamo_personal],
            ].map(([label, field, calcValue], i) => (
              <tr key={label} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                {field
                  ? <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
                  : <Calc value={calcValue} />}
              </tr>
            ))}
            {/* Cuotas mensuales de cartas de Impulso (solo lectura, las escribe el servidor) */}
            {(data.gastos_recurrentes || []).map((g, i) => (
              <tr key={`gr-${i}`} style={S.alt(i)}>
                <td style={S.td}>{g.concepto} (cuota mensual)</td>
                <Calc value={g.cuota_mensual} />
              </tr>
            ))}

            <tr><td colSpan={2} style={S.th}>GASTOS INVERSIÓN</td></tr>
            {[
              ['Préstamos Bancarios (1.5% saldo)', c.gasto_prestamos_bancarios],
              ['Deudas a Terceros (3% saldo)',      c.gasto_deudas_terceros],
            ].map(([label, calcValue], i) => (
              <tr key={label} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <Calc value={calcValue} />
              </tr>
            ))}

            <tr style={S.fNeg}>
              <td style={{ ...S.td, fontWeight: 'bold', fontSize: 12 }}>GASTOS TOTALES</td>
              <Calc value={c.gastos_totales} style={S.fNeg} />
            </tr>
            <tr style={c.flujo_mensual >= 0 ? S.fPos : S.fNeg}>
              <td style={{ ...S.td, fontWeight: 'bold', fontSize: 12 }}>FLUJO DE EFECTIVO MENSUAL</td>
              <td style={{ ...S.tdC, background: c.flujo_mensual >= 0 ? '#8aba8a' : '#e87070', fontWeight: 'bold', fontSize: 12 }}>
                {c.flujo_mensual >= 0 ? '+' : ''}{fmt(c.flujo_mensual)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ── ACTIVOS ───────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 25 }}>
        {[
          { title: 'ACTIVOS DE CAPITAL', rows: data.activos_capital || DEFAULT_ACTIVOS_CAPITAL, update: updateActivoCapital, costoKey: 'costoCapital', inicialKey: 'inicialCapital' },
          { title: 'ACTIVOS DE RENTA',   rows: data.activos_renta   || DEFAULT_ACTIVOS_RENTA,   update: updateActivoRenta,   costoKey: 'costoRenta',   inicialKey: 'inicialRenta' },
        ].map(({ title, rows, update, costoKey, inicialKey }) => {
          const displayRows = rows.map(row => {
            if (row.tipo === 'Bienes Raíces' && costoKey === 'costoRenta') return { ...row, costo_compra: c.br.costo, costo_inicial: c.br.inicial, calculado: true }
            if (row.tipo === 'Negocios Percepción 1' && costoKey === 'costoCapital') return { ...row, costo_compra: c.np.costo, costo_inicial: c.np.inicial, calculado: true }
            const negocioCalc = row.tipo === 'Emprendimientos' ? c.emp : row.tipo === 'Servicios Profesionales' ? c.sp : null
            return negocioCalc
              ? { ...row, costo_compra: negocioCalc[costoKey], costo_inicial: negocioCalc[inicialKey], calculado: true }
              : { ...row, calculado: false }
          })
          return (
            <table key={title} style={S.table}>
              <thead>
                <tr><td colSpan={3} style={S.th}>{title}</td></tr>
                <tr>
                  <td style={{ ...S.th, width: '45%' }}>Tipo de Negocio</td>
                  <td style={S.thR}>Costo de Compra</td>
                  <td style={S.thR}>Costo Inicial</td>
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row, i) => (
                  <tr key={i} style={S.alt(i)}>
                    <td style={S.td}>{row.tipo}</td>
                    {row.calculado
                      ? <Calc value={row.costo_compra} />
                      : <td style={S.tdR}><input type="number" value={row.costo_compra || 0} onChange={e => update(i, 'costo_compra', e.target.value)} style={S.inp} /></td>}
                    {row.calculado
                      ? <Calc value={row.costo_inicial} />
                      : <td style={S.tdR}><input type="number" value={row.costo_inicial || 0} onChange={e => update(i, 'costo_inicial', e.target.value)} style={S.inp} /></td>}
                  </tr>
                ))}
                <tr style={S.total}>
                  <td style={{ ...S.td, fontWeight: 'bold' }}>TOTAL</td>
                  <Calc value={displayRows.reduce((a, r) => a + (Number(r.costo_compra) || 0), 0)} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
                  <Calc value={displayRows.reduce((a, r) => a + (Number(r.costo_inicial) || 0), 0)} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
                </tr>
              </tbody>
            </table>
          )
        })}
      </div>

      {/* ── NEGOCIOS Y PROPIEDADES ───────────────────────────────────────
          Las cartas de mercado inmobiliario agregan filas a Bienes Raíces
          automáticamente. Con 3+ negocios activos en Emprendimientos o
          Servicios Profesionales el ingreso se duplica y pasa a Ingresos de
          Renta (ver arriba). */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 25 }}>
        <div>
          <div style={S.scrollBox}>
            <table style={S.table}>
              <thead>
                <tr><td colSpan={5} style={S.th}>BIENES RAÍCES</td></tr>
                <tr>
                  <td style={{ ...S.th, width: '32%' }}>Descripción</td>
                  <td style={S.thR}>Costo Total</td>
                  <td style={S.thR}>Pago Inicial</td>
                  <td style={S.thR}>Hipoteca</td>
                  <td style={S.thR}>Flujo Mensual</td>
                </tr>
              </thead>
              <tbody>
                {(data.bienes_raices || []).length === 0 && (
                  <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: '#999' }}>Sin propiedades registradas</td></tr>
                )}
                {(data.bienes_raices || []).map((row, i) => (
                  <tr key={i} style={S.alt(i)}>
                    <td style={{ ...S.td, width: '32%' }}>
                      <input type="text" value={row.descripcion || ''} onChange={e => updateBienesRaiz(i, 'descripcion', e.target.value)} style={S.inpL} />
                    </td>
                    <td style={S.tdR}><input type="number" value={row.costo_total || 0} onChange={e => updateBienesRaiz(i, 'costo_total', e.target.value)} style={S.inp} /></td>
                    <td style={S.tdR}><input type="number" value={row.pago_inicial || 0} onChange={e => updateBienesRaiz(i, 'pago_inicial', e.target.value)} style={S.inp} /></td>
                    <td style={S.tdR}><input type="number" value={row.hipoteca || 0} onChange={e => updateBienesRaiz(i, 'hipoteca', e.target.value)} style={S.inp} /></td>
                    <td style={S.tdR}><input type="number" value={row.flujo_caja_mensual || 0} onChange={e => updateBienesRaiz(i, 'flujo_caja_mensual', e.target.value)} style={S.inp} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addBienesRaiz} style={S.addBtn}>+ Agregar propiedad</button>
        </div>

        {[
          { title: 'EMPRENDIMIENTOS',         rows: data.emprendimientos         || [], update: updateEmprendimiento,       add: addEmprendimiento,       calc: c.emp },
          { title: 'SERVICIOS PROFESIONALES', rows: data.servicios_profesionales || [], update: updateServicioProfesional,  add: addServicioProfesional,  calc: c.sp  },
          { title: 'NEGOCIOS PERCEPCIÓN 1',   rows: data.negocios_percepcion_1   || [], update: updateNegocioPercepcion,    add: addNegocioPercepcion,    calc: c.np  },
        ].map(({ title, rows, update, add, calc }) => (
          <NegocioLedger
            key={title}
            title={title}
            badge={calc.count >= 3 ? ' — 3+ activos: ingreso x2 en Renta' : ''}
            rows={rows}
            update={update}
            add={add}
          />
        ))}
      </div>

      {/* ── PASIVOS ───────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 25 }}>
        <table style={S.table}>
          <thead>
            <tr><td colSpan={2} style={S.tdh}>PASIVOS — DEUDA BUENA</td></tr>
            <tr><td style={S.th}>Descripción</td><td style={S.thR}>Saldo</td></tr>
          </thead>
          <tbody>
            {(data.pasivos_buena || DEFAULT_PASIVOS_BUENA).map((row, i) => {
              const negocioCalc =
                row.desc === 'Bienes Raíces'             ? { saldoPasivo: c.br.hipoteca } :
                row.desc === 'Emprendimientos'            ? c.emp :
                row.desc === 'Servicios Profesionales'    ? c.sp  :
                row.desc === 'Negocios Percepción 1'      ? { saldoPasivo: c.np.saldo } :
                null
              const saldo = negocioCalc ? negocioCalc.saldoPasivo : (row.saldo || 0)
              return (
                <tr key={i} style={S.alt(i)}>
                  <td style={S.td}>{row.desc}</td>
                  {negocioCalc
                    ? <Calc value={saldo} />
                    : <td style={S.tdR}><input type="number" value={saldo} onChange={e => updatePasivoBuena(i, e.target.value)} style={S.inp} /></td>}
                </tr>
              )
            })}
          </tbody>
        </table>

        <table style={S.table}>
          <thead>
            <tr><td colSpan={2} style={S.th}>PASIVOS — DEUDA MALA</td></tr>
            <tr><td style={S.th}>Descripción</td><td style={S.thR}>Hipoteca / Saldo</td></tr>
          </thead>
          <tbody>
            {(data.pasivos_mala || DEFAULT_PASIVOS_MALA).map((row, i) => (
              <tr key={i} style={S.alt(i)}>
                <td style={S.td}>{row.desc}</td>
                <td style={S.tdR}><input type="number" value={row.saldo || 0} onChange={e => updatePasivoMala(i, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── FLUJO DE CAJA ─────────────────────────────────────────────── */}
      <div style={{ marginTop: 10 }}>
        <div style={S.scrollBox}>
          <table style={S.table}>
            <thead>
              <tr><td colSpan={4} style={S.th}>FLUJO DE CAJA</td></tr>
              <tr>
                <td style={{ ...S.th, width: '40%' }}>Concepto</td>
                <td style={S.thR}>Entrada</td>
                <td style={S.thR}>Salida</td>
                <td style={S.thR}>Saldo</td>
              </tr>
            </thead>
            <tbody>
              {c.fcRows.length === 0 && (
                <tr><td colSpan={4} style={{ ...S.td, textAlign: 'center', color: '#999' }}>Sin movimientos registrados</td></tr>
              )}
              {c.fcRows.map((row, i) => (
                <tr key={i} style={S.alt(i)}>
                  <td style={S.td}>
                    <input
                      type="text"
                      value={row.concepto || ''}
                      onChange={e => updateFC(i, 'concepto', e.target.value)}
                      style={S.inpL}
                    />
                  </td>
                  <td style={S.tdR}><input type="number" value={row.entrada || 0} onChange={e => updateFC(i, 'entrada', e.target.value)} style={S.inp} /></td>
                  <td style={S.tdR}><input type="number" value={row.salida  || 0} onChange={e => updateFC(i, 'salida',  e.target.value)} style={S.inp} /></td>
                  <Calc value={row.saldo} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={addFCRow} style={S.addBtn}>+ Agregar movimiento</button>
      </div>

      <div style={{ height: 32 }} />
    </div>
  )
}
