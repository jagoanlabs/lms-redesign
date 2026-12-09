import React, { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiEye,
  FiRefreshCw,
  FiTrash2,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { deleteTransaksi } from '../../../utils/api/Transaksi'
import { transactionKeys, useTransactions } from '../../../hooks/queries/transactions'
import { formatRupiah } from '../../../utils/formatters'

type TransactionStatus = 'approved' | 'pending' | 'rejected'

interface TransactionItem {
  id: number | string
  courseTitle: string
  courseImage: string
  mentor: string
  enrollmentDate: string
  originalAmount: number
  discountAmount: number
  finalAmount: number
  status: TransactionStatus
}

const fallbackThumbnail =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 160 100"><rect width="160" height="100" rx="8" fill="%23F0F7E0"/><path d="M56 38h48v24H56z" fill="%23DDEADD"/><circle cx="70" cy="48" r="4" fill="%23587B18"/></svg>'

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
    label: 'Menunggu',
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

function formatDate(dateString?: string): string {
  if (!dateString) return '-'
  const d = new Date(dateString)
  if (Number.isNaN(d.getTime())) return dateString
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const Transaksi: React.FC = () => {
  const navigate = useNavigate()
  const [filterStatus, setFilterStatus] = useState<'all' | TransactionStatus>('all')
  const [transactionToDelete, setTransactionToDelete] = useState<TransactionItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const queryClient = useQueryClient()
  const transactionsQuery = useTransactions()
  const rawList = transactionsQuery.data
  const loading = transactionsQuery.isPending || transactionsQuery.isFetching
  const error = transactionsQuery.isError ? 'Gagal memuat data transaksi' : null
  const fetchTransactions = () => transactionsQuery.refetch()

  const transactions: TransactionItem[] = useMemo(
    () =>
      (rawList ?? []).map((item: Record<string, unknown>) => {
        const orig = Number(item.original_price) || 0
        const price = Number(item.price) || 0
        return {
          id: item.id as number | string,
          courseTitle: String(item.course_name || 'Kursus'),
          courseImage: String(item.thumbnail || '') || fallbackThumbnail,
          mentor: String(item.mentor_name || '-'),
          enrollmentDate: String(item.payment_date || ''),
          originalAmount: orig,
          discountAmount: Math.max(0, orig - price),
          finalAmount: price,
          status: normalizeStatus(String(item.payment_status || '')),
        }
      }),
    [rawList],
  )

  const confirmDeleteTransaction = async () => {
    if (!transactionToDelete) return
    try {
      setDeleting(true)
      await deleteTransaksi(String(transactionToDelete.id))
      // Hapus langsung dari cache; daftar tetap dimuat ulang otomatis setelah mutasi
      queryClient.setQueryData<Record<string, unknown>[]>(transactionKeys.all, (prev) =>
        (prev ?? []).filter((t) => t.id !== transactionToDelete.id),
      )
      setTransactionToDelete(null)
      toast.success('Transaksi berhasil dihapus')
    } catch {
      toast.error('Gagal menghapus transaksi')
    } finally {
      setDeleting(false)
    }
  }

  const filteredTransactions = transactions.filter((t) =>
    filterStatus === 'all' ? true : t.status === filterStatus,
  )

  const counts = {
    all: transactions.length,
    approved: transactions.filter((t) => t.status === 'approved').length,
    pending: transactions.filter((t) => t.status === 'pending').length,
    rejected: transactions.filter((t) => t.status === 'rejected').length,
  }

  return (
    <DashboardLayout title="Riwayat Transaksi">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
              Riwayat Transaksi
            </h1>
            <p className="text-sm text-[#4A5A4A]">
              Pantau status pembayaran pendaftaran kursus Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchTransactions}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors self-start sm:self-auto"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: `Semua (${counts.all})` },
              { key: 'approved', label: `Disetujui (${counts.approved})` },
              { key: 'pending', label: `Menunggu (${counts.pending})` },
              { key: 'rejected', label: `Ditolak (${counts.rejected})` },
            ] as const
          ).map((tab) => {
            const active = filterStatus === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  active
                    ? 'bg-[#587B18] text-white border-[#587B18]'
                    : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0] hover:text-[#1A4602]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <div className="flex items-center gap-2">
              <FiAlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchTransactions}
              className="px-3 py-1 rounded-lg bg-white border border-red-200 text-xs font-semibold hover:bg-red-100"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-[#DDEADD] p-4 animate-pulse flex items-center gap-4"
              >
                <div className="w-24 h-16 bg-[#F0F7E0] rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[#F0F7E0] rounded w-1/2" />
                  <div className="h-3 bg-[#F7FAF7] rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <FiCreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-[#1A1F1A]">
              Belum ada transaksi
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              {filterStatus === 'all'
                ? 'Anda belum memiliki riwayat pembayaran kursus.'
                : 'Tidak ada transaksi untuk filter status ini.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/course-student')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold transition-colors"
            >
              Jelajahi Kursus
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((trx) => {
              const badge = STATUS_BADGE[trx.status]
              const StatusIcon = badge.Icon
              return (
                <div
                  key={trx.id}
                  className="bg-white rounded-xl border border-[#DDEADD] hover:border-[#587B18]/40 transition-colors p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={trx.courseImage}
                      alt={trx.courseTitle}
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = fallbackThumbnail
                      }}
                      className="w-24 h-16 rounded-lg object-cover border border-[#DDEADD] shrink-0 bg-[#F7FAF7]"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.className}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {badge.label}
                        </span>
                        <span className="text-xs text-[#4A5A4A] inline-flex items-center gap-1">
                          <FiCalendar className="w-3 h-3" />
                          {formatDate(trx.enrollmentDate)}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#1A1F1A] truncate">
                        {trx.courseTitle}
                      </h3>
                      <p className="text-xs text-[#4A5A4A] inline-flex items-center gap-1.5">
                        <FiUser className="w-3.5 h-3.5 text-[#587B18]" />
                        <span>{trx.mentor}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-[#DDEADD]">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-[#4A5A4A]">Total Bayar</p>
                      <p className="text-base font-bold text-[#1A1F1A]">
                        {formatRupiah(trx.finalAmount, 'Gratis') || 'Rp0'}
                      </p>
                      {trx.discountAmount > 0 && (
                        <p className="text-[11px] text-[#587B18]">
                          Hemat {formatRupiah(trx.discountAmount)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/transaksi/${trx.id}`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <FiEye className="w-4 h-4" />
                        <span>Detail</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransactionToDelete(trx)}
                        className="p-2 rounded-lg border border-[#DDEADD] text-[#4A5A4A] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                        title="Hapus transaksi"
                        aria-label="Hapus transaksi"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {transactionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#1A1F1A]">Hapus Transaksi?</h3>
            <p className="text-sm text-[#4A5A4A]">
              Transaksi untuk kursus{' '}
              <span className="font-semibold text-[#1A1F1A]">
                {transactionToDelete.courseTitle}
              </span>{' '}
              akan dihapus dari daftar Anda.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTransactionToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteTransaction}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Transaksi
