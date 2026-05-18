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

// Unirse como jugador autenticado a una sesion con codigo
// Requiere JWT de jugador registrado (verifyToken en la ruta)
export const joinAsPlayer = async (req, res) => {
  const { code } = req.body
  const playerId = req.user.id

  if (!code) {
    return res.status(400).json({ error: 'Codigo de sesion requerido' })
  }

  try {
    // Obtener username desde la DB — no confiar en el JWT que puede estar desactualizado
    const playerRow = await pool.query(
      'SELECT username FROM players WHERE id = $1', [playerId]
    )
    if (playerRow.rows.length === 0) {
      return res.status(401).json({ error: 'Jugador no encontrado' })
    }
    const playerUsername = playerRow.rows[0].username

    // Verificar que la sesion existe y no esta finalizada
    const sessionResult = await pool.query(
      `SELECT * FROM game_sessions WHERE code = $1 AND status != 'finished'`,
      [code.toUpperCase()]
    )

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sesion no encontrada o ya finalizada' })
    }

    const session = sessionResult.rows[0]

    // Si el jugador ya esta en la sesion, devolver su registro existente para reconexion
    const alreadyJoined = await pool.query(
      `SELECT id, session_id, name, color, position, perception_level, player_id, joined_at
       FROM session_players
       WHERE session_id = $1 AND player_id = $2`,
      [session.id, playerId]
    )
    if (alreadyJoined.rows.length > 0) {
      const existing = alreadyJoined.rows[0]
      const token = jwt.sign(
        {
          id: playerId,
          username: playerUsername,
          role: 'player',
          sessionPlayerId: existing.id,
          sessionId: session.id,
          color: existing.color
        },
        process.env.JWT_SECRET,
        { expiresIn: '12h' }
      )
      return res.json({ sessionPlayer: existing, session, token, reconnected: true })
    }

    // Asignar color disponible (max 4 jugadores por color)
    const colors = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
    let assignedColor = null

    for (const color of colors) {
      const count = await pool.query(
        `SELECT COUNT(*) FROM session_players WHERE session_id = $1 AND color = $2`,
        [session.id, color]
      )
      if (parseInt(count.rows[0].count) < 4) {
        assignedColor = color
        break
      }
    }

    if (!assignedColor) {
      return res.status(400).json({ error: 'La sesion esta completa (24 jugadores)' })
    }

    // Insertar jugador — ON CONFLICT evita duplicados si la constraint existe
    const playerResult = await pool.query(
      `INSERT INTO session_players (session_id, name, color, player_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (session_id, player_id) DO UPDATE
         SET name = EXCLUDED.name
       RETURNING *`,
      [session.id, playerUsername, assignedColor, playerId]
    )

    const sessionPlayer = playerResult.rows[0]

    // Crear estado financiero inicial
    await pool.query(
      `INSERT INTO financial_statements (session_player_id) VALUES ($1)`,
      [sessionPlayer.id]
    )

    // Token de sesion con color asignado para uso en el lobby y el juego
    const token = jwt.sign(
      {
        id: playerId,
        username: playerUsername,
        role: 'player',
        sessionPlayerId: sessionPlayer.id,
        sessionId: session.id,
        color: assignedColor
      },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    )

    res.status(201).json({ sessionPlayer, session, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}