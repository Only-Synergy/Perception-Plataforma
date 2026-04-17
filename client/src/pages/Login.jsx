/*
 * Login.jsx
 * Pagina de acceso a la plataforma.
 * Maneja dos flujos segun el rol seleccionado:
 *   - Moderador: login con correo y contrasena
 *   - Jugador: union a sesion con codigo de 6 caracteres y nombre
 * Al autenticarse correctamente redirige segun el rol del usuario.
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [role, setRole] = useState('player')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', code: '', name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login, join } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setError('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    setError('')
    setLoading(true)

    try {
      if (role === 'moderator') {
        await login(form.email, form.password)
        navigate('/moderator')
      } else {
        const data = await join(form.code, form.name)
        navigate(`/lobby/${data.session.code}`)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-synergy-black grid-bg flex items-center justify-center px-4 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-synergy-red/8 blur-[140px]" />
      </div>

      {/* Corner decorations */}
      <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-synergy-red/20" />

      <Link to="/" className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <div className="w-5 h-5 relative">
          <div className="absolute inset-0 bg-synergy-red rounded-sm rotate-12 opacity-70" />
          <div className="absolute inset-0 bg-synergy-crimson rounded-sm -rotate-6" />
          <span className="absolute inset-0 flex items-center justify-center font-display font-black text-white text-[9px] z-10">P</span>
        </div>
        <span className="font-display font-bold text-white text-sm tracking-wide">PERCEPTION</span>
      </Link>

      {/* Card */}
      <div className="w-full max-w-md relative z-10 animate-fade-up">
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-8 shadow-2xl">

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display font-black text-3xl text-white mb-2">Bienvenido</h1>
            <p className="font-body text-sm text-synergy-muted">Ingresa a la plataforma Perception</p>
          </div>

          {/* Selector de rol */}
          <div className="flex bg-synergy-black rounded-sm p-1 mb-6 border border-synergy-border">
            {[
              { id: 'player', label: 'Jugador' },
              { id: 'moderator', label: 'Moderador' },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => { setRole(id); setError('') }}
                className={`flex-1 py-2 text-sm font-body font-medium rounded-sm transition-all duration-200 ${
                  role === id ? 'bg-synergy-red text-white' : 'text-synergy-muted hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="space-y-4">

            {/* Campo de correo — solo moderador */}
            {role === 'moderator' && (
              <div>
                <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                  Correo electronico
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="correo@ejemplo.com"
                  className="w-full bg-synergy-black border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors"
                />
              </div>
            )}

            {/* Campo de codigo — solo jugador */}
            {role === 'player' && (
              <div>
                <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                  Codigo de sesion
                </label>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="Ej: AB1234"
                  maxLength={6}
                  className="w-full bg-synergy-black border border-synergy-border rounded-sm px-4 py-3 font-mono text-lg text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors tracking-[0.3em] uppercase text-center"
                />
                <p className="font-body text-xs text-synergy-muted mt-2 text-center">
                  Pidele el codigo al moderador de tu sesion
                </p>
              </div>
            )}

            {/* Contrasena (moderador) o nombre (jugador) */}
            <div>
              <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                {role === 'moderator' ? 'Contrasena' : 'Tu nombre'}
              </label>
              <div className="relative">
                <input
                  type={role === 'moderator' ? (showPass ? 'text' : 'password') : 'text'}
                  name={role === 'moderator' ? 'password' : 'name'}
                  value={role === 'moderator' ? form.password : form.name}
                  onChange={handleChange}
                  placeholder={role === 'moderator' ? '••••••••' : 'Como quieres que te llamen'}
                  className="w-full bg-synergy-black border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors pr-12"
                />
                {role === 'moderator' && (
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-synergy-muted hover:text-white transition-colors"
                  >
                    {showPass ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-900/20 border border-red-700/40 rounded-sm px-4 py-3">
                <p className="font-body text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Boton de submit */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full bg-synergy-red text-white font-body font-semibold text-sm py-3.5 rounded-sm tracking-wide hover:bg-synergy-crimson transition-all duration-300 glow-red mt-2 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? 'Cargando...'
                : role === 'moderator' ? 'Ingresar como moderador' : 'Unirse a la sesion'
              }
              {!loading && (
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-synergy-border" />
            <span className="font-mono text-xs text-synergy-border">PERCEPTION</span>
            <div className="flex-1 h-px bg-synergy-border" />
          </div>

          {/* Footer note */}
          <p className="text-center font-body text-xs text-synergy-muted leading-relaxed">
            {role === 'moderator'
              ? 'Las cuentas de moderador son creadas por el equipo de Only Synergy.'
              : 'No necesitas cuenta. Solo el código que te dio tu moderador.'}
          </p>
        </div>

        {/* Bottom tag */}
        <p className="text-center font-mono text-xs text-synergy-border mt-6 tracking-widest">
          ONLY SYNERGY · LA COMUNIDAD QUE ACTIVA TU RIQUEZA
        </p>
      </div>
    </div>
  )
}