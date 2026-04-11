/*
 * auth.js
 * Middleware de autenticacion basado en JWT.
 * Contiene dos funciones:
 *   - verifyToken: valida que el request tenga un token valido
 *   - verifyModerator: extiende verifyToken y ademas verifica que el usuario sea moderador o admin
 * Se usa en las rutas que requieren autenticacion antes de ejecutar el controlador.
 */

import jwt from 'jsonwebtoken'

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido o expirado' })
  }
}

export const verifyModerator = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'moderator' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Acceso solo para moderadores' })
    }
    next()
  })
}