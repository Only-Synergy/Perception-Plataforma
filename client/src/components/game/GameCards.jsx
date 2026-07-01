/*
 * GameCards.jsx
 * Template visual de las cartas del juego.
 * Recibe los datos de la carta como props y renderiza el diseño correspondiente.
 * Para cambiar textos o valores, editar cards.js — no este archivo.
 */

// Colores de fondo del footer por nivel de percepción
const PERCEPTION_COLORS = {
  1: '#e05c00',   // naranja
  2: '#2d7a2d',   // verde
  3: '#1a4a8a',   // azul
}

// Colores de encabezado por tipo de carta
const TYPE_COLORS = {
  mercado1:  '#2a4a2a',
  mercado2:  '#2a4a2a',
  impulso:   '#2a4a4a',
  destino:   '#2a2a4a',
}

export default function GameCard({ card, onAccept, onReject }) {
  if (!card) return null

  const headerColor = TYPE_COLORS[card.type] || '#2a2a2a'
  const footerColor = card.perception ? PERCEPTION_COLORS[card.perception] : '#444'

  return (
    <div className="flex flex-col rounded-lg overflow-hidden w-full"
         style={{ background: '#2a3a4a', border: '1px solid #3a4a5a' }}>

      {/* Encabezado — título de la carta */}
      <div className="px-3 py-2 text-center font-body font-bold text-white text-xs leading-tight"
           style={{ background: headerColor, minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {card.title.toUpperCase()}
      </div>

      {/* Cuerpo — texto descriptivo */}
      <div className="flex-1 px-3 py-2 font-body text-xs text-gray-200 leading-relaxed overflow-y-auto"
           style={{ fontSize: '11px' }}>
        {card.body.split('\n').map((line, i) => (
          <p key={i} className={line.startsWith('¿') ? 'font-semibold mt-1' : 'mt-0.5'}>{line}</p>
        ))}
      </div>

      {/* Números — zona inferior según tipo */}
      {card.numbers && (
        <div className="px-3 py-2 font-mono text-xs"
             style={{ background: footerColor }}>

          {/* Inmobiliario */}
          {card.numbers.costo && (
            <div className="grid grid-cols-2 gap-x-2 text-white">
              <span className="font-bold">COSTO:</span>   <span className="text-right">${card.numbers.costo.toLocaleString()}</span>
              <span className="font-bold">INICIAL:</span> <span className="text-right">${card.numbers.inicial.toLocaleString()}</span>
              <span className="font-bold">HIP + R:</span> <span className="text-right">${card.numbers.hip_rem.toLocaleString()}</span>
              <span className="font-bold">INGRESO:</span> <span className="text-right">${card.numbers.ingreso.toLocaleString()}</span>
            </div>
          )}

          {/* Acciones */}
          {card.numbers.ticker && (
            <div className="text-white space-y-0.5">
              <div className="flex justify-between">
                <span className="font-bold">TICKER: {card.numbers.ticker}</span>
                <span className="font-bold">PRECIO: ${card.numbers.precio}</span>
              </div>
              <div>Sin rendimientos - sin dividendos</div>
              <div>Rango venta 2 años: {card.numbers.rango}</div>
            </div>
          )}

          {/* Impulso */}
          {card.numbers.pague && (
            <div className="text-white flex justify-between font-bold">
              <span>PAGUE:</span>
              <span>${card.numbers.pague.toLocaleString()}</span>
            </div>
          )}
        </div>
      )}

      {/* Reglas de destino */}
      {card.rules && (
        <div className="px-3 py-2 font-body text-xs text-gray-300 space-y-1"
             style={{ background: '#1a2a3a', fontSize: '10px' }}>
          <p><span className="font-bold text-green-400">Si acierta:</span> {card.rules.si_acierta}</p>
          <p><span className="font-bold text-red-400">Si falla:</span> {card.rules.si_falla}</p>
        </div>
      )}

      {/* Etiqueta inferior — categoría */}
      <div className="px-3 py-1.5 text-center font-mono text-xs font-bold text-white tracking-widest uppercase"
           style={{ background: '#1a2a3a' }}>
        {card.category || card.type}
      </div>

      {/* Botones de acción */}
      {(onAccept || onReject) && (
        <div className="flex gap-2 px-3 py-2" style={{ background: '#111' }}>
          {onReject && (
            <button onClick={onReject}
                    className="flex-1 py-1 text-xs font-body text-gray-400 border border-gray-600 rounded-sm hover:border-red-500 hover:text-red-400 transition-colors">
              Pasar
            </button>
          )}
          {onAccept && (
            <button onClick={onAccept}
                    className="flex-1 py-1 text-xs font-body font-semibold text-white rounded-sm transition-colors"
                    style={{ background: '#C41230' }}>
              Tomar
            </button>
          )}
        </div>
      )}
    </div>
  )
}