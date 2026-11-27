import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { ApiError } from '../api/http'
import { ToastContext } from './toast-context'
import type { ToastInput } from './toast-context'

const AUTO_DISMISS_MS = 6000

type ToastItem = ToastInput & { id: number }

type ToastProviderProps = {
  children: ReactNode
}

function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, number>())

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))

    const timer = timers.current.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const showToast = useCallback(
    (toast: ToastInput) => {
      const id = nextId.current
      nextId.current += 1

      setToasts((current) => [...current, { ...toast, id }])
      timers.current.set(id, window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS))
    },
    [dismiss],
  )

  const showError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError) {
        showToast({ kind: 'error', message: error.message, traceId: error.traceId })
      } else {
        showToast({ kind: 'error', message: 'Something went wrong. Please try again.' })
      }
    },
    [showToast],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const value = useMemo(() => ({ showToast, showError }), [showToast, showError])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role={toast.kind === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border-l-4 bg-white p-4 shadow-[0_16px_40px_-16px_rgba(6,40,61,0.5)] ${
                toast.kind === 'error' ? 'border-danger' : 'border-success'
              }`}
            >
              {toast.kind === 'error' ? (
                <CircleAlert size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
              ) : (
                <CircleCheck size={20} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{toast.message}</p>
                {toast.traceId && (
                  <p className="mt-1 break-all text-xs text-soft">Reference: {toast.traceId}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-full p-1 text-soft transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider