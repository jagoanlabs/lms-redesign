import type { Course } from '../types/course'

const MYSQL_DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/

function toTimestamp(v: unknown): number {
  if (!v) return Number.NaN
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') {
    return v > 1e12 ? v : v * 1000
  }
  if (typeof v === 'string') {
    const trimmed = v.trim()
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed)
      return n > 1e12 ? n : n * 1000
    }
    if (MYSQL_DATE_ONLY_RE.test(trimmed)) {
      const tLocal = new Date(`${trimmed}T00:00:00`).getTime()
      if (!Number.isNaN(tLocal)) return tLocal
    }
  }
  const t = new Date(String(v)).getTime()
  return Number.isNaN(t) ? Number.NaN : t
}

function pickDate(obj: Record<string, any>): unknown {
  return (
    obj?.created_at ??
    obj?.createdAt ??
    obj?.created_date ??
    obj?.date_created ??
    obj?.updated_at ??
    obj?.updatedAt ??
    obj?.published_at ??
    obj?.publishedAt ??
    null
  )
}

/**
 * Sort courses newest-first deterministically using created/updated timestamps and ID fallback.
 */
export function sortCoursesNewest<T extends Course>(arr: T[]): T[] {
  if (!Array.isArray(arr)) return []
  return [...arr].sort((a, b) => {
    try {
      const aTime = toTimestamp(pickDate(a as Record<string, any>))
      const bTime = toTimestamp(pickDate(b as Record<string, any>))
      const aValid = !Number.isNaN(aTime) && aTime > 0
      const bValid = !Number.isNaN(bTime) && bTime > 0

      if (aValid && bValid) {
        if (bTime !== aTime) return bTime - aTime
        const aUpd = toTimestamp((a as any)?.updated_at ?? (a as any)?.updatedAt ?? null)
        const bUpd = toTimestamp((b as any)?.updated_at ?? (b as any)?.updatedAt ?? null)
        const aUpdValid = !Number.isNaN(aUpd) && aUpd > 0
        const bUpdValid = !Number.isNaN(bUpd) && bUpd > 0
        if (aUpdValid && bUpdValid && bUpd !== aUpd) return bUpd - aUpd
        if (aUpdValid && !bUpdValid) return -1
        if (!aUpdValid && bUpdValid) return 1
      } else {
        if (aValid && !bValid) return -1
        if (!aValid && bValid) return 1
      }

      const aIdStr = (a?.id ?? '').toString()
      const bIdStr = (b?.id ?? '').toString()
      if (aIdStr && bIdStr) return bIdStr.localeCompare(aIdStr)
      if (aIdStr && !bIdStr) return -1
      if (!aIdStr && bIdStr) return 1
      return 0
    } catch {
      return (Number(b?.id) || 0) - (Number(a?.id) || 0)
    }
  })
}

export function getCourseLessonsCount(c: Course): number | null {
  if (!Array.isArray(c?.chapters)) return null
  try {
    return c.chapters.reduce(
      (acc, ch) => acc + (Array.isArray(ch?.sub_chapters) ? ch.sub_chapters.length : 0),
      0,
    )
  } catch {
    return null
  }
}
