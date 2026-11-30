/*
 * financialController.js
 * GET y PATCH del estado financiero de un jugador por su session_player_id.
 * PATCH acepta { field, value } y actualiza un campo especifico.
 * Columnas basicas ya existen en la DB; columnas nuevas necesitan ALTER TABLE previo.
 */

import pool from '../config/db.js'

const ALLOWED_FIELDS = new Set([
  'real_estate_income', 'business_income', 'professional_income', 'dividend_income',
  'salary_tax', 'rent', 'food', 'transport', 'clothing',
  'mortgage', 'credit_cards', 'car_payment', 'personal_loan',
  'nombre', 'profesion',
  'salario', 'hijos', 'costo_por_hijo',
  'recreacion_familiar', 'recreacion_personal', 'caprichos',
  'activos_capital', 'activos_renta',
  'pasivos_buena', 'pasivos_mala',
  'emprendimientos', 'servicios_profesionales',
  'bienes_raices', 'negocios_percepcion_1',
  'flujo_caja', 'gastos_recurrentes',
])
// prestamo_estudiantil, prestamos_bancarios_activos, deudas_terceros_activos y
// autoempleo_emp1/emp2/sp1/sp2 dejaron de ser campos editables — ahora se
// calculan en el cliente a partir de pasivos_buena/pasivos_mala y de
// emprendimientos/servicios_profesionales (ver FinancialStatement.jsx).

// Verifica que el usuario autenticado tenga permiso sobre este session_player_id:
// un jugador solo sobre el suyo, un moderador solo sobre jugadores de sus propias sesiones.
const canAccess = async (user, sessionPlayerId) => {
  if (user.role === 'player') {
    return user.sessionPlayerId === sessionPlayerId
  }
  if (user.role === 'moderator' || user.role === 'admin') {
    const result = await pool.query(
      `SELECT sp.id FROM session_players sp
       JOIN game_sessions gs ON gs.id = sp.session_id
       WHERE sp.id = $1 AND gs.moderator_id = $2`,
      [sessionPlayerId, user.id]
    )
    return result.rows.length > 0
  }
  return false
}

export const getStatement = async (req, res) => {
  const { sessionPlayerId } = req.params
  try {
    if (!(await canAccess(req.user, sessionPlayerId))) {
      return res.status(403).json({ error: 'Sin permisos sobre este estado financiero' })
    }

    const result = await pool.query(
      `SELECT * FROM financial_statements WHERE session_player_id = $1`,
      [sessionPlayerId]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Estado financiero no encontrado' })
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error('Error en getStatement:', err)
    res.status(500).json({ error: 'Error al obtener el estado financiero' })
  }
}

export const updateField = async (req, res) => {
  const { sessionPlayerId } = req.params
  const { field, value } = req.body

  if (!field || !ALLOWED_FIELDS.has(field)) {
    return res.status(400).json({ error: 'Campo no permitido' })
  }

  try {
    if (!(await canAccess(req.user, sessionPlayerId))) {
      return res.status(403).json({ error: 'Sin permisos sobre este estado financiero' })
    }

    // Columnas jsonb reciben objetos/arrays — hay que serializarlos antes de la query,
    // igual que patchFS en gameSocket.js, o pg los guarda mal (array literal de Postgres).
    const storedValue = typeof value === 'object' ? JSON.stringify(value) : value

    await pool.query(
      `UPDATE financial_statements SET "${field}" = $1
       WHERE session_player_id = $2`,
      [storedValue, sessionPlayerId]
    )
    res.json({ ok: true })

    // Notificar a la ventana de estado financiero si está abierta
    if (req.io) {
      req.io.to(`player:${sessionPlayerId}`).emit('financial:update', { field, value })
    }
  } catch (err) {
    if (err.code === '42703') {
      return res.status(422).json({ error: `Columna '${field}' no existe aun en la base de datos` })
    }
    console.error('Error en updateField:', err)
    res.status(500).json({ error: 'Error al actualizar el campo' })
  }
}
