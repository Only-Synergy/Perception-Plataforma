/*
 * Moderator.jsx
 * Panel de control del moderador.
 * Muestra las sesiones existentes y permite crear nuevas sesiones de juego.
 * Al crear una sesion, redirige directamente al lobby con el codigo generado.
 * Solo accesible con rol moderator — redirige al login si no hay autenticacion.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { sessionService } from '../services/api'

const statusLabel = {
  waiting: 'En espera',
  active: 'En juego',
  finished: 'Finalizada'
}

const statusColor = {
  waiting: 'text-yellow-400',
  active: 'text-green-400',
  finished: 'text-synergy-muted'
}

export default function Moderator() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || user.role !== 'moderator') {
      navigate('/login')
      return
    }
    loadSessions()
  }, [user])

  const loadSessions = async () => {
    try {
      const data = await sessionService.getMySessions()
      setSessions(data.sessions)
    } catch (err) {
      setError('Error al cargar las sesiones')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    setCreating(true)
    setError('')
    try {
      const data = await sessionService.create()
      navigate(`/lobby/${data.session.code}`)
    } catch (err) {
      setError(err.message)
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-synergy-black grid-bg px-4 py-10 relative">

      {/* Decoraciones de esquina */}
      <div className="absolute top-8 left-8 w-12 h-12 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-8 right-8 w-12 h-12 border-r-2 border-b-2 border-synergy-red/20" />

      <div className="max-w-xl mx-auto relative z-10">

        {/* Header */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-1">
              Only Synergy · Perception
            </p>
            <h1 className="font-display font-black text-2xl text-white">Panel del moderador</h1>
            <p className="font-body text-sm text-synergy-muted mt-1">Hola, {user?.name}</p>
          </div>
          <button
            onClick={logout}
            className="font-mono text-xs text-synergy-muted hover:text-white transition-colors tracking-widest uppercase mt-1"
          >
            Cerrar sesion
          </button>
        </div>

        {/* Boton crear sesion */}
        <button
          onClick={handleCreate}
          disabled={creating}
          className="w-full bg-synergy-red text-white font-body font-semibold text-sm py-4 rounded-sm tracking-wide hover:bg-synergy-crimson transition-all duration-300 glow-red mb-8 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {creating ? 'Creando sesion...' : 'Crear nueva sesion'}
          {!creating && (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          )}
        </button>

        {error && (
          <div className="bg-red-900/20 border border-red-700/40 rounded-sm px-4 py-3 mb-6">
            <p className="font-body text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Lista de sesiones */}
        <div>
          <h2 className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
            Tus sesiones
          </h2>

          {loading ? (
            <p className="font-body text-sm text-synergy-muted text-center py-10">Cargando...</p>
          ) : sessions.length === 0 ? (
            <div className="bg-synergy-card border border-synergy-border rounded-lg p-8 text-center">
              <p className="font-body text-sm text-synergy-muted">
                No tienes sesiones. Crea una para comenzar.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map(session => (
                <div
                  key={session.id}
                  className="bg-synergy-card border border-synergy-border rounded-lg px-5 py-4 flex items-center justify-between"
                >
                  <div>
                    <span className="font-mono font-bold text-white text-xl tracking-[0.25em]">
                      {session.code}
                    </span>
                    <div className="flex items-center gap-3 mt-1">
                      <p className={`font-body text-xs ${statusColor[session.status] || 'text-synergy-muted'}`}>
                        {statusLabel[session.status] || session.status}
                      </p>
                      <span className="font-mono text-xs text-synergy-border">
                        {session.player_count} jugador{session.player_count !== '1' ? 'es' : ''}
                      </span>
                    </div>
                  </div>
                  {session.status === 'waiting' && (
                    <button
                      onClick={() => navigate(`/lobby/${session.code}`)}
                      className="font-mono text-xs text-synergy-red hover:text-synergy-crimson transition-colors tracking-widest uppercase border border-synergy-red/30 hover:border-synergy-red/60 px-3 py-2 rounded-sm"
                    >
                      Entrar
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
