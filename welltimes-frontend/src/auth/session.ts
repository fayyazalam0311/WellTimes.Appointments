import type { LoginResponse } from '../types/api'

const STORAGE_KEY = 'welltimes.auth'

export type Session = LoginResponse

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const session = JSON.parse(raw) as Session

    if (new Date(session.expiresAtUtc).getTime() <= Date.now()) {
      clearSession()
      return null
    }

    return session
  } catch {
    clearSession()
    return null
  }
}

export function getToken(): string | null {
  return loadSession()?.accessToken ?? null
}