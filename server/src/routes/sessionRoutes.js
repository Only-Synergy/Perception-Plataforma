/*
 * sessionRoutes.js
 * Define las rutas para la gestion de sesiones de juego.
 * Algunas rutas requieren solo estar autenticado (verifyToken)
 * y otras requieren ademas ser moderador (verifyModerator).
 *   POST   /api/sessions              -> crea una nueva sesion (moderador)
 *   GET    /api/sessions/my-sessions  -> lista sesiones del moderador autenticado
 *   GET    /api/sessions/:code        -> obtiene datos de una sesion por codigo
 *   PATCH  /api/sessions/:code/start  -> inicia una sesion en estado waiting (moderador)
 */

import { Router } from 'express'
import { createSession, getSession, startSession, getModeratorSessions } from '../controllers/sessionController.js'
import { verifyToken, verifyModerator } from '../middleware/auth.js'

const router = Router()

router.post('/', verifyModerator, createSession)
router.get('/my-sessions', verifyModerator, getModeratorSessions)
router.get('/:code', verifyToken, getSession)
router.patch('/:code/start', verifyModerator, startSession)

export default router