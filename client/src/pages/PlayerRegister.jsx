/*
 * PlayerRegister.jsx
 * Registro de cuenta de jugador.
 * El jugador elige un nombre de usuario y contrasena.
 * Al registrarse correctamente redirige a su panel de perfil.
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PlayerRegister() {
  const [form, setForm] = useState({ username: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { registerPlayer } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setError('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    if (!form.username || !form.password || !form.confirm) {
      setError('Todos los campos son requeridos')
      return
    }
    if (form.password !== form.confirm) {
      setError('Las contrasenas no coinciden')
      return
    }
    // Mismo criterio que PASSWORD_RULE en server/src/controllers/playerController.js
    if (!/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/.test(form.password)) {
      setError('La contrasena debe tener al menos 6 caracteres, 1 mayuscula, 1 numero y 1 simbolo')
      return
    }

    setLoading(true)
    try {
      await registerPlayer(form.username.trim(), form.password)
      navigate('/player')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-synergy-black grid-bg flex items-center justify-center px-4 relative overflow-hidden">

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[500px] h-[500px] rounded-full bg-synergy-red/8 blur-[140px]" />
      </div>
      <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-synergy-red/20" />

      {/* Logo */}
      <Link to="/" className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <div className="w-5 h-5 relative">
          <div className="absolute inset-0 bg-synergy-red rounded-sm rotate-12 opacity-70" />
          <div className="absolute inset-0 bg-synergy-crimson rounded-sm -rotate-6" />
          <span className="absolute inset-0 flex items-center justify-center font-display font-black text-white text-[9px] z-10">P</span>
        </div>
        <span className="font-display font-bold text-white text-sm tracking-wide">PERCEPTION</span>
      </Link>

      <div className="w-full max-w-md relative z-10 animate-fade-up">
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-8 shadow-2xl">

          {/* Boton volver — secundario, peso visual bajo */}
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-synergy-muted hover:text-synergy-nav-active transition-colors duration-200 mb-6 group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span className="font-mono text-xs tracking-widest uppercase">Volver al inicio de sesion</span>
          </Link>

          <div className="text-center mb-8">
            <h1 className="font-display font-black text-3xl text-white mb-2">Crear cuenta</h1>
            <p className="font-body text-sm text-synergy-muted">Crea tu cuenta de jugador para Perception</p>
          </div>

          <div className="space-y-4">

            <div>
              <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                Nombre de usuario
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Tu nombre de jugador"
                maxLength={50}
                className="w-full bg-synergy-dark border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors"
              />
            </div>

            <div>
              <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                Contrasena
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6, 1 mayuscula, 1 numero, 1 simbolo"
                  className="w-full bg-synergy-dark border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors pr-12"
                />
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
              </div>
            </div>

            <div>
              <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                Confirmar contrasena
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                name="confirm"
                value={form.confirm}
                onChange={handleChange}
                placeholder="Repite tu contrasena"
                className="w-full bg-synergy-dark border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-700/40 rounded-sm px-4 py-3">
                <p className="font-body text-sm text-red-400">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full bg-synergy-red text-white font-body font-semibold text-sm py-3.5 rounded-sm tracking-wide hover:bg-synergy-crimson transition-all duration-300 glow-red mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta de jugador'}
            </button>
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-synergy-border" />
            <span className="font-mono text-xs text-synergy-border">PERCEPTION</span>
            <div className="flex-1 h-px bg-synergy-border" />
          </div>

          <p className="text-center font-body text-xs text-synergy-muted">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="text-synergy-red hover:text-synergy-crimson transition-colors">
              Inicia sesion aqui
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
