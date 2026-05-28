/*
 * GameBoard.jsx
 * Tablero circular SVG — pista unica de 24 casillas divididas en 4 temporadas.
 * Posicion 0 = abajo, movimiento en sentido horario.
 * Cada temporada tiene su propio orden y colores de casillas.
 */

const SIZE         = 580
const CX           = SIZE / 2
const CY           = SIZE / 2
const R_OUT        = 260
const R_IN         = 162
const R_PIECE      = (R_OUT + R_IN) / 2  // ~211
const TOTAL        = 24
const DEG          = 360 / TOTAL          // 15° por casilla
const ANGLE_OFFSET = 180                  // posicion 0 en la parte inferior

// Casillas por temporada: nombre y color de relleno
// T1 = en alza, T2 = alto, T3 = a la baja, T4 = bajo
const SEASONS = [
  [
    { name: 'Salto',     color: '#e5eba3' },
    { name: 'Mercado 1', color: '#d8dc8f' },
    { name: 'Mercado 2', color: '#c5cd79' },
    { name: 'Mercado 1', color: '#a2a966' },
    { name: 'Recarga',   color: '#d6de8b' },
    { name: 'Mercado 2', color: '#7c8141' },
  ],
  [
    { name: 'Salto',     color: '#edb08f' },
    { name: 'Mercado 1', color: '#f8a57b' },
    { name: 'Mercado 2', color: '#f8a57b' },
    { name: 'Mercado 1', color: '#f8a57b' },
    { name: 'Recarga',   color: '#f9a67a' },
    { name: 'Mercado 2', color: '#e94734' },
  ],
  [
    { name: 'Salto',     color: '#c8c5e2' },
    { name: 'Mercado 1', color: '#9c98ca' },
    { name: 'Destino',   color: '#8e89bf' },
    { name: 'Mercado 2', color: '#7c77af' },
    { name: 'Recarga',   color: '#9c98ca' },
    { name: 'Impulsos',  color: '#9c98ca' },
  ],
  [
    { name: 'Salto',     color: '#e6e7e9' },
    { name: 'Mercado 1', color: '#d2d3d5' },
    { name: 'Destino',   color: '#bebfc1' },
    { name: 'Mercado 2', color: '#aaabae' },
    { name: 'Recarga',   color: '#d2d3d5' },
    { name: 'Impulsos',  color: '#858688' },
  ],
]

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

function arcPath(rO, rI, a0, a1) {
  const p1 = polarToXY(rO, a0), p2 = polarToXY(rO, a1)
  const p3 = polarToXY(rI, a1), p4 = polarToXY(rI, a0)
  const lg = (a1 - a0) > 180 ? 1 : 0
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rO} ${rO} 0 ${lg} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rI} ${rI} 0 ${lg} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ')
}

function Track({ activePosition }) {
  return Array.from({ length: TOTAL }, (_, i) => {
    const { name, color } = SEASONS[Math.floor(i / 6)][i % 6]
    const a0       = i * DEG + ANGLE_OFFSET
    const a1       = (i + 1) * DEG + ANGLE_OFFSET
    const midAngle = a0 + DEG / 2
    const isHL     = i === activePosition
    const lPos     = polarToXY(R_IN + (R_OUT - R_IN) * 0.5, midAngle)
    const isMercado = name === 'Mercado 1' || name === 'Mercado 2'

    return (
      <g key={i}>
        <path
          d={arcPath(R_OUT - 1, R_IN + 1, a0 + 0.3, a1 - 0.3)}
          fill={color}
          fillOpacity={isHL ? 0.45 : 0.94}
          stroke={isHL ? '#fff' : '#1a262b'}
          strokeWidth={isHL ? 2.5 : 0.5}
        />
        {isMercado ? (
          <text textAnchor="middle" fill="#505050" fontFamily="'JetBrains Mono', monospace">
            <tspan x={lPos.x} y={lPos.y - 3.5} fontSize={12} fontWeight="600">Mercado</tspan>
            <tspan x={lPos.x} y={lPos.y + 4.5} fontSize={10} fontWeight="700">{name.slice(-1)}</tspan>
          </text>
        ) : (
          <text
            x={lPos.x} y={lPos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="600"
            fill="#505050"
          >
            {name}
          </text>
        )}
      </g>
    )
  })
}

function SeasonDividers() {
  return [0, 1, 2, 3].map(s => {
    const angle = s * 90 + ANGLE_OFFSET
    const p1 = polarToXY(R_IN, angle)
    const p2 = polarToXY(R_OUT, angle)
    return (
      <line
        key={s}
        x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
        stroke="#1a262b" strokeWidth={2.5}
      />
    )
  })
}

function PlayerPieces({ players, activeTurnColor }) {
  const byPos = {}
  players.forEach(p => {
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
        <g key={player.id}>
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

export default function GameBoard({ session, players, myPlayer, isModerator, activeTurnColor }) {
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

      {/* Tablero SVG */}
      <div className="relative flex-1 flex items-center justify-center w-full">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full h-full max-w-[640px] max-h-[640px]"
          style={{ filter: 'drop-shadow(0 0 20px rgba(196,18,48,0.12))' }}
        >
          {/* Fondo circular */}
          <circle cx={CX} cy={CY} r={R_OUT + 20} fill="#152028" />

          {/* Pista de 24 casillas */}
          <Track activePosition={null} />

          {/* Divisores de temporada */}
          <SeasonDividers />

          {/* Borde exterior */}
          <circle cx={CX} cy={CY} r={R_OUT + 2} fill="none" stroke="#C41230" strokeWidth={4} />

          {/* Centro */}
          <circle cx={CX} cy={CY} r={54} fill="#1F2F36" stroke="#2D4048" strokeWidth={1.5} />
          <text x={CX} y={CY - 8} textAnchor="middle" fontSize={10}
            fontFamily="'Playfair Display', serif" fontWeight="900"
            fill="#C41230" letterSpacing="2">PERCEPTION</text>
          <text x={CX} y={CY + 8} textAnchor="middle" fontSize={7}
            fontFamily="'JetBrains Mono', monospace"
            fill="#a4a7a8" letterSpacing="1">ONLY SYNERGY</text>

          {/* Fichas de jugadores */}
          <PlayerPieces players={players} activeTurnColor={activeTurnColor} />

          {/* Marcador START (posicion 0 = abajo) */}
          {(() => {
            const pos = polarToXY(R_OUT + 14, ANGLE_OFFSET + DEG / 2)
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
