// Data & aturan untuk meninjau pengajuan mentor (dipakai tabel dan panel tinjau).

export interface PendingMentor {
  id: string | number
  name?: string
  email?: string
  phone_number?: string | null
  address?: string | null
  date_of_birth?: string | null
  affiliate?: string | null
  job_role?: string | null
  bio?: string | null
  experience?: number | null
  skill?: unknown
  contributions?: unknown
  achievements?: unknown
  linkedin?: string | null
  instagram?: string | null
  youtube?: string | null
  profile?: string | null
  registered_at?: string | null
}

/** Data array dari backend bisa berupa array atau string dipisah koma. */
export function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v ?? '').trim()).filter(Boolean)
  if (typeof value === 'string') return value.split(',').map((v) => v.trim()).filter(Boolean)
  return []
}

const filled = (v: unknown) => typeof v === 'string' ? v.trim() !== '' : v != null

/**
 * Field yang wajib diisi mentor di halaman profil (sama dengan useMentorCompleteness),
 * ditambah data yang membantu admin menilai kelayakan.
 */
export function mentorChecklist(m: PendingMentor) {
  return [
    { label: 'Nomor telepon', ok: filled(m.phone_number), required: true },
    { label: 'Alamat', ok: filled(m.address), required: true },
    { label: 'Tanggal lahir', ok: filled(m.date_of_birth), required: true },
    { label: 'Afiliasi / instansi', ok: filled(m.affiliate), required: true },
    { label: 'Pekerjaan / jabatan', ok: filled(m.job_role), required: false },
    { label: 'Bio singkat', ok: filled(m.bio), required: false },
    { label: 'Keahlian', ok: toList(m.skill).length > 0, required: false },
    { label: 'Foto profil', ok: filled(m.profile), required: false },
  ]
}

/** "hari ini", "kemarin", "3 hari lalu" dari tanggal daftar; null bila tidak ada. */
export function waitingLabel(iso?: string | null, now: Date = new Date()): string | null {
  if (!iso) return null
  const t = new Date(iso)
  if (Number.isNaN(t.getTime())) return null
  const day = 24 * 60 * 60 * 1000
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((startOf(now) - startOf(t)) / day)
  if (days <= 0) return 'hari ini'
  if (days === 1) return 'kemarin'
  return `${days} hari lalu`
}
