/**
 * Normalisasi teks deskripsi agar rapi di editor (Quill) maupun di halaman publik.
 *
 * Masalah yang ditangani: deskripsi sering berupa teks biasa / Markdown (dari textarea
 * "Tambah Kursus" atau tempelan dari ChatGPT/Docs) dengan baris baru dan `**tebal**`.
 * Bila teks itu dimasukkan langsung sebagai HTML, semua baris baru dilebur jadi satu
 * paragraf dan tanda `**` tampil apa adanya. Helper ini mengubahnya menjadi HTML.
 */

const BLOCK_TAG = /<\/?(p|div|br|ul|ol|li|h[1-6]|blockquote|pre|table|strong|em|b|i|u|a|span)\b[^>]*>/i

/** True bila string sudah berisi markup HTML. */
export const isHtml = (value: string): boolean => BLOCK_TAG.test(value)

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Ubah format inline Markdown sederhana (**tebal**, __tebal__, *miring*) menjadi HTML. */
const inlineMarkdown = (s: string): string =>
  s
    .replace(/\*\*(?=\S)([^*]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(?=\S)([^_]+?)__/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*(?=\S)([^*\n]+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')

const BULLET = /^\s*(?:[-*•–]|•)\s+(.*)$/
const ORDERED = /^\s*\d+[.)]\s+(.*)$/
const HEADING = /^\s*#{1,6}\s+(.*)$/

/** Ubah teks biasa / Markdown ringan menjadi HTML berparagraf dengan list. */
export function plainTextToHtml(text: string): string {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null
  let para: string[] = []

  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map((l) => inlineMarkdown(escapeHtml(l.trim()))).join('<br>')}</p>`)
    para = []
  }
  const flushList = () => {
    if (list) out.push(`<${list.type}>${list.items.map((i) => `<li>${i}</li>`).join('')}</${list.type}>`)
    list = null
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!line.trim()) {
      flushPara()
      flushList()
      continue
    }
    const bullet = line.match(BULLET)
    const ordered = !bullet && line.match(ORDERED)
    const heading = !bullet && !ordered && line.match(HEADING)
    if (bullet || ordered) {
      flushPara()
      const type = bullet ? 'ul' : 'ol'
      if (!list || list.type !== type) {
        flushList()
        list = { type, items: [] }
      }
      const match = (bullet || ordered) as RegExpMatchArray
      list.items.push(inlineMarkdown(escapeHtml(match[1].trim())))
    } else if (heading) {
      flushPara()
      flushList()
      out.push(`<h3>${inlineMarkdown(escapeHtml(heading[1].trim()))}</h3>`)
    } else {
      flushList()
      para.push(line)
    }
  }
  flushPara()
  flushList()
  return out.join('')
}

/**
 * Pastikan deskripsi berbentuk HTML yang rapi:
 * - teks biasa / Markdown → HTML berparagraf & list,
 * - HTML yang masih memuat `**tebal**` literal → diubah jadi <strong>.
 */
export function normalizeRichText(value?: string | null): string {
  if (!value) return ''
  const str = String(value)
  if (!str.trim()) return ''
  if (!isHtml(str)) return plainTextToHtml(str)
  // Hanya ubah teks di luar tag agar atribut HTML tidak tersentuh.
  return str.replace(/(^|>)([^<]+)/g, (_m, lead: string, text: string) => lead + inlineMarkdown(text))
}

/** True bila teks tempelan tampak seperti Markdown/teks berbaris yang perlu dikonversi. */
export const looksLikeStructuredText = (text: string): boolean =>
  /\n/.test(text) || /\*\*[^*]+\*\*/.test(text) || /__[^_]+__/.test(text)
