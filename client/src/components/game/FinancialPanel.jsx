/*
 * FinancialPanel.jsx
 * Panel izquierdo del tablero de juego.
 * Jugador: boton estado financiero, nivel de percepcion (lectura), zona de cartas.
 * Moderador: lista de jugadores con flujo, selector de nivel de percepcion, zona de cartas.
 */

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
        const flow    = (p.total_rent_income ?? 0) - (p.total_expenses ?? 0)
        const isLibre = (p.total_rent_income ?? 0) > (p.total_expenses ?? 0)
        const level   = p.perceptionLevel || 1
        return (
          <div key={p.id} className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: PIECE_HEX[p.color] || '#9ca3af' }} />
              <span className="font-body text-xs text-white truncate">{p.name}</span>
              <span className="ml-auto font-mono text-xs text-synergy-muted bg-synergy-black border border-synergy-border rounded-sm px-1.5 py-0.5">
                PERCEPCIÓN {level}
              </span>
              {isLibre && <span className="font-mono text-xs text-green-400">LF</span>}
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-xs text-synergy-muted">Flujo</span>
              <span className={`font-mono text-xs ${flow >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {flow >= 0 ? '+' : ''}{flow.toLocaleString('es-CO')}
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

function CardsZone() {
  return (
    <div>
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Cartas</p>
      <div className="border border-dashed border-synergy-border/40 rounded-sm p-4 text-center">
        <p className="font-mono text-xs text-synergy-border">Sin cartas activas</p>
      </div>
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
}) {
  const handleOpenFinancial = () => {
    if (!sessionPlayerId || !token) return
    window.open(`/financial-statement?id=${sessionPlayerId}&token=${token}`, '_blank')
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
        </div>
      )}

      {/* Lista de jugadores — solo moderador */}
      {isModerator && (
        <div className="flex-shrink-0 p-3 border-b border-synergy-border overflow-y-auto max-h-52">
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Jugadores</p>
          <ModeratorOverview players={players} />
        </div>
      )}

      {/* Nivel de percepcion — jugador lo elige, moderador solo lo ve en la lista */}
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
        <CardsZone />
      </div>
    </div>
  )
}
