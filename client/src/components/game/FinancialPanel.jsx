/*
 * FinancialPanel.jsx
 * Panel izquierdo del tablero de juego.
 * Jugador: boton estado financiero, nivel de percepcion (elegible), carta activa.
 * Moderador: lista de jugadores con nivel y flujo, carta activa (solo visualizacion).
 *
 * Estados de carta:
 *   owned  — la tiene el jugador que cayo en la casilla (puede tomar o ceder)
 *   passed — fue cedida; otros jugadores pueden reclamarla pagando la cuota
 */

import GameCard from './GameCards'
import { CLAIM_FEE } from '../../data/cards'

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
        const isLibre = (p.total_rent_income ?? 0) > (p.total_expenses ?? 0)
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
              {isLibre && <span className="font-mono text-xs text-green-400">LF</span>}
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

// cardState: 'owned' | 'passed' | null
// isOwner: true si este cliente es quien cayo en la casilla
// cardAlert: mensaje del servidor (ej. fondos insuficientes) — la carta sigue activa, no se descarta
function CardsZone({ card, cardState, isOwner, isModerator, cardAlert, onAccept, onPass, onClaim, onDismiss }) {
  return (
    <div>
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Carta activa</p>

      {card ? (
        <div className="space-y-2">
          <GameCard
            card={card}
            onAccept={isOwner && cardState === 'owned' ? onAccept : null}
            onReject={isOwner && cardState === 'owned' ? onPass   : null}
          />

          {cardAlert && (
            <p className="font-body text-xs text-red-400 bg-red-900/20 border border-red-700/40 rounded-sm px-2 py-1.5 text-center">
              {cardAlert}
            </p>
          )}

          {/* Jugador dueno — carta ya cedida, espera que alguien la tome */}
          {isOwner && cardState === 'passed' && (
            <p className="font-mono text-xs text-synergy-muted text-center">
              Carta cedida — esperando...
            </p>
          )}

          {/* Otro jugador — puede reclamar la carta cedida */}
          {!isOwner && !isModerator && cardState === 'passed' && (
            <button
              onClick={onClaim}
              className="w-full py-1.5 font-mono text-xs font-bold text-white rounded-sm transition-colors"
              style={{ background: '#1a4a8a' }}
            >
              Reclamar — pagar $ {CLAIM_FEE.toLocaleString()}
            </button>
          )}

          {/* Otro jugador — carta aun no cedida */}
          {!isOwner && !isModerator && cardState === 'owned' && (
            <p className="font-mono text-xs text-synergy-muted text-center">
              Esperando decision del jugador...
            </p>
          )}

          {/* Moderador — puede descartar la carta manualmente */}
          {isModerator && (
            <button
              onClick={onDismiss}
              className="w-full py-1 font-mono text-xs text-synergy-muted border border-synergy-border rounded-sm hover:border-synergy-red/40 hover:text-red-400 transition-colors"
            >
              Descartar carta
            </button>
          )}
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
  token,
  activeCard,
  cardOwner,
  cardState,
  cardAlert,
  onCardAccept,
  onCardPass,
  onCardClaim,
  onCardDismiss,
}) {
  const handleOpenFinancial = () => {
    if (!sessionPlayerId || !token) return
    window.open(`/financial-statement?id=${sessionPlayerId}&token=${token}`, '_blank')
  }

  const isOwner = !!sessionPlayerId && sessionPlayerId === cardOwner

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
          card={activeCard}
          cardState={cardState}
          isOwner={isOwner}
          isModerator={isModerator}
          cardAlert={cardAlert}
          onAccept={onCardAccept}
          onPass={onCardPass}
          onClaim={onCardClaim}
          onDismiss={onCardDismiss}
        />
      </div>
    </div>
  )
}
