/*
 * cards.js
 * Datos de las cartas del juego Perception.
 * Tipos: mercado1 | mercado2 | impulso | destino
 * Subtipos: oferta | demanda | concepto | null
 * Categorias: inmobiliario | acciones | null
 * perception: 1 | 2 | 3 | null (null = aplica a todos los niveles)
 *
 * Para agregar cartas nuevas: copiar un objeto de la misma estructura y definir sus valores.
 * No modificar la estructura del objeto — GameCards.jsx la consume directamente.
 */

export const CARDS = [

  // ── MERCADO 1 — Nivel 1 ─────────────────────────────────────────────────
  {
    id: 'mercado1_p1_casa_residencial',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 1,
    title: 'Casa residencial 3 habitaciones',
    body: 'Oportunidad de adquisición en sector residencial consolidado. Ideal para iniciar en inversión inmobiliaria con bajo riesgo.',
    numbers: { costo: 120000, inicial: 36000, hip_rem: 84000, ingreso: 800 },
  },
  {
    id: 'mercado1_p1_acciones_banco',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'acciones',
    perception: 1,
    title: 'Acciones Banco Nacional',
    body: 'Empresa financiera sólida con trayectoria de más de 50 años en el mercado. Pago de dividendos anuales constantes.',
    // cantidad y dividendo_por_accion son valores de prueba — se reemplazan cuando entren las cartas oficiales.
    // costo_total (activos) y dividendo total (dividend_income) se calculan como cantidad * precio / cantidad * dividendo_por_accion.
    numbers: { ticker: 'BNAL', precio: 10, cantidad: 50, rango: '$ 8 - $ 25', dividendos: true, dividendo_por_accion: 0.5 },
  },
  {
    id: 'mercado1_p1_apartamento',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 1,
    title: 'Apartamento en conjunto cerrado',
    body: 'Unidad en conjunto residencial con portería 24h. Zona en crecimiento con alta demanda de arrendatarios jóvenes.',
    numbers: { costo: 95000, inicial: 28500, hip_rem: 66500, ingreso: 600 },
  },

  // ── MERCADO 1 — Nivel 2 ─────────────────────────────────────────────────
  {
    id: 'mercado1_p2_edificio50',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 2,
    title: 'Edificio 50 apartamentos con 5 locales comerciales',
    body: 'Fondo de inversión inmobiliario internacional busca socio estratégico para proyecto de gran escala en zona premium.',
    numbers: { costo: 5770000, inicial: 1710000, hip_rem: 4060000, ingreso: 6000 },
  },
  {
    id: 'mercado1_p2_oilcorp',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'acciones',
    perception: 2,
    title: 'Acciones empresa de petróleo Oil Corp',
    body: '¡Guerra comercial en puerta! Sector energético bajo presión. Posible rebote si se firman acuerdos internacionales.',
    numbers: { ticker: 'OILC', precio: 5, cantidad: 20, rango: '$ 0 - $ 50', dividendos: false },
  },

  // ── MERCADO 1 — Nivel 3 ─────────────────────────────────────────────────
  {
    id: 'mercado1_p3_torre_oficinas',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 3,
    title: 'Torre de oficinas clase A — 15 pisos',
    body: 'Desarrollo premium en zona financiera. Prearrendamiento del 80% con empresas Fortune 500. Rentabilidad proyectada excepcional.',
    numbers: { costo: 25000000, inicial: 7500000, hip_rem: 17500000, ingreso: 85000 },
  },
  {
    id: 'mercado1_p3_acciones_tech',
    type: 'mercado1',
    subtype: 'oferta',
    category: 'acciones',
    perception: 3,
    title: 'Acciones NovaTech — empresa de inteligencia artificial',
    body: 'Startup tecnológica en fase de expansión global. Contrato millonario con gobierno federal recién firmado.',
    numbers: { ticker: 'NVTK', precio: 120, cantidad: 5, rango: '$ 80 - $ 500', dividendos: false },
  },

  // ── MERCADO 2 — Nivel 1 ─────────────────────────────────────────────────
  {
    id: 'mercado2_p1_local_comercial',
    type: 'mercado2',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 1,
    title: 'Local comercial en centro comercial',
    body: 'Local en primer piso con alto flujo de personas. Contrato vigente con arrendatario de cadena de comidas.',
    numbers: { costo: 250000, inicial: 75000, hip_rem: 175000, ingreso: 2000 },
  },
  {
    id: 'mercado2_p1_bodega',
    type: 'mercado2',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 1,
    title: 'Bodega industrial sector norte',
    body: 'Bodega en zona industrial con acceso a vía principal. Arrendatario con contrato a 3 años firmado.',
    numbers: { costo: 180000, inicial: 54000, hip_rem: 126000, ingreso: 1400 },
  },

  // ── MERCADO 2 — Nivel 2 ─────────────────────────────────────────────────
  {
    id: 'mercado2_p2_hotel_boutique',
    type: 'mercado2',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 2,
    title: 'Hotel boutique 20 habitaciones',
    body: 'Propiedad en zona turística consolidada. Operación cedida a cadena hotelera internacional con contrato a 10 años.',
    numbers: { costo: 1800000, inicial: 540000, hip_rem: 1260000, ingreso: 15000 },
  },

  // ── MERCADO 2 — Nivel 3 ─────────────────────────────────────────────────
  {
    id: 'mercado2_p3_parque_industrial',
    type: 'mercado2',
    subtype: 'oferta',
    category: 'inmobiliario',
    perception: 3,
    title: 'Parque industrial logístico',
    body: 'Complejo de bodegas con 12 inquilinos ancla. Ubicación estratégica junto a zona franca. Flujo de caja garantizado.',
    numbers: { costo: 18000000, inicial: 5400000, hip_rem: 12600000, ingreso: 62000 },
  },

  // ── IMPULSOS ─────────────────────────────────────────────────────────────
  {
    id: 'impulso_matrimonio',
    type: 'impulso',
    subtype: null,
    category: null,
    perception: null,
    title: 'Aniversario de matrimonio',
    body: 'Usted ha comprado un reloj de lujo para su pareja como regalo de aniversario.',
    numbers: { pague: 3000 },
  },
  {
    id: 'impulso_vacaciones',
    type: 'impulso',
    subtype: null,
    category: null,
    perception: null,
    title: 'Vacaciones soñadas',
    body: 'Usted reservó un viaje de lujo a Europa para toda la familia. Los sueños cuestan.',
    numbers: { pague: 8000 },
  },
  {
    id: 'impulso_auto',
    type: 'impulso',
    subtype: null,
    category: null,
    perception: null,
    title: 'Auto nuevo de alta gama',
    body: 'No pudo resistir el descuento en el concesionario. Un auto nuevo merece estrenarse.',
    numbers: { pague: 35000 },
  },
  {
    id: 'impulso_renovacion',
    type: 'impulso',
    subtype: null,
    category: null,
    perception: null,
    title: 'Renovación del hogar',
    body: 'La cocina y los baños ya no dan más. Una remodelación completa era necesaria... y cara.',
    numbers: { pague: 12000 },
  },

  // ── DESTINO ───────────────────────────────────────────────────────────────
  {
    id: 'destino_enfoque_financiero',
    type: 'destino',
    subtype: 'concepto',
    category: null,
    perception: null,
    title: 'Conceptos que cambian vidas',
    body: 'ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\nLa capacidad de ver oportunidades donde otros ven riesgo, y gestionar el dinero para que trabaje por ti.',
    numbers: null,
    rules: {
      si_acierta: 'Toma 2 cartas de Mercado a elección.',
      si_falla: 'No puede tomar cartas en su próximo turno.',
    },
  },
  {
    id: 'destino_libertad_financiera',
    type: 'destino',
    subtype: 'concepto',
    category: null,
    perception: null,
    title: 'El camino a la libertad',
    body: 'LIBERTAD FINANCIERA\n¿Cuándo se logra?\nCuando tus ingresos pasivos superan tus gastos totales. Desde ese momento, el dinero trabaja para ti.',
    numbers: null,
    rules: {
      si_acierta: 'Avanza 3 posiciones en el tablero.',
      si_falla: 'Paga $ 2.000 al banco.',
    },
  },
  {
    id: 'destino_activo_pasivo',
    type: 'destino',
    subtype: 'concepto',
    category: null,
    perception: null,
    title: 'Activos vs Pasivos',
    body: 'ACTIVO Y PASIVO\n¿Cuál es la diferencia?\nUn activo pone dinero en tu bolsillo cada mes. Un pasivo te saca dinero del bolsillo. Tu casa propia es un pasivo.',
    numbers: null,
    rules: {
      si_acierta: 'Intercambia una carta con otro jugador.',
      si_falla: 'Paga $ 1.000 de "gastos de educación".',
    },
  },
]

// Cuota que paga el jugador que reclama una carta cedida
export const CLAIM_FEE = 1000

// Mapeo de nombre de casilla del tablero → tipo de carta
const CASILLA_TYPE_MAP = {
  'Mercado 1': 'mercado1',
  'Mercado 2': 'mercado2',
  'Impulsos':  'impulso',
  'Destino':   'destino',
}

// Retorna una carta determinista para que todos los clientes vean la misma.
// casillaType: nombre de casilla del tablero (ej. 'Mercado 1')
// perception: 1 | 2 | 3
// seed: resultado del dado (1-6) — garantiza la misma carta en todos los clientes
export function pickCard(casillaType, perception, seed = 0) {
  const type = CASILLA_TYPE_MAP[casillaType]
  if (!type) return null

  const pool = CARDS.filter(c =>
    c.type === type && (c.perception === null || c.perception === perception)
  )
  if (pool.length === 0) return null
  return pool[seed % pool.length]
}

// Casillas que activan una carta
export const CARD_CASILLAS = new Set(Object.keys(CASILLA_TYPE_MAP))
