const levels = [
  {
    level: 'Percepción 1',
    color: '#B8860B',
    bgClass: 'from-yellow-900/20 to-transparent',
    borderClass: 'border-yellow-700/30',
    accentClass: 'bg-yellow-600',
    labelClass: 'text-yellow-500',
    description: 'El punto de partida. Ves oportunidades básicas y entiendes el flujo de efectivo esencial. La mayoría comienza aquí.',
    cards: ['Trabajo independiente', 'Ahorro básico', 'Préstamos de consumo'],
    icon: '◈',
  },
  {
    level: 'Percepción 2',
    color: '#C0C0C0',
    bgClass: 'from-slate-700/20 to-transparent',
    borderClass: 'border-slate-500/40',
    accentClass: 'bg-slate-400',
    labelClass: 'text-slate-300',
    description: 'Amplías tu visión. Identificas inversiones intermedias y entiendes los ciclos económicos que afectan tus decisiones.',
    cards: ['Bienes raíces básicos', 'Emprendimiento pequeño', 'Mercado de valores'],
    icon: '◆',
  },
  {
    level: 'Percepción 3',
    color: '#FFD700',
    bgClass: 'from-yellow-600/20 to-transparent',
    borderClass: 'border-yellow-500/50',
    accentClass: 'bg-yellow-400',
    labelClass: 'text-yellow-400',
    description: 'La visión estratégica. Accedes a oportunidades de alto impacto, inversiones avanzadas y estrategias de libertad financiera.',
    cards: ['Portafolios inmobiliarios', 'Dividendos y acciones', 'Servicios profesionales'],
    icon: '★',
  },
]

export default function PerceptionLevels() {
  return (
    <section className="py-32 px-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[800px] h-[400px] bg-synergy-red/5 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-px w-12 bg-synergy-red" />
            <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">Niveles de percepción</span>
            <div className="h-px w-12 bg-synergy-red" />
          </div>
          <h2 className="font-display font-black text-4xl md:text-6xl text-white mb-4">
            Lo que ves es<br />
            <span className="text-synergy-red">lo que obtienes</span>
          </h2>
          <p className="font-body text-synergy-muted text-lg max-w-xl mx-auto">
            Tu nivel de conocimiento financiero determina qué oportunidades puedes percibir — y aprovechar.
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {levels.map((lvl, i) => (
            <div
              key={lvl.level}
              className={`card-hover relative rounded-lg border ${lvl.borderClass} bg-gradient-to-b ${lvl.bgClass} bg-synergy-card p-8 overflow-hidden`}
            >
              {/* Top accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-0.5 ${lvl.accentClass} opacity-60`} />

              {/* Icon + level */}
              <div className="flex items-center justify-between mb-6">
                <span className={`font-mono text-3xl ${lvl.labelClass}`}>{lvl.icon}</span>
                <span className={`font-mono text-xs ${lvl.labelClass} tracking-widest uppercase`}>
                  Nivel {i + 1}
                </span>
              </div>

              {/* Title */}
              <h3 className={`font-display font-bold text-2xl ${lvl.labelClass} mb-3`}>{lvl.level}</h3>
              <p className="font-body text-sm text-synergy-muted leading-relaxed mb-6">{lvl.description}</p>

              {/* Sample cards */}
              <div className="space-y-2">
                <div className="font-mono text-xs text-synergy-muted tracking-wider uppercase mb-3">Ejemplos de cartas</div>
                {lvl.cards.map((card) => (
                  <div key={card} className="flex items-center gap-2 text-sm text-synergy-muted">
                    <span className={`w-1 h-1 rounded-full ${lvl.accentClass} flex-shrink-0`} />
                    {card}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom callout */}
        <div className="mt-12 text-center">
          <p className="font-body text-synergy-muted text-sm italic">
            "Nuestra vida es el resultado de la percepción que tenemos en un momento dado."
          </p>
          <p className="font-mono text-xs text-synergy-red mt-2 tracking-widest">— ONLY SYNERGY</p>
        </div>
      </div>
    </section>
  )
}
