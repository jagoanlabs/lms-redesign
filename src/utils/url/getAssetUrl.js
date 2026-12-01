import { BASE_URL } from '../api/config/baseApi'

// Build asset URL using envs:
// - VITE_STORAGE_URL (full origin) overrides BASE_URL
// - VITE_ASSET_PREFIX (default: 'storage'), set to 'api' to switch
export function getAssetUrl(path) {
  if (!path) return ''
  const url = String(path)
  if (/^https?:\/\//i.test(url)) return url

  const base = (import.meta.env.VITE_STORAGE_URL || BASE_URL || '').replace(/\/+$/, '')
  const prefix = (import.meta.env.VITE_ASSET_PREFIX || 'storage').replace(/^\/+|\/+$/g, '')

  const clean = url.replace(/^\/+/, '')

  if (prefix && (clean.startsWith(prefix + '/') || clean === prefix)) {
    return `${base}/${clean}`
  }

  if (clean.startsWith('public/')) {
    return `${base}/${clean}`
  }

  return prefix ? `${base}/${prefix}/${clean}` : `${base}/${clean}`
}

export default getAssetUrl
