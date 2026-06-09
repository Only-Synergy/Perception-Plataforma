/*
 * App.jsx
 * Punto de entrada de la aplicacion.
 * Define todas las rutas disponibles y que componente renderiza cada una.
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import ComoFunciona from './pages/ComoFunciona'
import Percepcion from './pages/Percepcion'
import Contacto from './pages/Contacto'
import Moderator from './pages/Moderator'
import Player from './pages/Player'
import PlayerRegister from './pages/PlayerRegister'
import Lobby from './pages/Lobby'
import Game from './pages/Game'
import FinancialStatement from './pages/FinancialStatement'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                 element={<Home />} />
        <Route path="/login"            element={<Login />} />
        <Route path="/como-funciona"    element={<ComoFunciona />} />
        <Route path="/percepcion"       element={<Percepcion />} />
        <Route path="/contacto"         element={<Contacto />} />
        <Route path="/moderator"        element={<Moderator />} />
        <Route path="/player"           element={<Player />} />
        <Route path="/player/register"  element={<PlayerRegister />} />
        <Route path="/lobby/:code"          element={<Lobby />} />
        <Route path="/game/:code"           element={<Game />} />
        <Route path="/financial-statement"  element={<FinancialStatement />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
