import { createContext } from 'react'

export type ToastInput = {
  kind: 'success' | 'error'
  message: string
  traceId?: string
}

export type ToastContextValue = {
  showToast: (toast: ToastInput) => void
  showError: (error: unknown) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)