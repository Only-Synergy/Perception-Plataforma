/*
 * AuthContext.jsx
 * Contexto global de autenticacion.
 * Soporta dos tipos de usuario: moderador (email + contrasena) y jugador (username + contrasena).
 * Guarda el usuario y token activos en memoria y en sessionStorage.
 * Al cargar la app, intenta recuperar la sesion guardada del navegador.
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { authService, playerService } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = sessionStorage.getItem('token')
    const savedUser = sessionStorage.getItem('user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }

    setLoading(false)
  }, [])

  const saveSession = (userData, tokenData) => {
    setUser(userData)
    setToken(tokenData)
    sessionStorage.setItem('token', tokenData)
    sessionStorage.setItem('user', JSON.stringify(userData))
  }

  // Login de moderador
  const login = async (email, password) => {
    const data = await authService.login(email, password)
    saveSession(data.user, data.token)
    return data
  }

  // Registro de jugador — crea cuenta y guarda sesion
  const registerPlayer = async (username, password) => {
    const data = await playerService.register(username, password)
    saveSession({ ...data.player, role: 'player' }, data.token)
    return data
  }

  // Login de jugador registrado
  const loginPlayer = async (username, password) => {
    const data = await playerService.login(username, password)
    saveSession({ ...data.player, role: 'player' }, data.token)
    return data
  }

  // Unirse a una sesion con codigo — requiere jugador autenticado
  // El token ya esta en sessionStorage y se adjunta automaticamente en api.js
  const join = async (code) => {
    const data = await authService.join(code)
    // Actualizar user con sessionPlayerId y color asignados en esta sesion
    const updatedUser = {
      ...user,
      sessionPlayerId: data.sessionPlayer.id,
      color:           data.sessionPlayer.color,
      name:            data.sessionPlayer.name,
    }
    saveSession(updatedUser, data.token)
    return data
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, loginPlayer, registerPlayer, join, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
