/*
 * TurnPanel.jsx
 * Panel derecho del tablero de juego.
 * Jugador: muestra turno actual, dados, countdown de 20s y boton de lanzar.
 * Moderador: muestra jugadores conectados, boton de pausa y log de actividad.
 */

import { useState, useEffect, useRef } from 'react'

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

function CountdownBar({ deadline, gamePaused }) {
  const [secondsLeft, setSecondsLeft] = useState(20)

  useEffect(() => {
    if (!deadline || gamePaused) return
    const update = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSecondsLeft(remaining)
    }
    update()
    const interval = setInterval(update, 500)
    return () => clearInterval(interval)
  }, [deadline, gamePaused])

  const pct     = Math.min(100, (secondsLeft / 20) * 100)
  const urgent  = secondsLeft <= 5 && !gamePaused

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="font-mono text-xs text-synergy-muted">Tiempo</span>
        <span className={`font-mono text-xs font-bold ${urgent ? 'text-red-400' : 'text-synergy-muted'}`}>
          {gamePaused ? '—' : `${secondsLeft}s`}
        </span>
      </div>
      <div className="h-1.5 bg-synergy-dark rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${urgent ? 'bg-red-500' : 'bg-synergy-red'}`}
          style={{ width: gamePaused ? '100%' : `${pct}%`, opacity: gamePaused ? 0.3 : 1 }}
        />
      </div>
    </div>
  )
}

export default function TurnPanel({
  players, myPlayer, isModerator,
  currentTurnColor, deadline, gamePaused,
  lastRoll, log,
  onRoll, onPause,
}) {
  const [diceValues, setDiceValues] = useState([])
  const [rolling, setRolling]       = useState(false)
  const prevRollId = useRef(null)

  const isMyTurn = !isModerator && myPlayer?.color === currentTurnColor && !gamePaused

  // Actualizar dados cuando llega el resultado del servidor
  useEffect(() => {
    if (!lastRoll) return
    const rollId = `${lastRoll.sessionPlayerId}-${lastRoll.diceResult}-${lastRoll.newPosition}`
    if (rollId === prevRollId.current) return
    prevRollId.current = rollId

    setRolling(false)
    // Mostrar dado de movimiento (+ dados de recarga si aplica)
    const faces = [lastRoll.diceResult]
    if (lastRoll.rechargeDice?.values) {
      faces.push(...lastRoll.rechargeDice.values)
    }
    setDiceValues(faces)
  }, [lastRoll])

  const handleRoll = () => {
    if (rolling || !isMyTurn) return
    setRolling(true)
    // Animacion local mientras espera respuesta del servidor
    setDiceValues([Math.ceil(Math.random() * 6)])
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
      </section>

      {/* Countdown */}
      {currentTurnColor && (
        <CountdownBar deadline={deadline} gamePaused={gamePaused} />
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
              {diceValues[0]}
            </span>
            {diceValues.length > 1 && (
              <div className="mt-1">
                <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Recarga: </span>
                <span className="font-mono text-xs text-white">
                  {diceValues.slice(1).join(' + ')} = {diceValues.slice(1).reduce((a, b) => a + b, 0)}
                </span>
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
