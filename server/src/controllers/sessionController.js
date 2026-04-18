/*
 * sessionController.js
 * Maneja las operaciones CRUD sobre las sesiones de juego:
 *   - createSession: genera una nueva sesion con codigo unico de 6 caracteres
 *   - getSession: obtiene los datos de una sesion y la lista de jugadores
 *   - updateSession: actualiza ciclo/nivel economico de una sesion en espera
 *   - deleteSession: elimina una sesion que aun no ha iniciado
 *   - startSession: cambia el estado de waiting a active
 *   - getModeratorSessions: lista todas las sesiones del moderador autenticado
 * Solo los moderadores pueden crear, modificar, eliminar e iniciar sesiones.
 */

import pool from '../config/db.js'

// Generar codigo unico de 6 caracteres
const generateCode = async () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code, exists

  do {
    code = Array.from({ length: 6 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join('')

    const result = await pool.query(
      `SELECT id FROM game_sessions WHERE code = $1`, [code]
    )
    exists = result.rows.length > 0
  } while (exists)

  return code
}

// Crear sesion
export const createSession = async (req, res) => {
  try {
    const code = await generateCode()

    const result = await pool.query(
      `INSERT INTO game_sessions (code, moderator_id)
       VALUES ($1, $2)
       RETURNING *`,
      [code, req.user.id]
    )

    res.status(201).json({ session: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error creando la sesion' })
  }
}

// Obtener sesion con su lista de jugadores
export const getSession = async (req, res) => {
  const { code } = req.params

  try {
    const sessionResult = await pool.query(
      `SELECT * FROM game_sessions WHERE code = $1`,
      [code.toUpperCase()]
    )

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sesion no encontrada' })
    }

    const session = sessionResult.rows[0]

    const playersResult = await pool.query(
      `SELECT id, name, color, position, perception_level, joined_at
       FROM session_players WHERE session_id = $1
       ORDER BY joined_at ASC`,
      [session.id]
    )

    res.json({
      session,
      players: playersResult.rows,
      playerCount: playersResult.rows.length
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error obteniendo la sesion' })
  }
}

// Actualizar ciclo y/o nivel economico — solo en sesiones en espera
export const updateSession = async (req, res) => {
  const { code } = req.params
  const { economic_cycle, economic_level } = req.body

  const validCycles = ['positive', 'negative']
  const validLevels = ['high', 'rising', 'falling', 'low']

  if (economic_cycle && !validCycles.includes(economic_cycle)) {
    return res.status(400).json({ error: 'Ciclo economico invalido' })
  }
  if (economic_level && !validLevels.includes(economic_level)) {
    return res.status(400).json({ error: 'Nivel economico invalido' })
  }
  if (!economic_cycle && !economic_level) {
    return res.status(400).json({ error: 'Se requiere al menos un campo para actualizar' })
  }

  try {
    // Construir SET dinamico con solo los campos enviados
    const fields = []
    const values = []
    let idx = 1

    if (economic_cycle) { fields.push(`economic_cycle = $${idx++}`); values.push(economic_cycle) }
    if (economic_level) { fields.push(`economic_level = $${idx++}`); values.push(economic_level) }
    fields.push(`updated_at = NOW()`)

    values.push(code.toUpperCase(), req.user.id)

    const result = await pool.query(
      `UPDATE game_sessions
       SET ${fields.join(', ')}
       WHERE code = $${idx} AND moderator_id = $${idx + 1} AND status = 'waiting'
       RETURNING *`,
      values
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sesion no encontrada, sin permisos, o ya iniciada' })
    }

    res.json({ session: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error actualizando la sesion' })
  }
}

// Eliminar sesion — solo si esta en espera y pertenece al moderador
export const deleteSession = async (req, res) => {
  const { code } = req.params

  try {
    const result = await pool.query(
      `DELETE FROM game_sessions
       WHERE code = $1 AND moderator_id = $2 AND status = 'waiting'
       RETURNING id`,
      [code.toUpperCase(), req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sesion no encontrada, sin permisos, o ya iniciada' })
    }

    res.json({ message: 'Sesion eliminada correctamente' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error eliminando la sesion' })
  }
}

// Iniciar sesion (waiting -> active)
export const startSession = async (req, res) => {
  const { code } = req.params

  try {
    const result = await pool.query(
      `UPDATE game_sessions SET status = 'active', updated_at = NOW()
       WHERE code = $1 AND moderator_id = $2 AND status = 'waiting'
       RETURNING *`,
      [code.toUpperCase(), req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sesion no encontrada, sin permisos, o ya iniciada' })
    }

    res.json({ session: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error iniciando la sesion' })
  }
}

// Listar sesiones del moderador autenticado
export const getModeratorSessions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT gs.*, COUNT(sp.id) as player_count
       FROM game_sessions gs
       LEFT JOIN session_players sp ON gs.id = sp.session_id
       WHERE gs.moderator_id = $1
       GROUP BY gs.id
       ORDER BY gs.created_at DESC`,
      [req.user.id]
    )

    res.json({ sessions: result.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error obteniendo sesiones' })
  }
}
