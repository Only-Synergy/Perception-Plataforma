/*
 * AuthContext.jsx
 * Contexto global de autenticacion.
 * Guarda el usuario y token activos en memoria y en localStorage.
 * Expone las funciones login, join y logout para ser usadas desde cualquier componente.
 * Al cargar la app, intenta recuperar la sesion guardada del navegador.
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  // Al iniciar la app, recupera la sesion guardada si existe
  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }

    setLoading(false)
  }, [])

  // Guarda token y usuario en estado y localStorage
  const saveSession = (userData, tokenData) => {
    setUser(userData)
    setToken(tokenData)
    localStorage.setItem('token', tokenData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  // Login para moderadores
  const login = async (email, password) => {
    const data = await authService.login(email, password)
    saveSession(data.user, data.token)
    return data
  }

  // Unirse como jugador
  const join = async (code, name) => {
    const data = await authService.join(code, name)
    // Guardamos al jugador como usuario activo
    saveSession({ ...data.player, role: 'player' }, data.token)
    return data
  }

  // Cierra la sesion y limpia el almacenamiento
  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, join, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook para usar el contexto de auth en cualquier componente
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}