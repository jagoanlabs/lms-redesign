import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { detailTransaksi } from '../../../utils/api/Transaksi'
import { getAllBankAccounts } from '../../../utils/api/Bank'
import {
  FiArrowLeft,
  FiUser,
  FiClock,
  FiDollarSign,
  FiCheckCircle,
  FiX,
  FiAlertCircle,
  FiDownload,
  FiEye,
  FiRefreshCw,
} from 'react-icons/fi'

const DetailTransaksi = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isCollapsed } = useSidebar()
  const [loading, setLoading] = useState(true)
  const [transaction, setTransaction] = useState(null)
  const [showProofModal, setShowProofModal] = useState(false)
  const [error, setError] = useState(null)

  // Function untuk fetch detail transaksi dari API
  const fetchTransactionDetail = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch transaction detail dan bank accounts secara parallel
      const [transactionResponse, bankAccountsResponse] = await Promise.all([
        detailTransaksi(id),
        getAllBankAccounts()
      ])
      
      // Set bank accounts untuk digunakan nanti
      const allBankAccounts = bankAccountsResponse?.data || []
      
      // Transform data dari API sesuai dengan format yang dibutuhkan komponen
      const apiData = transactionResponse.data
      
      // Cari bank account mentor berdasarkan ID
      let mentorBankAccount = null
      let participantBankAccount = null
      
      // Coba cari di data transaksi dulu
      if (apiData.bank_account_mentor) {
        // Cek apakah bank_account_mentor adalah object atau ID
        if (typeof apiData.bank_account_mentor === 'object') {
          mentorBankAccount = apiData.bank_account_mentor
        } else if (allBankAccounts.length > 0) {
          mentorBankAccount = allBankAccounts.find(acc => acc.id === apiData.bank_account_mentor)
        }
      } else {
        // No mentor bank account ID found
      }
      
      if (apiData.bank_account_participant) {
        // Cek apakah bank_account_participant adalah object atau ID
        if (typeof apiData.bank_account_participant === 'object') {
          participantBankAccount = apiData.bank_account_participant
        } else if (allBankAccounts.length > 0) {
          participantBankAccount = allBankAccounts.find(acc => acc.id === apiData.bank_account_participant)
        }
      } else {
        // No participant bank account ID found
      }
      
      const transformedTransaction = {
        id: apiData.course.id || id,
        courseTitle: apiData.course.title,
        courseImage: apiData.course.thumbnail || "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=200&fit=crop", // Gunakan thumbnail dari API
        mentor: apiData.course.mentor_name,
        duration: "1.5 jam", // Default value
        difficulty: apiData.course.level || "Beginner",
        paymentCode: apiData.payment.payment_code,
        enrollmentDate: apiData.payment.payment_date,
        paymentMethod: "Proof Of Payment",
        // Bank account mentor (rekening tujuan)
        bankName: mentorBankAccount?.bank_name || "-",
        accountNumber: mentorBankAccount?.account_number || "-",
        accountName: mentorBankAccount?.account_name || "-",
        // Bank account participant (rekening pengirim)
        participantBankName: participantBankAccount?.bank_name || "-",
        participantAccountNumber: participantBankAccount?.account_number || "-",
        participantAccountName: participantBankAccount?.account_name || "-",
        originalAmount: apiData.payment.original_amount,
        discountAmount: apiData.payment.discount_amount,
        finalAmount: apiData.payment.final_amount,
        status: apiData.payment.status === 'approved' ? 'approved' :
                apiData.payment.status === 'APPROVED' ? 'approved' :
                apiData.payment.status === 'pending' ? 'pending' :
                apiData.payment.status === 'PENDING' ? 'pending' :
                apiData.payment.status === 'rejected' ? 'rejected' :
                apiData.payment.status === 'REJECTED' ? 'rejected' : 'pending',
        proofOfPayment: apiData.payment.proof_of_payment,
        verifiedDate: apiData.payment.verified_date,
        verifiedBy: apiData.payment.verified_by,
        timeline: generateTimeline(apiData.payment)
      }
      
      setTransaction(transformedTransaction)
    } catch {
      setError('Gagal memuat detail transaksi')
      setTransaction(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  // Function untuk generate timeline berdasarkan status payment
  const generateTimeline = (payment) => {
    const baseTimeline = [
      {
        step: 1,
        title: "Pendaftaran berhasil",
        description: "Anda telah berhasil mendaftar ke course",
        status: "completed",
        date: payment.payment_date,
        icon: FiCheckCircle
      },
      {
        step: 2,
        title: "Upload bukti pembayaran",
        description: "Upload bukti pembayaran untuk verifikasi",
        status: payment.status === 'approved' || payment.status === 'APPROVED' || payment.status === 'rejected' || payment.status === 'REJECTED' ? "completed" : "current",
        date: payment.payment_date,
        icon: FiCheckCircle
      }
    ]

    if (payment.status === 'approved' || payment.status === 'APPROVED') {
      baseTimeline.push({
        step: 3,
        title: "Pembayaran disetujui",
        description: "Pembayaran Anda telah diverifikasi dan disetujui",
        status: "completed",
        date: payment.verified_date !== '-' ? payment.verified_date : payment.payment_date,
        icon: FiCheckCircle
      })
    } else if (payment.status === 'rejected' || payment.status === 'REJECTED') {
      baseTimeline.push({
        step: 3,
        title: "Pembayaran ditolak",
        description: "Pembayaran Anda ditolak. Silakan hubungi admin untuk informasi lebih lanjut",
        status: "completed",
        date: payment.verified_date !== '-' ? payment.verified_date : payment.payment_date,
        icon: FiX
      })
    } else if (payment.status === 'pending' || payment.status === 'PENDING') {
      baseTimeline.push({
        step: 3,
        title: "Menunggu persetujuan",
        description: "Pembayaran sedang diverifikasi oleh admin",
        status: "current",
        date: null,
        icon: FiClock
      })
    } else {
      baseTimeline.push({
        step: 3,
        title: "Menunggu persetujuan",
        description: "Pembayaran sedang diverifikasi oleh admin",
        status: "upcoming",
        date: null,
        icon: FiClock
      })
    }

    return baseTimeline
  }

  useEffect(() => {
    if (id) {
      fetchTransactionDetail()
    }
  }, [id, fetchTransactionDetail])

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


  const handleBack = () => {
    navigate('/transaksi')
  }

  const handleRefresh = () => {
    fetchTransactionDetail()
  }

  const handleViewProof = () => {
    setShowProofModal(true)
  }

  const closeProofModal = () => {
    setShowProofModal(false)
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
              <div className="bg-white rounded-md p-6 shadow-sm">
                <div className="h-64 bg-gray-200 rounded-md mb-6"></div>
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!transaction) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            <div className="text-center py-12">
              <FiAlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Transaksi Tidak Ditemukan</h3>
              <p className="text-gray-600 mb-6">Transaksi yang Anda cari tidak ditemukan atau telah dihapus.</p>
              <button
                onClick={handleBack}
                className="px-4 py-2 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors"
              >
                Kembali ke Transaksi
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(transaction.status)
  const StatusIcon = statusInfo.icon

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-3 sm:p-4 md:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">Kembali</span>
              </button>
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FiRefreshCw className="w-4 h-4" />
                <span className="text-sm font-medium">Refresh</span>
              </button>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Detail Transaksi</h1>
            <p className="text-gray-600 mt-1">Informasi lengkap transaksi course Anda</p>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Course Information */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Informasi Course</h2>
                
                <div className="flex gap-4 mb-6">
                  <img
                    src={transaction.courseImage}
                    alt={transaction.courseTitle}
                    className="w-20 h-20 rounded-md object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{transaction.courseTitle}</h3>
                    <div className="flex flex-col gap-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <FiUser className="w-4 h-4" />
                        <span>{transaction.mentor}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiClock className="w-4 h-4" />
                        <span>{transaction.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                          {transaction.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Informasi Pembayaran</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Kode Pembayaran:</span>
                        <span className="font-medium">{transaction.paymentCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tanggal:</span>
                        <span className="font-medium">{formatDate(transaction.enrollmentDate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Metode:</span>
                        <span className="font-medium">{transaction.paymentMethod}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Rekening Tujuan</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bank:</span>
                        <span className="font-medium">{transaction.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">No. Rek:</span>
                        <span className="font-medium">{transaction.accountNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Atas Nama:</span>
                        <span className="font-medium">{transaction.accountName}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Rekening Pengirim</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bank:</span>
                        <span className="font-medium">{transaction.participantBankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">No. Rek:</span>
                        <span className="font-medium">{transaction.participantAccountNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Atas Nama:</span>
                        <span className="font-medium">{transaction.participantAccountName}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Price Details */}
                <div className="bg-gray-50 rounded-md p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Rincian Harga</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Harga Course:</span>
                      <span className="font-medium">{formatCurrency(transaction.originalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Diskon:</span>
                      <span className="font-medium text-green-600">-{formatCurrency(transaction.discountAmount)}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2">
                      <span className="text-gray-900 font-semibold">Total Bayar:</span>
                      <span className="font-bold text-red-600">{formatCurrency(transaction.finalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Transaction Progress */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Progres Transaksi</h2>
                
                {/* Progress Counter */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Progres</span>
                    <span className="text-sm font-bold text-gray-900">
                      {(() => {
                        const completedSteps = transaction.timeline.filter(t => t.status === 'completed').length
                        const currentSteps = transaction.timeline.filter(t => t.status === 'current').length
                        const totalSteps = transaction.timeline.length
                        
                        if (completedSteps === totalSteps) {
                          return `${completedSteps} dari ${totalSteps} langkah`
                        } else if (currentSteps > 0) {
                          return `${completedSteps + 1} dari ${totalSteps} langkah`
                        } else {
                          return `${completedSteps} dari ${totalSteps} langkah`
                        }
                      })()}
                    </span>
                  </div>
                  
                  {/* Overall Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        (() => {
                          const completedSteps = transaction.timeline.filter(t => t.status === 'completed').length
                          const currentSteps = transaction.timeline.filter(t => t.status === 'current').length
                          const rejectedSteps = transaction.timeline.filter(t => t.status === 'rejected').length
                          
                          // Jika ada yang ditolak, warna merah
                          if (rejectedSteps > 0) return 'bg-red-500'
                          
                          // Jika semua selesai, warna hijau
                          if (completedSteps === transaction.timeline.length) return 'bg-green-500'
                          
                          // Jika ada yang sedang berjalan, warna kuning
                          if (currentSteps > 0) return 'bg-yellow-500'
                          
                          // Default berdasarkan langkah yang selesai
                          if (completedSteps === 1) return 'bg-red-500'
                          if (completedSteps === 2) return 'bg-yellow-500'
                          if (completedSteps === 3) return 'bg-green-500'
                          
                          return 'bg-gray-400'
                        })()
                      }`}
                      style={{
                        width: `${(() => {
                          const completedSteps = transaction.timeline.filter(t => t.status === 'completed').length
                          const currentSteps = transaction.timeline.filter(t => t.status === 'current').length
                          const totalSteps = transaction.timeline.length
                          
                          if (completedSteps === totalSteps) {
                            return 100
                          } else if (currentSteps > 0) {
                            return ((completedSteps + 0.5) / totalSteps) * 100
                          } else {
                            return (completedSteps / totalSteps) * 100
                          }
                        })()}%`
                      }}
                    ></div>
                  </div>
                </div>

                {/* Timeline Steps */}
                <div className="space-y-4">
                  {transaction.timeline.map((step, index) => {
                    const StepIcon = step.icon
                    const isCompleted = step.status === 'completed'
                    const isCurrent = step.status === 'current'
                    const isUpcoming = step.status === 'upcoming'
                    const isRejected = step.status === 'rejected'
                    
                    return (
                      <div key={step.step} className="relative">
                        {/* Connecting Line */}
                        {index < transaction.timeline.length - 1 && (
                          <div className={`absolute left-4 top-8 w-0.5 h-8 ${
                            isCompleted ? 'bg-green-500' : 
                            isCurrent ? 'bg-yellow-500' : 
                            isRejected ? 'bg-red-500' :
                            'bg-gray-300'
                          }`}></div>
                        )}
                        
                        <div className="flex items-start gap-3">
                          {/* Step Icon */}
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isCompleted ? 'bg-green-500' : 
                            isCurrent ? 'bg-yellow-500' : 
                            isRejected ? 'bg-red-500' :
                            'bg-gray-300'
                          }`}>
                            <StepIcon className={`w-4 h-4 ${
                              isCompleted || isCurrent || isRejected ? 'text-white' : 'text-gray-500'
                            }`} />
                          </div>
                          
                          {/* Step Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className={`text-sm font-medium ${
                                isCompleted ? 'text-green-700' : 
                                isCurrent ? 'text-yellow-700' : 
                                isRejected ? 'text-red-700' :
                                'text-gray-500'
                              }`}>
                                {step.title}
                              </h4>
                              {isCompleted && (
                                <span className="text-xs text-green-600 font-medium">Selesai</span>
                              )}
                              {isCurrent && (
                                <span className="text-xs text-yellow-600 font-medium">Sedang Berjalan</span>
                              )}
                              {isRejected && (
                                <span className="text-xs text-red-600 font-medium">Ditolak</span>
                              )}
                              {isUpcoming && (
                                <span className="text-xs text-gray-500 font-medium">Menunggu</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{step.description}</p>
                            {step.date && (
                              <p className="text-xs text-gray-500 mt-1">{step.date}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleViewProof}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-md transition-colors text-sm font-medium"
                  >
                    <FiEye className="w-4 h-4" />
                    Lihat Bukti Pembayaran
                  </button>
                  
                  <button
                    onClick={handleRefresh}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors text-sm font-medium"
                  >
                    <FiRefreshCw className="w-4 h-4" />
                    Refresh Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Proof of Payment Modal */}
      {showProofModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-md shadow-xl w-full max-w-lg">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Bukti Pembayaran</h2>
              <button
                onClick={closeProofModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                {transaction?.proofOfPayment ? (
                  <img
                    src={transaction.proofOfPayment}
                    alt="Bukti Pembayaran"
                    className="w-full max-w-md h-64 rounded-md mx-auto mb-4 object-contain border border-gray-200"
                  />
                ) : (
                  <div className="w-full max-w-md h-64 bg-gray-100 rounded-md mx-auto mb-4 flex items-center justify-center border border-gray-200">
                    <FiDownload className="w-16 h-16 text-gray-400" />
                  </div>
                )}
                <p className="text-sm text-gray-600">
                  {transaction?.proofOfPayment ? 'Bukti pembayaran' : 'Tidak ada bukti pembayaran'}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Bank:</span>
                  <span className="font-medium">{transaction.bankName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">No. Rekening:</span>
                  <span className="font-medium">{transaction.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Atas Nama:</span>
                  <span className="font-medium">{transaction.accountName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Jumlah:</span>
                  <span className="font-medium">{formatCurrency(transaction.finalAmount)}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={closeProofModal}
                  className="flex-1 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
                >
                  Tutup
                </button>
                <button
                  onClick={() => {
                    if (transaction?.proofOfPayment) {
                      // Download bukti pembayaran
                      const link = document.createElement('a')
                      link.href = transaction.proofOfPayment
                      link.download = `bukti-pembayaran-${transaction.paymentCode}.png`
                      link.target = '_blank'
                      link.click()
                    }
                  }}
                  disabled={!transaction?.proofOfPayment}
                  className="flex-1 px-4 py-2 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors text-sm font-medium"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DetailTransaksi
