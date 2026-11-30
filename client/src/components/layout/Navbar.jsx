import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

const navLinks = [
  { label: 'Plataforma',      to: '/' },
  { label: 'Cómo funciona',   to: '/como-funciona' },
  { label: 'Percepción',      to: '/percepcion' },
  { label: 'Contacto',        to: '/contacto' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  // Menu movil abierto solo en la navegacion donde se abrio: al cambiar de ruta se cierra solo
  const [menuOpenAt, setMenuOpenAt] = useState(null)
  const menuOpen = menuOpenAt === location.key

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-black/90 backdrop-blur-md border-b border-synergy-border py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 relative">
            <div className="absolute inset-0 bg-synergy-red rounded-sm rotate-12 opacity-70" />
            <div className="absolute inset-0 bg-synergy-crimson rounded-sm -rotate-6" />
            <span className="absolute inset-0 flex items-center justify-center font-display font-black text-white text-sm z-10">P</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-white text-base tracking-wide">PERCEPTION</span>
            <span className="font-body text-synergy-muted text-[10px] tracking-[0.15em] uppercase">Only Synergy</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className={`font-body text-sm tracking-wide transition-colors duration-200 ${
                location.pathname === to
                  ? 'text-synergy-nav-active'
                  : 'text-synergy-nav-inactive hover:text-synergy-nav-active'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/login" className="font-body text-sm text-synergy-muted hover:text-white transition-colors px-4 py-2">
            Iniciar sesión
          </Link>
          <Link to="/login" className="btn-primary font-body text-sm font-semibold bg-synergy-red text-white px-5 py-2 rounded-sm tracking-wide hover:bg-synergy-crimson transition-colors">
            Jugar ahora
          </Link>
        </div>

        <button className="md:hidden flex flex-col gap-1.5 p-2" onClick={() => setMenuOpenAt(menuOpen ? null : location.key)}>
          <span className={`block w-6 h-0.5 bg-white transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-0.5 bg-white transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-synergy-dark border-t border-synergy-border px-6 py-4 flex flex-col gap-4">
          {navLinks.map(({ label, to }) => (
            <Link key={to} to={to} className="font-body text-sm text-synergy-muted hover:text-white transition-colors">
              {label}
            </Link>
          ))}
          <Link to="/login" className="font-body text-sm font-semibold bg-synergy-red text-white px-5 py-2.5 rounded-sm text-center mt-2">
            Jugar ahora
          </Link>
        </div>
      )}
    </nav>
  )
}
