import type {
  SystemComponentItem,
  SystemComponentType,
} from '../../../utils/api/systemComponents/systemComponentApi'
import { SOCIAL_ICON_OPTIONS } from '../../../utils/socialIcons'

/** Urutan tampil di situs: `order` naik, lalu yang dibuat lebih dulu. */
export function sortByOrder(items: SystemComponentItem[]): SystemComponentItem[] {
  return [...items].sort(
    (a, b) =>
      (a.order ?? 0) - (b.order ?? 0) ||
      String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')),
  )
}

export function itemsOfType(items: SystemComponentItem[], type: SystemComponentType) {
  return sortByOrder(items.filter((item) => item.type === type))
}

export function summarize(items: SystemComponentItem[]) {
  const active = items.filter((item) => item.is_active).length
  return { total: items.length, active, hidden: items.length - active }
}

/**
 * Perubahan `order` untuk memindahkan satu item satu langkah.
 * Urutan dinormalkan menjadi 0..n-1, sehingga data lama yang semua `order`-nya 0
 * tetap bisa diurutkan. Hanya item yang nilainya berubah yang dikembalikan.
 */
export function moveItem(
  sorted: SystemComponentItem[],
  id: string,
  direction: -1 | 1,
): Array<{ id: string; order: number }> {
  const from = sorted.findIndex((item) => item.id === id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= sorted.length) return []

  const next = [...sorted]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
    .map((item, index) => ({ id: item.id, order: index, changed: item.order !== index }))
    .filter((entry) => entry.changed)
    .map(({ id: itemId, order }) => ({ id: itemId, order }))
}

/** Urutan untuk item baru: setelah item terakhir. */
export function nextOrder(items: SystemComponentItem[]): number {
  return items.reduce((max, item) => Math.max(max, (item.order ?? 0) + 1), 0)
}

/** Pilih ikon dari nama platform yang diketik, misal "instagram" -> FaInstagram. */
export function guessSocialIcon(platform: string): string | null {
  const text = platform.trim().toLowerCase()
  if (!text) return null
  const aliases: Record<string, string> = {
    twitter: 'FaXTwitter',
    x: 'FaXTwitter',
    wa: 'FaWhatsapp',
    mail: 'FaEnvelope',
    web: 'FaGlobe',
    situs: 'FaGlobe',
  }
  if (aliases[text]) return aliases[text]
  const match = SOCIAL_ICON_OPTIONS.find((option) =>
    text.includes(option.label.split(' ')[0].toLowerCase()),
  )
  return match?.name ?? null
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']

/** Pesan galat untuk file gambar, atau null bila valid. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Format gambar harus JPG, PNG, atau WEBP'
  if (file.size > MAX_IMAGE_BYTES) return 'Ukuran gambar maksimal 2 MB'
  return null
}
