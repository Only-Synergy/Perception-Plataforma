/*
 * TurnPanel.jsx
 * Panel derecho del tablero de juego.
 * Jugador: muestra turno actual, dados, countdown de 20s y boton de lanzar.
 * Moderador: muestra jugadores conectados, boton de pausa y log de actividad.
 * Dados de movimiento: `lastRoll.dice` (2 si el jugador tiene Libertad
 * Financiera, `lastRoll.libertad`); en Recarga muestra ademas los dados extra
 * y el delta en dinero (rechargeDelta, ±N×100).
 * Banner de Destino para el color con turno y el color del jugador
 * (destino: { [color]: { mode: 'double'|'blocked', turns } }).
 */

import { useState, useEffect } from 'react'

const DICE_FACES = { 1: '⚀', 2: '⚁', 3: '⚂', 4: '⚃', 5: '⚄', 6: '⚅' }

const COLOR_LABELS = {
  yellow: 'Amarillo', blue: 'Azul', red: 'Rojo',
  green: 'Verde', purple: 'Morado', gray: 'Gris',
}
const COLOR_HEX = {
  yellow: '#FACC15', blue: '#3B82F6', red: '#EF4444',
  green: '#22C55E', purple: '#A855F7', gray: '#9CA3AF',
}

function DiceDisplay({ values, rolling }) {
  const faces = values?.length ? values : []

  if (faces.length === 0) {
    return (
      <div className="flex gap-2 justify-center">
        <div className="w-13 h-13 bg-synergy-dark border border-synergy-border rounded-sm flex items-center justify-center w-[52px] h-[52px]">
          <span className="text-2xl text-synergy-border select-none">?</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-2 justify-center">
      {faces.map((v, i) => (
        <div
          key={i}
          className={`w-[52px] h-[52px] bg-synergy-dark border rounded-sm flex items-center justify-center transition-all duration-200 ${
            rolling ? 'border-synergy-red animate-pulse' : 'border-synergy-border'
          }`}
        >
          <span className="text-2xl select-none">{DICE_FACES[v] || v}</span>
        </div>
      ))}
    </div>
  )
}

// waitingAnswer: hay una carta con pregunta sin validar — el servidor detiene
// el cronometro hasta que el moderador marque Correcta/Incorrecta.
function CountdownBar({ deadline, gamePaused, waitingAnswer }) {
  const [secondsLeft, setSecondsLeft] = useState(20)

  useEffect(() => {
    if (!deadline || gamePaused || waitingAnswer) return
    const update = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSecondsLeft(remaining)
    }
    update()
    const interval = setInterval(update, 500)
    return () => clearInterval(interval)
  }, [deadline, gamePaused, waitingAnswer])

  const stopped = gamePaused || waitingAnswer
  const pct     = Math.min(100, (secondsLeft / 20) * 100)
  const urgent  = secondsLeft <= 5 && !stopped

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="font-mono text-xs text-synergy-muted">Tiempo</span>
        <span className={`font-mono text-xs font-bold ${urgent ? 'text-red-400' : 'text-synergy-muted'}`}>
          {stopped ? '—' : `${secondsLeft}s`}
        </span>
      </div>
      <div className="h-1.5 bg-synergy-dark rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${urgent ? 'bg-red-500' : 'bg-synergy-red'}`}
          style={{ width: stopped ? '100%' : `${pct}%`, opacity: stopped ? 0.3 : 1 }}
        />
      </div>
      {waitingAnswer && (
        <p className="font-mono text-xs text-yellow-400 mt-1.5">
          Cronómetro en pausa: esperando la respuesta del moderador
        </p>
      )}
    </div>
  )
}

// Aviso del efecto de Destino activo para un color
function DestinoBanner({ color, entry }) {
  const isDouble = entry.mode === 'double'
  return (
    <div className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 ${
      isDouble ? 'bg-green-900/20 border-green-700/40' : 'bg-red-900/20 border-red-700/40'
    }`}>
      <div className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: COLOR_HEX[color] || '#9CA3AF' }} />
      <span className={`font-mono text-xs ${isDouble ? 'text-green-400' : 'text-red-400'}`}>
        {isDouble
          ? `Destino: 2 cartas por ${entry.turns} turnos`
          : `Destino: bloqueado ${entry.turns} turnos`}
      </span>
    </div>
  )
}

export default function TurnPanel({
  players, myPlayer, isModerator,
  currentTurnColor, deadline, gamePaused, waitingAnswer,
  lastRoll, destino, log,
  onRoll, onPause,
}) {
  // Tirada pendiente: { from: lastRoll al pulsar, face: cara de animacion }.
  // Sigue "lanzando" mientras no llegue un lastRoll nuevo del servidor.
  const [pendingRoll, setPendingRoll] = useState(null)
  const rolling = !!pendingRoll && pendingRoll.from === lastRoll

  const isMyTurn = !isModerator && myPlayer?.color === currentTurnColor && !gamePaused

  // Colores con banner de Destino: el del turno y el propio (sin repetir)
  const destinoColors = [...new Set([currentTurnColor, myPlayer?.color])]
    .filter(c => c && destino?.[c])

  const rechargeDelta = lastRoll?.rechargeDice && typeof lastRoll.rechargeDelta === 'number'
    ? lastRoll.rechargeDelta
    : null

  // Dados de movimiento (1, o 2 con Libertad Financiera) y dados de Recarga si aplica
  const moveDice     = lastRoll ? (lastRoll.dice?.length ? lastRoll.dice : [lastRoll.diceResult]) : []
  const rechargeDice = lastRoll?.rechargeDice?.values || []
  const diceValues   = rolling ? [pendingRoll.face] : [...moveDice, ...rechargeDice]

  const handleRoll = () => {
    if (rolling || !isMyTurn) return
    // Animacion local mientras espera respuesta del servidor
    setPendingRoll({ from: lastRoll, face: Math.ceil(Math.random() * 6) })
    onRoll()
  }

  return (
    <div className="p-4 space-y-5 h-full flex flex-col">

      {/* Turno actual */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
          Turno
        </p>
        {currentTurnColor ? (
          <div className="flex items-center gap-2 bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2">
            <div className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: COLOR_HEX[currentTurnColor] || '#9CA3AF' }} />
            <span className="font-mono text-sm text-white">
              {COLOR_LABELS[currentTurnColor] || currentTurnColor}
            </span>
            {isMyTurn && (
              <span className="ml-auto font-mono text-xs text-synergy-red tracking-widest">TU</span>
            )}
          </div>
        ) : (
          <p className="font-mono text-xs text-synergy-muted">Iniciando...</p>
        )}
        {destinoColors.length > 0 && (
          <div className="mt-2 space-y-1">
            {destinoColors.map(c => <DestinoBanner key={c} color={c} entry={destino[c]} />)}
          </div>
        )}
      </section>

      {/* Countdown */}
      {currentTurnColor && (
        <CountdownBar deadline={deadline} gamePaused={gamePaused} waitingAnswer={waitingAnswer} />
      )}

      {/* Dados */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3">
          Dados
        </p>
        <DiceDisplay values={diceValues} rolling={rolling} />

        {diceValues.length > 0 && !rolling && (
          <div className="mt-2 text-center">
            <span className="font-mono text-xl font-bold text-white">
              {lastRoll.diceResult}
            </span>
            {moveDice.length > 1 && (
              <span className="ml-2 font-mono text-xs text-synergy-muted">({moveDice.join(' + ')})</span>
            )}
            {lastRoll.libertad && (
              <p className="mt-1 font-mono text-xs text-green-400 tracking-widest uppercase">
                Libertad financiera: 2 dados
              </p>
            )}
            {rechargeDice.length > 0 && (
              <div className="mt-1">
                <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Recarga: </span>
                <span className="font-mono text-xs text-white">
                  {rechargeDice.join(' + ')} = {rechargeDice.reduce((a, b) => a + b, 0)}
                </span>
                {rechargeDelta !== null && (
                  <span className={`ml-1 font-mono text-xs font-bold ${rechargeDelta >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {rechargeDelta >= 0 ? '+' : '-'}${Math.abs(rechargeDelta).toLocaleString('es-CO')}
                  </span>
                )}
              </div>
            )}
            {lastRoll?.casilla && (
              <p className="font-mono text-xs text-synergy-muted mt-1">
                {lastRoll.jumped ? `Salto → pos ${lastRoll.newPosition}` : lastRoll.casilla}
              </p>
            )}
          </div>
        )}

        {/* Boton lanzar — solo visible para el jugador de turno */}
        {!isModerator && (
          <button
            onClick={handleRoll}
            disabled={!isMyTurn || rolling}
            className="w-full mt-4 bg-synergy-red text-white font-body font-semibold text-sm py-3 rounded-sm hover:bg-synergy-crimson transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {rolling ? 'Lanzando...' : isMyTurn ? 'Lanzar dado' : 'Esperando turno...'}
          </button>
        )}
      </section>

      {/* Controles del moderador */}
      {isModerator && (
        <section>
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3">
            Control
          </p>
          <div className="space-y-2">
            <div className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2 flex justify-between items-center">
              <span className="font-mono text-xs text-synergy-muted">Jugadores</span>
              <span className="font-mono text-base font-bold text-white">{players.length}</span>
            </div>
            <button
              onClick={onPause}
              className={`w-full py-2 font-mono text-xs border rounded-sm transition-colors tracking-widest uppercase ${
                gamePaused
                  ? 'bg-synergy-red/20 border-synergy-red/60 text-synergy-red hover:bg-synergy-red/30'
                  : 'text-synergy-muted border-synergy-border hover:text-white hover:border-synergy-muted'
              }`}
            >
              {gamePaused ? 'Reanudar partida' : 'Pausar partida'}
            </button>
          </div>
        </section>
      )}

      {/* Log de actividad reciente */}
      <section className="mt-auto">
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
          Actividad
        </p>
        <div className="space-y-1">
          {log.length === 0 ? (
            <p className="font-body text-xs text-synergy-muted text-center py-3">Sin movimientos</p>
          ) : (
            log.map(entry => (
              <div key={entry.id} className="flex items-start gap-2 py-1 border-b border-synergy-border/20 last:border-0">
                <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                  style={{ background: COLOR_HEX[entry.color] || '#9CA3AF' }} />
                <div>
                  <p className="font-body text-xs text-synergy-light leading-tight">{entry.text}</p>
                  {entry.sub && (
                    <p className="font-mono text-xs text-synergy-muted leading-tight">{entry.sub}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
