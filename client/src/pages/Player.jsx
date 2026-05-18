/*
 * Player.jsx
 * Panel del jugador registrado.
 * Muestra el perfil del jugador, su historial de partidas y permite unirse
 * a una nueva sesion ingresando el codigo que le comparte el moderador.
 * Solo accesible con rol player — redirige al login si no hay autenticacion.
 */

import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { playerService } from '../services/api'

const colorClasses = {
  yellow: 'bg-yellow-400',
  blue:   'bg-blue-500',
  red:    'bg-red-500',
  green:  'bg-green-500',
  purple: 'bg-purple-500',
  gray:   'bg-gray-500'
}

const colorLabels = {
  yellow: 'Amarillo',
  blue:   'Azul',
  red:    'Rojo',
  green:  'Verde',
  purple: 'Morado',
  gray:   'Gris'
}

const statusLabel = {
  waiting:  'En espera',
  active:   'En juego',
  finished: 'Finalizada'
}

const statusColor = {
  waiting:  'text-yellow-400',
  active:   'text-green-400',
  finished: 'text-synergy-muted'
}

export default function Player() {
  const { user, join, logout } = useAuth()
  const navigate = useNavigate()

  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState('')
  const [memberSince, setMemberSince] = useState('')

  useEffect(() => {
    if (!user || user.role !== 'player') {
      navigate('/login')
      return
    }
    loadHistory()
  }, [user])

  const loadHistory = async () => {
    try {
      const data = await playerService.getMe()
      setHistory(data.history)
      if (data.player?.created_at) {
        const date = new Date(data.player.created_at)
        setMemberSince(date.toLocaleDateString('es-CO', { year: 'numeric', month: 'long' }))
      }
    } catch {
      // Si falla el historial la pagina igual funciona
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleJoin = async () => {
    if (!code.trim()) return
    setJoining(true)
    setJoinError('')

    try {
      const data = await join(code.trim().toUpperCase())
      const dest = data.session.status === 'active' ? '/game' : '/lobby'
      navigate(`${dest}/${data.session.code}`)
    } catch (err) {
      setJoinError(err.message)
      setJoining(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const totalGames = history.length
  const finishedGames = history.filter(h => h.status === 'finished').length

  return (
    <div className="min-h-screen bg-synergy-black grid-bg px-4 py-10 relative">

      <div className="absolute top-8 left-8 w-12 h-12 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-8 right-8 w-12 h-12 border-r-2 border-b-2 border-synergy-red/20" />

      <div className="max-w-xl mx-auto relative z-10">

        {/* Header con logout */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-1">
              Only Synergy · Perception
            </p>
            <h1 className="font-display font-black text-2xl text-white">Mi perfil</h1>
          </div>

          {/* Boton cerrar sesion — icono + texto, estilo ghost destructivo */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-sm border border-synergy-border text-synergy-muted hover:border-red-700/50 hover:text-red-400 transition-all duration-200 group"
            title="Cerrar sesion"
          >
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            <span className="font-mono text-xs tracking-widest uppercase">Salir</span>
          </button>
        </div>

        {/* Tarjeta de perfil */}
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            {/* Avatar con inicial */}
            <div className="w-14 h-14 rounded-sm bg-synergy-red/20 border border-synergy-red/30 flex items-center justify-center flex-shrink-0">
              <span className="font-display font-black text-2xl text-synergy-red">
                {user?.username?.[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">{user?.username}</h2>
              {memberSince && (
                <p className="font-body text-xs text-synergy-muted mt-0.5">Miembro desde {memberSince}</p>
              )}
            </div>
          </div>

          {/* Estadisticas */}
          <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-synergy-border">
            <div className="text-center">
              <p className="font-display font-black text-3xl text-white">{totalGames}</p>
              <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mt-1">Partidas</p>
            </div>
            <div className="text-center">
              <p className="font-display font-black text-3xl text-white">{finishedGames}</p>
              <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mt-1">Completadas</p>
            </div>
          </div>
        </div>

        {/* Unirse a sesion */}
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-6 mb-6">
          <h2 className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
            Unirse a una sesion
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase()); setJoinError('') }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              placeholder="Codigo de sesion"
              maxLength={6}
              className="flex-1 bg-synergy-dark border border-synergy-border rounded-sm px-4 py-3 font-mono text-lg text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors tracking-[0.3em] uppercase text-center"
            />
            <button
              onClick={handleJoin}
              disabled={joining || !code.trim()}
              className="px-5 bg-synergy-red text-white font-body font-semibold text-sm rounded-sm hover:bg-synergy-crimson transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed glow-red"
            >
              {joining ? '...' : 'Unirse'}
            </button>
          </div>
          {joinError && (
            <p className="font-body text-xs text-red-400 mt-3">{joinError}</p>
          )}
          <p className="font-body text-xs text-synergy-muted mt-3">
            Ingresa el codigo que te compartio el moderador de la sesion
          </p>
        </div>

        {/* Historial de partidas */}
        <div>
          <h2 className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
            Historial de partidas
          </h2>

          {loadingHistory ? (
            <p className="font-body text-sm text-synergy-muted text-center py-8">Cargando historial...</p>
          ) : history.length === 0 ? (
            <div className="bg-synergy-card border border-synergy-border rounded-lg p-8 text-center">
              <p className="font-body text-sm text-synergy-muted">
                Aun no has jugado ninguna partida. Unete a una sesion para comenzar.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((game, i) => (
                <div
                  key={i}
                  className="bg-synergy-card border border-synergy-border rounded-lg px-5 py-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${colorClasses[game.color] || 'bg-gray-500'}`} />
                    <div>
                      <span className="font-mono font-bold text-white tracking-[0.2em]">{game.code}</span>
                      <p className="font-body text-xs text-synergy-muted mt-0.5">
                        {new Date(game.session_date).toLocaleDateString('es-CO', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-body text-xs ${statusColor[game.status] || 'text-synergy-muted'}`}>
                      {statusLabel[game.status] || game.status}
                    </p>
                    <p className="font-mono text-xs text-synergy-border mt-0.5">
                      {colorLabels[game.color] || game.color}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
