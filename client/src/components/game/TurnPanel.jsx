/*
 * TurnPanel.jsx
 * Panel derecho del tablero de juego.
 * Muestra dados, nivel de percepcion, informacion de turno y controles del moderador.
 */

import { useState } from 'react'

const DICE_FACES = {
  1: '⚀', 2: '⚁', 3: '⚂', 4: '⚃', 5: '⚄', 6: '⚅',
}

const LEVEL_LABELS = {
  1: 'Nivel 1',
  2: 'Nivel 2',
  3: 'Nivel 3',
}

function DiceDisplay({ values, rolling }) {
  if (!values || values.length === 0) {
    return (
      <div className="flex gap-3 justify-center">
        {[0, 1].map(i => (
          <div
            key={i}
            className="w-14 h-14 bg-synergy-dark border border-synergy-border rounded-sm flex items-center justify-center"
          >
            <span className="text-3xl text-synergy-border">?</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex gap-3 justify-center">
      {values.map((v, i) => (
        <div
          key={i}
          className={`w-14 h-14 bg-synergy-dark border rounded-sm flex items-center justify-center transition-all duration-300 ${
            rolling ? 'border-synergy-red animate-pulse' : 'border-synergy-border'
          }`}
        >
          <span className="text-3xl">{DICE_FACES[v] || v}</span>
        </div>
      ))}
    </div>
  )
}

function PerceptionLevel({ level = 1 }) {
  return (
    <div>
      <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
        Nivel de percepcion
      </p>
      <div className="flex gap-2">
        {[1, 2, 3].map(l => (
          <div
            key={l}
            className={`flex-1 py-2 rounded-sm border text-center transition-colors ${
              l <= level
                ? 'bg-synergy-red border-synergy-red'
                : 'bg-synergy-dark border-synergy-border'
            }`}
          >
            <span className={`font-mono text-xs font-bold ${l <= level ? 'text-white' : 'text-synergy-muted'}`}>
              {l}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function TurnPanel({ socket, session, players, myPlayer, isModerator }) {
  const [diceValues, setDiceValues] = useState([])
  const [rolling, setRolling]       = useState(false)
  const [lastSquare, setLastSquare] = useState(null)

  const handleRollDice = () => {
    if (rolling) return
    setRolling(true)

    // Simular animacion de dado antes de mostrar resultado
    const interval = setInterval(() => {
      setDiceValues([
        Math.ceil(Math.random() * 6),
        Math.ceil(Math.random() * 6),
      ])
    }, 80)

    setTimeout(() => {
      clearInterval(interval)
      const result = [
        Math.ceil(Math.random() * 6),
        Math.ceil(Math.random() * 6),
      ]
      setDiceValues(result)
      setRolling(false)
      // TODO: emitir resultado via socket cuando se implemente logica de turnos
    }, 800)
  }

  return (
    <div className="p-4 space-y-6 h-full">

      {/* Dados */}
      <section>
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3">
          Dados
        </p>
        <DiceDisplay values={diceValues} rolling={rolling} />

        {diceValues.length > 0 && (
          <div className="mt-3 text-center">
            <span className="font-mono text-2xl font-bold text-white">
              {diceValues.reduce((a, b) => a + b, 0)}
            </span>
            {diceValues[0] === diceValues[1] && (
              <p className="font-mono text-xs text-synergy-red tracking-widest uppercase mt-1">
                Dobles
              </p>
            )}
          </div>
        )}

        {/* El jugador tira sus propios dados */}
        {!isModerator && (
          <button
            onClick={handleRollDice}
            disabled={rolling}
            className="w-full mt-4 bg-synergy-red text-white font-body font-semibold text-sm py-3 rounded-sm hover:bg-synergy-crimson transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {rolling ? 'Lanzando...' : 'Lanzar dados'}
          </button>
        )}
      </section>

      {/* Nivel de percepcion del jugador */}
      {!isModerator && myPlayer && (
        <PerceptionLevel level={myPlayer.perception_level ?? 1} />
      )}

      {/* Casilla actual */}
      {lastSquare && (
        <section>
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
            Casilla actual
          </p>
          <div className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2 text-center">
            <span className="font-mono text-sm text-white">{lastSquare}</span>
          </div>
        </section>
      )}

      {/* Controles del moderador */}
      {isModerator && (
        <section>
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3">
            Control de sesion
          </p>
          <div className="space-y-2">
            <div className="bg-synergy-dark border border-synergy-border rounded-sm px-3 py-2">
              <p className="font-mono text-xs text-synergy-muted mb-1">Jugadores conectados</p>
              <p className="font-mono text-xl font-bold text-white">{players.length}</p>
            </div>
            <button
              className="w-full py-2 font-mono text-xs text-synergy-muted hover:text-white border border-synergy-border rounded-sm transition-colors tracking-widest uppercase"
              onClick={() => {/* TODO: pausar partida */}}
            >
              Pausar partida
            </button>
          </div>
        </section>
      )}

      {/* Historial de ultimos movimientos — placeholder */}
      <section className="mt-auto">
        <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-2">
          Actividad reciente
        </p>
        <div className="space-y-1.5">
          <p className="font-body text-xs text-synergy-muted text-center py-4">
            Sin movimientos aun
          </p>
        </div>
      </section>
    </div>
  )
}
