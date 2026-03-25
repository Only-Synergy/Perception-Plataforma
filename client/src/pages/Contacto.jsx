import { useState } from 'react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/ui/Footer'

const faqs = [
  { q: '¿Necesito descargar algo para jugar?', a: 'No. Perception es una plataforma 100% web. Solo necesitas un navegador moderno y el código de sesión que te dará tu moderador.' },
  { q: '¿Cuántas personas pueden jugar en una sesión?', a: 'Hasta 24 jugadores por sesión, divididos en 6 colores con 4 jugadores cada uno. Más el moderador que dirige la partida.' },
  { q: '¿Puedo jugar desde el celular?', a: 'Sí, la plataforma es responsive. Sin embargo, para la mejor experiencia recomendamos usarla desde un computador o tablet.' },
  { q: '¿Cómo obtengo una cuenta de moderador?', a: 'Las cuentas de moderador son creadas directamente por el equipo de Only Synergy. Contáctanos a través de este formulario para más información.' },
  { q: '¿En qué países está disponible?', a: 'La plataforma digital está disponible en cualquier lugar con conexión a internet. La Fundación ya tiene participantes en Colombia, Perú, Argentina, España y Estados Unidos.' },
]

export default function Contacto() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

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
            <span className="font-mono text-xs text-synergy-red tracking-widest uppercase">Escríbenos</span>
            <div className="h-px w-12 bg-synergy-red" />
          </div>
          <h1 className="font-display font-black text-5xl md:text-7xl text-white mb-6">
            Hablemos de<br />
            <span className="text-synergy-red">tu estrategia</span>
          </h1>
          <p className="font-body text-synergy-muted text-lg max-w-2xl mx-auto">
            ¿Tienes preguntas sobre la plataforma, quieres organizar una sesión para tu empresa o simplemente quieres saber más? Estamos aquí.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12">

          {/* Left — Contact info */}
          <div>
            <h2 className="font-display font-bold text-2xl text-white mb-8">Información de contacto</h2>

            <div className="space-y-5 mb-10">
              {[
                {
                  label: 'Sitio web',
                  value: 'www.onlysynergy.org',
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5a17.919 17.919 0 01-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                    </svg>
                  ),
                },
                {
                  label: 'Correo',
                  value: 'info@onlysynergy.org',
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  ),
                },
                {
                  label: 'Ubicación',
                  value: 'Colombia · Disponible globalmente',
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-sm bg-synergy-red/10 border border-synergy-red/20 flex items-center justify-center text-synergy-red flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-mono text-xs text-synergy-muted tracking-wider uppercase mb-0.5">{item.label}</div>
                    <div className="font-body text-sm text-white">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* FAQ */}
            <h3 className="font-display font-bold text-xl text-white mb-5">Preguntas frecuentes</h3>
            <div className="space-y-2">
              {faqs.map((faq, i) => (
                <div key={i} className="border border-synergy-border rounded-sm overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-synergy-card transition-colors"
                  >
                    <span className="font-body text-sm text-white">{faq.q}</span>
                    <svg
                      className={`w-4 h-4 text-synergy-muted flex-shrink-0 ml-3 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                  {openFaq === i && (
                    <div className="px-4 pb-4 bg-synergy-card">
                      <p className="font-body text-sm text-synergy-muted leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div>
            <div className="bg-synergy-card border border-synergy-border rounded-lg p-8">
              {sent ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-sm bg-synergy-red/10 border border-synergy-red/30 flex items-center justify-center mx-auto mb-5">
                    <svg className="w-6 h-6 text-synergy-red" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white mb-3">¡Mensaje enviado!</h3>
                  <p className="font-body text-sm text-synergy-muted">
                    Gracias por escribirnos. El equipo de Only Synergy se pondrá en contacto contigo pronto.
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }) }}
                    className="mt-6 font-body text-sm text-synergy-red hover:text-synergy-crimson transition-colors"
                  >
                    Enviar otro mensaje
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="font-display font-bold text-2xl text-white mb-6">Envíanos un mensaje</h2>
                  <div className="space-y-4">
                    {[
                      { label: 'Nombre completo', name: 'name', type: 'text', placeholder: 'Tu nombre' },
                      { label: 'Correo electrónico', name: 'email', type: 'email', placeholder: 'correo@ejemplo.com' },
                      { label: 'Asunto', name: 'subject', type: 'text', placeholder: '¿En qué podemos ayudarte?' },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                          {field.label}
                        </label>
                        <input
                          type={field.type}
                          name={field.name}
                          value={form[field.name]}
                          onChange={handleChange}
                          placeholder={field.placeholder}
                          className="w-full bg-synergy-black border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="font-mono text-xs text-synergy-muted tracking-widest uppercase block mb-2">
                        Mensaje
                      </label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Cuéntanos más..."
                        rows={5}
                        className="w-full bg-synergy-black border border-synergy-border rounded-sm px-4 py-3 font-body text-sm text-white placeholder:text-synergy-border focus:outline-none focus:border-synergy-red/60 transition-colors resize-none"
                      />
                    </div>
                    <button
                      onClick={handleSubmit}
                      className="btn-primary w-full bg-synergy-red text-white font-body font-semibold text-sm py-3.5 rounded-sm hover:bg-synergy-crimson transition-all glow-red flex items-center justify-center gap-2 group"
                    >
                      Enviar mensaje
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}