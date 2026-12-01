import React from 'react'
import { FiCopy, FiTrash2, FiEdit, FiCreditCard } from 'react-icons/fi'

const BankAccountCard = ({
  account,
  onCopyAccount,
  onDeleteAccount,
  onEditAccount,
}) => {
  return (
    <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        {/* Left Section - Bank Info - Mobile Responsive */}
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
          {/* Bank Icon */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-pink-50 rounded-md flex items-center justify-center flex-shrink-0">
            <FiCreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600" />
          </div>
          
          {/* Bank Details */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-base sm:text-lg truncate">
              {account.bank_name}
            </h3>
            <p className="text-gray-600 text-sm sm:text-base mb-2 truncate">
              {account.account_name}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-gray-500 text-xs sm:text-sm">
                No. Rekening:
              </span>
              <div className="flex items-center gap-2">
                <span className="bg-gray-50 px-2 sm:px-3 py-1 rounded text-xs sm:text-sm font-mono text-gray-800 break-all">
                  {account.account_number}
                </span>
                <button
                  onClick={() => onCopyAccount(account.account_number)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 flex-shrink-0"
                  title="Copy nomor rekening"
                >
                  <FiCopy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Action Buttons - Mobile Responsive */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <button
            onClick={() => onEditAccount(account)}
            className="p-1.5 sm:p-2 text-pink-600 hover:bg-pink-50 rounded-md transition-colors"
            title="Edit"
          >
            <FiEdit className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={() => onDeleteAccount(account)}
            className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Hapus"
          >
            <FiTrash2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default BankAccountCard