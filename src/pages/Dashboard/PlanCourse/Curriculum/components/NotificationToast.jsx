import React, { useState, useEffect } from 'react'
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa'

const NotificationToast = ({ 
  isVisible, 
  message, 
  type = 'success', 
  duration = 1500, 
  onClose 
}) => {
  const [show, setShow] = useState(isVisible)

  useEffect(() => {
    setShow(isVisible)
    
    if (isVisible) {
      const timer = setTimeout(() => {
        setShow(false)
        setTimeout(() => onClose?.(), 300) // Wait for animation to complete
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [isVisible, duration, onClose])

  if (!show) return null

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FaCheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <FaExclamationCircle className="w-6 h-6 text-red-500" />
      case 'info':
        return <FaInfoCircle className="w-6 h-6 text-blue-500" />
      default:
        return <FaCheckCircle className="w-6 h-6 text-green-500" />
    }
  }

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200'
      case 'error':
        return 'bg-red-50 border-red-200'
      case 'info':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-green-50 border-green-200'
    }
  }

  const getTextColor = () => {
    switch (type) {
      case 'success':
        return 'text-green-800'
      case 'error':
        return 'text-red-800'
      case 'info':
        return 'text-blue-800'
      default:
        return 'text-green-800'
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right-5 duration-300">
      <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg border shadow-lg ${getBgColor()}`}>
        {getIcon()}
        <span className={`font-medium ${getTextColor()}`}>
          {message}
        </span>
        <button
          onClick={() => {
            setShow(false)
            setTimeout(() => onClose?.(), 300)
          }}
          className={`ml-2 ${getTextColor()} hover:opacity-70 transition-opacity`}
        >
          <FaTimes className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default NotificationToast
