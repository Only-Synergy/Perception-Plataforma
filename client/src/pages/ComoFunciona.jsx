import Navbar from '../components/layout/Navbar'
import Footer from '../components/ui/Footer'

const phases = [
  {
    number: '01',
    title: 'El moderador crea la sesión',
    desc: 'El moderador inicia sesión con su cuenta, crea una nueva partida y obtiene un código único de 6 caracteres. Define el número de jugadores y el nivel de percepción inicial.',
    tag: 'Inicio',
    color: 'text-synergy-red',
    border: 'border-synergy-red/30',
  },
  {
    number: '02',
    title: 'Los jugadores se unen',
    desc: 'Cada jugador ingresa el código de sesión y su nombre. El sistema los asigna automáticamente a uno de los 6 colores disponibles — máximo 4 jugadores por color, 24 en total.',
    tag: 'Acceso',
    color: 'text-yellow-500',
    border: 'border-yellow-500/30',
  },
  {
    number: '03',
    title: 'El tablero se activa',
    desc: 'Una vez completa la sala, el moderador inicia la partida. El tablero circular PERCEPTION aparece en pantalla para todos los participantes en tiempo real.',
    tag: 'Tablero',
    color: 'text-blue-400',
    border: 'border-blue-400/30',
  },
  {
    number: '04',
    title: 'Lanzas los dados y te mueves',
    desc: 'En tu turno lanzas los dados digitales. Tu ficha avanza el número de casillas correspondiente sobre el tablero. Cada casilla tiene una acción distinta.',
    tag: 'Movimiento',
    color: 'text-green-400',
    border: 'border-green-400/30',
  },
  {
    number: '05',
    title: 'Ejecutas la acción de la casilla',
    desc: 'Dependiendo donde caigas: tomas una carta de Mercado 1 o 2, recibes o pagas en una Recarga, avanzas con un Salto, o activas un Destino especial.',
    tag: 'Acción',
    color: 'text-purple-400',
    border: 'border-purple-400/30',
  },
  {
    number: '06',
    title: 'Tu estado financiero se actualiza',
    desc: 'Cada decisión se refleja automáticamente en tu hoja financiera. Ingresos, gastos, activos y pasivos se actualizan en tiempo real para todos los jugadores.',
    tag: 'Finanzas',
    color: 'text-orange-400',
    border: 'border-orange-400/30',
  },
  {
    number: '07',
    title: 'Alcanzas la Libertad Financiera',
    desc: 'El objetivo es lograr que tus Ingresos de Renta superen tus Gastos Totales. Al lograrlo, tu número de dados se multiplica y aceleras tu camino al éxito.',
    tag: 'Victoria',
    color: 'text-synergy-red',
    border: 'border-synergy-red/30',
  },
]

const casillas = [
  { name: 'Mercado 1', desc: 'Cartas de oportunidades básicas según tu nivel de percepción actual.', color: 'bg-orange-500/10 border-orange-500/30 text-orange-400' },
  { name: 'Mercado 2', desc: 'Cartas de oportunidades avanzadas con mayor potencial de retorno.', color: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400' },
  { name: 'Recarga', desc: 'Recibes o pagas según el ciclo económico activo (positivo o negativo).', color: 'bg-synergy-red/10 border-synergy-red/30 text-synergy-red' },
  { name: 'Salto', desc: 'Avanzas o retrocedes posiciones inesperadamente en el tablero.', color: 'bg-blue-500/10 border-blue-500/30 text-blue-400' },
  { name: 'Impulsos', desc: 'Acciones especiales que pueden cambiar el rumbo del juego.', color: 'bg-purple-500/10 border-purple-500/30 text-purple-400' },
  { name: 'Destino', desc: 'Casilla especial con eventos únicos que afectan a toda la sesión.', color: 'bg-green-500/10 border-green-500/30 text-green-400' },
]

export default function ComoFunciona() {
  return (
    <div className="bg-synergy-black min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden grid-bg">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[500px] h-[300px] bg-synergy-red/8 blur-[100px] rounded-full" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-px w-12 bg-synergy-red" />
            <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">Guía completa</span>
            <div className="h-px w-12 bg-synergy-red" />
          </div>
          <h1 className="font-display font-black text-5xl md:text-7xl text-white mb-6">
            Cómo funciona<br />
            <span className="text-synergy-red">Perception</span>
          </h1>
          <p className="font-body text-synergy-muted text-lg max-w-2xl mx-auto">
            Una guía paso a paso de la experiencia completa, desde que el moderador crea la sesión hasta que alcanzas la Libertad Financiera.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 top-0 bottom-0 w-px bg-synergy-border hidden md:block" />

            <div className="space-y-8">
              {phases.map((phase) => (
                <div key={phase.number} className="relative flex gap-8">
                  {/* Number bubble */}
                  <div className={`hidden md:flex w-16 h-16 rounded-sm border ${phase.border} bg-synergy-card items-center justify-center flex-shrink-0 z-10`}>
                    <span className={`font-mono font-bold text-sm ${phase.color}`}>{phase.number}</span>
                  </div>

                  {/* Content */}
                  <div className={`card-hover flex-1 bg-synergy-card border ${phase.border} rounded-lg p-6`}>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <h3 className="font-display font-bold text-xl text-white">{phase.title}</h3>
                      <span className={`font-mono text-xs ${phase.color} border ${phase.border} px-2 py-1 rounded-sm flex-shrink-0`}>
                        {phase.tag}
                      </span>
                    </div>
                    <p className="font-body text-sm text-synergy-muted leading-relaxed">{phase.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Casillas section */}
      <section className="py-20 px-6 border-t border-synergy-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-synergy-red" />
              <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">El tablero</span>
              <div className="h-px w-12 bg-synergy-red" />
            </div>
            <h2 className="font-display font-black text-4xl text-white mb-4">
              Tipos de casillas
            </h2>
            <p className="font-body text-synergy-muted max-w-xl mx-auto">
              El tablero circular tiene 6 tipos de casillas. Cada una activa una mecánica diferente del juego.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {casillas.map((c) => (
              <div key={c.name} className={`card-hover rounded-lg border p-5 ${c.color.split(' ').filter(cl => cl.startsWith('bg-') || cl.startsWith('border-')).join(' ')}`}>
                <div className={`font-mono text-xs font-bold mb-2 ${c.color.split(' ').find(cl => cl.startsWith('text-'))}`}>
                  {c.name}
                </div>
                <p className="font-body text-sm text-synergy-muted leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="font-display font-black text-3xl text-white mb-4">
            ¿Listo para jugar?
          </h2>
          <p className="font-body text-synergy-muted mb-8">
            Únete a una sesión con el código que te dio tu moderador o crea una nueva partida.
          </p>
          <a href="/login" className="btn-primary inline-flex items-center gap-2 bg-synergy-red text-white font-body font-semibold px-8 py-3.5 rounded-sm hover:bg-synergy-crimson transition-all glow-red">
            Ir al Login
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  )
}