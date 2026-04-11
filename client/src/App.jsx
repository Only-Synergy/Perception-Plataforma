/*
 * App.jsx
 * Punto de entrada de la aplicacion.
 * Define todas las rutas disponibles y que componente renderiza cada una.
 * Las rutas /lobby y /game son temporales hasta construir esas pantallas.
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import ComoFunciona from './pages/ComoFunciona'
import Percepcion from './pages/Percepcion'
import Contacto from './pages/Contacto'

// Paginas temporales mientras se construyen
const Lobby = () => (
  <div className="min-h-screen bg-synergy-black flex items-center justify-center">
    <p className="font-display text-white text-2xl">Lobby — en construccion</p>
  </div>
)

const Game = () => (
  <div className="min-h-screen bg-synergy-black flex items-center justify-center">
    <p className="font-display text-white text-2xl">Tablero — en construccion</p>
  </div>
)

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/como-funciona" element={<ComoFunciona />} />
        <Route path="/percepcion"    element={<Percepcion />} />
        <Route path="/contacto"      element={<Contacto />} />
        <Route path="/lobby"         element={<Lobby />} />
        <Route path="/game"          element={<Game />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App