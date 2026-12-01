/*
 * Game.jsx
 * Tablero de juego en tiempo real.
 * Layout: FinancialPanel (izq) | tablero SVG (centro) | TurnPanel (der)
 * Solo accesible cuando la sesion esta activa.
 *
 * Las cartas las elige y gestiona el servidor: `game:card:state` es la unica
 * fuente de verdad ({ ownerColor, cards[] }). La ficha es compartida por color,
 * asi que `game:rolled` mueve a todos los jugadores de ese color. El estado de
 * Destino (2 cartas / bloqueado por N turnos) llega en `game:turn:start` y
 * `game:destino:state`.
 * El moderador puede finalizar la partida (`session:finish`); al llegar
 * `session:finished` todos ven un aviso breve y vuelven a /moderator o /player.
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../hooks/useSocket'
import GameBoard from '../components/game/GameBoard'
import FinancialPanel from '../components/game/FinancialPanel'
import TurnPanel from '../components/game/TurnPanel'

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

  // Cartas activas — tal cual las emite el servidor en game:card:state
  const [cardSet,   setCardSet]   = useState({ ownerColor: null, cards: [] })
  // Aviso del servidor sobre una carta (fondos insuficientes o efecto aplicado):
  // { id, text } — se cierra solo a los 6 s o con la X, aunque ya no queden cartas
  const [cardAlert, setCardAlert] = useState(null)
  // Destino por color: { [color]: { mode: 'double'|'blocked', turns } }
  const [destino,   setDestino]   = useState({})
  const [finished,  setFinished]  = useState(false)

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

    socket.on('game:turn:start', ({ color, deadline: dl, paused, destino: d }) => {
      setCurrentTurnColor(color)
      setDeadline(dl)
      if (paused !== undefined) setGamePaused(paused)
      if (d) setDestino(d)
    })

    socket.on('game:destino:state', ({ destino: d }) => setDestino(d || {}))

    // La ficha es por color: se mueve a todos los jugadores de ese color
    socket.on('game:rolled', (data) => {
      setLastRoll(data)
      setPlayers(prev => prev.map(p =>
        p.color === data.color ? { ...p, position: data.newPosition } : p
      ))
      setMyPlayer(prev => prev && prev.color === data.color ? { ...prev, position: data.newPosition } : prev)
      setLog(prev => [{
        id:    Date.now(),
        text:  `${data.name} lanzó ${data.diceResult}`,
        sub:   data.jumped ? `Salto → pos ${data.newPosition}` : `→ ${data.casilla}`,
        color: data.color,
      }, ...prev].slice(0, 8))
    })

    // Estado completo de las cartas — reemplaza lo que hubiera
    socket.on('game:card:state', ({ ownerColor, cards, waitingAnswer }) => {
      setCardSet({ ownerColor: ownerColor ?? null, cards: cards || [], waitingAnswer: !!waitingAnswer })
    })

    socket.on('game:turn:skipped', ({ color }) => {
      setLog(prev => [{
        id:    Date.now(),
        text:  `Turno de ${color} pasado`,
        color,
      }, ...prev].slice(0, 8))
    })

    socket.on('game:paused',   ({ paused })  => setGamePaused(paused))
    // Errores de juego no son fatales (ej. otro jugador del mismo color ya tiro):
    // se anotan en la actividad en vez de reemplazar la pantalla
    socket.on('game:error', ({ message }) => {
      setLog(prev => [{ id: Date.now(), text: message, color: null }, ...prev].slice(0, 8))
    })
    socket.on('session:error', ({ message }) => setError(message))
    socket.on('connect', () => socket.emit('lobby:join', { code }))

    // Fondos insuficientes (la carta sigue activa) o aviso informativo de una carta ya aplicada
    socket.on('game:card:funds_error', ({ message }) => setCardAlert({ id: Date.now(), text: message }))

    socket.on('financial:totals', ({ sessionPlayerId, total_rent_income, total_expenses, ahorro, libertad }) => {
      setPlayers(prev => prev.map(p =>
        p.id === sessionPlayerId ? { ...p, total_rent_income, total_expenses, ahorro, libertad } : p
      ))
    })

    // Partida finalizada por el moderador (o ya terminada al hacer lobby:join)
    socket.on('session:finished', () => setFinished(true))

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
      socket.off('game:destino:state')
      socket.off('game:card:state')
      socket.off('game:turn:skipped')
      socket.off('game:paused')
      socket.off('game:error')
      socket.off('session:error')
      socket.off('connect')
      socket.off('game:card:funds_error')
      socket.off('financial:totals')
      socket.off('game:perception:updated')
      socket.off('session:finished')
    }
  }, [socket, code, user])

  // Aviso de carta con autocierre; un aviso nuevo (otro id) reinicia el temporizador
  useEffect(() => {
    if (!cardAlert) return
    const timer = setTimeout(() => setCardAlert(null), 6000)
    return () => clearTimeout(timer)
  }, [cardAlert])

  // Partida terminada: aviso breve y regreso al panel segun el rol
  useEffect(() => {
    if (!finished) return
    const timer = setTimeout(() => navigate(user?.role === 'moderator' ? '/moderator' : '/player'), 2500)
    return () => clearTimeout(timer)
  }, [finished, navigate, user])

  const handleRoll  = () => socket?.emit('game:roll')
  const handlePause = () => socket?.emit('game:pause')

  const handleFinish = () => {
    if (!window.confirm('¿Finalizar la partida para todos los jugadores? Esta acción no se puede deshacer.')) return
    socket?.emit('session:finish')
  }

  const handlePerceptionChange = (level) => {
    setPerceptionLevel(level)
    socket?.emit('game:perception:set', { level })
  }

  // Todas las acciones de carta van por uid; el servidor usa su propia copia de la
  // carta y responde con game:card:state (o game:card:funds_error si no alcanza el Ahorro).
  // Moderador valida la respuesta de una carta con pregunta
  const handleCardAnswer  = (uid, correct) => socket?.emit('game:card:answer', { uid, correct })
  // Jugador del color toma la carta. opts: { cantidad, operacion, ticker } en acciones,
  // { operacion: 'vender', propiedadIdx, precioVenta } al vender una propiedad (DEMANDA)
  const handleCardAccept  = (uid, opts = {}) => {
    setCardAlert(null)
    socket?.emit('game:card:accept', { uid, ...opts })
  }
  // Jugador del color pasa la carta
  const handleCardPass    = (uid) => {
    setCardAlert(null)
    socket?.emit('game:card:pass', { uid })
  }
  // Jugador de otro color reclama una carta cedida — el servidor cobra la cuota
  // (mismas opts que handleCardAccept)
  const handleCardClaim   = (uid, opts = {}) => {
    setCardAlert(null)
    socket?.emit('game:card:claim', { uid, ...opts })
  }
  // Moderador descarta una carta (o todas si no hay uid), sin efectos
  const handleCardDismiss = (uid) => socket?.emit('game:card:dismiss', uid ? { uid } : {})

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

      {/* Aviso de partida finalizada — redirige en unos segundos */}
      {finished && (
        <div className="fixed inset-0 z-50 bg-synergy-black/80 flex items-center justify-center">
          <div className="bg-synergy-card border border-synergy-red/40 rounded-sm px-8 py-6 text-center">
            <p className="font-display text-xl text-white mb-1">La partida ha finalizado</p>
            <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Regresando...</p>
          </div>
        </div>
      )}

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
          {user?.role === 'moderator' && (
            <button
              onClick={handleFinish}
              disabled={!connected || finished}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-synergy-border text-synergy-muted hover:border-red-700/50 hover:text-red-400 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
              </svg>
              <span className="font-mono text-xs tracking-widest uppercase">Finalizar partida</span>
            </button>
          )}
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
            myColor={myPlayer?.color}
            libertad={!!players.find(p => p.id === user?.sessionPlayerId)?.libertad}
            cardSet={cardSet}
            cardAlert={cardAlert?.text}
            onCardAlertClose={() => setCardAlert(null)}
            onCardAnswer={handleCardAnswer}
            onCardAccept={handleCardAccept}
            onCardPass={handleCardPass}
            onCardClaim={handleCardClaim}
            onCardDismiss={handleCardDismiss}
          />
        </aside>

        {/* Tablero central */}
        <main className="flex-1 flex items-center justify-center bg-synergy-black p-4 min-w-0">
          <GameBoard
            players={players}
            myPlayer={myPlayer}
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
            waitingAnswer={cardSet.waitingAnswer}
            lastRoll={lastRoll}
            destino={destino}
            log={log}
            onRoll={handleRoll}
            onPause={handlePause}
          />
        </aside>
      </div>
    </div>
  )
}
