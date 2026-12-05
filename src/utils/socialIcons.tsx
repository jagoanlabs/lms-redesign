import React from 'react'
import {
  FaEnvelope,
  FaFacebookF,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'

export const SOCIAL_ICON_OPTIONS: Array<{
  name: string
  label: string
  Icon: React.ComponentType<{ className?: string }>
}> = [
  { name: 'FaInstagram', label: 'Instagram', Icon: FaInstagram },
  { name: 'FaLinkedin', label: 'LinkedIn', Icon: FaLinkedinIn },
  { name: 'FaFacebook', label: 'Facebook', Icon: FaFacebookF },
  { name: 'FaYoutube', label: 'YouTube', Icon: FaYoutube },
  { name: 'FaTiktok', label: 'TikTok', Icon: FaTiktok },
  { name: 'FaXTwitter', label: 'X / Twitter', Icon: FaXTwitter },
  { name: 'FaWhatsapp', label: 'WhatsApp', Icon: FaWhatsapp },
  { name: 'FaGithub', label: 'GitHub', Icon: FaGithub },
  { name: 'FaEnvelope', label: 'Email', Icon: FaEnvelope },
  { name: 'FaGlobe', label: 'Website', Icon: FaGlobe },
]

export function renderSocialIcon(
  iconName?: string | null,
  keyFallback?: string | null,
  className = 'w-4 h-4',
): React.ReactNode {
  const byName = iconName
    ? SOCIAL_ICON_OPTIONS.find(
        (opt) => opt.name.toLowerCase() === iconName.trim().toLowerCase(),
      )
    : undefined

  if (byName) {
    const IconComp = byName.Icon
    return <IconComp className={className} />
  }

  const keyLower = (keyFallback || '').toLowerCase()
  const byKey = SOCIAL_ICON_OPTIONS.find((opt) =>
    keyLower.includes(opt.label.split(' ')[0].toLowerCase()),
  )
  const FallbackIcon = byKey?.Icon || FaGlobe
  return <FallbackIcon className={className} />
}
