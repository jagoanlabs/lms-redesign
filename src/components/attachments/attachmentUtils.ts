import api from '../../utils/api/config/api'

/** Lampiran materi (lecture_resources) yang boleh diunduh peserta. */
export interface Attachment {
  id: string
  title: string
  file_type: 'file' | 'link'
  file_name?: string | null
  file_size?: number | null
  mime_type?: string | null
  link?: string | null
  file_path?: string | null
  download_count?: number
  created_at?: string | null
}

export const MAX_ATTACHMENT_MB = 50
export const MAX_ATTACHMENTS = 20
export const ATTACHMENT_EXTENSIONS = [
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'txt', 'odt', 'ods', 'odp',
  'zip', 'rar', '7z', 'jpg', 'jpeg', 'png', 'webp', 'mp3', 'wav', 'mp4',
]
export const ATTACHMENT_ACCEPT = ATTACHMENT_EXTENSIONS.map((e) => `.${e}`).join(',')

export type AttachmentGroup = 'pdf' | 'doc' | 'sheet' | 'slide' | 'archive' | 'image' | 'audio' | 'video' | 'link' | 'other'

export function extOf(name: string | null | undefined): string {
  const clean = String(name ?? '').split(/[?#]/)[0]
  const i = clean.lastIndexOf('.')
  return i > 0 ? clean.slice(i + 1).toLowerCase() : ''
}

export function attachmentGroup(a: Pick<Attachment, 'file_type' | 'file_name' | 'file_path'>): AttachmentGroup {
  if (a.file_type === 'link') return 'link'
  const ext = extOf(a.file_name || a.file_path)
  if (ext === 'pdf') return 'pdf'
  if (['doc', 'docx', 'odt', 'txt'].includes(ext)) return 'doc'
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return 'sheet'
  if (['ppt', 'pptx', 'odp'].includes(ext)) return 'slide'
  if (['zip', 'rar', '7z'].includes(ext)) return 'archive'
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return 'image'
  if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return 'audio'
  if (['mp4', 'mov', 'webm'].includes(ext)) return 'video'
  return 'other'
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = bytes / 1024 ** i
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1).replace('.', ',')} ${units[i]}`
}

/** Cek sisi klien sebelum unggah; null bila valid. */
export function validateAttachmentFile(file: Pick<File, 'name' | 'size'>): string | null {
  if (!ATTACHMENT_EXTENSIONS.includes(extOf(file.name))) return 'Tipe file tidak didukung.'
  if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) return `Ukuran file maksimal ${MAX_ATTACHMENT_MB} MB.`
  if (file.size === 0) return 'File kosong.'
  return null
}

export const titleFromFileName = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || name

/** Info singkat: "XLSX · 1,2 MB" atau domain tautan. */
export function attachmentMeta(a: Attachment): string {
  if (a.file_type === 'link') {
    try {
      return new URL(String(a.link)).hostname.replace(/^www\./, '')
    } catch {
      return 'Tautan'
    }
  }
  return [extOf(a.file_name || a.file_path).toUpperCase(), formatBytes(a.file_size)].filter(Boolean).join(' · ')
}

export async function uploadAttachment(
  subChapterId: string | number,
  payload: { file?: File; link?: string; title?: string },
  onProgress?: (percent: number) => void,
): Promise<Attachment> {
  const form = new FormData()
  if (payload.file) form.append('file', payload.file)
  if (payload.link) form.append('link', payload.link)
  if (payload.title?.trim()) form.append('title', payload.title.trim())
  const res = await api.post(`/sub-chapters/${subChapterId}/attachments`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  })
  return (res.data?.data ?? res.data) as Attachment
}

export async function deleteAttachment(id: string | number): Promise<void> {
  await api.delete(`/attachments/${id}`)
}

/** Unduh lewat API (perlu login) lalu simpan dengan nama file asli. */
export async function downloadAttachment(a: Attachment, onProgress?: (percent: number) => void): Promise<void> {
  const res = await api.get(`/attachments/${a.id}/download`, {
    responseType: 'blob',
    onDownloadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  })
  const url = URL.createObjectURL(res.data as Blob)
  const link = document.createElement('a')
  link.href = url
  link.download = a.file_name || `${a.title}${extOf(a.file_path) ? `.${extOf(a.file_path)}` : ''}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function apiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })?.response?.data
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined
  return first || data?.message || fallback
}
