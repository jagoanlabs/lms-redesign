import React from 'react'
import { AlertTriangle, CalendarClock, ClipboardCheck, FileUp, Link2, Loader2, PencilLine, Scale, Target, Type } from 'lucide-react'
import { useAssignmentEditor } from '../../../../../hooks/queries/assignments'
import { dueInfo, formatDateTime, TONE_CLASS } from '../../../../../components/assignment/assignmentUtils'

const TYPE_LABEL = { file: { label: 'Berkas', icon: FileUp }, link: { label: 'Tautan', icon: Link2 }, text: { label: 'Teks', icon: Type } }

/** Ringkasan tugas di kartu materi kurikulum: aturan, progres pengumpulan, tombol menilai. */
const AssignmentSummary: React.FC<{ subChapterId: string | number; onEdit?: () => void; onReview?: () => void }> = ({ subChapterId, onEdit, onReview }) => {
  const { data, isLoading, isError, refetch } = useAssignmentEditor(String(subChapterId))

  if (isLoading) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-[#4A5A4A]">
        <Loader2 className="h-4 w-4 animate-spin" /> Memuat ringkasan tugas…
      </p>
    )
  }
  if (isError || !data?.assignment) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-[#4A5A4A]">
        <AlertTriangle className="h-4 w-4 text-red-600" /> Gagal memuat tugas.
        <button type="button" onClick={() => refetch()} className="font-semibold text-[#587B18] underline">
          Coba lagi
        </button>
      </p>
    )
  }

  const { assignment: a, stats } = data
  const due = dueInfo(a.due_at)
  const pct = (n: number) => (stats.enrolled ? (n / stats.enrolled) * 100 : 0)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS[due.tone]}`} title={a.due_at ? formatDateTime(a.due_at) : undefined}>
          <CalendarClock className="h-3 w-3" /> {a.due_at ? `Tenggat ${formatDateTime(a.due_at)} · ${due.label}` : 'Tanpa tenggat'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[11px] font-semibold text-[#1A4602]">
          <Target className="h-3 w-3" /> Lulus ≥ {a.passing_score}
        </span>
        {a.submission_types.map((t) => {
          const { label, icon: Icon } = TYPE_LABEL[t]
          return (
            <span key={t} className="inline-flex items-center gap-1 rounded-full border border-[#DDEADD] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4A5A4A]">
              <Icon className="h-3 w-3" /> {label}
              {t === 'file' && ` (${a.allowed_extensions.length} jenis, ${a.max_file_mb} MB)`}
            </span>
          )
        })}
        {a.rubric.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#DDEADD] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4A5A4A]">
            <Scale className="h-3 w-3" /> Rubrik {a.rubric.length} kriteria
          </span>
        )}
      </div>

      <div className="rounded-lg bg-[#F7FAF7] px-3 py-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5A4A]">
          <span>
            <b className="tabular-nums text-[#1A1F1A]">{stats.submitted}</b> dari {stats.enrolled} peserta mengirim
          </span>
          {stats.avg_score !== null && (
            <span>
              Rata-rata <b className="tabular-nums text-[#1A1F1A]">{stats.avg_score}</b> · lulus <b className="tabular-nums text-[#1A1F1A]">{stats.passed}</b>
            </span>
          )}
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#EEF3EE]" role="img" aria-label={`${stats.graded} dinilai, ${stats.pending + stats.revision} menunggu atau revisi, ${stats.not_submitted} belum mengirim`}>
          <div className="bg-[#587B18]" style={{ width: `${pct(stats.graded)}%` }} />
          <div className="bg-[#C9D829]" style={{ width: `${pct(stats.pending + stats.revision)}%` }} />
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#4A5A4A]">
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#587B18]" /> Dinilai {stats.graded}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#C9D829]" /> Menunggu {stats.pending}{stats.revision ? ` · revisi ${stats.revision}` : ''}</span>
          {stats.late > 0 && <span className="font-semibold text-red-700">{stats.late} terlambat</span>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {onReview && (
          <button
            type="button"
            onClick={onReview}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#587B18] px-3 text-xs font-semibold text-white hover:bg-[#1A4602]"
          >
            <ClipboardCheck className="h-3.5 w-3.5" /> Nilai kiriman
            {stats.pending > 0 && <span className="rounded-full bg-[#C9D829] px-1.5 text-[10px] font-bold text-[#1A1F1A]">{stats.pending}</span>}
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
          >
            <PencilLine className="h-3.5 w-3.5" /> Ubah pengaturan
          </button>
        )}
      </div>
    </div>
  )
}

export default AssignmentSummary
