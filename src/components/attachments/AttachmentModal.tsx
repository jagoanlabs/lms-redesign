import React, { useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Link2, Loader2, Paperclip, Trash2, UploadCloud, X } from 'lucide-react'
import AttachmentIcon from './AttachmentIcon'
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_MB,
  MAX_ATTACHMENTS,
  apiErrorMessage,
  formatBytes,
  titleFromFileName,
  uploadAttachment,
  validateAttachmentFile,
  type Attachment,
} from './attachmentUtils'

interface QueueItem {
  key: string
  file: File
  title: string
  status: 'ready' | 'uploading' | 'done' | 'error'
  progress: number
  error?: string
}

interface Props {
  isOpen: boolean
  subChapterId: string | number | null
  subChapterTitle?: string
  existingCount: number
  onClose: () => void
  onUploaded: (attachment: Attachment) => void
}

/** Unggah file (bisa banyak sekaligus) atau tautan sebagai lampiran unduhan peserta. */
const AttachmentModal: React.FC<Props> = ({ isOpen, subChapterId, subChapterTitle, existingCount, onClose, onUploaded }) => {
  const [tab, setTab] = useState<'file' | 'link'>('file')
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [dragging, setDragging] = useState(false)
  const [link, setLink] = useState('')
  const [linkTitle, setLinkTitle] = useState('')
  const [linkError, setLinkError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setTab('file')
    setQueue([])
    setLink('')
    setLinkTitle('')
    setLinkError(null)
    setBusy(false)
  }, [isOpen, subChapterId])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, busy, onClose])

  if (!isOpen || !subChapterId) return null

  const pending = queue.filter((q) => q.status !== 'done')
  const slotsLeft = MAX_ATTACHMENTS - existingCount - queue.filter((q) => q.status === 'done').length

  const addFiles = (files: FileList | File[]) => {
    const list = Array.from(files)
    setQueue((prev) => {
      const room = MAX_ATTACHMENTS - existingCount - prev.length
      return [
        ...prev,
        ...list.slice(0, Math.max(0, room)).map((file, i) => {
          const error = validateAttachmentFile(file)
          return {
            key: `${Date.now()}-${i}-${file.name}`,
            file,
            title: titleFromFileName(file.name),
            status: error ? ('error' as const) : ('ready' as const),
            progress: 0,
            error: error ?? undefined,
          }
        }),
      ]
    })
  }

  const patch = (key: string, next: Partial<QueueItem>) => setQueue((prev) => prev.map((q) => (q.key === key ? { ...q, ...next } : q)))

  const uploadAll = async () => {
    setBusy(true)
    let failed = 0
    for (const item of queue.filter((q) => q.status === 'ready' || (q.status === 'error' && !validateAttachmentFile(q.file)))) {
      patch(item.key, { status: 'uploading', progress: 0, error: undefined })
      try {
        const saved = await uploadAttachment(subChapterId, { file: item.file, title: item.title }, (p) => patch(item.key, { progress: p }))
        patch(item.key, { status: 'done', progress: 100 })
        onUploaded(saved)
      } catch (err) {
        failed++
        patch(item.key, { status: 'error', error: apiErrorMessage(err, 'Gagal mengunggah.') })
      }
    }
    setBusy(false)
    if (!failed) onClose()
  }

  const saveLink = async () => {
    try {
      new URL(link)
    } catch {
      setLinkError('Masukkan tautan lengkap, mis. https://drive.google.com/…')
      return
    }
    setBusy(true)
    setLinkError(null)
    try {
      onUploaded(await uploadAttachment(subChapterId, { link, title: linkTitle }))
      onClose()
    } catch (err) {
      setLinkError(apiErrorMessage(err, 'Gagal menyimpan tautan.'))
    } finally {
      setBusy(false)
    }
  }

  const uploadableCount = queue.filter((q) => q.status === 'ready' || (q.status === 'error' && !validateAttachmentFile(q.file))).length
  const uploadable = uploadableCount > 0

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="attachment-modal-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 border-b border-[#DDEADD] px-5 py-4">
          <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]">
            <Paperclip className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="attachment-modal-title" className="text-base font-bold text-[#1A1F1A]">
              Tambah lampiran unduhan
            </h2>
            <p className="truncate text-xs text-[#4A5A4A]">
              {subChapterTitle ? `Untuk materi "${subChapterTitle}" · ` : ''}peserta terdaftar dapat mengunduhnya
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Tutup" className="rounded-lg p-1.5 text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-40">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div role="tablist" className="flex gap-1 border-b border-[#DDEADD] px-5">
          {([
            { key: 'file', label: 'Unggah file', icon: UploadCloud },
            { key: 'link', label: 'Tautan', icon: Link2 },
          ] as const).map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              disabled={busy}
              onClick={() => setTab(t.key)}
              className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-semibold ${
                tab === t.key ? 'border-[#587B18] text-[#1A4602]' : 'border-transparent text-[#4A5A4A] hover:text-[#1A1F1A]'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {tab === 'file' ? (
            <>
              <button
                type="button"
                disabled={busy || slotsLeft - pending.length <= 0}
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  if (!busy) addFiles(e.dataTransfer.files)
                }}
                className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  dragging ? 'border-[#587B18] bg-[#F0F7E0]' : 'border-[#D6DFBD] bg-[#F7FAF7] hover:border-[#587B18] hover:bg-[#F4F7EA]'
                }`}
              >
                <UploadCloud className="h-8 w-8 text-[#587B18]" />
                <span className="text-sm font-semibold text-[#1A1F1A]">Seret file ke sini atau klik untuk memilih</span>
                <span className="text-xs text-[#4A5A4A]">
                  PDF, Word, Excel, PowerPoint, ZIP, gambar, audio · maks {MAX_ATTACHMENT_MB} MB per file · bisa pilih beberapa
                </span>
              </button>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={ATTACHMENT_ACCEPT}
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files)
                  e.target.value = ''
                }}
              />

              {queue.length > 0 && (
                <ul className="space-y-2">
                  {queue.map((q) => (
                    <li key={q.key} className={`rounded-xl border p-3 ${q.status === 'error' ? 'border-red-200 bg-red-50/40' : 'border-[#DDEADD] bg-white'}`}>
                      <div className="flex items-center gap-3">
                        <AttachmentIcon attachment={{ file_type: 'file', file_name: q.file.name }} size="sm" />
                        <div className="min-w-0 flex-1">
                          <input
                            value={q.title}
                            disabled={q.status === 'uploading' || q.status === 'done'}
                            onChange={(e) => patch(q.key, { title: e.target.value })}
                            aria-label={`Judul lampiran ${q.file.name}`}
                            maxLength={255}
                            className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-[#1A1F1A] hover:border-[#DDEADD] focus:border-[#587B18] focus:outline-none disabled:hover:border-transparent"
                          />
                          <p className="truncate px-1 text-[11px] text-[#4A5A4A]">
                            {q.file.name} · {formatBytes(q.file.size)}
                          </p>
                        </div>
                        {q.status === 'done' ? (
                          <CheckCircle2 className="h-5 w-5 text-[#587B18]" aria-label="Terunggah" />
                        ) : q.status === 'uploading' ? (
                          <Loader2 className="h-5 w-5 animate-spin text-[#587B18]" aria-label="Mengunggah" />
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setQueue((prev) => prev.filter((x) => x.key !== q.key))}
                            aria-label={`Hapus ${q.file.name} dari daftar`}
                            className="rounded-md p-1 text-[#4A5A4A] hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      {q.status === 'uploading' && (
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEF3EE]">
                          <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${q.progress}%` }} />
                        </div>
                      )}
                      {q.error && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                          <AlertCircle className="h-3.5 w-3.5" /> {q.error}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[11px] text-[#4A5A4A]">
                Sisa slot lampiran materi ini: {Math.max(0, slotsLeft)} dari {MAX_ATTACHMENTS}.
              </p>
            </>
          ) : (
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1A1F1A]">Tautan</span>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => {
                    setLink(e.target.value)
                    setLinkError(null)
                  }}
                  placeholder="https://drive.google.com/…"
                  className="w-full rounded-lg border border-[#DDEADD] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1A1F1A]">Judul (opsional)</span>
                <input
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  maxLength={255}
                  placeholder="mis. Folder dataset praktik"
                  className="w-full rounded-lg border border-[#DDEADD] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                />
              </label>
              {linkError && (
                <p className="flex items-center gap-1 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5" /> {linkError}
                </p>
              )}
              <p className="text-[11px] text-[#4A5A4A]">Gunakan untuk file besar di Google Drive, repositori, atau situs referensi.</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#DDEADD] bg-[#F7FAF7] px-5 py-3">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg border border-[#DDEADD] bg-white px-4 py-2 text-sm font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-40">
            Batal
          </button>
          {tab === 'file' ? (
            <button
              type="button"
              onClick={uploadAll}
              disabled={busy || !uploadable}
              className="inline-flex items-center gap-2 rounded-lg bg-[#587B18] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {busy ? 'Mengunggah…' : `Unggah${uploadableCount > 1 ? ` ${uploadableCount} file` : ''}`}
            </button>
          ) : (
            <button
              type="button"
              onClick={saveLink}
              disabled={busy || !link.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#587B18] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Simpan tautan
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default AttachmentModal
