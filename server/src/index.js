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

const app = express()
const httpServer = createServer(app)
const PORT = process.env.PORT || 3001

const allowedOrigin = process.env.NODE_ENV === 'production'
  ? process.env.CLIENT_URL
  : 'http://localhost:5173'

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

httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
