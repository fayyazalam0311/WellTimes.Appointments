import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import { setUnauthorizedHandler } from '../api/http'
import { clearSession, loadSession, saveSession } from '../auth/session'
import type { User } from '../types/api'
import { AuthContext } from './auth-context'

type AuthProviderProps = {
  children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => loadSession()?.user ?? null)

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  async function login(email: string, password: string) {
    const session = await authApi.login({ email, password })
    saveSession(session)
    setUser(session.user)
  }

  async function register(fullName: string, email: string, password: string) {
    await authApi.register({ fullName, email, password })
    await login(email, password)
  }

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider