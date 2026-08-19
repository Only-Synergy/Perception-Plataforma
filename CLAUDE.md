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
│       ├── pages/        # Home, Login, ComoFunciona, Percepcion, Contacto,
│       │                 # Moderator, Player, PlayerRegister, Lobby, Game,
│       │                 # FinancialStatement (ventana standalone)
│       ├── components/   # layout/ y ui/ — Navbar, Hero, secciones
│       │                 # game/ — GameBoard, FinancialPanel, TurnPanel, GameCards
│       ├── assets/        # board.png — imagen oficial del tablero (overlay sobre GameBoard.jsx)
│       ├── context/      # AuthContext.jsx — estado global de autenticación
│       ├── hooks/        # useSocket.js — conexión Socket.io con JWT en handshake
│       └── services/     # api.js — capa centralizada de llamadas al backend
└── server/          # Node.js + Express + Socket.io (backend, puerto 3001)
    └── src/
        ├── config/       # db.js — pool de conexión a PostgreSQL
        ├── controllers/  # authController.js, sessionController.js, playerController.js,
        │                 # financialController.js
        ├── middleware/   # auth.js — verifyToken y verifyModerator
        ├── routes/       # authRoutes.js, sessionRoutes.js, playerRoutes.js
        └── socket/       # sessionSocket.js — rooms de lobby/sesión + room personal
                          # player:<sessionPlayerId> (para financial:update)
                          # gameSocket.js — turnos, dado, cartas y efectos financieros

## Base de datos — PostgreSQL en Supabase
Tablas implementadas:
- users: moderadores con contraseña encriptada en bcrypt
- players: jugadores registrados con username y contraseña encriptada
- game_sessions: sesiones con código único de 6 caracteres y estado (waiting/active/finished)
- session_players: jugadores por sesión, color asignado automáticamente (6 colores, max 4 por color)
                   tiene FK player_id → players.id para vincular cuenta con participación
- financial_statements: estado financiero individual por jugador de sesión

## API REST implementada

### Moderadores

POST   /api/auth/register              — registro de moderador
POST   /api/auth/login                 — login moderador, retorna JWT (7 días)
POST   /api/auth/join                  — jugador autenticado se une con código (requiere JWT de player)
POST   /api/sessions                   — crear sesión (requiere rol moderator)
GET    /api/sessions/my-sessions       — sesiones del moderador autenticado
GET    /api/sessions/:code             — datos de sesión con lista de jugadores
PATCH  /api/sessions/:code/start       — cambiar estado de waiting a active

### Jugadores registrados

POST   /api/players/register           — crear cuenta de jugador (username + password)
POST   /api/players/login              — login jugador, retorna JWT (12 horas)
GET    /api/players/me                 — perfil e historial de partidas del jugador autenticado

## Socket.io — eventos del lobby

Autenticación: JWT verificado en el handshake (io.use()) — conexiones sin token son rechazadas.

Cliente → Servidor:
  lobby:join      { code }          — unirse a la room de la sesión
  lobby:leave                       — salir del lobby voluntariamente
  session:start                     — moderador inicia la partida (actualiza DB)
  cycle:set       { cycle }         — moderador establece ciclo económico (positive/negative)

Servidor → Cliente:
  lobby:state     { session, players }   — estado completo al conectarse
  player:joined   { id, name, color }    — nuevo jugador entró
  player:left     { id, name }           — jugador se desconectó
  session:started { code }               — partida iniciada, redirigir a /game/:code
  cycle:updated   { cycle }              — ciclo económico actualizado
  session:error   { message }            — error de sesión

Todo socket de rol `player` se une automáticamente (al conectar, sin esperar
`lobby:join`) a su room personal `player:<sessionPlayerId>` — necesaria porque
la ventana de estado financiero (`/financial-statement`) abre su propio socket
independiente y solo conoce el JWT, no el código de sesión.

Eventos de tablero (gameSocket.js) — no repetidos aquí en detalle, ver
docstring del archivo: game:roll, game:card:accept/pass/claim/dismiss,
game:perception:set → game:turn:start, game:rolled, game:card:*,
financial:update (a `player:<id>`, por cambios individuales), financial:totals
(a toda la sesión, ingresos/gastos recalculados tras una carta — alimenta el
resumen del moderador en FinancialPanel).

## Flujos de usuario implementados

### Moderador

1. /login (tab Moderador) → email + contraseña → /moderator
2. /moderator → crear sesión → /lobby/:code
3. /lobby/:code → ver jugadores en tiempo real, seleccionar ciclo, iniciar partida → /game/:code

### Jugador
1. /player/register → username + contraseña → /player
2. /login (tab Jugador) → username + contraseña → /player
3. /player → ingresar código → /lobby/:code (se une con JWT de jugador)
4. /lobby/:code → ver ficha asignada y jugadores en espera → al iniciar: /game/:code

## Seguridad implementada
- helmet: headers HTTP de seguridad (X-Frame-Options, HSTS, Content-Type, etc.)
- express-rate-limit: /login (10 intentos/15 min), /join y /players/* (10/15 min)
- JWT verificado en handshake de Socket.io — sin acceso a rooms sin autenticar
- CORS explícito: origin, methods, allowedHeaders — producción usa CLIENT_URL del env
- Queries parametrizadas ($1, $2) en todas las operaciones de DB — sin concatenación
- bcrypt para contraseñas de moderadores y jugadores (rounds: 10)

## Paleta de colores (Tailwind — prefijo synergy-)
- black:        #1a262b  — fondo principal
- dark:         #152028  — inputs y superficies internas
- card:         #1f2f36  — tarjetas y paneles
- border:       #2d4048  — bordes y separadores
- muted:        #a4a7a8  — texto secundario
- light:        #e6e7e8  — texto de cuerpo principal
- nav-active:   #d1d1d1  — página activa en el menú
- nav-inactive: #a4a7a8  — páginas inactivas en el menú
- red:          #C41230  — acento principal (accent color)
- crimson:      #DC143C  — hover del acento

Fuentes actuales (Google Fonts): Playfair Display (display), DM Sans (body), JetBrains Mono (mono).
Pendiente: evaluar cambio a fuentes similares a Helvetica World y Calibri.

## Convenciones de código
- Comentario de cabecera en cada archivo explicando su propósito
- Comentarios inline en lógica no obvia
- Sin emojis en el código
- Lógica simple y directa, sin sobre-ingeniería
- Mensajes al usuario y comentarios en español
- Nombres de variables y funciones en inglés (camelCase)
- Módulos ES (import/export), no CommonJS (require)

## UX — botones de navegación
- Botón regresar: ghost con borde (border-synergy-border), ícono flecha ←, hover sutil azulado
  Clases: `border border-synergy-border text-synergy-muted hover:border-synergy-red/40 hover:text-synergy-nav-active`
- Botón cerrar sesión: ghost destructivo, ícono salida + texto "Salir", hover rojo
  Clases: `border border-synergy-border text-synergy-muted hover:border-red-700/50 hover:text-red-400`

## Estado actual del desarrollo
Actividades completadas (1-8):
- Análisis de requerimientos y definición de arquitectura
- Configuración del entorno y repositorio en GitHub (organización Only Synergy)
- Diseño e implementación de todas las páginas del frontend informativo
- Implementación del backend con Express, rutas y controladores
- Diseño del esquema de base de datos y configuración en Supabase
- Sistema de autenticación JWT completo para moderadores y jugadores registrados
- Integración frontend-backend con capa de servicios y AuthContext
- Socket.io integrado — lobby en tiempo real, cuentas de jugador, panel de moderador

Actividad 9 (en curso) — tablero de juego en /game/:code:
- Lógica de turnos, dado y movimiento de fichas: implementada (gameSocket.js)
- Cartas y efectos financieros (mercado1/2, impulsos): implementadas
- Tablero visual: GameBoard.jsx superpone la imagen oficial
  (client/src/assets/board.png) sobre un SVG que solo dibuja las fichas —
  la geometría (posiciones, colores de temporada, casillas) sigue siendo la
  ya validada, solo cambió el render. Constantes clave en GameBoard.jsx:
  CX/CY=290, R_IN=98, R_OUT=214 (radios calibrados contra board.png por
  muestreo de píxeles, no a ojo) — si se reemplaza la imagen por otra versión,
  hay que recalibrar estos radios.
- Sincronización financiera en tiempo real: corregida — ver `financial:update`
  y `financial:totals` arriba; antes la ventana de estado financiero no
  recibía actualizaciones en vivo por no estar en su room personal.
- Pendiente: ajustes finos de calibración visual del overlay y otras
  correcciones puntuales que el usuario está revisando.

## Mecánica del juego — contexto de negocio
Tablero:
- Circular, pista única de 24 casillas dividida en 4 cuadrantes de color
  ("temporadas"): Mercado 1, Mercado 2, Recarga, Salto, Impulsos, Destino
- Diseño visual = imagen oficial (client/src/assets/board.png), overlay sobre
  el SVG de fichas — ver GameBoard.jsx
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
  JWT_SECRET=...                        (minimo 64 caracteres aleatorios)
  NODE_ENV=development
  CLIENT_URL=https://...               (solo producción — para CORS)

Client (.env):
  VITE_API_URL=http://localhost:3001/api
  VITE_SOCKET_URL=http://localhost:3001
