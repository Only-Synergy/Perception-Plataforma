/*
 * playerController.js
 * Gestiona el ciclo de vida de las cuentas de jugadores registrados:
 *   - register: crea una cuenta con usuario y contrasena
 *   - login: autentica al jugador y retorna un JWT de 12 horas
 *   - getHistory: retorna el perfil del jugador y su historial de sesiones jugadas
 * Los jugadores son distintos a los moderadores — tienen su propia tabla 'players'.
 */

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

// Contrasena: minimo 6 caracteres con al menos 1 mayuscula, 1 numero y 1 simbolo
// (cualquier caracter que no sea letra ni numero). Mismo criterio en
// authController.js (moderadores) y PlayerRegister.jsx (validacion en cliente).
export const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/
export const PASSWORD_RULE_MSG = 'La contrasena debe tener al menos 6 caracteres, 1 mayuscula, 1 numero y 1 simbolo'

// Registro de jugador
export const register = async (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contrasena requeridos' })
  }

  if (username.length < 3 || username.length > 50) {
    return res.status(400).json({ error: 'El usuario debe tener entre 3 y 50 caracteres' })
  }

  if (!PASSWORD_RULE.test(password)) {
    return res.status(400).json({ error: PASSWORD_RULE_MSG })
  }

  try {
    const existing = await pool.query(
      'SELECT id FROM players WHERE username = $1', [username]
    )
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Ese nombre de usuario ya esta en uso' })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO players (username, password_hash)
       VALUES ($1, $2)
       RETURNING id, username, created_at`,
      [username, password_hash]
    )

    const player = result.rows[0]
    const token = jwt.sign(
      { id: player.id, username: player.username, role: 'player' },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    )

    res.status(201).json({ player, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Login de jugador
export const login = async (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contrasena requeridos' })
  }

  try {
    const result = await pool.query(
      'SELECT * FROM players WHERE username = $1', [username]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales invalidas' })
    }

    const player = result.rows[0]
    const valid = await bcrypt.compare(password, player.password_hash)

    if (!valid) {
      return res.status(401).json({ error: 'Credenciales invalidas' })
    }

    const token = jwt.sign(
      { id: player.id, username: player.username, role: 'player' },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    )

    res.json({
      player: { id: player.id, username: player.username, created_at: player.created_at },
      token
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Historial de partidas del jugador autenticado
export const getHistory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         gs.code,
         gs.status,
         gs.created_at AS session_date,
         sp.color,
         sp.position,
         sp.perception_level
       FROM session_players sp
       JOIN game_sessions gs ON sp.session_id = gs.id
       WHERE sp.player_id = $1
       ORDER BY gs.created_at DESC`,
      [req.user.id]
    )

    const playerResult = await pool.query(
      'SELECT id, username, created_at FROM players WHERE id = $1',
      [req.user.id]
    )

    res.json({
      player: playerResult.rows[0],
      history: result.rows
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error obteniendo historial' })
  }
}
