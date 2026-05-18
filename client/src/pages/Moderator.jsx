/*
 * Moderator.jsx
 * Panel de control del moderador.
 * Permite crear, editar el ciclo/nivel economico, y eliminar sesiones en espera.
 * Las sesiones activas o finalizadas son de solo lectura.
 * Solo accesible con rol moderator.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { sessionService } from '../services/api'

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

const cycleLabel   = { positive: 'Positivo', negative: 'Negativo' }
const levelLabel   = { high: 'Alto', rising: 'En Alza', falling: 'A la Baja', low: 'Bajo' }
const cycleOptions = ['positive', 'negative']
const levelOptions = ['high', 'rising', 'falling', 'low']

export default function Moderator() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [sessions, setSessions] = useState([])
  const [loading, setLoading]   = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError]       = useState('')

  // Sesion actualmente en modo edicion (solo una a la vez)
  const [editingCode, setEditingCode]     = useState(null)
  const [editFields, setEditFields]       = useState({})
  const [savingEdit, setSavingEdit]       = useState(false)

  // Sesion en proceso de eliminacion
  const [deletingCode, setDeletingCode]   = useState(null)

  useEffect(() => {
    if (!user || user.role !== 'moderator') {
      navigate('/login')
      return
    }
    loadSessions()
  }, [user])

  // Refresca automaticamente para mantener conteo de jugadores y estados sincronizados
  useEffect(() => {
    if (!user || user.role !== 'moderator') return
    const interval = setInterval(loadSessions, 15000)
    return () => clearInterval(interval)
  }, [user])

  const loadSessions = async () => {
    try {
      const data = await sessionService.getMySessions()
      setSessions(data.sessions)
    } catch {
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

  const startEdit = (session) => {
    setEditingCode(session.code)
    setEditFields({
      economic_cycle: session.economic_cycle,
      economic_level: session.economic_level
    })
  }

  const cancelEdit = () => {
    setEditingCode(null)
    setEditFields({})
  }

  const handleSaveEdit = async (code) => {
    setSavingEdit(true)
    try {
      const data = await sessionService.update(code, editFields)
      setSessions(prev => prev.map(s => s.code === code ? data.session : s))
      setEditingCode(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async (code) => {
    setDeletingCode(code)
    try {
      await sessionService.delete(code)
      setSessions(prev => prev.filter(s => s.code !== code))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingCode(null)
    }
  }

  return (
    <div className="min-h-screen bg-synergy-black grid-bg px-4 py-10 relative">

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

          {/* Cerrar sesion — ghost destructivo */}
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="flex items-center gap-2 px-3 py-2 rounded-sm border border-synergy-border text-synergy-muted hover:border-red-700/50 hover:text-red-400 transition-all duration-200 group"
            title="Cerrar sesion"
          >
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            <span className="font-mono text-xs tracking-widest uppercase">Salir</span>
          </button>
        </div>

        {/* Crear sesion */}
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
            <button onClick={() => setError('')} className="font-mono text-xs text-red-400/60 hover:text-red-400 mt-1">Cerrar</button>
          </div>
        )}

        {/* Lista de sesiones */}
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
              <div key={session.id} className="bg-synergy-card border border-synergy-border rounded-lg overflow-hidden">

                {/* Fila principal */}
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-white text-xl tracking-[0.25em]">
                      {session.code}
                    </span>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <p className={`font-body text-xs ${statusColor[session.status] || 'text-synergy-muted'}`}>
                        {statusLabel[session.status] || session.status}
                      </p>
                      <span className="font-mono text-xs text-synergy-border">
                        {session.player_count} jugador{session.player_count !== '1' ? 'es' : ''}
                      </span>
                      {session.status !== 'finished' && (
                        <span className="font-mono text-xs text-synergy-muted">
                          {cycleLabel[session.economic_cycle]} · {levelLabel[session.economic_level]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Acciones — siempre visibles salvo que este en modo edicion */}
                  {editingCode !== session.code && (
                    <div className="flex items-center gap-2 flex-shrink-0">

                      {/* Entrar: lobby si waiting, tablero si active */}
                      {session.status !== 'finished' && (
                        <button
                          onClick={() => navigate(
                            session.status === 'active'
                              ? `/game/${session.code}`
                              : `/lobby/${session.code}`
                          )}
                          className="font-mono text-xs text-synergy-red hover:text-synergy-crimson transition-colors tracking-widest uppercase border border-synergy-red/30 hover:border-synergy-red/60 px-3 py-2 rounded-sm"
                        >
                          {session.status === 'active' ? 'Ver juego' : 'Entrar'}
                        </button>
                      )}

                      {/* Editar — solo en espera */}
                      {session.status === 'waiting' && (
                        <button
                          onClick={() => startEdit(session)}
                          className="p-2 rounded-sm border border-synergy-border text-synergy-muted hover:border-synergy-border hover:text-synergy-nav-active transition-all duration-200"
                          title="Editar configuracion"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                      )}

                      {/* Eliminar — en cualquier estado */}
                      <button
                        onClick={() => handleDelete(session.code)}
                        disabled={deletingCode === session.code}
                        className="p-2 rounded-sm border border-synergy-border text-synergy-muted hover:border-red-700/50 hover:text-red-400 transition-all duration-200 disabled:opacity-40"
                        title="Eliminar sesion"
                      >
                        {deletingCode === session.code ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Panel de edicion — expandible */}
                {editingCode === session.code && (
                  <div className="border-t border-synergy-border px-5 py-4 bg-synergy-dark">
                    <p className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-3">
                      Configuracion de sesion
                    </p>

                    <div className="space-y-3 mb-4">
                      {/* Ciclo economico */}
                      <div>
                        <p className="font-mono text-xs text-synergy-muted mb-1.5">Ciclo economico</p>
                        <div className="flex gap-2">
                          {cycleOptions.map(opt => (
                            <button
                              key={opt}
                              onClick={() => setEditFields(f => ({ ...f, economic_cycle: opt }))}
                              className={`flex-1 py-2 text-xs font-mono rounded-sm border transition-all duration-150 ${
                                editFields.economic_cycle === opt
                                  ? 'bg-synergy-red border-synergy-red text-white'
                                  : 'border-synergy-border text-synergy-muted hover:text-white hover:border-synergy-muted'
                              }`}
                            >
                              {cycleLabel[opt]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Nivel economico */}
                      <div>
                        <p className="font-mono text-xs text-synergy-muted mb-1.5">Nivel economico</p>
                        <div className="flex gap-2">
                          {levelOptions.map(opt => (
                            <button
                              key={opt}
                              onClick={() => setEditFields(f => ({ ...f, economic_level: opt }))}
                              className={`flex-1 py-2 text-xs font-mono rounded-sm border transition-all duration-150 ${
                                editFields.economic_level === opt
                                  ? 'bg-synergy-red border-synergy-red text-white'
                                  : 'border-synergy-border text-synergy-muted hover:text-white hover:border-synergy-muted'
                              }`}
                            >
                              {levelLabel[opt]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Acciones del editor */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleSaveEdit(session.code)}
                        disabled={savingEdit}
                        className="flex-1 bg-synergy-red text-white font-body text-sm py-2 rounded-sm hover:bg-synergy-crimson transition-colors disabled:opacity-50"
                      >
                        {savingEdit ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-4 py-2 font-mono text-xs text-synergy-muted hover:text-white border border-synergy-border rounded-sm transition-colors tracking-widest uppercase"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
