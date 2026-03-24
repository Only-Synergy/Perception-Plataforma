export default function Footer() {
  return (
    <>
      {/* CTA Section */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[600px] h-[300px] bg-synergy-red/10 blur-[80px] rounded-full" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="bg-synergy-card border border-synergy-red/20 rounded-lg p-12 md:p-16 glow-red">
            <div className="w-16 h-16 mx-auto mb-6 relative">
              <div className="absolute inset-0 bg-synergy-red rounded-sm rotate-12 opacity-60 animate-pulse-glow" />
              <div className="absolute inset-0 bg-synergy-crimson rounded-sm -rotate-6" />
              <span className="absolute inset-0 flex items-center justify-center font-display font-black text-white text-2xl z-10">P</span>
            </div>

            <h2 className="font-display font-black text-4xl md:text-5xl text-white mb-4">
              ¿Listo para ampliar<br />
              <span className="text-synergy-red text-glow">tu percepción?</span>
            </h2>
            <p className="font-body text-synergy-muted text-lg mb-10 max-w-md mx-auto">
              Únete a la comunidad Only Synergy y comienza a construir tu estrategia financiera hoy.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/login"
                className="btn-primary font-body font-semibold text-base bg-synergy-red text-white px-10 py-4 rounded-sm tracking-wide hover:bg-synergy-crimson transition-all duration-300"
              >
                Entrar a la plataforma
              </a>
              <a
                href="https://onlysynergy.org"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body font-medium text-base text-synergy-muted border border-synergy-border px-10 py-4 rounded-sm hover:border-synergy-red/40 hover:text-white transition-all duration-300"
              >
                Conocer la fundación
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-synergy-border px-6 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 relative">
              <div className="absolute inset-0 bg-synergy-red rounded-sm rotate-12 opacity-70" />
              <div className="absolute inset-0 bg-synergy-crimson rounded-sm -rotate-6" />
              <span className="absolute inset-0 flex items-center justify-center font-display font-black text-white text-xs z-10">P</span>
            </div>
            <span className="font-body text-sm text-synergy-muted">
              © 2025 Fundación Only Synergy · Perception es marca registrada
            </span>
          </div>
          <div className="flex items-center gap-6">
            {['Términos', 'Privacidad', 'Contacto'].map((link) => (
              <a key={link} href="#" className="font-body text-xs text-synergy-muted hover:text-white transition-colors tracking-wide">
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  )
}
