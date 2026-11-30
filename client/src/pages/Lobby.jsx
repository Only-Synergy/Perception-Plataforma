/*
 * Lobby.jsx
 * Sala de espera antes de iniciar la partida.
 * Vistas diferenciadas segun el rol del usuario:
 *   - Moderador: codigo copiable, lista de jugadores en tiempo real, ciclo economico, boton iniciar
 *   - Jugador: su ficha asignada, lista de espera, indicador de estado
 * Se comunica via Socket.io — cada sesion es una room separada identificada por el codigo.
 * Si la sesion ya termino, el servidor responde `session:finished` al lobby:join:
 * se muestra el aviso y se regresa a /moderator o /player.
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../hooks/useSocket'

const colorClasses = {
  yellow: 'bg-yellow-400',
  blue: 'bg-blue-500',
  red: 'bg-red-500',
  green: 'bg-green-500',
  purple: 'bg-purple-500',
  gray: 'bg-gray-500'
}

const colorLabels = {
  yellow: 'Amarillo',
  blue: 'Azul',
  red: 'Rojo',
  green: 'Verde',
  purple: 'Morado',
  gray: 'Gris'
}

export default function Lobby() {
  const { code } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const { socket, connected, connectError } = useSocket()

  const [players, setPlayers] = useState([])
  const [cycle, setCycle] = useState('positive')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [starting, setStarting] = useState(false)
  const [finished, setFinished] = useState(false)

  // Redirigir si no hay sesion activa
  useEffect(() => {
    if (!user || !token) navigate('/login')
  }, [user, token, navigate])

  // Registrar eventos del socket y unirse a la room del lobby
  useEffect(() => {
    if (!socket || !code) return

    socket.on('lobby:state', ({ session: s, players: currentPlayers }) => {
      // Si la sesion ya esta activa al conectarse, ir directo al tablero
      if (s?.status === 'active') {
        navigate(`/game/${s.code}`)
        return
      }
      setPlayers(currentPlayers)
      // Sincronizar ciclo con el estado real del servidor
      if (s?.economic_cycle) setCycle(s.economic_cycle)
    })

    socket.on('player:joined', (player) => {
      setPlayers(prev => {
        // Evitar duplicados si el evento llega mas de una vez
        if (prev.some(p => p.id === player.id)) return prev
        return [...prev, player]
      })
    })

    socket.on('player:left', ({ id }) => {
      setPlayers(prev => prev.filter(p => p.id !== id))
    })

    socket.on('session:started', ({ code: sessionCode }) => {
      navigate(`/game/${sessionCode}`)
    })

    socket.on('cycle:updated', ({ cycle: newCycle }) => {
      setCycle(newCycle)
    })

    socket.on('session:error', ({ message }) => {
      setError(message)
      setStarting(false)
    })

    socket.on('session:finished', () => setFinished(true))

    // Re-unirse a la room al reconectar para restaurar el estado
    socket.on('connect', () => socket.emit('lobby:join', { code }))

    socket.emit('lobby:join', { code })

    return () => {
      socket.emit('lobby:leave')
      socket.off('lobby:state')
      socket.off('player:joined')
      socket.off('player:left')
      socket.off('session:started')
      socket.off('cycle:updated')
      socket.off('session:error')
      socket.off('session:finished')
      socket.off('connect')
    }
  }, [socket, code, navigate])

  // Partida terminada: aviso breve y regreso al panel segun el rol
  useEffect(() => {
    if (!finished) return
    const timer = setTimeout(() => navigate(user?.role === 'moderator' ? '/moderator' : '/player'), 2500)
    return () => clearTimeout(timer)
  }, [finished, navigate, user])

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleStart = () => {
    if (!socket || players.length === 0 || starting) return
    setStarting(true)
    socket.emit('session:start')
  }

  const handleCycleChange = (newCycle) => {
    setCycle(newCycle)
    socket?.emit('cycle:set', { cycle: newCycle })
  }

  const isModerator = user?.role === 'moderator'

  return (
    <div className="min-h-screen bg-synergy-black grid-bg flex items-center justify-center px-4 py-10 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[500px] h-[500px] rounded-full bg-synergy-red/6 blur-[130px]" />
      </div>

      {/* Corner decorations */}
      <div className="absolute top-8 left-8 w-14 h-14 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-8 right-8 w-14 h-14 border-r-2 border-b-2 border-synergy-red/20" />

      <div className="w-full max-w-lg relative z-10 animate-fade-up">

        {/* Navegacion superior: boton regresar (izquierda) */}
        <div className="flex items-center justify-between mb-8">
          {/* Boton regresar — ghost secundario, flecha visible, baja jerarquia visual */}
          <Link
            to={isModerator ? '/moderator' : '/player'}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-sm border border-synergy-border text-synergy-muted hover:border-synergy-red/40 hover:text-synergy-nav-active transition-all duration-200 group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span className="font-mono text-xs tracking-widest uppercase">
              {isModerator ? 'Mis sesiones' : 'Mi perfil'}
            </span>
          </Link>

          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase">
            {isModerator ? 'Moderador' : 'Jugador'} · Sala de espera
          </p>
        </div>

        {/* Titulo */}
        <div className="text-center mb-8">
          <h1 className="font-display font-black text-3xl text-white">
            {isModerator ? 'Comparte el codigo' : 'Esperando al moderador'}
          </h1>
        </div>

        {/* Codigo de sesion */}
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-4">
          <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3 text-center">
            Codigo de sesion
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-synergy-black border border-synergy-border rounded-sm py-3 text-center">
              <span className="font-mono font-bold text-white text-3xl tracking-[0.4em]">{code}</span>
            </div>
            {isModerator && (
              <button
                onClick={handleCopy}
                className="px-4 py-3 bg-synergy-red/10 border border-synergy-red/30 rounded-sm hover:bg-synergy-red/20 transition-colors"
              >
                <span className="font-mono text-xs text-synergy-red tracking-widest">
                  {copied ? 'COPIADO' : 'COPIAR'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Jugadores conectados */}
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase">
              Jugadores ({players.length}/24)
            </p>
            {/* Indicador de conexion en tiempo real */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full transition-colors ${connected ? 'bg-green-400' : 'bg-red-500 animate-pulse'}`} />
              <span className="font-mono text-xs text-synergy-muted">
                {connected ? 'Conectado' : connectError ? 'Sin conexión al servidor' : 'Reconectando...'}
              </span>
            </div>
          </div>

          {players.length === 0 ? (
            <p className="font-body text-sm text-synergy-muted text-center py-4">
              Nadie se ha unido aun
            </p>
          ) : (
            <div className="space-y-1">
              {players.map(player => (
                <div
                  key={player.id}
                  className="flex items-center gap-3 py-2.5 border-b border-synergy-border/30 last:border-0"
                >
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${colorClasses[player.color] || 'bg-gray-500'}`} />
                  <span className="font-body text-sm text-white">{player.name}</span>
                  <span className="font-mono text-xs text-synergy-border ml-auto">
                    {colorLabels[player.color] || player.color}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ficha asignada — solo visible para jugadores */}
        {!isModerator && user && (
          <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-4">
            <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
              Tu ficha
            </p>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex-shrink-0 ${colorClasses[user.color] || 'bg-gray-500'}`} />
              <div>
                <p className="font-body text-base font-semibold text-white">{user.name}</p>
                <p className="font-mono text-xs text-synergy-muted mt-0.5">
                  {colorLabels[user.color] || user.color}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Controles del moderador */}
        {isModerator && (
          <>
            {/* Selector de ciclo economico */}
            <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-4">
              <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
                Ciclo economico inicial
              </p>
              <div className="flex bg-synergy-black rounded-sm p-1 border border-synergy-border">
                {[
                  { id: 'positive', label: 'Positivo · En Alza' },
                  { id: 'negative', label: 'Negativo · A la Baja' },
                ].map(({ id, label }) => (
                  <button
                    key={id}
                    onClick={() => handleCycleChange(id)}
                    className={`flex-1 py-2.5 text-xs font-mono rounded-sm transition-all duration-200 tracking-wide ${
                      cycle === id
                        ? 'bg-synergy-red text-white'
                        : 'text-synergy-muted hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Boton iniciar partida */}
            <button
              onClick={handleStart}
              disabled={players.length === 0 || starting}
              className="w-full bg-synergy-red text-white font-body font-semibold text-sm py-4 rounded-sm tracking-wide hover:bg-synergy-crimson transition-all duration-300 glow-red disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {starting
                ? 'Iniciando partida...'
                : players.length === 0
                  ? 'Esperando jugadores...'
                  : `Iniciar partida · ${players.length} jugador${players.length !== 1 ? 'es' : ''}`
              }
            </button>
          </>
        )}

        {/* Estado de espera — solo visible para jugadores */}
        {!isModerator && (
          <div className="flex items-center justify-center gap-2 py-2">
            <div className="w-2 h-2 bg-synergy-red rounded-full animate-pulse" />
            <p className="font-body text-sm text-synergy-muted">
              Esperando al moderador para iniciar...
            </p>
          </div>
        )}

        {/* Partida finalizada — se redirige en unos segundos */}
        {finished && (
          <div className="bg-synergy-card border border-synergy-red/40 rounded-sm px-4 py-3 mt-4 text-center">
            <p className="font-body text-sm text-white">La partida ha finalizado</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-900/20 border border-red-700/40 rounded-sm px-4 py-3 mt-4">
            <p className="font-body text-sm text-red-400">{error}</p>
          </div>
        )}

      </div>
    </div>
  )
}
