/*
 * sessionController.js
 * Maneja las operaciones sobre las sesiones de juego:
 *   - createSession: genera una nueva sesion con codigo unico de 6 caracteres
 *   - getSession: obtiene los datos de una sesion y la lista de jugadores en ella
 *   - startSession: cambia el estado de la sesion de 'waiting' a 'active'
 *   - getModeratorSessions: lista todas las sesiones creadas por el moderador autenticado
 * Solo los moderadores pueden crear e iniciar sesiones.
 */

import pool from '../config/db.js'

// Generar código único de 6 caracteres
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

// Crear sesión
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
    res.status(500).json({ error: 'Error creando la sesión' })
  }
}

// Obtener sesión con sus jugadores
export const getSession = async (req, res) => {
  const { code } = req.params

  try {
    const sessionResult = await pool.query(
      `SELECT * FROM game_sessions WHERE code = $1`,
      [code.toUpperCase()]
    )

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada' })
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
    res.status(500).json({ error: 'Error obteniendo la sesión' })
  }
}

// Iniciar sesión (cambiar status a 'active')
export const startSession = async (req, res) => {
  const { code } = req.params

  try {
    const result = await pool.query(
      `UPDATE game_sessions SET status = 'active', updated_at = NOW()
       WHERE code = $1 AND moderator_id = $2
       RETURNING *`,
      [code.toUpperCase(), req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada o sin permisos' })
    }

    res.json({ session: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error iniciando la sesión' })
  }
}

// Obtener sesiones del moderador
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