/*
 * financialRoutes.js
 * Rutas para el estado financiero por jugador.
 */

import { Router } from 'express'
import { verifyToken } from '../middleware/auth.js'
import { getStatement, updateField } from '../controllers/financialController.js'

const router = Router()

router.get('/:sessionPlayerId',   verifyToken, getStatement)
router.patch('/:sessionPlayerId', verifyToken, updateField)

export default router
