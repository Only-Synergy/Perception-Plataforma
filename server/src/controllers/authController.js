/*
 * authController.js
 * Maneja las tres operaciones de acceso a la plataforma:
 *   - register: crea un nuevo usuario con rol moderador
 *   - login: autentica un moderador y devuelve un token JWT
 *   - joinAsPlayer: permite a un jugador unirse a una sesion activa usando un codigo
 * Las contrasenas se almacenan encriptadas con bcrypt, nunca en texto plano.
 * Los tokens JWT tienen validez de 7 dias para moderadores y 12 horas para jugadores.
 */

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
    
// Registro de moderador
export const register = async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' })
  }

  try {
    // Verificar si ya existe
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1', [email]
    )
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'El correo ya está registrado' })
    }

    // Encriptar contraseña
    const password_hash = await bcrypt.hash(password, 10)

    // Crear usuario
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'moderator')
       RETURNING id, name, email, role`,
      [name, email, password_hash]
    )

    const user = result.rows[0]
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({ user, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Login de moderador
export const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Correo y contraseña requeridos' })
  }

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    const user = result.rows[0]
    const validPassword = await bcrypt.compare(password, user.password_hash)

    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Unirse como jugador con código de sesión
export const joinAsPlayer = async (req, res) => {
  const { code, name } = req.body

  if (!code || !name) {
    return res.status(400).json({ error: 'Código y nombre requeridos' })
  }

  try {
    // Verificar que la sesión existe y está en espera
    const sessionResult = await pool.query(
      `SELECT * FROM game_sessions WHERE code = $1 AND status = 'waiting'`,
      [code.toUpperCase()]
    )

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada o ya iniciada' })
    }

    const session = sessionResult.rows[0]

    // Verificar cuántos jugadores hay por color y asignar
    const colors = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
    let assignedColor = null

    for (const color of colors) {
      const count = await pool.query(
        `SELECT COUNT(*) FROM session_players
         WHERE session_id = $1 AND color = $2`,
        [session.id, color]
      )
      if (parseInt(count.rows[0].count) < 4) {
        assignedColor = color
        break
      }
    }

    if (!assignedColor) {
      return res.status(400).json({ error: 'La sesión está completa (24 jugadores)' })
    }

    // Crear jugador
    const playerResult = await pool.query(
      `INSERT INTO session_players (session_id, name, color)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [session.id, name, assignedColor]
    )

    const player = playerResult.rows[0]

    // Crear estado financiero inicial
    await pool.query(
      `INSERT INTO financial_statements (session_player_id) VALUES ($1)`,
      [player.id]
    )

    // Token temporal para el jugador
    const token = jwt.sign(
      { id: player.id, name: player.name, role: 'player', sessionId: session.id, color: assignedColor },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    )

    res.status(201).json({ player, session, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}