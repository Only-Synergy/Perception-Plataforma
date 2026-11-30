/*
 * GameBoard.jsx
 * Tablero circular — pista unica de 24 casillas divididas en 4 temporadas.
 * Posicion 0 = abajo, movimiento en sentido horario.
 * El diseño visual del tablero (colores, textos, logo) viene de la imagen
 * oficial (board.png); este componente solo posiciona las fichas encima,
 * usando la misma geometria polar que ya validó el diseño original.
 * Hay una sola ficha por color (todos los jugadores del color la comparten).
 */

import board from '../../assets/board.png'

const SIZE         = 580
const CX           = SIZE / 2
const CY           = SIZE / 2
const R_OUT        = 214                 // borde exterior de las casillas en board.png
const R_IN         = 98                  // borde interior de las casillas en board.png
const R_PIECE      = (R_OUT + R_IN) / 2  // ~156
const DEG          = 360 / 24             // 15° por casilla
const ANGLE_OFFSET = 180                  // posicion 0 en la parte inferior

const SEASON_META = [
  { label: 'T1 · En Alza',   swatch: '#c5cd79' },
  { label: 'T2 · Alto',      swatch: '#f8a57b' },
  { label: 'T3 · A la Baja', swatch: '#9c98ca' },
  { label: 'T4 · Bajo',      swatch: '#d2d3d5' },
]

const PIECE_COLORS = {
  yellow: '#FACC15', blue: '#3B82F6', red: '#EF4444',
  green: '#22C55E', purple: '#A855F7', gray: '#9CA3AF',
}

function polarToXY(r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

function PlayerPieces({ players, activeTurnColor }) {
  // La ficha es compartida por color: se dibuja una sola por color
  const pieces = []
  const seen   = new Set()
  players.forEach(p => {
    if (seen.has(p.color)) return
    seen.add(p.color)
    pieces.push(p)
  })

  const byPos = {}
  pieces.forEach(p => {
    const pos = p.position ?? 0
    ;(byPos[pos] || (byPos[pos] = [])).push(p)
  })

  return Object.entries(byPos).flatMap(([posStr, group]) => {
    const pos   = Number(posStr)
    const angle = (pos + 0.5) * DEG + ANGLE_OFFSET
    const base  = polarToXY(R_PIECE, angle)
    const tx    = Math.cos(angle * Math.PI / 180)
    const ty    = Math.sin(angle * Math.PI / 180)
    const sp    = 9

    return group.map((player, idx) => {
      const off = idx * sp - (group.length - 1) * sp / 2
      const cx  = base.x + off * tx
      const cy  = base.y + off * ty
      const isActiveTurn = player.color === activeTurnColor

      return (
        <g key={player.color}>
          {isActiveTurn && (
            <circle cx={cx} cy={cy} r={14}
              fill="none" stroke="#fff" strokeWidth={1.5}
              strokeOpacity={0.75} strokeDasharray="4 3"
            />
          )}
          <circle cx={cx} cy={cy} r={8}
            fill={PIECE_COLORS[player.color] || '#9CA3AF'}
            stroke="#1a262b" strokeWidth={2}
          />
        </g>
      )
    })
  })
}

export default function GameBoard({ players, myPlayer, activeTurnColor }) {
  return (
    <div className="flex flex-col items-center gap-3 w-full h-full">

      {/* Leyenda de temporadas */}
      <div className="flex-shrink-0 flex flex-wrap gap-x-4 gap-y-1 justify-center">
        {SEASON_META.map(({ label, swatch }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: swatch }} />
            <span className="font-mono text-xs text-synergy-muted">{label}</span>
          </div>
        ))}
      </div>

      {/* Tablero — imagen oficial de fondo + fichas encima, misma geometria polar */}
      <div className="relative flex-1 flex items-center justify-center w-full">
        <div className="relative w-full h-full max-w-[640px] max-h-[640px] aspect-square">
          <img
            src={board}
            alt="Tablero Perception"
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
            style={{ filter: 'drop-shadow(0 0 20px rgba(196,18,48,0.12))' }}
          />
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 w-full h-full">
            {/* Fichas de jugadores */}
            <PlayerPieces players={players} activeTurnColor={activeTurnColor} />

            {/* Marcador START (posicion 0 = abajo) */}
            {(() => {
              const pos = polarToXY(R_OUT + 36, ANGLE_OFFSET + DEG / 2)
              return (
                <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
                  transform={`rotate(${ANGLE_OFFSET + DEG / 2}, ${pos.x}, ${pos.y})`}
                  fontSize={7} fontFamily="'JetBrains Mono', monospace"
                  fontWeight="700" fill="#C41230" fillOpacity={0.8}>
                  START
                </text>
              )
            })()}
          </svg>
        </div>
      </div>

      {/* Leyenda de fichas */}
      {players.length > 0 && (
        <div className="flex-shrink-0 flex flex-wrap gap-3 justify-center pb-2">
          {players.map(p => (
            <div key={p.id} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full border border-white/20"
                style={{ background: PIECE_COLORS[p.color] || '#9ca3af' }} />
              <span className={`font-mono text-xs ${myPlayer?.id === p.id ? 'text-white font-bold' : 'text-synergy-muted'}`}>
                {p.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
