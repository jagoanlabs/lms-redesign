import axios from 'axios'
import { API_BASE_URL, BASE_URL, getHeaders } from '../config/baseApi'
import { cachedRequest } from '../config/requestCache'

export type SystemComponentType = 'hero_image' | 'login_image' | 'social_link'

export interface SystemComponentItem {
  id: string
  type: SystemComponentType
  key: string | null
  title: string | null
  subtitle: string | null
  description: string | null
  value: string | null
  icon: string | null
  order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * URL file unggahan backend, selalu lewat alamat backend yang dikonfigurasi (baseUrl).
 *
 * Backend mengembalikan URL lengkap yang dibuat dari APP_URL dan request. Di belakang
 * proxy hasilnya bisa http:// (diblokir di halaman https) atau localhost bila APP_URL
 * keliru. URL /storage/... milik backend sendiri dibangun ulang dari baseUrl;
 * URL eksternal (CDN lain) dibiarkan.
 */
export function normalizeAssetUrl(raw: string | null | undefined, baseUrl: string): string {
  if (!raw) return ''
  if (raw.startsWith('data:') || raw.startsWith('blob:')) return raw

  if (/^(https?:)?\/\//i.test(raw)) {
    try {
      const url = new URL(raw, baseUrl)
      const base = new URL(baseUrl)
      const storageAt = url.pathname.indexOf('/storage/')
      const ownHost = url.hostname === base.hostname || LOCAL_HOSTS.has(url.hostname)
      if (ownHost && storageAt >= 0) {
        return `${baseUrl}${url.pathname.slice(storageAt)}${url.search}`
      }
    } catch {
      // bukan URL valid: pakai apa adanya
    }
    return raw
  }

  const clean = raw.startsWith('/') ? raw : `/${raw}`
  return clean.startsWith('/storage/') ? `${baseUrl}${clean}` : `${baseUrl}/storage${clean}`
}

export function resolveSystemAssetUrl(raw?: string | null): string {
  return normalizeAssetUrl(raw, BASE_URL)
}

function extractErrorMessage(err: unknown, fallback: string): string {
  const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
  if (e?.response?.data?.errors) {
    const firstErr = Object.values(e.response.data.errors).flat()[0]
    if (firstErr) return firstErr
  }
  return e?.response?.data?.message || e?.message || fallback
}

let publicComponentsCachePromise: Promise<SystemComponentItem[]> | null = null

export function invalidateSystemComponentsCache(): void {
  publicComponentsCachePromise = null
}

export async function getPublicSystemComponents(
  type?: SystemComponentType,
): Promise<SystemComponentItem[]> {
  try {
    if (!publicComponentsCachePromise) {
      publicComponentsCachePromise = axios
        .get(`${API_BASE_URL}/system-components`, {
          headers: { Accept: 'application/json' },
        })
        .then((res) => (Array.isArray(res.data?.data) ? res.data.data : []))
        .catch(() => {
          publicComponentsCachePromise = null
          return []
        })
    }
    const all = await publicComponentsCachePromise
    return type ? all.filter((item) => item.type === type) : all
  } catch {
    return []
  }
}

export async function getAdminSystemComponents(
  type?: SystemComponentType,
): Promise<SystemComponentItem[]> {
  try {
    const res = await axios.get(`${API_BASE_URL}/admin/system-components`, {
      params: type ? { type } : undefined,
      headers: getHeaders(true),
    })
    return Array.isArray(res.data?.data) ? res.data.data : []
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal memuat komponen sistem'))
  }
}

export async function getSystemComponentById(id: string): Promise<SystemComponentItem> {
  try {
    const res = await axios.get(`${API_BASE_URL}/system-components/${id}`, {
      headers: getHeaders(true),
    })
    return res.data?.data
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal memuat detail komponen sistem'))
  }
}

export async function createSystemComponent(
  formData: FormData,
): Promise<SystemComponentItem> {
  try {
    const res = await axios.post(`${API_BASE_URL}/system-components`, formData, {
      headers: getHeaders(false),
    })
    invalidateSystemComponentsCache()
    return res.data?.data
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal menambahkan komponen sistem'))
  }
}

export async function updateSystemComponent(
  id: string,
  formData: FormData,
): Promise<SystemComponentItem> {
  try {
    const res = await axios.post(`${API_BASE_URL}/system-components/${id}`, formData, {
      headers: getHeaders(false),
    })
    invalidateSystemComponentsCache()
    return res.data?.data
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal memperbarui komponen sistem'))
  }
}

export async function deleteSystemComponent(id: string): Promise<void> {
  try {
    await axios.delete(`${API_BASE_URL}/system-components/${id}`, {
      headers: getHeaders(true),
    })
    invalidateSystemComponentsCache()
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal menghapus komponen sistem'))
  }
}

export interface LandingStats {
  total_participants: number
  total_courses: number
  satisfaction_rate: number
}

export async function getLandingStats(): Promise<LandingStats | null> {
  try {
    const body = await cachedRequest('/landing-stats', () =>
      axios
        .get(`${API_BASE_URL}/landing-stats`, { headers: { Accept: 'application/json' } })
        .then((res) => res.data),
    )
    const d = body?.data
    if (!d) return null
    return {
      total_participants: Number(d.total_participants) || 0,
      total_courses: Number(d.total_courses) || 0,
      satisfaction_rate: Number(d.satisfaction_rate) || 0,
    }
  } catch {
    return null
  }
}
