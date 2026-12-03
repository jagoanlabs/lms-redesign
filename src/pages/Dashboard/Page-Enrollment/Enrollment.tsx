import React, { useEffect } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { useEnrollment } from './hooks/useEnrollment'

interface PaymentItem {
  id: string | number
  course_name?: string
  participant_name?: string
  original_amount?: number | string
  final_amount?: number | string
  discount_amount?: number
  coupon_discount?: number
  coupon_code?: string
  enrollment_date?: string
  payment_date?: string
  enrollment_status?: string
  status?: string
  proof_of_payment?: string
  proof_of_payments?: string
  verified_by?: string
  verified_date?: string
  payment_details?: {
    course?: string
    participant?: string
  }
}

interface UseEnrollmentReturn {
  payments: PaymentItem[]
  filteredPayments: PaymentItem[]
  paginatedPayments: PaymentItem[]
  loading: boolean
  error: string | null
  showProofModal: boolean
  selectedPaymentDetails: PaymentItem | null
  imageLoading: boolean
  verifyingPayment: string | number | null
  statusFilter: string
  currentPage: number
  totalPages: number
  searchQuery: string
  showConfirmModal: boolean
  showNotificationModal: boolean
  confirmModalData: { type?: 'approve' | 'reject' | string; payment?: PaymentItem | null }
  notificationModalData: { title?: string; message?: string; type?: string }
  fetchPayments: () => void
  applyFilter: (status: string) => void
  handleSearchChange: (q: string) => void
  handlePageChange: (page: number) => void
  handleVerify: (paymentId: string | number, action: 'approve' | 'reject') => void
  handleViewProof: (payment: PaymentItem) => void
  handleCloseProofModal: () => void
  handleConfirmAction: () => void
  closeConfirmModal: () => void
  closeNotificationModal: () => void
}

const renderStatusBadge = (status?: string) => {
  const s = (status || '').toLowerCase()
  if (s === 'approved' || s === 'paid') {
    return <Badge variant="eyebrow">{status}</Badge>
  }
  if (s === 'pending' || s === 'waiting_confirmation') {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 capitalize">
        {status}
      </span>
    )
  }
  if (s === 'rejected') {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 capitalize">
        {status}
      </span>
    )
  }
  return <Badge variant="chip">{status || '-'}</Badge>
}

const Enrollment: React.FC = () => {
  const {
    payments,
    filteredPayments,
    paginatedPayments,
    loading,
    error,
    showProofModal,
    selectedPaymentDetails,
    imageLoading,
    verifyingPayment,
    statusFilter,
    currentPage,
    totalPages,
    searchQuery,
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,
    fetchPayments,
    applyFilter,
    handleSearchChange,
    handlePageChange,
    handleVerify,
    handleViewProof,
    handleCloseProofModal,
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
  } = useEnrollment() as UseEnrollmentReturn

  useEffect(() => {
    if (showNotificationModal && notificationModalData.message) {
      if (notificationModalData.type === 'error') {
        toast.error(notificationModalData.message)
      } else {
        toast.success(notificationModalData.message)
      }
      closeNotificationModal()
    }
  }, [showNotificationModal, notificationModalData, closeNotificationModal])

  const pendingCount = payments.filter((p) => (p.status || '').toLowerCase() === 'pending').length
  const approvedCount = payments.filter((p) => {
    const s = (p.status || '').toLowerCase()
    return s === 'approved' || s === 'paid'
  }).length
  const rejectedCount = payments.filter((p) => (p.status || '').toLowerCase() === 'rejected').length

  const proofSrc = selectedPaymentDetails
    ? getAssetUrl(
        selectedPaymentDetails.proof_of_payment ||
          selectedPaymentDetails.proof_of_payments ||
          '',
      )
    : ''

  return (
    <DashboardLayout title="Pendaftaran">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Verifikasi Pendaftaran & Pembayaran
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Tinjau bukti pembayaran dan kelola status pendaftaran peserta.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchPayments}
            className="gap-1.5 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#587B18]" />
            <span>Refresh</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            variant="hero"
            title="Total Pendaftaran"
            value={payments.length}
            subtitle="Semua transaksi masuk"
            icon={ClipboardList}
          />
          <MetricCard
            title="Menunggu Verifikasi"
            value={pendingCount}
            subtitle="Perlu ditinjau"
            icon={Clock}
          />
          <MetricCard
            title="Disetujui"
            value={approvedCount}
            subtitle="Pembayaran terverifikasi"
            icon={CheckCircle2}
          />
          <MetricCard
            title="Ditolak"
            value={rejectedCount}
            subtitle="Pembayaran ditolak"
            icon={XCircle}
          />
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-medium text-amber-900 flex items-center justify-between gap-3">
            <span>{error}</span>
            <Button type="button" variant="outline" size="sm" onClick={fetchPayments}>
              Coba Lagi
            </Button>
          </div>
        )}

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Pembayaran ({filteredPayments.length})
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1">
                {[
                  { key: 'all', label: 'Semua' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'approved', label: 'Approved' },
                  { key: 'rejected', label: 'Rejected' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => applyFilter(f.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      statusFilter === f.key
                        ? 'bg-[#F0F7E0] text-[#1A4602]'
                        : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari kursus atau peserta..."
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat data pendaftaran...</p>
              </div>
            ) : paginatedPayments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <ClipboardList className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">Tidak ada data pendaftaran</p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  Belum ada transaksi yang sesuai dengan filter saat ini.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                        <th className="py-3 px-4 min-w-[200px]">Kursus</th>
                        <th className="py-3 px-4 min-w-[150px]">Peserta</th>
                        <th className="py-3 px-4 w-36">Nominal</th>
                        <th className="py-3 px-4 w-32">Tanggal</th>
                        <th className="py-3 px-4 w-28">Status</th>
                        <th className="py-3 px-4 w-36 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDEADD] text-sm">
                      {paginatedPayments.map((payment) => {
                        const courseName =
                          payment.course_name || payment.payment_details?.course || 'Kursus'
                        const participantName =
                          payment.participant_name ||
                          payment.payment_details?.participant ||
                          'Peserta'
                        const dateStr = payment.enrollment_date || payment.payment_date
                        const statusVal =
                          payment.enrollment_status && payment.enrollment_status !== 'unknown'
                            ? payment.enrollment_status
                            : payment.status
                        const isPending = (payment.status || '').toLowerCase() === 'pending'

                        return (
                          <tr key={payment.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                            <td className="py-3.5 px-4 font-medium text-[#1A1F1A]">
                              {courseName}
                            </td>
                            <td className="py-3.5 px-4 text-[#4A5A4A]">{participantName}</td>
                            <td className="py-3.5 px-4">
                              <span className="font-semibold text-[#1A1F1A] whitespace-nowrap">
                                Rp {parseInt(String(payment.final_amount || 0), 10).toLocaleString('id-ID')}
                              </span>
                              {payment.discount_amount && payment.discount_amount > 0 ? (
                                <span className="block text-[11px] text-[#4A5A4A] line-through whitespace-nowrap">
                                  Rp {parseInt(String(payment.original_amount || 0), 10).toLocaleString('id-ID')}
                                </span>
                              ) : null}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#4A5A4A] whitespace-nowrap">
                              {dateStr
                                ? new Date(dateStr).toLocaleDateString('id-ID', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : '-'}
                            </td>
                            <td className="py-3.5 px-4">{renderStatusBadge(statusVal)}</td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleViewProof(payment)}
                                  title="Lihat Bukti Pembayaran"
                                  className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                {isPending && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={verifyingPayment === payment.id}
                                      onClick={() => handleVerify(payment.id, 'approve')}
                                      title="Setujui"
                                      className="p-1.5 rounded-lg text-[#1A4602] hover:bg-[#F0F7E0]"
                                    >
                                      <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={verifyingPayment === payment.id}
                                      onClick={() => handleVerify(payment.id, 'reject')}
                                      title="Tolak"
                                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-[#4A5A4A]">
                    <span>
                      Halaman {currentPage} dari {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Proof Modal */}
      {showProofModal && selectedPaymentDetails && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={handleCloseProofModal}
        >
          <div
            className="bg-white border border-[#DDEADD] rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Detail Pembayaran</h3>
              <button
                type="button"
                onClick={handleCloseProofModal}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#4A5A4A]">Kursus:</span>
                  <p className="font-semibold text-[#1A1F1A] mt-0.5">
                    {selectedPaymentDetails.payment_details?.course ||
                      selectedPaymentDetails.course_name ||
                      '-'}
                  </p>
                </div>
                <div>
                  <span className="text-[#4A5A4A]">Peserta:</span>
                  <p className="font-semibold text-[#1A1F1A] mt-0.5">
                    {selectedPaymentDetails.payment_details?.participant ||
                      selectedPaymentDetails.participant_name ||
                      '-'}
                  </p>
                </div>
                <div>
                  <span className="text-[#4A5A4A]">Total Bayar:</span>
                  <p className="font-semibold text-[#1A4602] mt-0.5">
                    Rp{' '}
                    {parseInt(String(selectedPaymentDetails.final_amount || 0), 10).toLocaleString(
                      'id-ID',
                    )}
                  </p>
                </div>
                <div>
                  <span className="text-[#4A5A4A]">Status:</span>
                  <div className="mt-1">{renderStatusBadge(selectedPaymentDetails.status)}</div>
                </div>
              </div>

              <div className="rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-4 text-center">
                {imageLoading ? (
                  <p className="text-xs text-[#4A5A4A] py-8">Memuat bukti pembayaran...</p>
                ) : proofSrc ? (
                  <img
                    src={proofSrc}
                    alt="Bukti Pembayaran"
                    className="max-h-[55vh] w-auto mx-auto rounded-lg object-contain"
                  />
                ) : (
                  <p className="text-xs text-[#4A5A4A] py-8">
                    Belum ada bukti pembayaran yang diunggah.
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={handleCloseProofModal}>
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {confirmModalData.type === 'approve'
                  ? 'Setujui Pembayaran?'
                  : 'Tolak Pembayaran?'}
              </h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {confirmModalData.type === 'approve'
                  ? 'Peserta akan langsung mendapatkan akses ke kursus ini.'
                  : 'Pembayaran akan ditandai sebagai ditolak.'}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeConfirmModal}>
                Batal
              </Button>
              <Button
                type="button"
                variant={confirmModalData.type === 'approve' ? 'primary' : 'destructive'}
                size="sm"
                disabled={verifyingPayment === confirmModalData.payment?.id}
                onClick={handleConfirmAction}
              >
                {confirmModalData.type === 'approve' ? 'Ya, Setujui' : 'Ya, Tolak'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Enrollment
