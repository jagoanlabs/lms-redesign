/**
 * COURSE CATEGORY API
 *
 * Fungsi yang tersedia:
 * - getCourseCategories: Ambil semua kategori kursus
 */

// API untuk Course Category
import axios from 'axios'
import { API_BASE_URL, getToken, cachedRequest } from '../config'

// Endpoint GET categories bisa dikonfigurasi lewat env
export const CATEGORIES_ENDPOINT =
  (import.meta && import.meta.env && import.meta.env.VITE_CATEGORIES_ENDPOINT) ||
  '/categories'

// Ambil semua kategori kursus
export async function getCourseCategories() {
  try {
    // Gunakan instance publik TANPA interceptors agar tidak redirect ke /login saat user belum login
    const publicApi = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      // withCredentials: false, // biarkan default
    })

    const token = getToken()
    const headers = token
      ? { Authorization: `Bearer ${token}` }
      : undefined

    // Coba beberapa endpoint umum: selalu sertakan '/categories'
    const endpointsToTry = [
      CATEGORIES_ENDPOINT, // env override jika ada
      '/categories', // default utama aplikasi
      '/course-categories',
      '/courses/categories',
      '/category',
    ]

    for (const ep of endpointsToTry) {
      try {
        // '/categories' dipakai bersama Navbar (getAllCategories), jadi lewat cache yang sama
        const resJson =
          ep === '/categories'
            ? await cachedRequest('/categories', () =>
                publicApi.get(ep, { headers }).then((res) => res.data),
              )
            : (await publicApi.get(ep, { headers }))?.data
        const candidates = [
          resJson?.data?.data,
          resJson?.data?.categories,
          resJson?.categories,
          resJson?.results,
          resJson?.data,
          resJson,
        ]
        const found = candidates.find((c) => Array.isArray(c))
        if (Array.isArray(found)) {
          return found
        }
      } catch {
        // lanjut coba endpoint berikutnya
      }
    }
    // Jika semua gagal, kembalikan [] agar UI tetap jalan
    return []
  } catch {
    // Jangan lempar ke UI; kembalikan [] agar UI tetap berjalan tanpa pesan error yang mengganggu
    return []
  }
}
