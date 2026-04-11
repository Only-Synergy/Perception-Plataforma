/*
 * main.jsx
 * Punto de entrada de la aplicacion React.
 * Envuelve la app con AuthProvider para que todos los componentes
 * tengan acceso al contexto de autenticacion.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)