import React from 'react'
import { FiAlertCircle, FiX, FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const NotificationBanner = ({ 
  type = 'warning', 
  title, 
  message, 
  actionText, 
  actionLink, 
  onDismiss,
  dismissible = true 
}) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'warning':
        return {
          container: 'bg-yellow-50 border-yellow-200 text-yellow-800',
          icon: 'text-yellow-600',
          button: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
        }
      case 'info':
        return {
          container: 'bg-blue-50 border-blue-200 text-blue-800',
          icon: 'text-blue-600',
          button: 'bg-blue-100 hover:bg-blue-200 text-blue-800'
        }
      case 'error':
        return {
          container: 'bg-red-50 border-red-200 text-red-800',
          icon: 'text-red-600',
          button: 'bg-red-100 hover:bg-red-200 text-red-800'
        }
      default:
        return {
          container: 'bg-gray-50 border-gray-200 text-gray-800',
          icon: 'text-gray-600',
          button: 'bg-gray-100 hover:bg-gray-200 text-gray-800'
        }
    }
  }

  const styles = getTypeStyles()

  return (
    <div className={`border-l-4 ${styles.container} p-4 mb-6 rounded-r-lg shadow-sm`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <FiAlertCircle className={`h-5 w-5 ${styles.icon}`} />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium mb-1">
            {title}
          </h3>
          <p className="text-sm mb-3">
            {message}
          </p>
          <div className="flex items-center gap-3">
            {actionLink && (
              <Link
                to={actionLink}
                className={`inline-flex items-center px-3 py-2 text-xs font-medium rounded-md transition-colors ${styles.button}`}
              >
                {actionText}
                <FiArrowRight className="ml-1 h-3 w-3" />
              </Link>
            )}
            {dismissible && onDismiss && (
              <button
                onClick={onDismiss}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Tutup notifikasi"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotificationBanner
