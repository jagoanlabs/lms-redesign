import React from 'react'
import type { NotificationView } from '../../hooks/queries/notifications'
import { notificationVisual } from './notificationVisual'

/** Kotak ikon notifikasi; titik hijau menandai belum dibaca. */
const NotificationAvatar: React.FC<{ view: NotificationView; unread?: boolean; size?: 'sm' | 'md' }> = ({ view, unread, size = 'md' }) => {
  const { icon: Icon, tile } = notificationVisual(view)
  const box = size === 'sm' ? 'h-10 w-10 rounded-xl' : 'h-12 w-12 rounded-2xl'
  return (
    <span className={`relative flex flex-shrink-0 items-center justify-center ring-1 ring-inset ${box} ${tile}`} aria-hidden="true">
      <Icon className={size === 'sm' ? 'h-[18px] w-[18px]' : 'h-5 w-5'} />
      {unread && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-red-500" />}
    </span>
  )
}

export default NotificationAvatar
