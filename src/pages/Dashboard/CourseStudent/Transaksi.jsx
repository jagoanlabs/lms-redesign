import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { viewTransaksi, deleteTransaksi } from '../../../utils/api/Transaksi'
import {
  FiCreditCard,
  FiCheckCircle,
  FiClock,
  FiX,
  FiDollarSign,
  FiUser,
  FiBook,
  FiCalendar,
  FiAlertCircle,
  FiEye,
  FiRefreshCw,
  FiChevronRight,
  FiTrash2,
} from 'react-icons/fi'

const Transaksi = () => {
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [transactions, setTransactions] = useState([])
  const [filterStatus, setFilterStatus] = useState('all')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [transactionToDelete, setTransactionToDelete] = useState(null)
  const [error, setError] = useState(null)

  // Function untuk fetch data transaksi dari API
  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await viewTransaksi()
      
      // Transform data dari API sesuai dengan format yang dibutuhkan komponen
      const transformedData = response.data.map(item => ({
        id: item.id,
        courseTitle: item.course_name,
        courseImage: item.thumbnail || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=200&fit=crop', // Gunakan thumbnail dari API
        mentor: item.mentor_name,
        enrollmentDate: item.payment_date,
        originalAmount: item.original_price || 0,
        discountAmount: (item.original_price || 0) - (item.price || 0),
        finalAmount: item.price || 0,
        status: item.payment_status === 'approved' ? 'approved' :
                item.payment_status === 'APPROVED' ? 'approved' :
                item.payment_status === 'pending' ? 'pending' :
                item.payment_status === 'PENDING' ? 'pending' :
                item.payment_status === 'rejected' ? 'rejected' :
                item.payment_status === 'REJECTED' ? 'rejected' : 'pending',
        paymentCode: item.id, // Menggunakan ID sebagai payment code
        paymentMethod: 'proof_of_payment',
        bankAccount: {
          bankName: '-',
          accountNumber: '-',
          accountName: '-'
        }
      }))
      
      setTransactions(transformedData)
    } catch {
      setError('Gagal memuat data transaksi')
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const handleRefresh = () => {
    fetchTransactions()
  }

  const handleViewDetails = (transaction) => {
    navigate(`/transaksi/${transaction.id}`)
  }

  const handleDeleteTransaction = (transaction) => {
    setTransactionToDelete(transaction)
    setShowDeleteModal(true)
  }

  const confirmDeleteTransaction = async () => {
    if (transactionToDelete) {
      try {
        setLoading(true)
        await deleteTransaksi(transactionToDelete.id)
        
        // Update local state setelah berhasil delete
        setTransactions(prev => prev.filter(t => t.id !== transactionToDelete.id))
        setShowDeleteModal(false)
        setTransactionToDelete(null)
      } catch {
        setError('Gagal menghapus transaksi')
      } finally {
        setLoading(false)
      }
    }
  }

  const closeDeleteModal = () => {
    setShowDeleteModal(false)
    setTransactionToDelete(null)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getStatusInfo = (status) => {
    switch (status) {
      case 'approved':
        return {
          label: 'Disetujui',
          color: 'text-green-700',
          bgColor: 'bg-green-100',
          icon: FiCheckCircle
        }
      case 'pending':
        return {
          label: 'Menunggu',
          color: 'text-yellow-700',
          bgColor: 'bg-yellow-100',
          icon: FiClock
        }
      case 'rejected':
        return {
          label: 'Ditolak',
          color: 'text-red-700',
          bgColor: 'bg-red-100',
          icon: FiX
        }
      default:
        return {
          label: 'Tidak Diketahui',
          color: 'text-gray-700',
          bgColor: 'bg-gray-100',
          icon: FiAlertCircle
        }
    }
  }

  const filteredTransactions = transactions.filter(transaction => {
    if (filterStatus === 'all') return true
    return transaction.status === filterStatus
  })

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            <style>{`
              .scrollbar-hide {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
              .scrollbar-hide::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {/* Header Skeleton */}
            <div className="animate-pulse mb-6 lg:mb-8">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>

            {/* Filter Skeleton */}
            <div className="animate-pulse mb-6">
              <div className="h-10 bg-gray-200 rounded-md w-80"></div>
            </div>

            {/* Transaction Cards Skeleton */}
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-md shadow-sm border border-gray-100 p-4 animate-pulse"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-md"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="flex justify-between items-center">
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-3 sm:p-4 md:p-6 lg:p-8">
          <style>{`
            .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          {/* Header Section */}
          <div className="mb-8">
            <div className="bg-white rounded-md p-6 shadow-sm border border-gray-100">
              {/* Header */}
              <div className="mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <div className="flex-1">
                    <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Riwayat Transaksi
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Pantau progres pendaftaran course berbayar Anda
                    </p>
                  </div>
                  <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 w-fit"
                  >
                    <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span className="text-xs sm:text-sm font-medium">Refresh</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-4 sm:mb-6">
            <div className="flex gap-1 bg-gray-100 p-1 rounded-md overflow-x-auto scrollbar-hide">
              {[
                { key: 'all', label: 'Semua', count: transactions.length },
                { key: 'pending', label: 'Menunggu', count: transactions.filter(t => t.status === 'pending').length },
                { key: 'approved', label: 'Disetujui', count: transactions.filter(t => t.status === 'approved').length },
                { key: 'rejected', label: 'Ditolak', count: transactions.filter(t => t.status === 'rejected').length },
              ].map(({ key, label, count }) => (
                <button
                  key={key}
                  onClick={() => setFilterStatus(key)}
                  className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 min-w-fit ${
                    filterStatus === key
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span className="hidden sm:inline">{label} ({count})</span>
                  <span className="sm:hidden">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex items-center gap-2">
                <FiAlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-700 text-sm">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-500 hover:text-red-700"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Transactions List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-4">
            {filteredTransactions.length === 0 ? (
              <div className="col-span-full bg-white rounded-lg shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FiCreditCard className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tidak Ada Transaksi</h3>
                <p className="text-gray-600 mb-6">
                  {filterStatus === 'all' 
                    ? 'Belum ada transaksi course yang tercatat.' 
                    : `Tidak ada transaksi dengan status "${filterStatus}".`
                  }
                </p>
                <button
                  onClick={handleRefresh}
                  className="px-4 py-2 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors"
                >
                  Refresh
                </button>
              </div>
            ) : (
              filteredTransactions.map((transaction) => {
                const statusInfo = getStatusInfo(transaction.status)
                const StatusIcon = statusInfo.icon

                return (
                  <div
                    key={transaction.id}
                    className="group bg-white rounded-t-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:shadow-pink-100/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full"
                  >
                    {/* Course Image Header */}
                    <div className="relative h-28 sm:h-32 md:h-36 overflow-hidden">
                      <img
                        src={transaction.courseImage}
                        alt={transaction.courseTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    </div>

                    {/* Course Content */}
                    <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-1">
                      {/* Course Title */}
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm sm:text-base group-hover:text-pink-600 transition-colors">
                        {transaction.courseTitle}
                      </h3>

                      {/* Mentor & Date */}
                      <div className="flex flex-col gap-1 text-xs text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <FiUser className="w-3 h-3" />
                          <span className="truncate">{transaction.mentor}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <FiCalendar className="w-3 h-3" />
                          {formatDate(transaction.enrollmentDate)}
                        </span>
                      </div>
                      
                      {/* Spacer to push content to bottom */}
                      <div className="flex-1"></div>

                      {/* Price */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-base sm:text-lg font-bold text-gray-900">
                          {formatCurrency(transaction.finalAmount)}
                        </span>
                        {transaction.originalAmount !== transaction.finalAmount && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatCurrency(transaction.originalAmount)}
                          </span>
                        )}
                      </div>

                      {/* Status Badge */}
                      <div className="flex justify-start mb-3">
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </div>
                      </div>


                      {/* Action Buttons */}
                      <div className="flex gap-2 mt-auto">
                        <button
                          onClick={() => handleViewDetails(transaction)}
                          className="flex-1 flex items-center justify-center gap-1 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-md transition-all duration-300 text-xs sm:text-sm font-semibold shadow-sm hover:shadow-md"
                        >
                          <FiEye className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">Detail</span>
                          <span className="sm:hidden">Lihat</span>
                          <FiChevronRight className="w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                        
                        {/* Delete Button - hanya untuk status approved dan rejected */}
                        {(transaction.status === 'approved' || transaction.status === 'rejected') && (
                          <button
                            onClick={() => handleDeleteTransaction(transaction)}
                            className="flex items-center justify-center px-2 sm:px-3 py-2 sm:py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-md transition-all duration-300 text-xs sm:text-sm font-semibold shadow-sm hover:shadow-md"
                            title="Hapus transaksi"
                          >
                            <FiTrash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && transactionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-md shadow-xl w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h2>
              <button
                onClick={closeDeleteModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiTrash2 className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">Hapus Transaksi</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Apakah Anda yakin ingin menghapus transaksi ini?
                  </p>
                  <div className="bg-gray-50 rounded-md p-3">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {transactionToDelete.courseTitle}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(transactionToDelete.finalAmount)} • {formatDate(transactionToDelete.enrollmentDate)}
                    </p>
                  </div>
                  <p className="text-xs text-red-600 mt-2">
                    Tindakan ini tidak dapat dibatalkan.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={closeDeleteModal}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDeleteTransaction}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors text-sm font-medium"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Transaksi