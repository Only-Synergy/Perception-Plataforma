# Perception Platform — Only Synergy

## Descripción del proyecto
Plataforma web multijugador en tiempo real para la herramienta de simulación
financiera Perception de la Fundación Only Synergy. Reemplaza el flujo manual
actual que corría en PowerPoint vía Zoom con movimientos manuales.

## Stack tecnológico
- Frontend: React + Vite + Tailwind CSS + React Router
- Backend: Node.js + Express + Socket.io
- Base de datos: PostgreSQL en Supabase
- Autenticación: JWT con roles (moderator, player)
- Despliegue planeado: Railway (backend) + Vercel (frontend)

## Estructura del proyecto
perception-platform/
├── client/          # React + Vite (frontend, puerto 5173)
│   └── src/
│       ├── pages/        # Home, Login, ComoFunciona, Percepcion, Contacto
│       ├── components/   # layout/ y ui/ — Navbar, Hero, secciones
│       ├── context/      # AuthContext.jsx — estado global de autenticación
│       └── services/     # api.js — capa centralizada de llamadas al backend
└── server/          # Node.js + Express (backend, puerto 3001)
    └── src/
        ├── config/       # db.js — pool de conexión a PostgreSQL
        ├── controllers/  # authController.js, sessionController.js
        ├── middleware/   # auth.js — verificación JWT y control de roles
        └── routes/       # authRoutes.js, sessionRoutes.js

## Base de datos — PostgreSQL en Supabase
Tablas implementadas:
- users: moderadores con contraseña encriptada en bcrypt
- game_sessions: sesiones con código único de 6 caracteres y estado (waiting/active/finished)
- session_players: jugadores por sesión, color asignado automáticamente (6 colores, max 4 por color)
- financial_statements: estado financiero individual por jugador

## API REST implementada
POST   /api/auth/register          — registro de moderador
POST   /api/auth/login             — login, retorna JWT (7 días)
POST   /api/auth/join              — jugador se une con código, retorna JWT (12 horas)
POST   /api/sessions               — crear sesión (requiere rol moderator)
GET    /api/sessions/my-sessions   — sesiones del moderador autenticado
GET    /api/sessions/:code         — datos de sesión con lista de jugadores
PATCH  /api/sessions/:code/start   — cambiar estado de waiting a active

## Estado actual del desarrollo
Actividades completadas (1-7):
- Análisis de requerimientos y definición de arquitectura
- Configuración del entorno y repositorio en GitHub (organización Only Synergy)
- Diseño e implementación de todas las páginas del frontend informativo
- Implementación del backend con Express, rutas y controladores
- Diseño del esquema de base de datos y configuración en Supabase
- Sistema de autenticación JWT completo para moderadores y jugadores
- Integración frontend-backend con capa de servicios y AuthContext

En proceso (Actividad 8):
- Integración de Socket.io para comunicación en tiempo real
- Desarrollo del Lobby de sesiones

Siguiente paso inmediato:
- Agregar Socket.io al servidor en src/index.js
- Crear src/socket/sessionSocket.js con la lógica de rooms
- Crear client/src/hooks/useSocket.js para el cliente
- Construir client/src/pages/Lobby.jsx

## Convenciones de código
- Comentario de cabecera en cada archivo explicando su propósito
- Comentarios inline en lógica no obvia
- Sin emojis en el código
- Lógica simple y directa, sin sobre-ingeniería
- Mensajes al usuario y comentarios en español
- Nombres de variables y funciones en inglés (camelCase)
- Módulos ES (import/export), no CommonJS (require)

## Mecánica del juego — contexto de negocio
Tablero:
- Circular con 4 anillos y casillas: Mercado 1, Mercado 2, Recarga, Salto, Impulsos, Destino
- 6 fichas de colores: yellow, blue, red, green, purple, gray
- Máximo 24 jugadores por sesión (4 por color)

Niveles de percepción:
- Nivel 1: oportunidades básicas
- Nivel 2: inversiones intermedias
- Nivel 3: oportunidades avanzadas de alto impacto

Ciclos económicos:
- Positivo (Alto / En Alza): las recargas suman al flujo de efectivo
- Negativo (A la Baja / Bajo): las recargas restan al flujo de efectivo

Objetivo del juego:
- Lograr que Ingresos de Renta > Gastos Totales = Libertad Financiera
- Al alcanzar la Libertad Financiera se multiplica el número de dados

Estado financiero por jugador:
- Ingresos: bienes raíces, emprendimientos, servicios profesionales, dividendos
- Gastos manutención: impuestos, arriendo, alimentación, transporte, vestuario
- Gastos emocionales: hipoteca, tarjetas de crédito, préstamos, caprichos
- Flujo de efectivo = Total ingresos de renta - Total gastos

## Variables de entorno requeridas
Server (.env):
  PORT=3001
  DATABASE_URL=postgresql://...supabase...
  JWT_SECRET=...
  NODE_ENV=development

Client (.env):
  VITE_API_URL=http://localhost:3001/api