import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import Button from '../components/Button'
import { ConfirmContext } from './confirm-context'
import type { ConfirmFn, ConfirmOptions } from './confirm-context'

type Pending = {
  options: ConfirmOptions
  resolve: (result: boolean) => void
}

type ConfirmProviderProps = {
  children: ReactNode
}

function ConfirmProvider({ children }: ConfirmProviderProps) {
  const [pending, setPending] = useState<Pending | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const confirm = useCallback<ConfirmFn>(
    (options) => new Promise<boolean>((resolve) => setPending({ options, resolve })),
    [],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (pending && dialog && !dialog.open) dialog.showModal()
  }, [pending])

  function finish(result: boolean) {
    pending?.resolve(result)
    setPending(null)
  }

  const options = pending?.options
  const danger = options?.tone === 'danger'

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {pending && options && (
        <dialog
          ref={dialogRef}
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
          onCancel={(event) => {
            event.preventDefault()
            finish(false)
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) finish(false)
          }}
          className="m-auto w-[min(420px,calc(100vw-2rem))] bg-transparent p-0 text-ink backdrop:bg-navy/60 backdrop:backdrop-blur-sm"
        >
          <div className="glass-card bg-white p-6">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  danger ? 'bg-danger/12 text-danger' : 'bg-aqua/20 text-sea'
                }`}
              >
                <TriangleAlert size={22} aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <h2 id="confirm-title" className="text-lg font-extrabold tracking-tight text-ink">
                  {options.title}
                </h2>
                <p id="confirm-message" className="mt-1.5 text-sm text-soft">
                  {options.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => finish(false)}>
                {options.cancelLabel ?? 'Cancel'}
              </Button>
              <Button variant={danger ? 'danger' : 'dark'} onClick={() => finish(true)}>
                {options.confirmLabel ?? 'Confirm'}
              </Button>
            </div>
          </div>
        </dialog>
      )}
    </ConfirmContext.Provider>
  )
}

export default ConfirmProvider