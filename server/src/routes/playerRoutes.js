/*
 * playerRoutes.js
 * Rutas de gestion de cuentas de jugadores.
 *   POST /api/players/register  — crear cuenta de jugador
 *   POST /api/players/login     — autenticar jugador, retorna JWT
 *   GET  /api/players/me        — perfil e historial del jugador autenticado
 * Rate limiting en register y login para proteger contra fuerza bruta.
 */

import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { register, login, getHistory } from '../controllers/playerController.js'
import { verifyToken } from '../middleware/auth.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos. Intenta de nuevo en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
})

router.post('/register', authLimiter, register)
router.post('/login',    authLimiter, login)
router.get('/me',        verifyToken, getHistory)

export default router
