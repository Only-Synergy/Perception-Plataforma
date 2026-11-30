/*
 * FinancialPanel.jsx
 * Panel izquierdo del tablero de juego.
 * Jugador: boton estado financiero, aviso de Libertad Financiera, nivel de
 * percepcion (elegible), cartas activas.
 * Moderador: lista de jugadores con nivel, ahorro y badge LF (Libertad
 * Financiera, `libertad` calculado por el servidor), cartas activas con
 * validacion de respuesta (Correcta/Incorrecta) y Descartar.
 * La hoja financiera se abre en ventana nueva sin token en la URL: la ventana
 * hereda una copia del sessionStorage (window.open sin 'noopener').
 *
 * Las cartas llegan del servidor en `cardSet` ({ ownerColor, cards[] }); la
 * carta es del color que cayo en la casilla y cada jugador de ese color decide
 * por separado. Estados por carta (se ignora 'done'):
 *   awaiting_answer — el moderador debe validar la respuesta
 *   open            — los jugadores del color pueden Tomar / Pasar
 *   passed          — cedida al lobby; jugadores de otro color pueden reclamarla
 *   blocked         — castigo de Destino: nadie la usa, solo el moderador la descarta
 * Acciones permiten Comprar o Vender; las cartas DEMANDA de Mercado 2 y las de
 * efectos especificos que nombran un negocio/propiedad abren un selector de filas
 * del jugador (onAccept/onClaim reciben (uid, opts)).
 */

import { useState } from 'react'
import GameCard from './GameCards'
import { financialService } from '../../services/api'

// Cuota que paga un jugador de otro color al reclamar una carta cedida
// (debe coincidir con CLAIM_FEE del servidor)
const CLAIM_FEE = 1000

const PIECE_HEX = {
  yellow: '#FACC15', blue: '#3B82F6', red: '#EF4444',
  green: '#22C55E', purple: '#A855F7', gray: '#9CA3AF',
}

function ModeratorOverview({ players }) {
  if (players.length === 0) {
    return (
      <p className="font-body text-xs text-synergy-muted text-center py-6">
        Sin jugadores conectados
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {players.map(p => {
        const ahorro  = p.ahorro ?? 0
        const level   = p.perceptionLevel || 1
        return (
          <div key={p.id} className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: PIECE_HEX[p.color] || '#9ca3af' }} />
              <span className="font-body text-xs text-white truncate">{p.name}</span>
              <span className="ml-auto font-mono text-xs text-synergy-muted bg-synergy-black border border-synergy-border rounded-sm px-1.5 py-0.5">
                N{level}
              </span>
              {p.libertad && (
                <span
                  title="Libertad financiera"
                  className="font-mono text-xs text-green-400 bg-green-900/20 border border-green-700/40 rounded-sm px-1.5 py-0.5"
                >
                  LF
                </span>
              )}
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-xs text-synergy-muted">Ahorro</span>
              <span className={`font-mono text-xs ${ahorro >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {ahorro >= 0 ? '+' : ''}{ahorro.toLocaleString('es-CO')}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function PerceptionLevel({ level, onChange }) {
  return (
    <div>
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
        Nivel de percepcion
      </p>
      <div className="flex gap-1.5">
        {[1, 2, 3].map(n => (
          <button
            key={n}
            onClick={() => onChange && onChange(n)}
            className={`flex-1 py-2 font-mono text-sm font-bold rounded-sm border transition-colors ${
              level === n
                ? 'bg-synergy-red border-synergy-red text-white'
                : 'bg-synergy-dark border-synergy-border text-synergy-muted'
            } ${onChange ? 'cursor-pointer hover:border-synergy-muted' : 'cursor-default'}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

const DECISION_LABELS = { accepted: 'Tomar', passed: 'Pasar' }

const inputCls = 'mt-1 w-full bg-synergy-dark border border-synergy-border rounded-sm px-2 py-1 font-mono text-xs text-white focus:outline-none focus:border-synergy-red/60'
const fmtMoney = (n) => `$${(Number(n) || 0).toLocaleString('es-CO')}`

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

// Que fila del estado financiero debe elegir el jugador para esta carta (o null si
// no hace falta elegir). lista: campo de financial_statements; nombre: filtra por
// descripcion (titulo exacto de la carta de compra); precioLibre: venta generica
// de Mercado 2 DEMANDA (el jugador escribe el precio); sinFilasOk: la carta se
// puede aceptar sin filas (abogado sin propiedades → sin efecto).
function selectorFor(card) {
  const efectos = Array.isArray(card?.numbers?.efectos) ? card.numbers.efectos : []
  const pasoNegocio   = efectos.find(p => p.negocio)
  const pasoVentaProp = efectos.find(p => p.tipo === 'venta_propiedad')
  const pasoUnaProp   = efectos.find(p => p.tipo === 'pago_multiplo_flujo_propiedad' && p.alcance === 'una')
  if (pasoNegocio)   return { lista: 'emprendimientos', nombre: pasoNegocio.negocio, abrir: 'Elegir negocio', confirmar: 'Confirmar' }
  if (pasoVentaProp) return { lista: 'bienes_raices', nombre: pasoVentaProp.propiedad, precioFijo: pasoVentaProp.precio, abrir: 'Vender propiedad', confirmar: 'Confirmar venta' }
  if (pasoUnaProp)   return { lista: 'bienes_raices', nombre: null, sinFilasOk: true, abrir: 'Elegir propiedad', confirmar: 'Confirmar' }
  if (card?.type === 'mercado2' && card?.subtype === 'demanda' && efectos.length === 0) {
    return { lista: 'bienes_raices', nombre: null, precioLibre: true, abrir: 'Vender propiedad', confirmar: 'Confirmar venta' }
  }
  return null
}

// Una carta con las acciones que corresponden a quien la ve.
// isOwnerColor: el jugador es del color que cayo en la casilla.
// myDecision: 'accepted' | 'passed' | undefined (decision ya registrada de este jugador).
// Acciones: Comprar/Vender + cantidad (+ ticker si la carta trae varios activos).
// Cartas que exigen elegir una fila (selectorFor): en vez de "Tomar", un boton abre
// un selector con las filas del jugador (GET del estado financiero). Se envia el
// indice + la descripcion vista para que el servidor valide que la fila no cambio.
function CardItem({ item, sessionPlayerId, isModerator, isOwnerColor, myDecision, onAnswer, onAccept, onPass, onClaim, onDismiss }) {
  const { uid, card, status } = item
  const activos  = Array.isArray(card?.numbers?.activos) ? card.numbers.activos : []
  const selector = selectorFor(card)

  const [cantidad,  setCantidad]  = useState('')
  const [operacion, setOperacion] = useState('comprar')
  const [ticker,    setTicker]    = useState(activos[0]?.ticker || card?.numbers?.ticker || '')
  // picker: null = selector cerrado; { loading, filas: [{ idx, row }], error? }
  const [picker,      setPicker]      = useState(null)
  const [filaIdx,     setFilaIdx]     = useState('')
  const [precioVenta, setPrecioVenta] = useState(card?.numbers?.ofrece ? String(card.numbers.ofrece) : '')

  const isAcciones = card?.category === 'acciones'
  const canDecide  = !isModerator && isOwnerColor && status === 'open' && !myDecision
  const canClaim   = !isModerator && !isOwnerColor && status === 'passed'
  const cantidadNum = Number(cantidad)
  const cantidadOk  = Number.isInteger(cantidadNum) && cantidadNum > 0
  const precioNum   = Number(precioVenta)
  const precioOk    = Number.isInteger(precioNum) && precioNum > 0

  const filas    = picker?.filas || []
  const elegida  = filas.find(f => String(f.idx) === filaIdx)
  const sinFilas = !!picker && !picker.loading && !picker.error && filas.length === 0
  const pickerOk = elegida
    ? (!selector?.precioLibre || precioOk)
    : !!selector?.sinFilasOk && sinFilas

  const accionesOpts = () => ({ cantidad: cantidadNum, operacion, ticker })
  const pickerOpts = () => {
    if (!elegida) return {}
    const desc = elegida.row.descripcion || ''
    if (selector.lista === 'emprendimientos') return { negocioIdx: elegida.idx, negocioDesc: desc }
    return selector.precioLibre
      ? { operacion: 'vender', propiedadIdx: elegida.idx, propiedadDesc: desc, precioVenta: precioNum }
      : { propiedadIdx: elegida.idx, propiedadDesc: desc }
  }

  // En acciones la cantidad es obligatoria antes de tomar (comprar o vender)
  const handleAccept = () => {
    if (isAcciones) {
      if (!cantidadOk) return
      onAccept(uid, accionesOpts())
    } else {
      onAccept(uid)
    }
  }

  // Reclamar acciones exige cantidad (las cartas con selector se reclaman desde el selector)
  const handleClaim = () => {
    if (isAcciones) {
      if (!cantidadOk) return
      onClaim(uid, accionesOpts())
    } else {
      onClaim(uid)
    }
  }

  const handlePickerConfirm = () => {
    if (!pickerOk) return
    if (canDecide) onAccept(uid, pickerOpts())
    else onClaim(uid, pickerOpts())
  }

  // Abre el selector y carga las filas actuales del jugador (filtradas por nombre)
  const openPicker = async () => {
    setPicker({ loading: true, filas: [] })
    try {
      const fs = await financialService.get(sessionPlayerId)
      const rows = Array.isArray(fs[selector.lista]) ? fs[selector.lista] : []
      const nuevas = rows
        .map((row, idx) => ({ idx, row }))
        .filter(f => selector.nombre == null || sameName(f.row.descripcion, selector.nombre))
      setPicker({ loading: false, filas: nuevas })
      setFilaIdx(nuevas.length > 0 ? String(nuevas[0].idx) : '')
    } catch (err) {
      setPicker({ loading: false, filas: [], error: err.message })
    }
  }

  const note = 'font-mono text-xs text-synergy-muted text-center'
  const label = 'font-mono text-xs text-gray-400'

  const accionesForm = (
    <div className="space-y-2">
      <div className="flex gap-1">
        {['comprar', 'vender'].map(op => (
          <button
            key={op}
            type="button"
            onClick={() => setOperacion(op)}
            className={`flex-1 py-1 font-mono text-xs rounded-sm border transition-colors ${
              operacion === op
                ? 'border-synergy-red/60 bg-synergy-red/20 text-white'
                : 'border-synergy-border text-synergy-muted hover:text-synergy-light'
            }`}
          >
            {op === 'comprar' ? 'Comprar' : 'Vender'}
          </button>
        ))}
      </div>
      {activos.length > 1 && (
        <label className="block">
          <span className={label}>Activo</span>
          <select value={ticker} onChange={e => setTicker(e.target.value)} className={inputCls}>
            {activos.map(a => (
              <option key={a.ticker} value={a.ticker}>{a.ticker} — {fmtMoney(a.precio)}</option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className={label}>Cantidad de acciones a {operacion === 'vender' ? 'vender' : 'comprar'}</span>
        <input
          type="number"
          min="1"
          step="1"
          value={cantidad}
          onChange={e => setCantidad(e.target.value)}
          className={inputCls}
        />
      </label>
    </div>
  )

  const esNegocio = selector?.lista === 'emprendimientos'
  const sinFilasMsg = esNegocio
    ? `No tiene el negocio "${selector.nombre}"`
    : selector?.sinFilasOk
      ? 'No tiene propiedades arrendadas: la carta no tiene efecto'
      : selector?.nombre ? `No tiene "${selector.nombre}" para vender` : 'No tiene propiedades para vender'

  const pickerForm = selector && (picker ? (
    <div className="space-y-2">
      {picker.loading && <p className={note}>Cargando...</p>}
      {picker.error && <p className="font-body text-xs text-red-400 text-center">{picker.error}</p>}
      {sinFilas && <p className={note}>{sinFilasMsg}</p>}
      {filas.length > 0 && (
        <label className="block">
          <span className={label}>{esNegocio ? 'Negocio' : 'Propiedad'}</span>
          <select value={filaIdx} onChange={e => setFilaIdx(e.target.value)} className={inputCls}>
            {filas.map(({ idx, row }) => (
              <option key={idx} value={idx}>
                {row.descripcion || `Fila ${idx + 1}`} (
                {esNegocio ? '' : `hipoteca ${fmtMoney(row.hipoteca)}, `}flujo {fmtMoney(row.flujo_caja_mensual)})
              </option>
            ))}
          </select>
        </label>
      )}
      {filas.length > 0 && selector.precioFijo != null && (
        <p className={note}>Precio de venta: {fmtMoney(selector.precioFijo)} (menos la hipoteca)</p>
      )}
      {filas.length > 0 && selector.precioLibre && (
        <label className="block">
          <span className={label}>Precio de venta</span>
          <input
            type="number"
            min="1"
            step="1"
            value={precioVenta}
            onChange={e => setPrecioVenta(e.target.value)}
            className={inputCls}
          />
        </label>
      )}
      {(filas.length > 0 || (sinFilas && selector.sinFilasOk)) && (
        <button
          type="button"
          onClick={handlePickerConfirm}
          disabled={!pickerOk}
          className="w-full py-1.5 font-mono text-xs font-bold text-white rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: canDecide ? '#1a5c1a' : '#1a4a8a' }}
        >
          {canDecide
            ? (elegida ? selector.confirmar : 'Aceptar sin efecto')
            : `Reclamar (${fmtMoney(CLAIM_FEE)})`}
        </button>
      )}
      <button
        type="button"
        onClick={() => setPicker(null)}
        className="w-full py-1 font-mono text-xs text-synergy-muted border border-synergy-border rounded-sm hover:border-synergy-red/40 hover:text-synergy-nav-active transition-colors"
      >
        Cancelar
      </button>
    </div>
  ) : (
    <button
      type="button"
      onClick={openPicker}
      className="w-full py-1.5 font-mono text-xs font-bold text-white rounded-sm transition-colors"
      style={{ background: '#1a5c1a' }}
    >
      {selector.abrir}
    </button>
  ))

  return (
    <div className="space-y-2">
      <GameCard
        card={card}
        onAccept={canDecide && !selector ? handleAccept : null}
        onReject={canDecide ? () => onPass(uid) : null}
        acceptDisabled={canDecide && isAcciones && !cantidadOk}
      >
        {(canDecide || canClaim) && isAcciones && accionesForm}
        {(canDecide || canClaim) && pickerForm}
      </GameCard>

      {/* Pregunta pendiente — el moderador valida, los jugadores esperan */}
      {status === 'awaiting_answer' && (isModerator ? (
        <div className="flex gap-2">
          <button
            onClick={() => onAnswer(uid, false)}
            className="flex-1 py-1.5 font-mono text-xs text-red-400 border border-red-700/50 rounded-sm hover:bg-red-900/20 transition-colors"
          >
            Incorrecta
          </button>
          <button
            onClick={() => onAnswer(uid, true)}
            className="flex-1 py-1.5 font-mono text-xs text-green-400 border border-green-700/50 rounded-sm hover:bg-green-900/20 transition-colors"
          >
            Correcta
          </button>
        </div>
      ) : (
        <p className={note}>Esperando validación del moderador</p>
      ))}

      {/* Abierta — el jugador del color que ya decidio espera al resto */}
      {status === 'open' && !isModerator && isOwnerColor && myDecision && (
        <div className="text-center">
          <p className="font-mono text-xs text-synergy-light">Tu decisión: {DECISION_LABELS[myDecision] || myDecision}</p>
          <p className={note}>Esperando a tu equipo</p>
        </div>
      )}
      {status === 'open' && !isModerator && !isOwnerColor && (
        <p className={note}>Esperando decisión del equipo</p>
      )}

      {/* Cedida al lobby — otros colores pueden reclamarla (las cartas con selector se reclaman desde el selector) */}
      {status === 'passed' && !isModerator && (isOwnerColor ? (
        <p className={note}>Cedida al lobby</p>
      ) : !selector && (
        <button
          onClick={handleClaim}
          disabled={isAcciones && !cantidadOk}
          className="w-full py-1.5 font-mono text-xs font-bold text-white rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: '#1a4a8a' }}
        >
          Reclamar ({fmtMoney(CLAIM_FEE)})
        </button>
      ))}
      {status === 'passed' && isModerator && (
        <p className={note}>Cedida al lobby</p>
      )}

      {/* Castigo de Destino */}
      {status === 'blocked' && (
        <p className="font-body text-xs text-yellow-400 bg-yellow-900/20 border border-yellow-700/40 rounded-sm px-2 py-1.5 text-center">
          Bloqueada por Destino — no puede usar esta carta
        </p>
      )}

      {/* Moderador — descarta la carta sin efectos */}
      {isModerator && (
        <button
          onClick={() => onDismiss(uid)}
          className="w-full py-1 font-mono text-xs text-synergy-muted border border-synergy-border rounded-sm hover:border-synergy-red/40 hover:text-red-400 transition-colors"
        >
          Descartar
        </button>
      )}
    </div>
  )
}

// cardSet: { ownerColor, cards[] } tal cual lo emite el servidor
// cardAlert: mensaje del servidor (fondos insuficientes o aviso de carta aplicada);
// se muestra aunque ya no queden cartas — Game.jsx lo cierra a los 6 s
function CardsZone({ cardSet, myColor, sessionPlayerId, isModerator, cardAlert, onAlertClose, onAnswer, onAccept, onPass, onClaim, onDismiss }) {
  const cards = (cardSet?.cards || []).filter(c => c.status !== 'done')
  const isOwnerColor = !!myColor && myColor === cardSet?.ownerColor

  return (
    <div>
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
        {cards.length > 1 ? 'Cartas activas' : 'Carta activa'}
      </p>

      {cardAlert && (
        <div className="flex items-start gap-2 mb-3 bg-red-900/20 border border-red-700/40 rounded-sm px-2 py-1.5">
          <p className="flex-1 font-body text-xs text-red-400 text-center">{cardAlert}</p>
          <button
            onClick={onAlertClose}
            aria-label="Cerrar aviso"
            className="font-mono text-xs text-red-400/70 hover:text-red-300 leading-none"
          >
            ×
          </button>
        </div>
      )}

      {cards.length > 0 ? (
        <div className="space-y-4">
          {cards.map(item => (
            <CardItem
              key={item.uid}
              item={item}
              sessionPlayerId={sessionPlayerId}
              isModerator={isModerator}
              isOwnerColor={isOwnerColor}
              myDecision={sessionPlayerId ? item.decisions?.[sessionPlayerId] : undefined}
              onAnswer={onAnswer}
              onAccept={onAccept}
              onPass={onPass}
              onClaim={onClaim}
              onDismiss={onDismiss}
            />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-synergy-border/40 rounded-sm p-4 text-center">
          <p className="font-mono text-xs text-synergy-border">Sin cartas activas</p>
        </div>
      )}
    </div>
  )
}

export default function FinancialPanel({
  isModerator,
  players,
  perceptionLevel,
  onPerceptionChange,
  sessionPlayerId,
  myColor,
  libertad,
  cardSet,
  cardAlert,
  onCardAlertClose,
  onCardAnswer,
  onCardAccept,
  onCardPass,
  onCardClaim,
  onCardDismiss,
}) {
  const handleOpenFinancial = () => {
    if (!sessionPlayerId) return
    // Sin 'noopener': la ventana nueva hereda una copia del sessionStorage (token)
    window.open(`/financial-statement?id=${sessionPlayerId}`, '_blank')
  }

  return (
    <div className="flex flex-col h-full">

      {/* Boton estado financiero — solo jugadores */}
      {!isModerator && (
        <div className="flex-shrink-0 p-3 border-b border-synergy-border">
          <button
            onClick={handleOpenFinancial}
            className="w-full py-2 px-3 bg-synergy-red/10 border border-synergy-red/30 rounded-sm text-synergy-red font-mono text-xs tracking-widest uppercase hover:bg-synergy-red/20 transition-colors"
          >
            Ver Estado Financiero
          </button>
          {libertad && (
            <p className="mt-2 font-mono text-xs text-green-400 bg-green-900/20 border border-green-700/40 rounded-sm px-2 py-1.5 text-center">
              Alcanzaste la Libertad Financiera
            </p>
          )}
        </div>
      )}

      {/* Lista de jugadores — solo moderador */}
      {isModerator && (
        <div className="flex-shrink-0 p-3 border-b border-synergy-border overflow-y-auto max-h-52">
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Jugadores</p>
          <ModeratorOverview players={players} />
        </div>
      )}

      {/* Nivel de percepcion — jugador lo elige */}
      {!isModerator && (
        <div className="flex-shrink-0 p-3 border-b border-synergy-border">
          <PerceptionLevel
            level={perceptionLevel}
            onChange={onPerceptionChange}
          />
        </div>
      )}

      {/* Zona de cartas */}
      <div className="flex-1 overflow-y-auto p-3">
        <CardsZone
          cardSet={cardSet}
          myColor={myColor}
          sessionPlayerId={sessionPlayerId}
          isModerator={isModerator}
          cardAlert={cardAlert}
          onAlertClose={onCardAlertClose}
          onAnswer={onCardAnswer}
          onAccept={onCardAccept}
          onPass={onCardPass}
          onClaim={onCardClaim}
          onDismiss={onCardDismiss}
        />
      </div>
    </div>
  )
}
