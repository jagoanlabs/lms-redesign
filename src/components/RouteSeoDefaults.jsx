import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applySeo, DEFAULT_DESCRIPTION, SITE_NAME } from '../utils/seo'
import { isNoindexPath } from '../utils/seoPaths'

/**
 * Tag SEO bawaan setiap kali route berganti: halaman privat diberi noindex, halaman
 * publik kembali ke judul dan deskripsi umum. Halaman publik yang memanggil useSeo()
 * menimpanya sesudah ini (efek anak berjalan setelah komponen ini dirender lebih dulu).
 */
const RouteSeoDefaults = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    applySeo(
      {
        title: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        noindex: isNoindexPath(pathname),
      },
      { origin: window.location.origin, pathname },
    )
  }, [pathname])

  return null
}

export default RouteSeoDefaults
