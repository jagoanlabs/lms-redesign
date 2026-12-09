import DOMPurify from 'dompurify'

/**
 * Bersihkan HTML dari editor (deskripsi kursus, subbab, materi) sebelum dirender
 * dengan dangerouslySetInnerHTML. Menghapus <script>, atribut event (onerror, onclick, ...),
 * dan URL javascript:, tetapi mempertahankan format teks dari editor (bold, list, link, dll).
 *
 * Wajib dipakai untuk semua konten yang ditulis user, karena konten bisa dikirim
 * langsung ke API tanpa melewati editor.
 */
export function sanitizeHtml(html?: string | null): string {
  if (!html) return ''
  return DOMPurify.sanitize(html)
}
