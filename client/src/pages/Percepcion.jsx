import Navbar from '../components/layout/Navbar'
import Footer from '../components/ui/Footer'

const levels = [
  {
    number: '01',
    name: 'Percepción 1',
    subtitle: 'El punto de partida',
    icon: '◈',
    labelClass: 'text-yellow-600',
    borderClass: 'border-yellow-700/30',
    bgClass: 'bg-yellow-900/10',
    accentClass: 'bg-yellow-600',
    desc: 'La mayoría de personas inicia aquí. En este nivel, tu visión financiera está limitada a lo cotidiano — el trabajo, los gastos básicos y el ahorro tradicional. Es un punto de partida válido, pero tiene un techo bajo.',
    cards: [
      { name: 'Trabajo por horas', type: 'Ingreso activo' },
      { name: 'Ahorro en cuenta', type: 'Activo básico' },
      { name: 'Préstamo de consumo', type: 'Pasivo' },
      { name: 'Deuda de tarjeta', type: 'Pasivo emocional' },
    ],
    insight: 'Con Percepción 1 trabajas por dinero. El dinero no trabaja por ti.',
  },
  {
    number: '02',
    name: 'Percepción 2',
    subtitle: 'La transición',
    icon: '◆',
    labelClass: 'text-slate-300',
    borderClass: 'border-slate-500/40',
    bgClass: 'bg-slate-700/10',
    accentClass: 'bg-slate-400',
    desc: 'Empiezas a entender que el dinero puede generar más dinero. Identificas oportunidades de inversión básica, entiendes los ciclos económicos y comienzas a construir activos que generan flujo de efectivo pasivo.',
    cards: [
      { name: 'Apartamento en arriendo', type: 'Activo inmobiliario' },
      { name: 'Negocio propio pequeño', type: 'Emprendimiento' },
      { name: 'Acciones de empresa', type: 'Mercado de valores' },
      { name: 'Fondo de inversión', type: 'Portafolio' },
    ],
    insight: 'Con Percepción 2 empiezas a construir activos que trabajan mientras duermes.',
  },
  {
    number: '03',
    name: 'Percepción 3',
    subtitle: 'La visión estratégica',
    icon: '★',
    labelClass: 'text-yellow-400',
    borderClass: 'border-yellow-500/50',
    bgClass: 'bg-yellow-600/10',
    accentClass: 'bg-yellow-400',
    desc: 'El nivel más avanzado. Ves oportunidades que la mayoría no puede ver porque no tiene el conocimiento para reconocerlas. Operas con estrategia, diversificas y tus decisiones tienen impacto multiplicador.',
    cards: [
      { name: 'Portafolio inmobiliario', type: 'Activo de alto impacto' },
      { name: 'Dividendos de acciones', type: 'Ingreso pasivo' },
      { name: 'Servicios profesionales', type: 'Ingreso escalable' },
      { name: 'Empresa consolidada', type: 'Activo empresarial' },
    ],
    insight: 'Con Percepción 3 tu dinero trabaja en múltiples frentes simultáneamente.',
  },
]

const concepts = [
  { term: 'Flujo de efectivo', def: 'La diferencia entre tus ingresos totales y tus gastos totales en un período. Es el indicador más importante del juego.' },
  { term: 'Activo', def: 'Todo lo que pone dinero en tu bolsillo: propiedades en arriendo, acciones con dividendos, negocios que generan utilidad.' },
  { term: 'Pasivo', def: 'Todo lo que saca dinero de tu bolsillo: deudas, créditos de consumo, hipotecas sin arriendo.' },
  { term: 'Ingreso de renta', def: 'Ingresos generados por tus activos, independientes de tu trabajo directo. El objetivo final del juego.' },
  { term: 'Libertad Financiera', def: 'Cuando tus Ingresos de Renta superan tus Gastos Totales. En el juego, desbloqueas dados adicionales al lograrlo.' },
  { term: 'Ciclo económico', def: 'El entorno macroeconómico del juego. En ciclo positivo las recargas suman; en ciclo negativo restan.' },
]

export default function Percepcion() {
  return (
    <div className="bg-synergy-black min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden grid-bg">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[300px] bg-synergy-red/8 blur-[100px] rounded-full" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-px w-12 bg-synergy-red" />
            <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">El sistema</span>
            <div className="h-px w-12 bg-synergy-red" />
          </div>
          <h1 className="font-display font-black text-5xl md:text-7xl text-white mb-6">
            Los niveles de<br />
            <span className="text-synergy-red">Percepción</span>
          </h1>
          <p className="font-body text-synergy-muted text-lg max-w-2xl mx-auto mb-8">
            Lo que ves es lo que obtienes. Tu nivel de conocimiento financiero define qué oportunidades puedes identificar y aprovechar — dentro y fuera del juego.
          </p>
          <div className="inline-flex items-center gap-3 bg-synergy-card border border-synergy-red/20 rounded-sm px-5 py-3">
            <span className="font-mono text-xs text-synergy-muted italic">
              "Nuestra vida es el resultado de la percepción que tenemos en un momento dado."
            </span>
          </div>
        </div>
      </section>

      {/* Levels */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          {levels.map((lvl, i) => (
            <div key={lvl.number} className={`rounded-lg border ${lvl.borderClass} ${lvl.bgClass} bg-synergy-card overflow-hidden`}>
              <div className={`h-0.5 ${lvl.accentClass} opacity-60`} />
              <div className="p-8 md:p-10">
                <div className="flex flex-col md:flex-row gap-8">

                  {/* Left */}
                  <div className="md:w-72 flex-shrink-0">
                    <div className="flex items-center gap-3 mb-4">
                      <span className={`font-mono text-4xl ${lvl.labelClass}`}>{lvl.icon}</span>
                      <div>
                        <div className="font-mono text-xs text-synergy-muted tracking-widest uppercase">Nivel {i + 1}</div>
                        <h2 className={`font-display font-bold text-2xl ${lvl.labelClass}`}>{lvl.name}</h2>
                      </div>
                    </div>
                    <p className="font-body text-sm text-white font-medium mb-3">{lvl.subtitle}</p>
                    <p className="font-body text-sm text-synergy-muted leading-relaxed">{lvl.desc}</p>
                    <div className={`mt-5 border-l-2 ${lvl.borderClass} pl-4`}>
                      <p className={`font-body text-xs italic ${lvl.labelClass}`}>{lvl.insight}</p>
                    </div>
                  </div>

                  {/* Right — cards */}
                  <div className="flex-1">
                    <div className="font-mono text-xs text-synergy-muted tracking-widest uppercase mb-4">
                      Ejemplos de cartas en este nivel
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {lvl.cards.map((card) => (
                        <div key={card.name} className={`bg-synergy-black border ${lvl.borderClass} rounded-sm p-4`}>
                          <div className={`font-mono text-xs ${lvl.labelClass} mb-1`}>{card.type}</div>
                          <div className="font-body text-sm text-white font-medium">{card.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Key concepts */}
      <section className="py-20 px-6 border-t border-synergy-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-synergy-red" />
              <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">Glosario</span>
              <div className="h-px w-12 bg-synergy-red" />
            </div>
            <h2 className="font-display font-black text-4xl text-white mb-4">Conceptos clave</h2>
            <p className="font-body text-synergy-muted max-w-xl mx-auto">
              Estos términos son la base del juego y de la educación financiera real.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {concepts.map((c) => (
              <div key={c.term} className="card-hover bg-synergy-card border border-synergy-border rounded-lg p-5">
                <div className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-synergy-red mt-2 flex-shrink-0" />
                  <div>
                    <div className="font-body font-semibold text-white text-sm mb-1">{c.term}</div>
                    <div className="font-body text-sm text-synergy-muted leading-relaxed">{c.def}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}