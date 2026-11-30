/*
 * authController.js
 * Maneja las tres operaciones de acceso a la plataforma:
 *   - register: crea un nuevo usuario con rol moderador (exige adminCode = ADMIN_CODE del env)
 *   - login: autentica un moderador y devuelve un token JWT
 *   - joinAsPlayer: permite a un jugador unirse a una sesion activa usando un codigo
 *     (color asignado por round-robin: el de menos jugadores, max 4 por color)
 * Las contrasenas se almacenan encriptadas con bcrypt, nunca en texto plano.
 * Los tokens JWT tienen validez de 7 dias para moderadores y 12 horas para jugadores.
 */

import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
import { PASSWORD_RULE, PASSWORD_RULE_MSG } from './playerController.js'

// Compara el codigo recibido con ADMIN_CODE en tiempo constante.
// timingSafeEqual exige buffers del mismo largo: si difieren se compara el
// esperado consigo mismo (para no filtrar el largo por tiempo) y se rechaza.
function isValidAdminCode(received, expected) {
  const a = Buffer.from(String(received ?? ''))
  const b = Buffer.from(expected)
  if (a.length !== b.length) {
    crypto.timingSafeEqual(b, b)
    return false
  }
  return crypto.timingSafeEqual(a, b)
}

// Registro de moderador — protegido por ADMIN_CODE (env). Sin ADMIN_CODE
// definido el registro queda deshabilitado.
export const register = async (req, res) => {
  const { name, email, password, adminCode } = req.body

  const expectedCode = process.env.ADMIN_CODE
  if (!expectedCode) {
    return res.status(403).json({ error: 'Registro de moderadores deshabilitado' })
  }
  if (!isValidAdminCode(adminCode, expectedCode)) {
    return res.status(403).json({ error: 'Codigo de administrador invalido' })
  }

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' })
  }

  if (!PASSWORD_RULE.test(password)) {
    return res.status(400).json({ error: PASSWORD_RULE_MSG })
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

    // Asignar color por round-robin: el color con menos jugadores (max 4 por
    // color), desempatando por el orden fijo de colores. Asi los primeros 6
    // jugadores reciben colores distintos y del 7 en adelante se comparten.
    const colors = ['yellow', 'blue', 'red', 'green', 'purple', 'gray']
    const countsResult = await pool.query(
      `SELECT color, COUNT(*)::int AS count FROM session_players
       WHERE session_id = $1 GROUP BY color`,
      [session.id]
    )
    const counts = Object.fromEntries(countsResult.rows.map(r => [r.color, r.count]))
    let assignedColor = null
    let minCount = 4
    for (const color of colors) {
      const count = counts[color] || 0
      if (count < minCount) {
        assignedColor = color
        minCount = count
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