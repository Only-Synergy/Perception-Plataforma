/*
 * financialController.js
 * GET y PATCH del estado financiero de un jugador por su session_player_id.
 * PATCH acepta { field, value } y actualiza un campo especifico.
 * Columnas basicas ya existen en la DB; columnas nuevas necesitan ALTER TABLE previo.
 */

import pool from '../config/db.js'

const ALLOWED_FIELDS = new Set([
  // Existentes en DB
  'real_estate_income', 'business_income', 'professional_income', 'dividend_income',
  'salary_tax', 'rent', 'food', 'transport', 'clothing',
  'mortgage', 'credit_cards', 'car_payment', 'personal_loan', 'savings',
  // Nuevos (requieren ALTER TABLE en Supabase)
  'nombre', 'profesion',
  'salario', 'autoempleo_emp1', 'autoempleo_emp2', 'autoempleo_sp1', 'autoempleo_sp2',
  'prestamo_estudiantil', 'hijos', 'costo_por_hijo',
  'recreacion_familiar', 'recreacion_personal', 'caprichos',
  'prestamos_bancarios_activos', 'deudas_terceros_activos',
  'activos_capital', 'activos_renta',
  'pasivos_buena', 'pasivos_mala',
  'flujo_caja',
])

export const getStatement = async (req, res) => {
  const { sessionPlayerId } = req.params
  try {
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
    await pool.query(
      `UPDATE financial_statements SET "${field}" = $1
       WHERE session_player_id = $2`,
      [value, sessionPlayerId]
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
