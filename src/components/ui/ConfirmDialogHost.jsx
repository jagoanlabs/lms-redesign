import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from './button'
import { registerConfirmDialog } from './confirm-dialog'

/** Tempat dialog dari confirmDialog() ditampilkan. Dipasang sekali di App.jsx. */
export function ConfirmDialogHost() {
  const [request, setRequest] = useState(null)
  const cancelRef = useRef(null)

  useEffect(
    () =>
      registerConfirmDialog((next) =>
        setRequest((current) => {
          // Dialog baru menggantikan yang lama; yang lama dianggap batal
          current?.resolve(false)
          return next
          }),
      ),
    [],
  )

  const close = useCallback(
    (confirmed) => {
      request?.resolve(confirmed)
      setRequest(null)
    },
    [request],
  )

  useEffect(() => {
    if (!request) return undefined
    cancelRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [request, close])

  if (!request) return null

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close(false)
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby={request.text ? 'confirm-dialog-text' : undefined}
        className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4"
      >
        <div>
          <h3 id="confirm-dialog-title" className="text-base font-semibold text-[#1A1F1A]">
            {request.title}
          </h3>
          {request.text && (
            <p id="confirm-dialog-text" className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
              {request.text}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button ref={cancelRef} type="button" variant="outline" size="sm" onClick={() => close(false)}>
            {request.cancelText}
          </Button>
          <Button type="button" variant={request.variant} size="sm" onClick={() => close(true)}>
            {request.confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}
