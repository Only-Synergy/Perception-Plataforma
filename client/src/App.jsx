import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import ComoFunciona from './pages/ComoFunciona'
import Percepcion from './pages/Percepcion'
import Contacto from './pages/Contacto'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"               element={<Home />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/como-funciona"  element={<ComoFunciona />} />
        <Route path="/percepcion"     element={<Percepcion />} />
        <Route path="/contacto"       element={<Contacto />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
