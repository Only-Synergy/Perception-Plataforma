/*
 * FinancialPanel.jsx
 * Panel izquierdo del tablero de juego.
 * Jugador: muestra su estado financiero personal.
 * Moderador: muestra lista resumida de todos los jugadores.
 */

const formatNum = (n) => {
  if (n == null) return '—'
  return Number(n).toLocaleString('es-CO')
}

function StatRow({ label, value, highlight }) {
  return (
    <div className={`flex items-center justify-between py-1.5 border-b border-synergy-border/40 ${highlight ? 'text-white font-semibold' : ''}`}>
      <span className="font-body text-xs text-synergy-muted">{label}</span>
      <span className={`font-mono text-xs ${highlight ? 'text-white' : 'text-synergy-light'}`}>
        {value}
      </span>
    </div>
  )
}

function PlayerFinancials({ player }) {
  if (!player) {
    return (
      <p className="font-body text-xs text-synergy-muted text-center py-8">
        Conectando...
      </p>
    )
  }

  const totalRent   = player.total_rent_income   ?? 0
  const totalExp    = player.total_expenses       ?? 0
  const cashFlow    = totalRent - totalExp
  const isLibre     = totalRent > totalExp

  return (
    <div className="space-y-4">
      {/* Resumen */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Resumen</p>
        <StatRow label="Ahorro"                    value={formatNum(player.savings)} />
        <StatRow label="Total ingresos de renta"   value={formatNum(totalRent)} />
        <StatRow label="Total gastos"              value={formatNum(totalExp)} />
        <div className={`flex items-center justify-between py-2 mt-1 rounded-sm px-2 ${
          isLibre ? 'bg-green-900/30 border border-green-700/30' : 'bg-synergy-dark border border-synergy-border'
        }`}>
          <span className="font-mono text-xs tracking-widest uppercase text-synergy-muted">
            Flujo mensual
          </span>
          <span className={`font-mono text-sm font-bold ${isLibre ? 'text-green-400' : cashFlow < 0 ? 'text-red-400' : 'text-white'}`}>
            {cashFlow >= 0 ? '+' : ''}{formatNum(cashFlow)}
          </span>
        </div>
        {isLibre && (
          <p className="font-mono text-xs text-green-400 tracking-widest uppercase text-center mt-2">
            Libertad financiera
          </p>
        )}
      </section>

      {/* Ingresos de renta */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Ingresos de renta</p>
        <StatRow label="Bienes raices"             value={formatNum(player.real_estate)} />
        <StatRow label="Emprendimientos"           value={formatNum(player.ventures)} />
        <StatRow label="Servicios profesionales"   value={formatNum(player.professional_services)} />
        <StatRow label="Dividendos"                value={formatNum(player.dividends)} />
      </section>

      {/* Gastos */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Gastos manutencion</p>
        <StatRow label="Impuestos salario"         value={formatNum(player.salary_taxes)} />
        <StatRow label="Alquiler"                  value={formatNum(player.rent_expense)} />
        <StatRow label="Alimentacion"              value={formatNum(player.food)} />
        <StatRow label="Transporte"                value={formatNum(player.transport)} />
        <StatRow label="Vestuario"                 value={formatNum(player.clothing)} />
      </section>

      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">Gastos emocionales</p>
        <StatRow label="Hipoteca"                  value={formatNum(player.mortgage)} />
        <StatRow label="Tarjetas de credito"       value={formatNum(player.credit_cards)} />
        <StatRow label="Prestamo bancario"         value={formatNum(player.bank_loan)} />
        <StatRow label="Caprichos"                 value={formatNum(player.whims)} />
      </section>
    </div>
  )
}

function ModeratorOverview({ players }) {
  if (players.length === 0) {
    return (
      <p className="font-body text-xs text-synergy-muted text-center py-8">
        Sin jugadores conectados
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {players.map(p => {
        const flow = (p.total_rent_income ?? 0) - (p.total_expenses ?? 0)
        const isLibre = (p.total_rent_income ?? 0) > (p.total_expenses ?? 0)
        return (
          <div key={p.id} className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: p.color === 'yellow' ? '#facc15' : p.color === 'blue' ? '#3b82f6' : p.color === 'red' ? '#ef4444' : p.color === 'green' ? '#22c55e' : p.color === 'purple' ? '#a855f7' : '#9ca3af' }}
              />
              <span className="font-body text-xs text-white truncate">{p.name}</span>
              {isLibre && <span className="ml-auto font-mono text-xs text-green-400">LF</span>}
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

export default function FinancialPanel({ player, isModerator, players }) {
  return (
    <div className="p-4 h-full">
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
        {isModerator ? 'Jugadores' : 'Estado financiero'}
      </p>
      {isModerator
        ? <ModeratorOverview players={players} />
        : <PlayerFinancials player={player} />
      }
    </div>
  )
}
