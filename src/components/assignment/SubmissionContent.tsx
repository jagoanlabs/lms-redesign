import React, { useState } from 'react'
import { Download, ExternalLink, Eye, EyeOff, FileText, Link2, Type } from 'lucide-react'
import { BASE_URL } from '../../utils/api/config/baseApi'
import { sanitizeHtml } from '../../utils/sanitizeHtml'
import { extOf, formatBytes, type SubmissionRow } from './assignmentUtils'

/** URL berkas kiriman dari path penyimpanan publik backend. */
function submissionFileUrl(row: Pick<SubmissionRow, 'file_path' | 'file_url'>): string | null {
  if (row.file_path) return `${BASE_URL}/storage/${row.file_path.replace(/^\/?(storage\/)?/, '')}`
  return row.file_url
}

const hostOf = (url: string) => {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

/** Isi kiriman tugas: berkas (dengan pratinjau PDF/gambar), tautan, dan jawaban teks. */
const SubmissionContent: React.FC<{ row: SubmissionRow; allowPreview?: boolean }> = ({ row, allowPreview = true }) => {
  const [preview, setPreview] = useState(false)
  const url = submissionFileUrl(row)
  const ext = row.file_name ? extOf(row.file_name) : ''
  const previewable = allowPreview && url && ['pdf', 'png', 'jpg', 'jpeg'].includes(ext)

  return (
    <div className="space-y-2.5">
      {url && (
        <div className="rounded-lg border border-[#DDEADD] bg-white">
          <div className="flex items-center gap-3 p-3">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#1A1F1A]">{row.file_name ?? 'Berkas'}</p>
              <p className="text-[11px] uppercase text-[#4A5A4A]">
                {ext || 'berkas'} · {formatBytes(row.file_size)}
              </p>
            </div>
            {previewable && (
              <button
                type="button"
                onClick={() => setPreview((v) => !v)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDEADD] px-2.5 text-xs font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                {preview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {preview ? 'Tutup' : 'Lihat'}
              </button>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              download={row.file_name ?? undefined}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#587B18] px-2.5 text-xs font-semibold text-white hover:bg-[#1A4602]"
            >
              <Download className="h-3.5 w-3.5" /> Unduh
            </a>
          </div>
          {preview && previewable && (
            <div className="border-t border-[#DDEADD] p-2">
              {ext === 'pdf' ? (
                <iframe src={url} title={row.file_name ?? 'Pratinjau'} className="h-[480px] w-full rounded-md bg-[#F7FAF7]" />
              ) : (
                <img src={url} alt={row.file_name ?? 'Pratinjau kiriman'} className="max-h-[480px] w-full rounded-md object-contain" />
              )}
            </div>
          )}
        </div>
      )}
      {row.link_url && (
        <a
          href={row.link_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg border border-[#DDEADD] bg-white p-3 hover:border-[#587B18]/50"
        >
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
            <Link2 className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[#1A1F1A]">{hostOf(row.link_url)}</span>
            <span className="block truncate text-[11px] text-[#4A5A4A]">{row.link_url}</span>
          </span>
          <ExternalLink className="h-4 w-4 flex-shrink-0 text-[#4A5A4A]" />
        </a>
      )}
      {row.text_answer && (
        <div className="rounded-lg border border-[#DDEADD] bg-white p-3">
          <p className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A5A4A]">
            <Type className="h-3.5 w-3.5" /> Jawaban teks
          </p>
          <div className="prose prose-sm max-w-none whitespace-pre-line text-sm text-[#1A1F1A]" dangerouslySetInnerHTML={{ __html: sanitizeHtml(row.text_answer) }} />
        </div>
      )}
    </div>
  )
}

export default SubmissionContent
