/*
 * useSocket.js
 * Hook para gestionar la conexion de Socket.io con el servidor.
 * Envia el JWT en el handshake para que el servidor autentique la conexion
 * antes de permitir cualquier evento — evita conexiones anonimas.
 * Se conecta al montar el componente y se desconecta al desmontarlo.
 */

import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'

export const useSocket = () => {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [connectError, setConnectError] = useState(null)

  useEffect(() => {
    // El token se envia en el handshake para autenticacion a nivel de conexion
    const token = sessionStorage.getItem('token')

    const newSocket = io(SOCKET_URL, {
      auth: { token }
    })

    newSocket.on('connect', () => { setConnected(true); setConnectError(null) })
    newSocket.on('disconnect', () => setConnected(false))
    newSocket.on('connect_error', (err) => setConnectError(err.message || 'No se pudo conectar al servidor'))

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [])

  return { socket, connected, connectError }
}
