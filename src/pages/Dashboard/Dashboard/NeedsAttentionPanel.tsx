import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, CheckCircle2, UserPlus } from 'lucide-react'
import { mentorsPendingQuery } from '../../../hooks/queries/notifications'

/** Jumlah mentor yang ditampilkan langsung; sisanya lewat tautan "Lihat semua". */
const PREVIEW_LIMIT = 3
const REVIEW_URL = '/user-management?tab=pending'

function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'M'
  )
}

/**
 * Panel "Perlu tindakan" di Dashboard admin: mentor yang menunggu persetujuan.
 * Memakai cache query yang sama dengan badge sidebar dan tab Mentor Pending di Kelola Pengguna,
 * jadi tidak menambah request.
 */
const NeedsAttentionPanel: React.FC = () => {
  const { data, isPending, isError, refetch } = useQuery(mentorsPendingQuery)
  const mentors = data ?? []
  const count = mentors.length

  if (isPending) {
    return <div className="h-[72px] rounded-2xl border border-[#DDEADD] bg-white animate-pulse" />
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-[#DDEADD] bg-white px-5 py-4 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-[#4A5A4A]">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          Daftar mentor yang menunggu persetujuan gagal dimuat.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="shrink-0 text-sm font-semibold text-[#587B18] hover:text-[#1A4602] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50"
        >
          Coba lagi
        </button>
      </section>
    )
  }

  if (count === 0) {
    return (
      <section className="rounded-2xl border border-[#DDEADD] bg-white px-5 py-4 flex items-center gap-3">
        <span className="w-9 h-9 shrink-0 rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
          <CheckCircle2 className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1A1F1A]">Tidak ada yang perlu ditindaklanjuti</p>
          <p className="text-xs text-[#4A5A4A] mt-0.5">Pendaftaran mentor baru akan muncul di sini untuk disetujui.</p>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="needs-attention-title" className="rounded-2xl border border-[#D6DFBD] bg-[#F7FAF7]">
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 shrink-0 rounded-full bg-[#C9D829] text-[#1A4602] flex items-center justify-center">
            <UserPlus className="w-[18px] h-[18px]" />
          </span>
          <div className="min-w-0">
            <h3 id="needs-attention-title" className="text-sm font-semibold text-[#1A1F1A]">
              Perlu tindakan
            </h3>
            <p className="text-xs text-[#4A5A4A] mt-0.5">
              {count} mentor menunggu persetujuan sebelum bisa membuat kursus
            </p>
          </div>
        </div>
        <Link
          to={REVIEW_URL}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#587B18] hover:bg-[#1A4602] px-4 py-2 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#587B18]"
        >
          Tinjau sekarang
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ul className="px-2 pb-2">
        {mentors.slice(0, PREVIEW_LIMIT).map((mentor) => {
          const name = String(mentor.name || 'Tanpa nama')
          const detail = [mentor.job_role, mentor.affiliate].filter(Boolean).join(' · ')
          return (
            <li key={String(mentor.id)}>
              <Link
                to={REVIEW_URL}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50"
              >
                <span className="w-8 h-8 shrink-0 rounded-full bg-white border border-[#DDEADD] text-[11px] font-bold text-[#1A4602] flex items-center justify-center">
                  {initials(name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-[#1A1F1A] truncate">{name}</span>
                  <span className="block text-xs text-[#4A5A4A] truncate">{detail || String(mentor.email || '')}</span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 text-[#4A5A4A] opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
              </Link>
            </li>
          )
        })}
      </ul>

      {count > PREVIEW_LIMIT && (
        <div className="px-5 pb-4 -mt-1">
          <Link
            to={REVIEW_URL}
            className="text-xs font-semibold text-[#587B18] hover:text-[#1A4602] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50"
          >
            Lihat semua {count} mentor
          </Link>
        </div>
      )}
    </section>
  )
}

export default NeedsAttentionPanel
