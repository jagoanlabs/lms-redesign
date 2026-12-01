import React from 'react'
import { FiUser, FiCreditCard, FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const QuickActionCard = ({ 
  title,
  description,
  icon,
  actionText,
  actionLink,
  type = 'info'
}) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'warning':
        return {
          container: 'bg-yellow-50 border-yellow-200',
          icon: 'text-yellow-600',
          button: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
        }
      case 'info':
        return {
          container: 'bg-blue-50 border-blue-200',
          icon: 'text-blue-600',
          button: 'bg-blue-100 hover:bg-blue-200 text-blue-800'
        }
      case 'success':
        return {
          container: 'bg-green-50 border-green-200',
          icon: 'text-green-600',
          button: 'bg-green-100 hover:bg-green-200 text-green-800'
        }
      default:
        return {
          container: 'bg-gray-50 border-gray-200',
          icon: 'text-gray-600',
          button: 'bg-gray-100 hover:bg-gray-200 text-gray-800'
        }
    }
  }

  const styles = getTypeStyles()

  return (
    <div className={`border-l-4 ${styles.container} p-4 rounded-r-lg shadow-sm`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {React.createElement(icon, { className: `h-5 w-5 ${styles.icon}` })}
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-gray-900 mb-1">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            {description}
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
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuickActionCard
