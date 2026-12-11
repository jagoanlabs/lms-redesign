import { useEffect, useRef, type RefObject } from 'react'
import { toast } from 'react-toastify'
import { isBlockedShortcut, isEditableTarget } from './contentProtection'

const NOTICE = 'Materi dilindungi: tidak dapat disalin, diunduh, atau dicetak.'

/**
 * Blok salin, potong, klik kanan, seret, simpan (Ctrl+S), cetak (Ctrl+P) dan lihat sumber (Ctrl+U)
 * di dalam area materi. Kolom isian (catatan, jawaban) tetap bisa disalin/ditempel.
 * Catatan: ini pencegahan di sisi peramban, bukan jaminan mutlak (mis. tangkapan layar);
 * watermark identitas peserta membantu menelusuri kebocoran.
 */
export function useContentProtection(rootRef: RefObject<HTMLElement | null>, active = true) {
  const lastNotice = useRef(0)

  useEffect(() => {
    if (!active) return
    const notify = () => {
      const now = Date.now()
      if (now - lastNotice.current < 4000) return
      lastNotice.current = now
      toast.info(NOTICE, { toastId: 'content-protected', autoClose: 3000 })
    }
    const inside = (target: EventTarget | null) => {
      const root = rootRef.current
      return Boolean(root && target instanceof Node && root.contains(target))
    }
    const block = (e: Event) => {
      if (!inside(e.target) || isEditableTarget(e.target)) return
      e.preventDefault()
      if (e.type !== 'dragstart' && e.type !== 'selectstart') notify()
    }
    const onKey = (e: KeyboardEvent) => {
      if (isBlockedShortcut(e) && !isEditableTarget(e.target)) {
        e.preventDefault()
        notify()
      }
    }
    const events = ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'] as const
    events.forEach((t) => document.addEventListener(t, block))
    document.addEventListener('keydown', onKey)
    window.addEventListener('beforeprint', notify)
    return () => {
      events.forEach((t) => document.removeEventListener(t, block))
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('beforeprint', notify)
    }
  }, [rootRef, active])
}
