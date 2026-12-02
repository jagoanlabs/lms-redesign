/**
 * Format numeric or numeric-string value to Indonesian Rupiah.
 */
export function formatRupiah(
  value: number | string | null | undefined,
  freeLabel = 'GRATIS',
): string {
  if (value === null || value === undefined || value === '') return ''
  const num = Number(value)
  if (Number.isNaN(num)) return ''
  if (num === 0) return freeLabel
  return `Rp${num.toLocaleString('id-ID')}`
}

/**
 * Remove HTML tags from rich-text strings safely for plain-text previews.
 */
export function stripHtml(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return ''
  return raw.replace(/<[^>]*>/g, '').trim()
}

/**
 * Truncate plain text to maxLength with ellipsis.
 */
export function truncateText(text: string, maxLength = 90): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 3)}…`
}
