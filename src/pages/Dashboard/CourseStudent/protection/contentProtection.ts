/** Utilitas perlindungan materi: blok salin/unduh/cetak dan watermark identitas peserta. */

/** Elemen yang tetap boleh disalin/ditempel (catatan, jawaban tugas, ulasan). */
export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el || typeof el.closest !== 'function') return false
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"], [data-allow-copy]'))
}

/** Pintasan yang diblok di halaman belajar: simpan, cetak, lihat sumber. */
export function isBlockedShortcut(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey'>): boolean {
  if (!(e.ctrlKey || e.metaKey)) return false
  const key = e.key.toLowerCase()
  return key === 's' || key === 'p' || key === 'u'
}

export function maskEmail(email: string | null | undefined): string {
  const value = String(email ?? '').trim()
  const at = value.indexOf('@')
  if (at < 1) return value
  const name = value.slice(0, at)
  return `${name.slice(0, Math.min(3, name.length))}***${value.slice(at)}`
}

/** Teks watermark: nama · email tersamar · tanggal. */
export function watermarkText(name: string | null | undefined, email: string | null | undefined, now: Date = new Date()): string {
  const date = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  return [String(name ?? '').trim() || 'Peserta', maskEmail(email), date].filter(Boolean).join(' · ')
}

/** Ubah tautan Google Drive ke mode pratinjau (tanpa antarmuka unduh Drive). */
export function toDrivePreview(url: string): string {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/)
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : url
}

export const fileExt = (url: string | null | undefined) => {
  const clean = String(url ?? '').split(/[?#]/)[0]
  return clean.includes('.') ? clean.split('.').pop()!.toLowerCase() : ''
}

export type LectureKind = 'video' | 'document' | 'audio' | 'reading' | 'quiz' | 'assignment'

export function lectureKind(l: { originalContentType?: string | null; videoUrl?: string | null; slideUrl?: string | null; audioUrl?: string | null }): LectureKind {
  if (l.originalContentType === 'quiz') return 'quiz'
  if (l.originalContentType === 'assignment') return 'assignment'
  if (l.videoUrl) return 'video'
  if (l.slideUrl) return 'document'
  if (l.audioUrl) return 'audio'
  return 'reading'
}

export const LECTURE_KIND_LABEL: Record<LectureKind, string> = {
  video: 'Video',
  document: 'Dokumen',
  audio: 'Audio',
  reading: 'Bacaan',
  quiz: 'Kuis',
  assignment: 'Tugas',
}

/** Materi berikutnya (lintas bab) atau null bila ini materi terakhir. */
export function nextLecture<T extends { lectures?: unknown[] }>(sections: T[], s: number, l: number): { section: number; lecture: number } | null {
  if (l + 1 < (sections[s]?.lectures?.length ?? 0)) return { section: s, lecture: l + 1 }
  for (let i = s + 1; i < sections.length; i++) if ((sections[i].lectures?.length ?? 0) > 0) return { section: i, lecture: 0 }
  return null
}

export const notesKey = (courseId: string | number, lectureId: string | number) => `lms_notes:${courseId}:${lectureId}`
