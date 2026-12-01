import React, { useEffect } from 'react'
import { IoClose, IoWarning, IoCheckmarkCircle, IoInformationCircle } from 'react-icons/io5'

const Toast = ({ 
  message, 
  type = 'info', // 'success', 'warning', 'error', 'info'
  isVisible, 
  onClose, 
  duration = 5000,
  position = 'top-right' // 'top-right', 'top-center', 'bottom-right', 'bottom-center'
}) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      
      return () => clearTimeout(timer)
    }
  }, [isVisible, duration, onClose])

  if (!isVisible) return null

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 border-green-200',
          text: 'text-green-800',
          icon: <IoCheckmarkCircle className="w-5 h-5 text-green-500" />,
          accent: 'border-l-green-500'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50 border-yellow-200',
          text: 'text-yellow-800',
          icon: <IoWarning className="w-5 h-5 text-yellow-500" />,
          accent: 'border-l-yellow-500'
        }
      case 'error':
        return {
          bg: 'bg-red-50 border-red-200',
          text: 'text-red-800',
          icon: <IoWarning className="w-5 h-5 text-red-500" />,
          accent: 'border-l-red-500'
        }
      default: // info
        return {
          bg: 'bg-blue-50 border-blue-200',
          text: 'text-blue-800',
          icon: <IoInformationCircle className="w-5 h-5 text-blue-500" />,
          accent: 'border-l-blue-500'
        }
    }
  }

  const getPositionStyles = () => {
    switch (position) {
      case 'top-center':
        return 'top-4 left-1/2 transform -translate-x-1/2'
      case 'bottom-right':
        return 'bottom-4 right-4'
      case 'bottom-center':
        return 'bottom-4 left-1/2 transform -translate-x-1/2'
      default: // top-right
        return 'top-4 right-4'
    }
  }

  const styles = getTypeStyles()

  return (
    <div className={`fixed ${getPositionStyles()} z-50 max-w-md w-full mx-4 animate-in slide-in-from-top-2 duration-300`}>
      <div className={`${styles.bg} ${styles.accent} border border-l-4 rounded-lg shadow-lg p-4`}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            {styles.icon}
          </div>
          <div className={`flex-1 ${styles.text}`}>
            <p className="text-sm font-medium leading-relaxed">
              {message}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`flex-shrink-0 ${styles.text} hover:opacity-70 transition-opacity`}
          >
            <IoClose className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default Toast
