import axios from 'axios'
import { API_BASE_URL, BASE_URL, getHeaders } from '../config/baseApi'

export type SystemComponentType = 'hero_image' | 'login_image' | 'social_link'

export interface SystemComponentItem {
  id: string
  type: SystemComponentType
  key: string | null
  title: string | null
  subtitle: string | null
  value: string | null
  icon: string | null
  order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export function resolveSystemAssetUrl(raw?: string | null): string {
  if (!raw) return ''
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
    return raw
  }
  const clean = raw.startsWith('/') ? raw : `/${raw}`
  if (clean.startsWith('/storage/')) {
    return `${BASE_URL}${clean}`
  }
  return `${BASE_URL}/storage${clean}`
}

function extractErrorMessage(err: unknown, fallback: string): string {
  const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
  if (e?.response?.data?.errors) {
    const firstErr = Object.values(e.response.data.errors).flat()[0]
    if (firstErr) return firstErr
  }
  return e?.response?.data?.message || e?.message || fallback
}

export async function getPublicSystemComponents(
  type?: SystemComponentType,
): Promise<SystemComponentItem[]> {
  try {
    const res = await axios.get(`${API_BASE_URL}/system-components`, {
      params: type ? { type } : undefined,
      headers: { Accept: 'application/json' },
    })
    return Array.isArray(res.data?.data) ? res.data.data : []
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
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Gagal menghapus komponen sistem'))
  }
}
