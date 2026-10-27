/*
 * Game.jsx
 * Tablero de juego en tiempo real.
 * Layout: FinancialPanel (izq) | tablero SVG (centro) | TurnPanel (der)
 * Solo accesible cuando la sesion esta activa.
 */

import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../hooks/useSocket'
import GameBoard from '../components/game/GameBoard'
import FinancialPanel from '../components/game/FinancialPanel'
import TurnPanel from '../components/game/TurnPanel'
import { pickCard, CARD_CASILLAS } from '../data/cards'

export default function Game() {
  const { code } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const { socket, connected, connectError } = useSocket()

  const [session, setSession]   = useState(null)
  const [players, setPlayers]   = useState([])
  const [myPlayer, setMyPlayer] = useState(null)
  const [error, setError]       = useState('')

  const [currentTurnColor, setCurrentTurnColor] = useState(null)
  const [deadline, setDeadline]                 = useState(null)
  const [gamePaused, setGamePaused]             = useState(false)
  const [lastRoll, setLastRoll]                 = useState(null)
  const [log, setLog]                           = useState([])
  const [perceptionLevel, setPerceptionLevel]   = useState(1)

  // Carta activa compartida por todo el lobby
  const [activeCard,  setActiveCard]  = useState(null)
  const [cardOwner,   setCardOwner]   = useState(null)   // sessionPlayerId que cayo en la casilla
  const [cardState,   setCardState]   = useState(null)   // 'owned' | 'passed'
  const [cardAlert,   setCardAlert]   = useState(null)   // mensaje de fondos insuficientes (la carta sigue activa)

  // Ref para acceder a players desde dentro de callbacks de socket sin re-registrar listeners
  const playersRef = useRef([])

  // Mantener ref sincronizado para acceso estable en callbacks de socket
  useEffect(() => { playersRef.current = players }, [players])

  useEffect(() => {
    if (!user || !token) navigate('/login')
  }, [user, token, navigate])

  useEffect(() => {
    if (!socket || !code) return

    socket.emit('lobby:join', { code })

    socket.on('lobby:state', ({ session: s, players: p }) => {
      setSession(s)
      setPlayers(p)
      if (user.role === 'player') {
        setMyPlayer(p.find(pl => pl.id === user.sessionPlayerId) || null)
      }
    })

    socket.on('player:joined', (player) => {
      setPlayers(prev => prev.some(p => p.id === player.id) ? prev : [...prev, player])
    })

    socket.on('player:left', ({ id }) => {
      setPlayers(prev => prev.filter(p => p.id !== id))
    })

    socket.on('game:turn:start', ({ color, deadline: dl, paused }) => {
      setCurrentTurnColor(color)
      setDeadline(dl)
      if (paused !== undefined) setGamePaused(paused)
    })

    socket.on('game:rolled', (data) => {
      setLastRoll(data)
      setPlayers(prev => prev.map(p =>
        p.id === data.sessionPlayerId ? { ...p, position: data.newPosition } : p
      ))
      if (user.role === 'player' && user.sessionPlayerId === data.sessionPlayerId) {
        setMyPlayer(prev => prev ? { ...prev, position: data.newPosition } : prev)
      }
      setLog(prev => [{
        id:    Date.now(),
        text:  `${data.name} lanzó ${data.diceResult}`,
        sub:   data.jumped ? `Salto → pos ${data.newPosition}` : `→ ${data.casilla}`,
        color: data.color,
      }, ...prev].slice(0, 8))

      // Mostrar carta si la casilla lo requiere
      setCardAlert(null)
      if (CARD_CASILLAS.has(data.casilla)) {
        const rollingPlayer = playersRef.current.find(p => p.id === data.sessionPlayerId)
        const pLevel = rollingPlayer?.perceptionLevel || 1
        const card = pickCard(data.casilla, pLevel, data.diceResult)
        setActiveCard(card)
        setCardOwner(data.sessionPlayerId)
        setCardState('owned')
      } else {
        setActiveCard(null)
        setCardOwner(null)
        setCardState(null)
      }
    })

    socket.on('game:turn:skipped', ({ color }) => {
      setLog(prev => [{
        id:    Date.now(),
        text:  `Turno de ${color} pasado`,
        color,
      }, ...prev].slice(0, 8))
    })

    socket.on('game:paused',   ({ paused })  => setGamePaused(paused))
    socket.on('game:error',    ({ message }) => setError(message))
    socket.on('session:error', ({ message }) => setError(message))
    socket.on('connect', () => socket.emit('lobby:join', { code }))

    socket.on('game:card:passed',  ({ sessionPlayerId: sp }) => {
      setCardOwner(sp)
      setCardState('passed')
      setCardAlert(null)
    })
    socket.on('game:card:claimed',   () => {
      setActiveCard(null); setCardOwner(null); setCardState(null); setCardAlert(null)
    })
    socket.on('game:card:dismissed', () => {
      setActiveCard(null); setCardOwner(null); setCardState(null); setCardAlert(null)
    })
    // El servidor rechazo la compra por fondos insuficientes — la carta sigue activa
    socket.on('game:card:funds_error', ({ message }) => setCardAlert(message))

    socket.on('financial:totals', ({ sessionPlayerId, total_rent_income, total_expenses, ahorro }) => {
      setPlayers(prev => prev.map(p =>
        p.id === sessionPlayerId ? { ...p, total_rent_income, total_expenses, ahorro } : p
      ))
    })

    socket.on('game:perception:updated', ({ sessionPlayerId, level }) => {
      setPlayers(prev => prev.map(p =>
        p.id === sessionPlayerId ? { ...p, perceptionLevel: level } : p
      ))
      if (user.role === 'player' && user.sessionPlayerId === sessionPlayerId) {
        setMyPlayer(prev => prev ? { ...prev, perceptionLevel: level } : prev)
        setPerceptionLevel(level)
      }
    })

    return () => {
      socket.off('lobby:state')
      socket.off('player:joined')
      socket.off('player:left')
      socket.off('game:turn:start')
      socket.off('game:rolled')
      socket.off('game:turn:skipped')
      socket.off('game:paused')
      socket.off('game:error')
      socket.off('session:error')
      socket.off('connect')
      socket.off('game:card:passed')
      socket.off('game:card:claimed')
      socket.off('game:card:dismissed')
      socket.off('game:card:funds_error')
      socket.off('financial:totals')
      socket.off('game:perception:updated')
    }
  }, [socket, code, user])

  const handleRoll  = () => socket?.emit('game:roll')
  const handlePause = () => socket?.emit('game:pause')

  const handlePerceptionChange = (level) => {
    setPerceptionLevel(level)
    socket?.emit('game:perception:set', { level })
  }

  // El jugador toma la carta — el servidor aplica los efectos financieros y descarta.
  // La carta se limpia solo cuando llega game:card:dismissed (o game:card:funds_error
  // si no hay fondos — en ese caso la carta sigue activa para poder pasarla).
  const handleCardAccept  = () => {
    if (!activeCard) return
    socket?.emit('game:card:accept', { card: activeCard })
  }
  // El jugador cede la carta — queda disponible para otros
  const handleCardPass    = () => socket?.emit('game:card:pass')
  // Otro jugador reclama la carta cedida — el servidor aplica efectos + cuota
  const handleCardClaim   = () => {
    if (!activeCard) return
    socket?.emit('game:card:claim', { card: activeCard })
  }
  // Moderador descarta la carta manualmente (sin efectos)
  const handleCardDismiss = () => socket?.emit('game:card:dismiss')

  if (error) {
    return (
      <div className="min-h-screen bg-synergy-black flex items-center justify-center">
        <div className="bg-red-900/20 border border-red-700/40 rounded-sm px-6 py-4 text-center">
          <p className="font-body text-red-400 mb-3">{error}</p>
          <button
            onClick={() => navigate(user?.role === 'moderator' ? '/moderator' : '/player')}
            className="font-mono text-xs text-synergy-muted hover:text-white border border-synergy-border rounded-sm px-4 py-2 transition-colors tracking-widest uppercase"
          >
            Regresar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-synergy-black flex flex-col overflow-hidden">

      {/* Barra superior */}
      <header className="flex-shrink-0 h-12 bg-synergy-card border-b border-synergy-border flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Perception</span>
          <span className="font-mono text-sm font-bold text-white tracking-[0.2em]">{code}</span>
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-500'}`} />
          {!connected && (
            <span className="font-mono text-xs text-synergy-muted">
              {connectError ? 'Sin conexión al servidor' : 'Reconectando...'}
            </span>
          )}
          {gamePaused && (
            <span className="font-mono text-xs text-yellow-400 tracking-widest uppercase">Pausado</span>
          )}
        </div>

        {session && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Ciclo:</span>
            <span className={`font-mono text-xs font-bold tracking-widest uppercase ${
              session.economic_cycle === 'positive' ? 'text-green-400' : 'text-red-400'
            }`}>
              {session.economic_cycle === 'positive' ? 'Positivo' : 'Negativo'}
            </span>
            <span className="font-mono text-xs text-synergy-border mx-1">·</span>
            <span className="font-mono text-xs text-synergy-muted">
              {session.economic_level === 'high'    ? 'Alto'      :
               session.economic_level === 'rising'  ? 'En Alza'   :
               session.economic_level === 'falling' ? 'A la Baja' : 'Bajo'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <span className="font-body text-xs text-synergy-muted">
            {user?.role === 'moderator' ? user.name : myPlayer?.name || user?.username}
          </span>
          <button
            onClick={() => navigate(user?.role === 'moderator' ? '/moderator' : '/player')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-synergy-border text-synergy-muted hover:border-synergy-red/40 hover:text-synergy-nav-active transition-all duration-200 group"
          >
            <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span className="font-mono text-xs tracking-widest uppercase">Salir</span>
          </button>
        </div>
      </header>

      {/* Contenido — tres columnas */}
      <div className="flex-1 flex overflow-hidden">

        {/* Panel izquierdo */}
        <aside className="w-64 flex-shrink-0 border-r border-synergy-border bg-synergy-card overflow-hidden">
          <FinancialPanel
            isModerator={user?.role === 'moderator'}
            players={players}
            perceptionLevel={perceptionLevel}
            onPerceptionChange={handlePerceptionChange}
            sessionPlayerId={user?.sessionPlayerId}
            token={token}
            activeCard={activeCard}
            cardOwner={cardOwner}
            cardState={cardState}
            cardAlert={cardAlert}
            onCardAccept={handleCardAccept}
            onCardPass={handleCardPass}
            onCardClaim={handleCardClaim}
            onCardDismiss={handleCardDismiss}
          />
        </aside>

        {/* Tablero central */}
        <main className="flex-1 flex items-center justify-center bg-synergy-black p-4 min-w-0">
          <GameBoard
            session={session}
            players={players}
            myPlayer={myPlayer}
            isModerator={user?.role === 'moderator'}
            activeTurnColor={currentTurnColor}
          />
        </main>

        {/* Panel derecho — turno y dados */}
        <aside className="w-64 flex-shrink-0 border-l border-synergy-border bg-synergy-card overflow-y-auto">
          <TurnPanel
            players={players}
            myPlayer={myPlayer}
            isModerator={user?.role === 'moderator'}
            currentTurnColor={currentTurnColor}
            deadline={deadline}
            gamePaused={gamePaused}
            lastRoll={lastRoll}
            log={log}
            onRoll={handleRoll}
            onPause={handlePause}
          />
        </aside>
      </div>
    </div>
  )
}
