import React from 'react'
import NotificationBanner from './NotificationBanner'
import { FiX } from 'react-icons/fi'

const NotificationList = ({ 
  notifications, 
  onDismiss, 
  onDismissAll,
  showDismissAll = true 
}) => {
  if (!notifications || notifications.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Header dengan tombol dismiss all */}
      {showDismissAll && notifications.length > 1 && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700">
            Pemberitahuan Penting ({notifications.length})
          </h3>
          <button
            onClick={onDismissAll}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
          >
            <FiX className="h-3 w-3" />
            Tutup Semua
          </button>
        </div>
      )}

      {/* List notifikasi */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <NotificationBanner
            key={notification.id}
            type={notification.type}
            title={notification.title}
            message={notification.message}
            actionText={notification.actionText}
            actionLink={notification.actionLink}
            onDismiss={() => onDismiss(notification.id)}
            dismissible={true}
          />
        ))}
      </div>
    </div>
  )
}

export default NotificationList
