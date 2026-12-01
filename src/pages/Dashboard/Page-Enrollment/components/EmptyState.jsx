import React from 'react'
import { FiEye, FiInfo, FiFilter } from 'react-icons/fi'

const EmptyState = ({ statusFilter = 'all', totalCount = 0 }) => {
  const getEmptyMessage = () => {
    switch (statusFilter) {
      case 'pending':
        return {
          title: 'Tidak ada enrollment pending',
          message: 'Semua enrollment sudah diproses atau belum ada yang mendaftar.'
        }
      case 'approved':
        return {
          title: 'Tidak ada enrollment yang disetujui',
          message: 'Belum ada enrollment yang telah disetujui.'
        }
      case 'rejected':
        return {
          title: 'Tidak ada enrollment yang ditolak',
          message: 'Belum ada enrollment yang ditolak.'
        }
      default:
        return {
          title: 'Belum ada enrollment yang perlu diapprove',
          message: 'Saat ini tidak ada siswa yang mendaftar course atau semua enrollment sudah diproses.'
        }
    }
  }

  const emptyMessage = getEmptyMessage()

  return (
    <div className="text-center py-6 sm:py-8 md:py-12">
      <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-3 sm:mb-4">
        {statusFilter === 'all' ? (
          <FiInfo className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-gray-400" />
        ) : (
          <FiFilter className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-gray-400" />
        )}
      </div>
      <h3 className="text-sm sm:text-base md:text-lg font-medium text-gray-900 mb-2">
        {emptyMessage.title}
      </h3>
      <p className="text-gray-500 text-xs sm:text-sm md:text-base mb-4">
        {emptyMessage.message}
      </p>
      
      {statusFilter !== 'all' && totalCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md mx-auto mb-4">
          <p className="text-sm text-yellow-800">
            Ada <span className="font-medium">{totalCount}</span> enrollment dengan status lain. 
            Coba ubah filter untuk melihat semua enrollment.
          </p>
        </div>
      )}
      
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Info:</h4>
        <ul className="text-xs text-blue-700 text-left space-y-1">
          <li>• Siswa harus mendaftar course terlebih dahulu</li>
          <li>
            • Setelah upload bukti pembayaran, enrollment akan muncul di sini
          </li>
          <li>• Mentor dapat approve/reject enrollment siswa</li>
          <li>• Setelah approved, siswa dapat mengakses course</li>
        </ul>
      </div>
    </div>
  )
}

export default EmptyState
