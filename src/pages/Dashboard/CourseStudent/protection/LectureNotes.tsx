import React, { useEffect, useRef, useState } from 'react'
import { Check, NotebookPen, Trash2 } from 'lucide-react'
import { notesKey } from './contentProtection'

/**
 * Catatan pribadi per materi, tersimpan otomatis di perangkat ini.
 * Karena materi tidak bisa disalin, catatan membantu peserta merangkum dengan kata sendiri.
 */
const LectureNotes: React.FC<{ courseId: string | number; lectureId: string | number }> = ({ courseId, lectureId }) => {
  const key = notesKey(courseId, lectureId)
  const [text, setText] = useState(() => localStorage.getItem(key) ?? '')
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    window.clearTimeout(timer.current)
    setText(localStorage.getItem(key) ?? '')
    setSavedAt(null)
  }, [key])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onChange = (value: string) => {
    setText(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (value.trim()) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
      setSavedAt(new Date())
    }, 500)
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div className="space-y-2" data-allow-copy>
      <label htmlFor={`notes-${lectureId}`} className="sr-only">
        Catatan saya
      </label>
      <textarea
        id={`notes-${lectureId}`}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        maxLength={10000}
        placeholder="Tulis poin penting, pertanyaan untuk mentor, atau rangkuman materi ini dengan kata-kata Anda sendiri…"
        className="w-full rounded-lg border border-[#DDEADD] bg-[#FFFEF7] px-3.5 py-3 text-sm leading-relaxed text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4A5A4A]">
        <span className="inline-flex items-center gap-1">
          <NotebookPen className="h-3.5 w-3.5 text-[#587B18]" /> Tersimpan otomatis di perangkat ini
        </span>
        {savedAt && (
          <span className="inline-flex items-center gap-1 font-semibold text-[#1A4602]">
            <Check className="h-3.5 w-3.5" /> Disimpan {savedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <span className="ml-auto tabular-nums">{words} kata</span>
        {text && (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm('Hapus catatan materi ini?')) return
              window.clearTimeout(timer.current)
              localStorage.removeItem(key)
              setText('')
              setSavedAt(new Date())
            }}
            className="inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" /> Hapus
          </button>
        )}
      </div>
    </div>
  )
}

export default LectureNotes
