import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  ImageOff,
  Landmark,
  Loader2,
  Maximize2,
  Minimize2,
  Ticket,
  X,
  XCircle,
} from 'lucide-react'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { usePaymentDetail, type BankAccountInfo } from '../hooks/useEnrollmentReview'
import { STATUS_META, formatDate, initials, parseApiDate, rupiah, type ReviewItem } from '../reviewUtils'
import StatusBadge from './StatusBadge'

interface ReviewDrawerProps {
  item: ReviewItem
  position: { index: number; total: number }
  onPrev?: () => void
  onNext?: () => void
  onClose: () => void
  onVerify: (status: 'approved' | 'rejected') => Promise<void>
  verifying: boolean
}

const bankLine = (b?: BankAccountInfo | null) =>
  b && b.account_number && b.account_number !== '-'
    ? `${b.bank_name && b.bank_name !== '-' ? b.bank_name + ' · ' : ''}${b.account_number}`
    : ''

function CopyChip({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  if (!value) return null
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.preventDefault()
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          /* clipboard tidak tersedia */
        }
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-[#587B18] hover:bg-[#F0F7E0]"
      aria-label={`Salin ${label}`}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Tersalin' : 'Salin'}
    </button>
  )
}

export default function ReviewDrawer({ item, position, onPrev, onNext, onClose, onVerify, verifying }: ReviewDrawerProps) {
  const { data: detail, isLoading: detailLoading } = usePaymentDetail(item.id)
  const [zoomed, setZoomed] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [confirming, setConfirming] = useState<null | 'approved' | 'rejected'>(null)

  // Reset tampilan setiap pindah ke pembayaran lain
  useEffect(() => {
    setZoomed(false)
    setImgError(false)
    setChecks({})
    setConfirming(null)
  }, [item.id])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') {
        if (confirming) setConfirming(null)
        else onClose()
      } else if (e.key === 'ArrowRight' && onNext && !verifying) onNext()
      else if (e.key === 'ArrowLeft' && onPrev && !verifying) onPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirming, onClose, onNext, onPrev, verifying])

  const pay = detail?.payment
  const proofPath = item.proof || (pay?.proof_of_payment && pay.proof_of_payment !== '-' ? pay.proof_of_payment : '')
  const proofSrc = proofPath ? getAssetUrl(proofPath) : ''
  const mentorBank = bankLine(detail?.bank_account_mentor)
  const senderBank = bankLine(detail?.bank_account_participant)
  const senderName = detail?.bank_account_participant?.account_name
  const verifiedBy = pay?.verified_by && pay.verified_by !== '-' ? pay.verified_by : ''
  const verifiedAt = item.verifiedAt ?? parseApiDate(pay?.verified_date)
  const isReview = item.status === 'review'

  const checklist = [
    { key: 'amount', label: `Nominal ${rupiah(item.finalAmount)} sudah masuk`, sub: 'Cocokkan dengan mutasi rekening Anda.' },
    {
      key: 'dest',
      label: 'Masuk ke rekening Anda',
      sub: mentorBank ? `${mentorBank}${detail?.bank_account_mentor?.account_name ? ' · a.n. ' + detail.bank_account_mentor.account_name : ''}` : detailLoading ? 'Memuat…' : 'Rekening tujuan tidak tercatat',
    },
    {
      key: 'sender',
      label: 'Pengirim sesuai',
      sub: senderBank ? `${senderBank}${senderName ? ' · a.n. ' + senderName : ''}` : detailLoading ? 'Memuat…' : 'Rekening pengirim tidak tercatat',
    },
  ]
  const checkedCount = checklist.filter((c) => checks[c.key]).length
  const allChecked = checkedCount === checklist.length

  const timeline = [
    { label: 'Mendaftar', at: item.createdAt, done: true },
    {
      label: proofPath ? 'Bukti transfer dikirim' : 'Menunggu bukti transfer',
      at: proofPath ? item.submittedAt : null,
      done: Boolean(proofPath),
    },
    {
      label:
        item.status === 'approved'
          ? `Disetujui${verifiedBy ? ' oleh ' + verifiedBy : ''}`
          : item.status === 'rejected'
            ? `Ditolak${verifiedBy ? ' oleh ' + verifiedBy : ''}`
            : 'Verifikasi mentor',
      at: item.status === 'approved' || item.status === 'rejected' ? verifiedAt : null,
      done: item.status === 'approved',
      failed: item.status === 'rejected',
      current: isReview,
    },
  ]

  const confirm = async () => {
    if (!confirming) return
    await onVerify(confirming)
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="review-drawer-title">
      <div className="absolute inset-0 bg-[#1A1F1A]/40 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />

      <aside className="relative flex h-full w-full max-w-[560px] flex-col bg-white shadow-2xl animate-drawer-in">
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-[#DDEADD] px-5 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <StatusBadge status={item.status} />
              {item.code && <span className="truncate font-mono text-[11px] text-[#4A5A4A]">{item.code}</span>}
            </div>
            <h2 id="review-drawer-title" className="mt-1 truncate text-base font-bold text-[#1A1F1A]">
              {isReview ? 'Tinjau pembayaran' : 'Detail pembayaran'}
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-1 hidden text-xs text-[#4A5A4A] sm:inline">
              {position.index + 1} dari {position.total}
            </span>
            <button
              type="button"
              onClick={onPrev}
              disabled={!onPrev || verifying}
              className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-30"
              aria-label="Pembayaran sebelumnya"
              title="Sebelumnya (←)"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!onNext || verifying}
              className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-30"
              aria-label="Pembayaran berikutnya"
              title="Berikutnya (→)"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7]" aria-label="Tutup" title="Tutup (Esc)">
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Peserta & kursus */}
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F0F7E0] text-sm font-bold text-[#1A4602]">
              {initials(item.participant)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#1A1F1A]">{item.participant}</p>
              <p className="truncate text-sm text-[#4A5A4A]">{item.course}</p>
            </div>
          </div>

          {/* Nominal */}
          <div className="rounded-2xl border border-[#D6DFBD] bg-[#F4F7EA] p-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#4A5A4A]">Nominal yang harus masuk</p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#1A4602]">{rupiah(item.finalAmount)}</p>
              </div>
              <CopyChip value={String(Math.round(item.finalAmount))} label="nominal" />
            </div>
            <dl className="mt-3 space-y-1 border-t border-[#D6DFBD] pt-3 text-xs">
              <div className="flex justify-between text-[#4A5A4A]">
                <dt>Harga kursus</dt>
                <dd>{rupiah(item.originalAmount)}</dd>
              </div>
              {item.discountAmount > 0 && (
                <div className="flex justify-between text-[#587B18]">
                  <dt className="flex items-center gap-1">
                    <Ticket className="h-3 w-3" /> Potongan kupon/diskon
                  </dt>
                  <dd>−{rupiah(item.discountAmount)}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Bukti */}
          <section aria-labelledby="proof-title">
            <div className="mb-2 flex items-center justify-between">
              <h3 id="proof-title" className="text-sm font-semibold text-[#1A1F1A]">
                Bukti transfer
              </h3>
              {proofSrc && !imgError && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#587B18] hover:bg-[#F0F7E0]"
                  >
                    {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    {zoomed ? 'Perkecil' : 'Perbesar'}
                  </button>
                  <a
                    href={proofSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#587B18] hover:bg-[#F0F7E0]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Tab baru
                  </a>
                </div>
              )}
            </div>
            <div className={`overflow-auto rounded-2xl border border-[#DDEADD] bg-[#F7FAF7] ${zoomed ? 'max-h-[70vh]' : ''}`}>
              {!proofSrc ? (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <Clock className="h-8 w-8 text-[#587B18]/60" />
                  <p className="mt-2 text-sm font-medium text-[#1A1F1A]">Peserta belum mengunggah bukti</p>
                  <p className="mt-1 text-xs text-[#4A5A4A]">Pembayaran bisa diverifikasi setelah bukti transfer dikirim.</p>
                </div>
              ) : imgError ? (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <ImageOff className="h-8 w-8 text-[#4A5A4A]/60" />
                  <p className="mt-2 text-sm font-medium text-[#1A1F1A]">Gambar bukti tidak dapat dimuat</p>
                  <a href={proofSrc} target="_blank" rel="noopener noreferrer" className="mt-1 text-xs font-semibold text-[#587B18] underline">
                    Coba buka di tab baru
                  </a>
                </div>
              ) : (
                <button type="button" onClick={() => setZoomed((z) => !z)} className="block w-full cursor-zoom-in" aria-label={zoomed ? 'Perkecil bukti' : 'Perbesar bukti'}>
                  <img
                    src={proofSrc}
                    alt={`Bukti transfer ${item.participant}`}
                    onError={() => setImgError(true)}
                    className={zoomed ? 'w-full' : 'mx-auto max-h-[42vh] w-auto object-contain p-2'}
                  />
                </button>
              )}
            </div>
          </section>

          {/* Checklist pencocokan */}
          {isReview && (
            <section className="rounded-2xl border border-[#DDEADD] p-4" aria-labelledby="match-title">
              <div className="mb-3 flex items-center justify-between">
                <h3 id="match-title" className="text-sm font-semibold text-[#1A1F1A]">
                  Cocokkan dengan mutasi rekening
                </h3>
                <span className={`text-xs font-semibold ${allChecked ? 'text-[#587B18]' : 'text-[#4A5A4A]'}`}>
                  {checkedCount}/{checklist.length} cocok
                </span>
              </div>
              <ul className="space-y-2">
                {checklist.map((c) => {
                  const on = Boolean(checks[c.key])
                  return (
                    <li key={c.key}>
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                          on ? 'border-[#587B18]/40 bg-[#F0F7E0]' : 'border-[#DDEADD] hover:bg-[#F7FAF7]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={(e) => setChecks((s) => ({ ...s, [c.key]: e.target.checked }))}
                          className="mt-0.5 h-4 w-4 accent-[#587B18]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-[#1A1F1A]">{c.label}</span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#4A5A4A]">
                            {c.key === 'dest' && <ArrowDownLeft className="h-3 w-3 shrink-0" />}
                            {c.key === 'sender' && <ArrowUpRight className="h-3 w-3 shrink-0" />}
                            {c.key === 'amount' && <Landmark className="h-3 w-3 shrink-0" />}
                            <span className="truncate">{c.sub}</span>
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {/* Rekening (untuk status selain perlu verifikasi) */}
          {!isReview && (mentorBank || senderBank) && (
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDEADD] p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#4A5A4A]">Ke rekening</dt>
                <dd className="mt-0.5 font-semibold text-[#1A1F1A]">{mentorBank || '-'}</dd>
              </div>
              <div>
                <dt className="text-[#4A5A4A]">Dari rekening</dt>
                <dd className="mt-0.5 font-semibold text-[#1A1F1A]">
                  {senderBank || '-'}
                  {senderName && <span className="block font-normal text-[#4A5A4A]">a.n. {senderName}</span>}
                </dd>
              </div>
            </dl>
          )}

          {/* Riwayat */}
          <section aria-labelledby="history-title">
            <h3 id="history-title" className="mb-3 text-sm font-semibold text-[#1A1F1A]">
              Riwayat
            </h3>
            <ol className="space-y-3">
              {timeline.map((t, i) => (
                <li key={t.label} className="relative flex gap-3">
                  {i < timeline.length - 1 && <span className="absolute left-[11px] top-6 h-[calc(100%-6px)] w-px bg-[#DDEADD]" aria-hidden="true" />}
                  <span
                    className={`relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      t.failed
                        ? 'bg-red-50 text-red-600'
                        : t.done
                          ? 'bg-[#587B18] text-white'
                          : t.current
                            ? 'bg-amber-50 text-amber-700 ring-2 ring-amber-200'
                            : 'bg-[#F7FAF7] text-[#4A5A4A] ring-1 ring-[#DDEADD]'
                    }`}
                  >
                    {t.failed ? <XCircle className="h-3.5 w-3.5" /> : t.done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                  </span>
                  <div className="pb-1">
                    <p className="text-sm font-medium text-[#1A1F1A]">{t.label}</p>
                    <p className="text-xs text-[#4A5A4A]">{t.at ? formatDate(t.at, true) : t.current ? 'Menunggu Anda' : '—'}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <p className="flex items-start gap-1.5 text-xs text-[#4A5A4A]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {STATUS_META[item.status].hint}
          </p>
        </div>

        {/* Aksi */}
        {isReview && (
          <footer className="border-t border-[#DDEADD] bg-white px-5 py-4">
            {confirming ? (
              <div className="space-y-3" role="alertdialog" aria-labelledby="confirm-title">
                <div>
                  <p id="confirm-title" className="text-sm font-semibold text-[#1A1F1A]">
                    {confirming === 'approved'
                      ? `Setujui ${rupiah(item.finalAmount)} dari ${item.participant}?`
                      : `Tolak pembayaran ${item.participant}?`}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5A4A]">
                    {confirming === 'approved'
                      ? allChecked
                        ? 'Peserta langsung mendapat akses kursus dan menerima notifikasi.'
                        : `Baru ${checkedCount} dari ${checklist.length} poin yang Anda cocokkan. Peserta langsung mendapat akses setelah disetujui.`
                      : 'Peserta mendapat notifikasi dan dapat mengunggah bukti ulang.'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirming(null)}
                    disabled={verifying}
                    className="flex-1 rounded-xl border border-[#DDEADD] px-4 py-2.5 text-sm font-semibold text-[#1A1F1A] hover:bg-[#F7FAF7] disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={confirm}
                    disabled={verifying}
                    autoFocus
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-70 ${
                      confirming === 'approved' ? 'bg-[#587B18] hover:bg-[#1A4602]' : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
                    {verifying ? 'Memproses…' : confirming === 'approved' ? 'Ya, setujui' : 'Ya, tolak'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming('rejected')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4" /> Tolak
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming('approved')}
                  disabled={!proofPath}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#587B18] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" /> Setujui pembayaran
                </button>
              </div>
            )}
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  )
}
