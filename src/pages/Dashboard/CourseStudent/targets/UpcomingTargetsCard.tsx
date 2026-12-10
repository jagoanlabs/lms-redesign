import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, ChevronRight, Target } from 'lucide-react'
import { useUpcomingTargets } from '../../../../hooks/queries/learningTargets'
import TargetChip from './TargetChip'

/** Dashboard siswa: target bagian terdekat di semua kursus. */
export default function UpcomingTargetsCard() {
  const { data, isLoading, isError, refetch } = useUpcomingTargets()

  return (
    <section className="rounded-2xl border border-[#DDEADD] bg-white shadow-sm" aria-labelledby="targets-title">
      <div className="flex flex-col gap-2 border-b border-[#DDEADD] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 id="targets-title" className="flex items-center gap-2 font-semibold text-[#1A1F1A]">
            <Target className="h-4 w-4 text-[#587B18]" /> Target belajar
          </h2>
          <p className="text-xs text-[#4A5A4A]">Bagian kursus yang harus Anda selesaikan berikutnya</p>
        </div>
        {data && data.summary.open + data.summary.on_time + data.summary.late > 0 && (
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            {data.summary.overdue > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-700">
                <AlertTriangle className="h-3 w-3" /> {data.summary.overdue} terlambat
              </span>
            )}
            {data.summary.due_soon > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
                <AlertTriangle className="h-3 w-3" /> {data.summary.due_soon} mendekati tenggat
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">
              <CheckCircle2 className="h-3 w-3" /> {data.summary.on_time} selesai tepat waktu
            </span>
          </div>
        )}
      </div>

      <div className="p-2 sm:p-3">
        {isLoading ? (
          <div className="space-y-2 p-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-[#F7FAF7]" />
            ))}
          </div>
        ) : isError ? (
          <p className="px-3 py-6 text-center text-sm text-[#4A5A4A]">
            Target belajar gagal dimuat.{' '}
            <button type="button" onClick={() => refetch()} className="font-semibold text-[#587B18] hover:underline">
              Coba lagi
            </button>
          </p>
        ) : !data || data.targets.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-8 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F7E0] text-[#587B18]">
              <Target className="h-5 w-5" />
            </span>
            <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{data && data.summary.on_time + data.summary.late > 0 ? 'Semua target sudah tercapai' : 'Belum ada target belajar'}</p>
            <p className="mt-1 max-w-sm text-xs text-[#4A5A4A]">Buka kursus, lalu pilih “Atur target” untuk menentukan kapan setiap bagian ingin Anda selesaikan.</p>
            <Link to="/student/course" className="mt-3 rounded-xl bg-[#587B18] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A4602]">
              Lihat kursus saya
            </Link>
          </div>
        ) : (
          <ol className="divide-y divide-[#EEF3EE]">
            {data.targets.map((t) => (
              <li key={t.chapter_id}>
                <Link to={`/student/course/${t.course_id}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#F7FAF7]">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[#1A1F1A] group-hover:text-[#587B18]">{t.title}</span>
                    <span className="block truncate text-[11px] text-[#4A5A4A]">{t.course_title}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                        <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${t.progress}%` }} />
                      </span>
                      <span className="text-[11px] text-[#4A5A4A]">
                        {t.completed}/{t.lessons} materi{t.remaining_minutes > 0 ? ` · sisa ±${t.remaining_minutes} mnt` : ''}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <TargetChip chapter={t} withDate />
                    <ChevronRight className="h-4 w-4 text-[#4A5A4A]" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
