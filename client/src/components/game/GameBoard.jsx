/*
 * GameBoard.jsx
 * Tablero circular SVG del juego Perception.
 * 4 anillos concentricos divididos en mitad izquierda (ciclo positivo) y derecha (ciclo negativo).
 * Las fichas de jugadores se posicionan en el anillo exterior segun su posicion en el tablero.
 */

const SIZE   = 550
const CX     = SIZE / 2
const CY     = SIZE / 2

// Radios de los 4 anillos (exterior → interior)
const RINGS = [240, 192, 144, 96]

// Casillas por anillo (secuencia horaria desde arriba)
const SQUARES = ['Mercado 1', 'Mercado 2', 'Recarga', 'Salto', 'Impulsos', 'Destino']

// Colores de anillo segun mitad y ciclo
const RING_COLORS = {
  left:  ['#c87941', '#b86a30', '#9a8a3a', '#7a7a2a'], // positivo — naranja/oliva
  right: ['#6b7ab5', '#8888cc', '#aaaadd', '#ccccee'], // negativo — azul/purpura
}

// Colores de ficha por color de jugador
const PIECE_COLORS = {
  yellow: '#facc15',
  blue:   '#3b82f6',
  red:    '#ef4444',
  green:  '#22c55e',
  purple: '#a855f7',
  gray:   '#9ca3af',
}

// Calcula un punto en el circulo dado radio y angulo (en grados, 0 = arriba)
function polarToXY(r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  }
}

// Genera el path SVG de un sector anular (donut slice)
function annularSector(rOuter, rInner, startDeg, endDeg) {
  const s1 = polarToXY(rOuter, startDeg)
  const e1 = polarToXY(rOuter, endDeg)
  const s2 = polarToXY(rInner, endDeg)
  const e2 = polarToXY(rInner, startDeg)
  const largeArc = endDeg - startDeg > 180 ? 1 : 0
  return [
    `M ${s1.x} ${s1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${e1.x} ${e1.y}`,
    `L ${s2.x} ${s2.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${e2.x} ${e2.y}`,
    'Z',
  ].join(' ')
}

// Posicion de ficha en el anillo exterior segun posicion (0-23, 24 casillas totales)
function piecePosition(position, totalSquares = 24) {
  const angle = (position / totalSquares) * 360
  return polarToXY(RINGS[0] + 20, angle)
}

function RingSegments({ ringIndex }) {
  const rOuter = RINGS[ringIndex]
  const rInner = ringIndex < RINGS.length - 1 ? RINGS[ringIndex + 1] : 48
  const segmentCount = SQUARES.length * 2 // 6 casillas por mitad = 12 segmentos totales
  const segmentAngle = 360 / segmentCount

  return SQUARES.flatMap((label, i) => [
    // Mitad izquierda (positivo)
    <g key={`left-${ringIndex}-${i}`}>
      <path
        d={annularSector(rOuter, rInner, i * segmentAngle, (i + 1) * segmentAngle)}
        fill={RING_COLORS.left[ringIndex]}
        fillOpacity={0.85}
        stroke="#1a262b"
        strokeWidth={1}
      />
    </g>,
    // Mitad derecha (negativo)
    <g key={`right-${ringIndex}-${i}`}>
      <path
        d={annularSector(
          rOuter, rInner,
          180 + i * segmentAngle,
          180 + (i + 1) * segmentAngle
        )}
        fill={RING_COLORS.right[ringIndex]}
        fillOpacity={0.85}
        stroke="#1a262b"
        strokeWidth={1}
      />
    </g>,
  ])
}

function SquareLabels() {
  const totalSquares = SQUARES.length * 2
  const segAngle = 360 / totalSquares
  const labelR = RINGS[0] + 4

  return SQUARES.flatMap((label, i) => {
    const leftAngle  = (i + 0.5) * segAngle
    const rightAngle = 180 + (i + 0.5) * segAngle
    const posL = polarToXY(labelR - 28, leftAngle)
    const posR = polarToXY(labelR - 28, rightAngle)
    const rotL = leftAngle  > 90 && leftAngle  < 270 ? leftAngle  + 180 : leftAngle
    const rotR = rightAngle > 90 && rightAngle < 270 ? rightAngle + 180 : rightAngle

    return [
      <text
        key={`lbl-left-${i}`}
        x={posL.x} y={posL.y}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(${rotL}, ${posL.x}, ${posL.y})`}
        fontSize={8}
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="600"
        fill="#fff"
        fillOpacity={0.9}
      >
        {label}
      </text>,
      <text
        key={`lbl-right-${i}`}
        x={posR.x} y={posR.y}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(${rotR}, ${posR.x}, ${posR.y})`}
        fontSize={8}
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="600"
        fill="#fff"
        fillOpacity={0.9}
      >
        {label}
      </text>,
    ]
  })
}

function PlayerPieces({ players }) {
  // Agrupar por posicion para desplazar fichas que comparten casilla
  const byPosition = {}
  players.forEach(p => {
    const pos = p.position ?? 0
    if (!byPosition[pos]) byPosition[pos] = []
    byPosition[pos].push(p)
  })

  return Object.entries(byPosition).flatMap(([pos, group]) =>
    group.map((player, idx) => {
      const base = piecePosition(Number(pos))
      // Desplazar fichas que comparten casilla en un pequeño offset
      const offset = idx * 10 - ((group.length - 1) * 5)
      return (
        <circle
          key={player.id}
          cx={base.x + offset}
          cy={base.y}
          r={9}
          fill={PIECE_COLORS[player.color] || '#9ca3af'}
          stroke="#1a262b"
          strokeWidth={2}
        />
      )
    })
  )
}

export default function GameBoard({ session, players, myPlayer, isModerator }) {
  const cycle = session?.economic_cycle || 'positive'

  return (
    <div className="flex flex-col items-center gap-4 w-full h-full">

      {/* Etiqueta de ciclo */}
      <div className="flex items-center gap-6 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-400" />
          <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Positivo</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-400" />
          <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Negativo</span>
        </div>
      </div>

      {/* Tablero SVG */}
      <div className="relative flex-1 flex items-center justify-center w-full">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full h-full max-w-[700px] max-h-[700px]"
          style={{ filter: 'drop-shadow(0 0 24px rgba(196,18,48,0.15))' }}
        >
          {/* Fondo circular */}
          <circle cx={CX} cy={CY} r={RINGS[0] + 24} fill="#152028" />

          {/* Anillo exterior decorativo */}
          <circle cx={CX} cy={CY} r={RINGS[0] + 24} fill="none" stroke="#C41230" strokeWidth={6} />

          {/* Segmentos de los 4 anillos */}
          {[0, 1, 2, 3].map(i => <RingSegments key={i} ringIndex={i} />)}

          {/* Divisor vertical izquierda/derecha */}
          <line
            x1={CX} y1={CY - RINGS[0]}
            x2={CX} y2={CY + RINGS[0]}
            stroke="#1a262b" strokeWidth={2} strokeDasharray="4 3"
          />

          {/* Centro — logo */}
          <circle cx={CX} cy={CY} r={44} fill="#1f2f36" stroke="#2d4048" strokeWidth={1.5} />
          <text
            x={CX} y={CY - 6}
            textAnchor="middle"
            fontSize={11}
            fontFamily="'Playfair Display', serif"
            fontWeight="900"
            fill="#C41230"
            letterSpacing="2"
          >
            PERCEPTION
          </text>
          <text
            x={CX} y={CY + 10}
            textAnchor="middle"
            fontSize={7}
            fontFamily="'JetBrains Mono', monospace"
            fill="#a4a7a8"
            letterSpacing="1"
          >
            ONLY SYNERGY
          </text>

          {/* Etiquetas de casillas */}
          <SquareLabels />

          {/* Fichas de jugadores */}
          <PlayerPieces players={players} />

          {/* Indicador de mitad activa segun ciclo */}
          {cycle === 'positive' && (
            <path
              d={`M ${CX} ${CY - RINGS[0] - 16} A ${RINGS[0] + 16} ${RINGS[0] + 16} 0 0 0 ${CX} ${CY + RINGS[0] + 16}`}
              fill="none"
              stroke="#22c55e"
              strokeWidth={3}
              strokeOpacity={0.6}
            />
          )}
          {cycle === 'negative' && (
            <path
              d={`M ${CX} ${CY - RINGS[0] - 16} A ${RINGS[0] + 16} ${RINGS[0] + 16} 0 0 1 ${CX} ${CY + RINGS[0] + 16}`}
              fill="none"
              stroke="#ef4444"
              strokeWidth={3}
              strokeOpacity={0.6}
            />
          )}
        </svg>
      </div>

      {/* Leyenda de fichas */}
      {players.length > 0 && (
        <div className="flex-shrink-0 flex flex-wrap gap-3 justify-center pb-2">
          {players.map(p => (
            <div key={p.id} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-full border border-white/20"
                style={{ background: PIECE_COLORS[p.color] || '#9ca3af' }}
              />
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
