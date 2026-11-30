/*
 * GameCards.jsx
 * Template visual de las cartas del juego.
 * Recibe la carta tal cual la manda el servidor (server/src/data/cards.js):
 * { type, perception, subtype, category, title, body, numbers }.
 * El body conserva saltos de linea (preguntas a., b., c.); los numeros se
 * muestran segun la categoria (inmobiliario, acciones, negocio) o, si no
 * tiene, segun los campos que traiga (impulso, demanda, costo_texto).
 * `children` se pinta sobre los botones (ej. input de cantidad de acciones).
 * Si la carta trae numbers.efectos (efectos especificos), se resume cada paso.
 */

// Colores de fondo del footer por nivel de percepción
const PERCEPTION_COLORS = {
  1: '#e05c00',   // naranja
  2: '#2d7a2d',   // verde
  3: '#1a4a8a',   // azul
}

// Colores de encabezado por tipo de carta
const TYPE_COLORS = {
  mercado1:  '#2a4a2a',
  mercado2:  '#2a4a2a',
  impulso:   '#2a4a4a',
  destino:   '#2a2a4a',
}

const TYPE_LABELS = {
  mercado1: 'Mercado 1',
  mercado2: 'Mercado 2',
  impulso:  'Impulso',
  destino:  'Destino',
}

const isNum = (v) => typeof v === 'number' && !Number.isNaN(v)
const money = (v) => (isNum(v) ? `$${v.toLocaleString('es-CO')}` : v)

// Filas [etiqueta, valor] segun la categoria; se omiten valores vacios
function numberRows(card) {
  const n = card.numbers
  if (!n) return []
  let rows = []

  if (card.category === 'inmobiliario') {
    rows = [
      ['Costo',         money(n.costo)],
      ['Hipoteca + Rem', money(n.hip_rem)],
      ['Pago inicial',  money(n.inicial)],
      ['Ganancia mes',  money(n.ingreso)],
    ]
  } else if (card.category === 'acciones') {
    const div = n.dividendos
      ? (isNum(n.rendimiento_pct) ? `${n.rendimiento_pct}%` : 'Sí')
      : 'Sin dividendos'
    rows = [
      ['Ticker',     n.ticker],
      ['Precio',     money(n.precio)],
      ['Rango',      n.rango],
      ['Dividendos', div],
    ]
  } else if (card.category === 'negocio') {
    rows = [
      ['Costo',    money(n.costo)],
      ['Saldo',    money(n.saldo)],
      ['Inicial',  money(n.inicial)],
      ['Ganancia', money(n.ingreso)],
    ]
  } else {
    rows = [
      ['Pague',    money(n.pague)],
      ['Pago mes', money(n.pago_mes)],
      ['Ofrece',   money(n.ofrece)],
      ['Costo',    n.costo_texto],
    ]
  }

  return rows.filter(([, v]) => v !== undefined && v !== null && v !== '')
}

// Resumen corto de un paso de numbers.efectos (ver card-effects-spec.md)
const sinPrefijo = (nombre) => String(nombre || '').replace(/^NEGOCIO:\s*/i, '')
function efectoTexto(paso) {
  switch (paso.tipo) {
    case 'bono_recarga':                  return `+${money(paso.monto)}/mes a ${sinPrefijo(paso.negocio)}`
    case 'multiplicar_flujo_negocio':     return `Flujo de ${sinPrefijo(paso.negocio)} x${paso.factor}`
    case 'venta_negocio':                 return `Vende ${paso.negocio} por ${money(paso.precio)} (asume el saldo)`
    case 'venta_propiedad':               return `Vende ${paso.propiedad} por ${money(paso.precio)} menos hipoteca`
    case 'pago_multiplo_flujo_propiedad': return `Paga ${paso.multiplo}x el flujo mensual de ${paso.alcance === 'todas' ? 'cada propiedad' : 'una propiedad'}`
    case 'gasto_mensual_pct_salario':     return `Gasto mensual: ${paso.pct}% del salario`
    case 'devolver_negocios':             return 'Devuelve sus negocios y recupera lo invertido'
    case 'negocio_exclusivo':             return 'Dedicación exclusiva: no podrá adquirir otros negocios'
    default:                              return null
  }
}

export default function GameCard({ card, onAccept, onReject, acceptDisabled = false, children }) {
  if (!card) return null

  const headerColor = TYPE_COLORS[card.type] || '#2a2a2a'
  const footerColor = card.perception ? PERCEPTION_COLORS[card.perception] : '#444'
  const rows        = numberRows(card)
  const efectos     = (Array.isArray(card.numbers?.efectos) ? card.numbers.efectos : []).map(efectoTexto).filter(Boolean)

  return (
    <div className="flex flex-col rounded-lg overflow-hidden w-full"
         style={{ background: '#2a3a4a', border: '1px solid #3a4a5a' }}>

      {/* Encabezado — título de la carta */}
      <div className="px-3 py-2 text-center font-body font-bold text-white text-xs leading-tight"
           style={{ background: headerColor, minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {(card.title || '').toUpperCase()}
      </div>

      {/* Cuerpo — texto descriptivo, respeta saltos de línea */}
      {card.body && (
        <div className="flex-1 px-3 py-2 font-body text-xs text-gray-200 leading-relaxed whitespace-pre-line"
             style={{ fontSize: '11px' }}>
          {card.body}
        </div>
      )}

      {/* Números — según categoría */}
      {rows.length > 0 && (
        <div className="px-3 py-2 font-mono text-xs grid grid-cols-2 gap-x-2 text-white"
             style={{ background: footerColor }}>
          {rows.map(([label, value]) => [
            <span key={`${label}-l`} className="font-bold uppercase">{label}:</span>,
            <span key={`${label}-v`} className="text-right">{value}</span>,
          ])}
        </div>
      )}

      {/* Efectos especificos — resumen de numbers.efectos */}
      {efectos.length > 0 && (
        <ul className="px-3 py-2 font-mono text-xs text-white space-y-0.5" style={{ background: '#22323f' }}>
          {efectos.map((texto, i) => <li key={i}>• {texto}</li>)}
        </ul>
      )}

      {/* Etiqueta inferior — tipo y nivel */}
      <div className="px-3 py-1.5 text-center font-mono text-xs font-bold text-white tracking-widest uppercase"
           style={{ background: '#1a2a3a' }}>
        {TYPE_LABELS[card.type] || card.type}
        {card.perception ? ` · Nivel ${card.perception}` : ''}
      </div>

      {/* Contenido extra + botones de acción */}
      {(children || onAccept || onReject) && (
        <div className="px-3 py-2 space-y-2" style={{ background: '#111' }}>
          {children}
          {(onAccept || onReject) && (
            <div className="flex gap-2">
              {onReject && (
                <button onClick={onReject}
                        className="flex-1 py-1 text-xs font-body text-gray-400 border border-gray-600 rounded-sm hover:border-red-500 hover:text-red-400 transition-colors">
                  Pasar
                </button>
              )}
              {onAccept && (
                <button onClick={onAccept}
                        disabled={acceptDisabled}
                        className="flex-1 py-1 text-xs font-body font-semibold text-white rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        style={{ background: '#C41230' }}>
                  Tomar
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
