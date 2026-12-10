import { useState } from 'react'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { initials } from '../CourseAdmin/insights/insightUtils'

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  lg: 'h-16 w-16 text-xl',
}

/** Foto profil siswa, atau inisial bila tidak ada / gagal dimuat. */
export default function StudentAvatar({ name, avatar, size = 'sm' }: { name: string; avatar?: string | null; size?: keyof typeof SIZES }) {
  const [failed, setFailed] = useState(false)
  const cls = `${SIZES[size]} shrink-0 rounded-full`
  if (avatar && !failed) {
    return <img src={getAssetUrl(avatar)} alt="" onError={() => setFailed(true)} className={`${cls} object-cover`} referrerPolicy="no-referrer" />
  }
  return (
    <span className={`${cls} flex items-center justify-center bg-[#F0F7E0] font-bold text-[#1A4602]`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
