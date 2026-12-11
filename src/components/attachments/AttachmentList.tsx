import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { Download, ExternalLink, Loader2, Trash2 } from 'lucide-react'
import AttachmentIcon from './AttachmentIcon'
import { apiErrorMessage, attachmentMeta, downloadAttachment, type Attachment } from './attachmentUtils'

interface Props {
  attachments: Attachment[]
  /** Tampilan pengelola: jumlah unduhan & tombol hapus. */
  onDelete?: (attachment: Attachment) => void
  showStats?: boolean
  compact?: boolean
}

/** Daftar lampiran dengan tombol Unduh (berprogres) atau Buka untuk tautan. */
const AttachmentList: React.FC<Props> = ({ attachments, onDelete, showStats = false, compact = false }) => {
  const [progress, setProgress] = useState<Record<string, number>>({})

  const download = async (a: Attachment) => {
    if (progress[a.id] !== undefined) return
    setProgress((p) => ({ ...p, [a.id]: 0 }))
    try {
      await downloadAttachment(a, (pct) => setProgress((p) => ({ ...p, [a.id]: pct })))
      toast.success(`"${a.title}" diunduh`, { autoClose: 2500 })
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Lampiran gagal diunduh.'))
    } finally {
      setProgress((p) => {
        const next = { ...p }
        delete next[a.id]
        return next
      })
    }
  }

  return (
    <ul className="divide-y divide-[#EEF3EE]" data-allow-copy>
      {attachments.map((a) => {
        const pct = progress[a.id]
        const loading = pct !== undefined
        const persisted = Boolean(a.id) && !String(a.id).startsWith('temp')
        return (
          <li key={a.id} className={`flex items-center gap-3 ${compact ? 'py-2' : 'py-2.5'}`}>
            <AttachmentIcon attachment={a} size={compact ? 'sm' : 'md'} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#1A1F1A]" title={a.file_name || a.title}>
                {a.title}
              </p>
              <p className="truncate text-[11px] text-[#4A5A4A]">
                {attachmentMeta(a)}
                {showStats && a.file_type === 'file' && ` · ${a.download_count ?? 0}× diunduh`}
              </p>
              {loading && (
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#EEF3EE]">
                  <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${pct || 8}%` }} />
                </div>
              )}
            </div>
            {a.file_type === 'link' ? (
              <a
                href={a.link || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka
              </a>
            ) : (
              <button
                type="button"
                onClick={() => download(a)}
                disabled={loading || !persisted}
                aria-label={`Unduh ${a.title}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#587B18] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A4602] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                {loading ? `${pct}%` : 'Unduh'}
              </button>
            )}
            {onDelete && persisted && (
              <button
                type="button"
                onClick={() => onDelete(a)}
                aria-label={`Hapus lampiran ${a.title}`}
                title="Hapus lampiran"
                className="rounded-lg p-1.5 text-[#4A5A4A] hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default AttachmentList
