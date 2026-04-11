/*
 * index.js
 * Punto de entrada del servidor.
 * Configura Express con los middlewares base (CORS, JSON),
 * registra todas las rutas de la API y arranca el servidor en el puerto definido.
 * El endpoint /api/health sirve para verificar que el servidor esta corriendo.
 */

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import sessionRoutes from './routes/sessionRoutes.js'


dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middlewares
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

// Rutas
app.use('/api/auth', authRoutes)
app.use('/api/sessions', sessionRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Perception API funcionando ✅' })
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})