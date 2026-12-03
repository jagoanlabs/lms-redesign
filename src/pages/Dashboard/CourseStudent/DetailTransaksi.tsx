import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiDownload,
  FiEye,
  FiRefreshCw,
  FiUser,
  FiX,
} from 'react-icons/fi'
import DashboardLayout from '../../../components/DashboardLayout'
import { getAllBankAccounts } from '../../../utils/api/Bank'
import { detailTransaksi } from '../../../utils/api/Transaksi'
import { formatRupiah } from '../../../utils/formatters'

type TransactionStatus = 'approved' | 'pending' | 'rejected'

interface TimelineStep {
  step: number
  title: string
  description: string
  status: 'completed' | 'current' | 'upcoming'
  date: string | null
}

interface TransactionDetailData {
  id: number | string
  courseTitle: string
  courseImage: string
  mentor: string
  difficulty: string
  paymentCode: string
  enrollmentDate: string
  bankName: string
  accountNumber: string
  accountName: string
  participantBankName: string
  participantAccountNumber: string
  participantAccountName: string
  originalAmount: number
  discountAmount: number
  finalAmount: number
  status: TransactionStatus
  proofOfPayment?: string
  verifiedDate?: string
  timeline: TimelineStep[]
}

const fallbackThumbnail =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect width="400" height="200" rx="8" fill="%23F0F7E0"/><path d="M160 76h80v48h-80z" fill="%23DDEADD"/></svg>'

const STATUS_BADGE: Record<
  TransactionStatus,
  { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  approved: {
    label: 'Disetujui',
    className: 'bg-[#F0F7E0] text-[#1A4602] border-[#DDEADD]',
    Icon: FiCheckCircle,
  },
  pending: {
    label: 'Menunggu Verifikasi',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: FiClock,
  },
  rejected: {
    label: 'Ditolak',
    className: 'bg-red-50 text-red-700 border-red-200',
    Icon: FiX,
  },
}

function normalizeStatus(raw?: string): TransactionStatus {
  const s = (raw || '').toLowerCase()
  if (s === 'approved') return 'approved'
  if (s === 'rejected') return 'rejected'
  return 'pending'
}

function formatDate(dateString?: string | null): string {
  if (!dateString || dateString === '-') return '-'
  const d = new Date(dateString)
  if (Number.isNaN(d.getTime())) return dateString
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const DetailTransaksi: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [transaction, setTransaction] = useState<TransactionDetailData | null>(null)
  const [showProofModal, setShowProofModal] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactionDetail = useCallback(async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)
      const [transactionResponse, bankAccountsResponse] = await Promise.all([
        detailTransaksi(id),
        getAllBankAccounts(),
      ])

      const allBankAccounts = Array.isArray(bankAccountsResponse?.data)
        ? bankAccountsResponse.data
        : []
      const apiData = transactionResponse?.data
      if (!apiData) throw new Error('Data tidak ditemukan')

      const resolveBank = (ref: unknown) => {
        if (!ref) return null
        if (typeof ref === 'object') return ref as Record<string, string>
        return allBankAccounts.find((acc: Record<string, unknown>) => acc.id === ref) || null
      }

      const mentorBank = resolveBank(apiData.bank_account_mentor)
      const participantBank = resolveBank(apiData.bank_account_participant)
      const status = normalizeStatus(apiData.payment?.status)

      const timeline: TimelineStep[] = [
        {
          step: 1,
          title: 'Pendaftaran berhasil',
          description: 'Permintaan pendaftaran kursus tercatat',
          status: 'completed',
          date: apiData.payment?.payment_date || null,
        },
        {
          step: 2,
          title: 'Upload bukti pembayaran',
          description: 'Bukti transfer telah dikirim untuk diverifikasi',
          status: status === 'pending' ? 'current' : 'completed',
          date: apiData.payment?.payment_date || null,
        },
        status === 'approved'
          ? {
              step: 3,
              title: 'Pembayaran disetujui',
              description: 'Akses kursus Anda telah aktif',
              status: 'completed',
              date:
                apiData.payment?.verified_date && apiData.payment.verified_date !== '-'
                  ? apiData.payment.verified_date
                  : apiData.payment?.payment_date || null,
            }
          : status === 'rejected'
            ? {
                step: 3,
                title: 'Pembayaran ditolak',
                description: 'Silakan hubungi admin atau unggah ulang bukti yang valid',
                status: 'completed',
                date:
                  apiData.payment?.verified_date && apiData.payment.verified_date !== '-'
                    ? apiData.payment.verified_date
                    : apiData.payment?.payment_date || null,
              }
            : {
                step: 3,
                title: 'Menunggu persetujuan',
                description: 'Admin sedang memverifikasi pembayaran Anda',
                status: 'current',
                date: null,
              },
      ]

      setTransaction({
        id: apiData.course?.id || id,
        courseTitle: apiData.course?.title || 'Kursus',
        courseImage: apiData.course?.thumbnail || fallbackThumbnail,
        mentor: apiData.course?.mentor_name || '-',
        difficulty: apiData.course?.level || 'Beginner',
        paymentCode: apiData.payment?.payment_code || String(id),
        enrollmentDate: apiData.payment?.payment_date || '-',
        bankName: mentorBank?.bank_name || '-',
        accountNumber: mentorBank?.account_number || '-',
        accountName: mentorBank?.account_name || '-',
        participantBankName: participantBank?.bank_name || '-',
        participantAccountNumber: participantBank?.account_number || '-',
        participantAccountName: participantBank?.account_name || '-',
        originalAmount: Number(apiData.payment?.original_amount) || 0,
        discountAmount: Number(apiData.payment?.discount_amount) || 0,
        finalAmount: Number(apiData.payment?.final_amount) || 0,
        status,
        proofOfPayment: apiData.payment?.proof_of_payment,
        verifiedDate: apiData.payment?.verified_date,
        timeline,
      })
    } catch {
      setError('Gagal memuat detail transaksi')
      setTransaction(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchTransactionDetail()
  }, [fetchTransactionDetail])

  return (
    <DashboardLayout title="Detail Transaksi">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/transaksi')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Kembali ke Riwayat</span>
          </button>

          <button
            type="button"
            onClick={fetchTransactionDetail}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] transition-colors"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-6 animate-pulse space-y-4">
            <div className="h-6 bg-[#F0F7E0] rounded w-1/3" />
            <div className="h-24 bg-[#F7FAF7] rounded" />
          </div>
        ) : error || !transaction ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-8 text-center space-y-3">
            <FiAlertCircle className="w-8 h-8 text-red-600 mx-auto" />
            <p className="text-sm font-medium text-[#1A1F1A]">
              {error || 'Transaksi tidak ditemukan'}
            </p>
            <button
              type="button"
              onClick={fetchTransactionDetail}
              className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DDEADD]">
                  <div>
                    <p className="text-xs text-[#4A5A4A]">Kode Pembayaran</p>
                    <p className="text-base font-bold text-[#1A1F1A]">
                      {transaction.paymentCode}
                    </p>
                  </div>
                  {(() => {
                    const badge = STATUS_BADGE[transaction.status]
                    const StatusIcon = badge.Icon
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.className}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        {badge.label}
                      </span>
                    )
                  })()}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <img
                    src={transaction.courseImage}
                    alt={transaction.courseTitle}
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = fallbackThumbnail
                    }}
                    className="w-full sm:w-40 h-28 rounded-lg object-cover border border-[#DDEADD] bg-[#F7FAF7]"
                  />
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0F7E0] text-[#1A4602]">
                      {transaction.difficulty}
                    </span>
                    <h2 className="text-lg font-bold text-[#1A1F1A]">
                      {transaction.courseTitle}
                    </h2>
                    <p className="text-sm text-[#4A5A4A] inline-flex items-center gap-1.5">
                      <FiUser className="w-4 h-4 text-[#587B18]" />
                      <span>{transaction.mentor}</span>
                    </p>
                    <p className="text-xs text-[#4A5A4A]">
                      Tanggal Pembayaran: {formatDate(transaction.enrollmentDate)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <h3 className="text-base font-bold text-[#1A1F1A]">
                  Informasi Rekening Transfer
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-lg bg-[#F7FAF7] border border-[#DDEADD] space-y-1">
                    <p className="text-xs font-semibold text-[#4A5A4A]">
                      Rekening Tujuan (Mentor)
                    </p>
                    <p className="font-bold text-[#1A1F1A]">{transaction.bankName}</p>
                    <p className="text-[#1A1F1A] font-mono">{transaction.accountNumber}</p>
                    <p className="text-xs text-[#4A5A4A]">a.n. {transaction.accountName}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-[#F7FAF7] border border-[#DDEADD] space-y-1">
                    <p className="text-xs font-semibold text-[#4A5A4A]">
                      Rekening Pengirim (Peserta)
                    </p>
                    <p className="font-bold text-[#1A1F1A]">
                      {transaction.participantBankName}
                    </p>
                    <p className="text-[#1A1F1A] font-mono">
                      {transaction.participantAccountNumber}
                    </p>
                    <p className="text-xs text-[#4A5A4A]">
                      a.n. {transaction.participantAccountName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <h3 className="text-base font-bold text-[#1A1F1A]">
                  Status Verifikasi
                </h3>
                <div className="space-y-4">
                  {transaction.timeline.map((step) => (
                    <div key={step.step} className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          step.status === 'completed'
                            ? 'bg-[#587B18] text-white'
                            : step.status === 'current'
                              ? 'bg-[#F0F7E0] text-[#1A4602] border border-[#587B18]'
                              : 'bg-[#F7FAF7] text-[#4A5A4A] border border-[#DDEADD]'
                        }`}
                      >
                        {step.step}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#1A1F1A]">
                          {step.title}
                        </p>
                        <p className="text-xs text-[#4A5A4A]">{step.description}</p>
                        {step.date && (
                          <p className="text-[11px] text-[#4A5A4A]">
                            {formatDate(step.date)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <h3 className="text-base font-bold text-[#1A1F1A]">
                  Rincian Pembayaran
                </h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#4A5A4A]">
                    <span>Harga Kursus</span>
                    <span>{formatRupiah(transaction.originalAmount) || 'Rp0'}</span>
                  </div>
                  {transaction.discountAmount > 0 && (
                    <div className="flex justify-between text-[#587B18]">
                      <span>Diskon</span>
                      <span>-{formatRupiah(transaction.discountAmount)}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-[#DDEADD] flex justify-between font-bold text-base text-[#1A1F1A]">
                    <span>Total Bayar</span>
                    <span>{formatRupiah(transaction.finalAmount, 'Gratis') || 'Rp0'}</span>
                  </div>
                </div>

                {transaction.proofOfPayment && (
                  <button
                    type="button"
                    onClick={() => setShowProofModal(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold transition-colors"
                  >
                    <FiEye className="w-4 h-4" />
                    <span>Lihat Bukti Pembayaran</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showProofModal && transaction?.proofOfPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-2xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1F1A]">
                Bukti Pembayaran
              </h3>
              <button
                type="button"
                onClick={() => setShowProofModal(false)}
                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-lg border border-[#DDEADD] bg-[#F7FAF7] p-2">
              <img
                src={transaction.proofOfPayment}
                alt="Bukti Pembayaran"
                className="w-full h-auto rounded object-contain mx-auto"
              />
            </div>
            <div className="flex justify-end gap-2">
              <a
                href={transaction.proofOfPayment}
                download
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
              >
                <FiDownload className="w-4 h-4" />
                <span>Unduh Bukti</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default DetailTransaksi
