/*
 * authRoutes.js
 * Define las rutas publicas de autenticacion.
 * Rate limiting aplicado para proteger contra ataques de fuerza bruta:
 *   - /login: max 10 intentos por IP en una ventana de 15 minutos
 *   - /join:  max 15 intentos por IP en una ventana de 5 minutos
 *   - /register: max 5 intentos por IP en una ventana de 15 minutos (exige adminCode)
 */

import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { register, login, joinAsPlayer } from '../controllers/authController.js'
import { verifyToken } from '../middleware/auth.js'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos. Intenta de nuevo en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
})

// Registro de moderador: protegido por ADMIN_CODE, limite estricto contra fuerza bruta del codigo
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Demasiados intentos de registro. Intenta de nuevo en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
})

const joinLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  message: { error: 'Demasiados intentos de unirse. Espera 5 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
})

router.post('/register', registerLimiter, register)
router.post('/login', loginLimiter, login)
router.post('/join', joinLimiter, verifyToken, joinAsPlayer)

export default router
