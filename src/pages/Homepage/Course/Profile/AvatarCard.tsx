import React, { useState } from 'react'
import { Mail } from 'lucide-react'
import { FaLinkedinIn, FaYoutube, FaInstagram } from 'react-icons/fa'
import type { IconType } from 'react-icons'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import type { Mentor } from '../../../../types/course'

const formatSocialLink = (url?: string): string | null => {
  if (!url) return null
  return url.endsWith('/') ? url.slice(0, -1) : url
}

const normalizeEmail = (raw?: string): string | null => {
  if (!raw || typeof raw !== 'string') return null
  const e = raw.trim()
  if (e === '') return null
  if (/^mailto:/i.test(e)) return e
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!re.test(e)) return null
  return `mailto:${e}`
}

const normalizeUrl = (raw?: string): string | null => {
  if (!raw || typeof raw !== 'string') return null
  let u = raw.trim()
  if (u === '') return null
  if (!/^https?:\/\//i.test(u)) {
    u = 'https://' + u
  }
  const formatted = formatSocialLink(u)
  if (!formatted) return null
  try {
    new URL(formatted)
    return formatted
  } catch {
    return null
  }
}

interface SocialItem {
  key: string
  href: string
  label: string
  title: string
  icon: IconType
}

interface AvatarCardProps {
  mentor: Mentor
}

const AvatarCard: React.FC<AvatarCardProps> = ({ mentor }) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const emailUrl = normalizeEmail(
    mentor?.email || mentor?.mail || mentor?.contact_email,
  )
  const linkedinUrl = normalizeUrl(mentor?.linkedin)
  const instagramUrl = normalizeUrl(mentor?.instagram)
  const youtubeUrl = normalizeUrl(mentor?.youtube)

  const socialItems: SocialItem[] = [
    linkedinUrl && {
      key: 'linkedin',
      href: linkedinUrl,
      label: 'LinkedIn Profile',
      title: 'LinkedIn',
      icon: FaLinkedinIn,
    },
    instagramUrl && {
      key: 'instagram',
      href: instagramUrl,
      label: 'Instagram Profile',
      title: 'Instagram',
      icon: FaInstagram,
    },
    youtubeUrl && {
      key: 'youtube',
      href: youtubeUrl,
      label: 'YouTube Channel',
      title: 'YouTube',
      icon: FaYoutube,
    },
  ].filter((item): item is SocialItem => Boolean(item))

  const initial = mentor?.name?.charAt(0)?.toUpperCase() || 'M'

  return (
    <div className="bg-white rounded-[20px] border border-[#DDEADD] shadow-[0_1px_3px_0_rgba(8,21,1,0.06)] p-6 sm:p-8 flex flex-col items-center text-center">
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full ring-4 ring-[#F0F7E0] overflow-hidden bg-[#F0F7E0] mb-5">
        {mentor?.profile && !imageError ? (
          <>
            {!imageLoaded && (
              <div className="absolute inset-0 bg-[#F0F7E0] animate-pulse" />
            )}
            <img
              src={getAssetUrl(mentor.profile)}
              alt={mentor?.name || 'Mentor'}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageError(true)
                setImageLoaded(true)
              }}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F0F7E0] text-[#1A4602]">
            <span className="text-4xl font-bold">{initial}</span>
          </div>
        )}
      </div>

      <h2 className="text-lg sm:text-xl font-bold text-[#1A1F1A] leading-snug">
        {mentor?.name || 'Nama Mentor'}
      </h2>
      <p className="text-sm font-medium text-[#587B18] mt-1">
        {mentor?.job_role || 'Mentor'}
      </p>

      <div className="w-full border-t border-[#F0F7E0] my-5" />

      <p className="text-xs font-semibold uppercase tracking-wider text-[#4A5A4A] mb-3">
        Kontak & Tautan
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {emailUrl ? (
          <a
            href={emailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#DDEADD] bg-[#F7FAF7] text-[#587B18] hover:bg-[#587B18] hover:text-white hover:border-[#587B18] transition-all duration-200"
            aria-label="Kirim Email"
            title="Kirim Email"
          >
            <Mail className="w-5 h-5" />
          </a>
        ) : (
          <div
            className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#DDEADD] bg-[#F7FAF7] text-[#8E9B8E] cursor-not-allowed"
            aria-disabled="true"
            title="Email tidak tersedia"
          >
            <Mail className="w-5 h-5" />
          </div>
        )}

        {socialItems.map(({ key, href, label, title, icon }) => {
          const SocialIcon = icon
          return (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#DDEADD] bg-[#F7FAF7] text-[#587B18] hover:bg-[#587B18] hover:text-white hover:border-[#587B18] transition-all duration-200"
              aria-label={label}
              title={title}
            >
              <SocialIcon className="w-5 h-5" />
            </a>
          )
        })}
      </div>
    </div>
  )
}

export default AvatarCard
