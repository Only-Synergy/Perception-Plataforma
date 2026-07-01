/*
 * FinancialStatement.jsx
 * Pagina standalone que replica el formato de la hoja Excel del juego.
 * Se abre en ventana nueva: /financial-statement?id=SESSION_PLAYER_ID&token=JWT
 * Los campos editables se guardan con debounce de 800ms via PATCH.
 * Los campos calculados se actualizan en tiempo real con useMemo.
 * Escucha financial:update via Socket.io para actualizaciones externas.
 */

import { useState, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { io } from 'socket.io-client'

const API        = import.meta.env.VITE_API_URL        || 'http://localhost:3001/api'
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL     || 'http://localhost:3001'

const fmt = (n) => {
  const num = Number(n)
  return isNaN(num) ? '0' : num.toLocaleString('es-CO')
}

// --- Valores por defecto para JSONB ---

const ACTIVO_LABELS = ['Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales', 'Acciones']
const DEFAULT_ACTIVOS_CAPITAL = ACTIVO_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))
const DEFAULT_ACTIVOS_RENTA   = ACTIVO_LABELS.map(tipo => ({ tipo, costo_compra: 0, costo_inicial: 0 }))

const PASIVOS_BUENA_LABELS = [
  'Bienes Raíces', 'Emprendimientos', 'Servicios Profesionales',
  'Préstamos Bancarios', 'Deudas Terceros', 'Crédito Estudiantil',
]
const PASIVOS_MALA_LABELS = [
  'Hipoteca', 'Bancos Caprichos', 'Deudas Terceros Caprichos',
  'Tarjetas de Crédito', 'Crédito Automóviles',
]
const DEFAULT_PASIVOS_BUENA = PASIVOS_BUENA_LABELS.map(desc => ({ desc, saldo: 0 }))
const DEFAULT_PASIVOS_MALA  = PASIVOS_MALA_LABELS.map(desc => ({ desc, saldo: 0 }))

const INITIAL_FC = () =>
  Array(15).fill(null).map((_, i) => ({ concepto: i === 0 ? 'Ahorros' : '', entrada: 0, salida: 0 }))

const DEFAULTS = {
  nombre: '', profesion: '',
  salario: 0, autoempleo_emp1: 0, autoempleo_emp2: 0, autoempleo_sp1: 0, autoempleo_sp2: 0,
  real_estate_income: 0, business_income: 0, professional_income: 0, dividend_income: 0,
  salary_tax: 0, rent: 0, food: 0, transport: 0, clothing: 0,
  prestamo_estudiantil: 0, hijos: 0, costo_por_hijo: 0,
  mortgage: 0, car_payment: 0, credit_cards: 0, personal_loan: 0,
  recreacion_familiar: 0, recreacion_personal: 0, caprichos: 0,
  prestamos_bancarios_activos: 0, deudas_terceros_activos: 0,
  activos_capital: DEFAULT_ACTIVOS_CAPITAL,
  activos_renta:   DEFAULT_ACTIVOS_RENTA,
  pasivos_buena:   DEFAULT_PASIVOS_BUENA,
  pasivos_mala:    DEFAULT_PASIVOS_MALA,
  flujo_caja:      INITIAL_FC(),
}

// --- Estilos inline (Excel-like) ---

const S = {
  page:  { background: '#fff', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: 11, padding: '20px 28px', minHeight: '100vh', color: '#222' },
  table: { borderCollapse: 'collapse', width: '100%', marginBottom: 0 },
  th:    { background: '#8B0000', color: '#fff', fontWeight: 'bold', fontSize: 11, padding: '4px 7px', textAlign: 'left',  border: '1px solid #aaa' },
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
}

// Celda calculada (no editable)
const Calc = ({ value, style }) => (
  <td style={{ ...S.tdC, ...style }}>{fmt(value)}</td>
)

export default function FinancialStatement() {
  const [params]         = useSearchParams()
  const sessionPlayerId  = params.get('id')
  const token            = params.get('token')
  const tokenRef         = useRef(token)

  const [data,    setData]    = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const debounceRef           = useRef({})

  // Cargar datos iniciales
  useEffect(() => {
    if (!sessionPlayerId || !token) { setError('Parámetros inválidos — abre esta página desde el tablero'); setLoading(false); return }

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
        setData({
          ...DEFAULTS,
          ...row,
          flujo_caja:    (Array.isArray(row.flujo_caja)    && row.flujo_caja.length    === 15) ? row.flujo_caja    : INITIAL_FC(),
          activos_capital:(Array.isArray(row.activos_capital))                                  ? row.activos_capital : DEFAULT_ACTIVOS_CAPITAL,
          activos_renta:  (Array.isArray(row.activos_renta))                                    ? row.activos_renta   : DEFAULT_ACTIVOS_RENTA,
          pasivos_buena:  (Array.isArray(row.pasivos_buena))                                    ? row.pasivos_buena   : DEFAULT_PASIVOS_BUENA,
          pasivos_mala:   (Array.isArray(row.pasivos_mala))                                     ? row.pasivos_mala    : DEFAULT_PASIVOS_MALA,
        })
        setLoading(false)
      })
      .catch(err => { setError(`Error al cargar el estado financiero (${err.message})`); setLoading(false) })
  }, [])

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
    if (debounceRef.current[field]) clearTimeout(debounceRef.current[field])
    debounceRef.current[field] = setTimeout(() => {
      fetch(`${API}/financial-statements/${sessionPlayerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenRef.current}` },
        body: JSON.stringify({ field, value }),
      }).catch(console.error)
    }, 800)
  }

  const set    = (field, value)  => { setData(prev => ({ ...prev, [field]: value })); save(field, value) }
  const setNum = (field, val)    => set(field, Number(val) || 0)

  // Campos calculados con useMemo
  const c = useMemo(() => {
    const d = data
    const total_ingresos         = d.salario + d.autoempleo_emp1 + d.autoempleo_emp2 + d.autoempleo_sp1 + d.autoempleo_sp2
    const total_ingresos_pasivos = d.real_estate_income + d.business_income + d.professional_income + d.dividend_income
    const ingresos_totales       = total_ingresos + total_ingresos_pasivos
    const gastos_mantenimiento   = d.salary_tax + d.rent + d.clothing + d.food + d.prestamo_estudiantil + d.transport + (d.hijos * d.costo_por_hijo)
    const gastos_emocionales     = d.mortgage + d.car_payment + d.credit_cards + d.personal_loan + d.recreacion_familiar + d.recreacion_personal + d.caprichos
    const gastos_inversion       = d.prestamos_bancarios_activos + d.deudas_terceros_activos
    const gastos_totales         = gastos_mantenimiento + gastos_emocionales + gastos_inversion
    const flujo_mensual          = ingresos_totales - gastos_totales
    const cuanto_falta           = Math.max(0, gastos_totales - total_ingresos_pasivos)

    let prev = 0
    const fcRows = (d.flujo_caja || INITIAL_FC()).map(row => {
      const saldo = prev + (Number(row.entrada) || 0) - (Number(row.salida) || 0)
      prev = saldo
      return { ...row, saldo }
    })
    const lastActive = [...fcRows].reverse().find(r => r.concepto || r.entrada || r.salida)
    const ahorro = lastActive ? lastActive.saldo : 0

    const totalActivosCapital = (d.activos_capital || []).reduce((a, r) => a + (Number(r.costo_compra) || 0) + (Number(r.costo_inicial) || 0), 0)
    const totalActivosRenta   = (d.activos_renta   || []).reduce((a, r) => a + (Number(r.costo_compra) || 0) + (Number(r.costo_inicial) || 0), 0)

    return { total_ingresos, total_ingresos_pasivos, ingresos_totales, gastos_mantenimiento, gastos_emocionales, gastos_inversion, gastos_totales, flujo_mensual, cuanto_falta, fcRows, ahorro, totalActivosCapital, totalActivosRenta }
  }, [data])

  const updateFC = (idx, field, value) => {
    const updated = (data.flujo_caja || INITIAL_FC()).map((r, i) =>
      i === idx ? { ...r, [field]: field === 'concepto' ? value : (Number(value) || 0) } : r
    )
    set('flujo_caja', updated)
  }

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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>

        {/* INGRESOS */}
        <table style={S.table}>
          <tbody>
            <tr><td colSpan={2} style={S.th}>INGRESOS</td></tr>
            {[
              ['Salario',                           'salario'],
              ['Autoempleo Emprendimiento 1',       'autoempleo_emp1'],
              ['Autoempleo Emprendimiento 2',       'autoempleo_emp2'],
              ['Autoempleo Servicios Prof. 1',      'autoempleo_sp1'],
              ['Autoempleo Servicios Prof. 2',      'autoempleo_sp2'],
            ].map(([label, field], i) => (
              <tr key={field} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}
            <tr style={S.total}>
              <td style={{ ...S.td, fontWeight: 'bold' }}>Total Ingresos</td>
              <Calc value={c.total_ingresos} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
            </tr>

            <tr><td colSpan={2} style={{ ...S.th, marginTop: 4 }}>INGRESOS DE RENTA</td></tr>
            {[
              ['Bienes Raíces',                 'real_estate_income'],
              ['Emprendimientos (3+)',           'business_income'],
              ['Servicios Profesionales (3+)',   'professional_income'],
              ['Dividendos Acciones',            'dividend_income'],
            ].map(([label, field], i) => (
              <tr key={field} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}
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
              ['Préstamo Estudiantil','prestamo_estudiantil'],
              ['Transporte',         'transport'],
              ['Hijos (cantidad)',   'hijos'],
              ['Costo por hijo',     'costo_por_hijo'],
            ].map(([label, field], i) => (
              <tr key={field} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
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
            ].map(([label, field], i) => (
              <tr key={field} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}

            <tr><td colSpan={2} style={S.th}>GASTOS INVERSIÓN</td></tr>
            {[
              ['Préstamos Bancarios (Activos)', 'prestamos_bancarios_activos'],
              ['Deudas a Terceros (Activos)',   'deudas_terceros_activos'],
            ].map(([label, field], i) => (
              <tr key={field} style={S.alt(i)}>
                <td style={S.td}>{label}</td>
                <td style={S.tdR}><input type="number" value={data[field]} onChange={e => setNum(field, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}

            <tr style={S.grand}>
              <td style={{ ...S.td, fontWeight: 'bold', fontSize: 12 }}>GASTOS TOTALES</td>
              <Calc value={c.gastos_totales} style={{ background: '#8aba8a', fontWeight: 'bold', fontSize: 12 }} />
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
        {[
          { title: 'ACTIVOS DE CAPITAL', rows: data.activos_capital || DEFAULT_ACTIVOS_CAPITAL, update: updateActivoCapital },
          { title: 'ACTIVOS DE RENTA',   rows: data.activos_renta   || DEFAULT_ACTIVOS_RENTA,   update: updateActivoRenta   },
        ].map(({ title, rows, update }) => (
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
              {rows.map((row, i) => (
                <tr key={i} style={S.alt(i)}>
                  <td style={S.td}>{row.tipo}</td>
                  <td style={S.tdR}><input type="number" value={row.costo_compra || 0} onChange={e => update(i, 'costo_compra', e.target.value)} style={S.inp} /></td>
                  <td style={S.tdR}><input type="number" value={row.costo_inicial || 0} onChange={e => update(i, 'costo_inicial', e.target.value)} style={S.inp} /></td>
                </tr>
              ))}
              <tr style={S.total}>
                <td style={{ ...S.td, fontWeight: 'bold' }}>TOTAL</td>
                <Calc value={rows.reduce((a, r) => a + (Number(r.costo_compra) || 0), 0)} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
                <Calc value={rows.reduce((a, r) => a + (Number(r.costo_inicial) || 0), 0)} style={{ background: '#c8dfc8', fontWeight: 'bold' }} />
              </tr>
            </tbody>
          </table>
        ))}
      </div>

      {/* ── PASIVOS ───────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
        <table style={S.table}>
          <thead>
            <tr><td colSpan={2} style={S.th}>PASIVOS — DEUDA BUENA</td></tr>
            <tr><td style={S.th}>Descripción</td><td style={S.thR}>Saldo</td></tr>
          </thead>
          <tbody>
            {(data.pasivos_buena || DEFAULT_PASIVOS_BUENA).map((row, i) => (
              <tr key={i} style={S.alt(i)}>
                <td style={S.td}>{row.desc}</td>
                <td style={S.tdR}><input type="number" value={row.saldo || 0} onChange={e => updatePasivoBuena(i, e.target.value)} style={S.inp} /></td>
              </tr>
            ))}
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
      <table style={{ ...S.table, marginTop: 10 }}>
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
          {c.fcRows.map((row, i) => (
            <tr key={i} style={S.alt(i)}>
              <td style={S.td}>
                <input
                  type="text"
                  value={row.concepto || ''}
                  onChange={e => updateFC(i, 'concepto', e.target.value)}
                  style={S.inpL}
                  placeholder={i === 0 ? 'Ahorros' : ''}
                />
              </td>
              <td style={S.tdR}><input type="number" value={row.entrada || 0} onChange={e => updateFC(i, 'entrada', e.target.value)} style={S.inp} /></td>
              <td style={S.tdR}><input type="number" value={row.salida  || 0} onChange={e => updateFC(i, 'salida',  e.target.value)} style={S.inp} /></td>
              <Calc value={row.saldo} />
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ height: 32 }} />
    </div>
  )
}
