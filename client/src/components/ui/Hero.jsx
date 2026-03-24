export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden grid-bg">

      {/* Background radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[700px] h-[700px] rounded-full bg-synergy-red/10 blur-[120px] animate-pulse-glow" />
      </div>

      {/* Rotating ring decoration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full border border-synergy-red/10 animate-spin-slow" />
        <div className="absolute w-[460px] h-[460px] rounded-full border border-synergy-red/5" style={{animationDirection:'reverse'}} />
      </div>

      {/* Corner decorations */}
      <div className="absolute top-32 left-10 w-24 h-24 border-l-2 border-t-2 border-synergy-red/20" />
      <div className="absolute bottom-32 right-10 w-24 h-24 border-r-2 border-b-2 border-synergy-red/20" />

      {/* Floating card - left */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 hidden xl:block animate-float" style={{animationDelay:'0s'}}>
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-4 w-44 shadow-2xl">
          <div className="text-synergy-muted text-xs font-mono mb-1">FLUJO DE EFECTIVO</div>
          <div className="text-green-400 font-display text-xl font-bold">+$1.300</div>
          <div className="text-synergy-muted text-xs mt-2">Bienes Raíces · Activo</div>
          <div className="mt-3 h-1 bg-synergy-border rounded-full overflow-hidden">
            <div className="h-full w-3/4 bg-green-500 rounded-full" />
          </div>
        </div>
      </div>

      {/* Floating card - right */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden xl:block animate-float" style={{animationDelay:'2s'}}>
        <div className="bg-synergy-card border border-synergy-border rounded-lg p-4 w-44 shadow-2xl">
          <div className="text-synergy-muted text-xs font-mono mb-1">CICLO ECONÓMICO</div>
          <div className="text-synergy-red font-display text-xl font-bold">ALTO</div>
          <div className="text-synergy-muted text-xs mt-2">Nivel · Percepción 2</div>
          <div className="flex gap-1 mt-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full ${i < 3 ? 'bg-synergy-red' : 'bg-synergy-border'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">

        {/* Eyebrow */}
        <div className="opacity-0-init animate-fade-up delay-100 inline-flex items-center gap-2 bg-synergy-card border border-synergy-red/30 rounded-full px-4 py-1.5 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-synergy-red animate-pulse" />
          <span className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Simulador Financiero · Only Synergy</span>
        </div>

        {/* Main headline */}
        <h1 className="opacity-0-init animate-fade-up delay-200 font-display font-black leading-none mb-6">
          <span className="block text-6xl md:text-8xl lg:text-9xl text-white">
            CAMBIA TU
          </span>
          <span className="block text-6xl md:text-8xl lg:text-9xl text-glow shimmer-text">
            PERCEPCIÓN
          </span>
          <span className="block text-6xl md:text-8xl lg:text-9xl text-white">
            FINANCIERA
          </span>
        </h1>

        {/* Subheadline */}
        <p className="opacity-0-init animate-fade-up delay-400 font-body text-synergy-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
          La plataforma digital del simulador financiero más inmersivo de Colombia.
          Aprende a tomar decisiones reales a través del juego.
        </p>

        {/* CTAs */}
        <div className="opacity-0-init animate-fade-up delay-500 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="/login"
            className="btn-primary group font-body font-semibold text-base bg-synergy-red text-white px-8 py-3.5 rounded-sm tracking-wide glow-red hover:bg-synergy-crimson transition-all duration-300 flex items-center gap-2"
          >
            Comenzar a jugar
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
          <a
            href="#como-funciona"
            className="font-body font-medium text-base text-synergy-muted border border-synergy-border px-8 py-3.5 rounded-sm hover:border-synergy-red/50 hover:text-white transition-all duration-300"
          >
            Ver cómo funciona
          </a>
        </div>

        {/* Stats bar */}
        <div className="opacity-0-init animate-fade-up delay-700 mt-16 flex flex-wrap justify-center gap-8 md:gap-16">
          {[
            { value: '+1.000', label: 'Participantes' },
            { value: '6 años', label: 'De experiencia' },
            { value: '5 países', label: 'De alcance' },
            { value: '24', label: 'Jugadores por sesión' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="font-display font-bold text-2xl text-white">{value}</div>
              <div className="font-body text-xs text-synergy-muted tracking-widest uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-synergy-black to-transparent" />
    </section>
  )
}
