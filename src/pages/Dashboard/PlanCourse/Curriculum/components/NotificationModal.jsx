import React, { useState, useEffect } from 'react'
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa'

const NotificationModal = ({ 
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
        return <FaCheckCircle className="w-8 h-8 text-green-500" />
      case 'error':
        return <FaExclamationCircle className="w-8 h-8 text-red-500" />
      case 'info':
        return <FaInfoCircle className="w-8 h-8 text-blue-500" />
      default:
        return <FaCheckCircle className="w-8 h-8 text-green-500" />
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
      <div className={`relative flex flex-col items-center space-y-4 px-8 py-6 rounded-xl border shadow-2xl max-w-md mx-4 ${getBgColor()} animate-in zoom-in-95 duration-300`}>
        {/* Close button */}
        <button
          onClick={() => {
            setShow(false)
            setTimeout(() => onClose?.(), 300)
          }}
          className={`absolute top-3 right-3 ${getTextColor()} hover:opacity-70 transition-opacity`}
        >
          <FaTimes className="w-5 h-5" />
        </button>
        
        {/* Icon */}
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        
        {/* Message */}
        <div className="text-center">
          <p className={`text-base font-semibold ${getTextColor()}`}>
            {message}
          </p>
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
          <div 
            className={`h-full ${
              type === 'success' ? 'bg-green-500' : 
              type === 'error' ? 'bg-red-500' : 'bg-blue-500'
            }`}
            style={{
              width: '100%',
              animation: `progress-shrink ${duration}ms linear forwards`
            }}
          />
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes progress-shrink {
            from { width: 100%; }
            to { width: 0%; }
          }
        `
      }} />
    </div>
  )
}

export default NotificationModal