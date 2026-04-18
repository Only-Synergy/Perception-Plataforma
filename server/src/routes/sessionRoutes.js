/*
 * sessionRoutes.js
 * Define las rutas para la gestion CRUD de sesiones de juego.
 * Todas las rutas de escritura requieren rol moderador.
 *   POST   /api/sessions              -> crear sesion
 *   GET    /api/sessions/my-sessions  -> listar sesiones del moderador
 *   GET    /api/sessions/:code        -> obtener datos de una sesion
 *   PATCH  /api/sessions/:code        -> actualizar ciclo/nivel economico (solo waiting)
 *   DELETE /api/sessions/:code        -> eliminar sesion (solo waiting)
 *   PATCH  /api/sessions/:code/start  -> iniciar sesion (waiting -> active)
 */

import { Router } from 'express'
import {
  createSession,
  getSession,
  updateSession,
  deleteSession,
  startSession,
  getModeratorSessions
} from '../controllers/sessionController.js'
import { verifyToken, verifyModerator } from '../middleware/auth.js'

const router = Router()

router.post('/',                  verifyModerator, createSession)
router.get('/my-sessions',        verifyModerator, getModeratorSessions)
router.get('/:code',              verifyToken,     getSession)
router.patch('/:code',            verifyModerator, updateSession)
router.delete('/:code',           verifyModerator, deleteSession)
router.patch('/:code/start',      verifyModerator, startSession)

export default router
