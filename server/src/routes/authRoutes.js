/*
 * authRoutes.js
 * Define las rutas publicas de autenticacion.
 * Todas son accesibles sin token ya que son el punto de entrada a la plataforma.
 *   POST /api/auth/register  -> crea un nuevo moderador
 *   POST /api/auth/login     -> autentica un moderador existente
 *   POST /api/auth/join      -> une a un jugador a una sesion con codigo
 */

import { Router } from 'express'
import { register, login, joinAsPlayer } from '../controllers/authController.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/join', joinAsPlayer)

export default router