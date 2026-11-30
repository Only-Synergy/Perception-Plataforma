/*
 * index.js
 * Punto de entrada del servidor.
 * Configura Express con middlewares de seguridad (helmet, CORS, rate limiting),
 * levanta el servidor HTTP con Socket.io integrado, y registra las rutas de la API.
 */

import { createServer } from 'http'
import express from 'express'
import { Server } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import sessionRoutes from './routes/sessionRoutes.js'
import playerRoutes from './routes/playerRoutes.js'
import financialRoutes from './routes/financialRoutes.js'
import { registerSessionSocket } from './socket/sessionSocket.js'
import { registerGameSocket } from './socket/gameSocket.js'

dotenv.config()

process.on('uncaughtException', (err) => {
  console.error('Excepcion no capturada:', err)
  process.exit(1)
})

process.on('unhandledRejection', (err) => {
  console.error('Promesa rechazada sin capturar:', err)
  process.exit(1)
})

const app = express()
// Railway/Vercel ponen un proxy delante: confiar en el primer salto para que
// express-rate-limit use la IP real del cliente y no la del proxy.
app.set('trust proxy', 1)
const httpServer = createServer(app)
const PORT = process.env.PORT || 3001

const allowedOrigin = process.env.NODE_ENV === 'production'
  ? process.env.CLIENT_URL
  : 'http://localhost:5173'

// Sin CLIENT_URL en produccion, CORS (REST y Socket.io) queda roto en silencio
// (origin: undefined bloquea todo) — mejor fallar rapido con un mensaje claro.
if (process.env.NODE_ENV === 'production' && !allowedOrigin) {
  console.error('Falta la variable de entorno CLIENT_URL en produccion. Abortando arranque.')
  process.exit(1)
}

// Seguridad: headers HTTP (X-Frame-Options, X-Content-Type-Options, HSTS, etc.)
app.use(helmet())

// CORS para peticiones REST
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())

// Socket.io con su propia configuracion de CORS
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    credentials: true
  }
})

registerSessionSocket(io)
registerGameSocket(io)

// Adjuntar io a cada request para que los controladores puedan emitir eventos
app.use((req, res, next) => { req.io = io; next() })

// Rutas
app.use('/api/auth', authRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/players', playerRoutes)
app.use('/api/financial-statements', financialRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Perception API funcionando' })
})

// Middleware de error final — evita exponer el stack trace al cliente
app.use((err, req, res, next) => {
  console.error('Error no manejado en request:', err)
  res.status(500).json({ error: 'Error interno del servidor' })
})

httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
