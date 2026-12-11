import React from 'react'
import { File, FileArchive, FileAudio, FileImage, FileSpreadsheet, FileText, FileVideo, Link2, Presentation, type LucideIcon } from 'lucide-react'
import { attachmentGroup, type Attachment, type AttachmentGroup } from './attachmentUtils'

const STYLE: Record<AttachmentGroup, { icon: LucideIcon; tile: string }> = {
  pdf: { icon: FileText, tile: 'bg-red-50 text-red-600' },
  doc: { icon: FileText, tile: 'bg-sky-50 text-sky-700' },
  sheet: { icon: FileSpreadsheet, tile: 'bg-emerald-50 text-emerald-700' },
  slide: { icon: Presentation, tile: 'bg-orange-50 text-orange-600' },
  archive: { icon: FileArchive, tile: 'bg-amber-50 text-amber-700' },
  image: { icon: FileImage, tile: 'bg-violet-50 text-violet-600' },
  audio: { icon: FileAudio, tile: 'bg-pink-50 text-pink-600' },
  video: { icon: FileVideo, tile: 'bg-indigo-50 text-indigo-600' },
  link: { icon: Link2, tile: 'bg-[#F0F7E0] text-[#587B18]' },
  other: { icon: File, tile: 'bg-[#F7FAF7] text-[#4A5A4A]' },
}

const AttachmentIcon: React.FC<{ attachment: Pick<Attachment, 'file_type' | 'file_name' | 'file_path'>; size?: 'sm' | 'md' }> = ({ attachment, size = 'md' }) => {
  const { icon: Icon, tile } = STYLE[attachmentGroup(attachment)]
  return (
    <span className={`inline-flex flex-shrink-0 items-center justify-center rounded-lg ${tile} ${size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}`}>
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
    </span>
  )
}

export default AttachmentIcon
