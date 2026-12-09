import { createContext, useContext } from 'react'

export const LogoutContext = createContext<(() => void) | null>(null)

export function useLogout() {
  const logout = useContext(LogoutContext)
  if (!logout) throw new Error('El menú requiere una sesión autenticada.')
  return logout
}
