import React from 'react'
import { AlertTriangle, Clock, ListChecks, Loader2, PencilLine, RotateCcw, Target, Users } from 'lucide-react'
import { useQuizEditor } from '../../../../../hooks/queries/quizzes'
import { difficultyOf, QUESTION_TYPES, totalPoints } from '../../../../../components/quiz/quizUtils'

/** Ringkasan kuis di kartu materi kurikulum: aturan, jenis soal, hasil peserta. */
const QuizSummary: React.FC<{ subChapterId: string | number; onEdit?: () => void }> = ({ subChapterId, onEdit }) => {
  const { data, isLoading, isError, refetch } = useQuizEditor(String(subChapterId))

  if (isLoading) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-[#4A5A4A]">
        <Loader2 className="h-4 w-4 animate-spin" /> Memuat ringkasan kuis…
      </p>
    )
  }
  if (isError || !data) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-[#4A5A4A]">
        <AlertTriangle className="h-4 w-4 text-red-600" /> Gagal memuat kuis.
        <button type="button" onClick={() => refetch()} className="font-semibold text-[#587B18] underline">
          Coba lagi
        </button>
      </p>
    )
  }

  const { quiz, questions, stats } = data
  const typeCounts = QUESTION_TYPES.map((t) => ({ ...t, n: questions.filter((q) => q.type === t.id).length })).filter((t) => t.n > 0)
  const hardest = questions
    .map((q, i) => ({ i, rate: q.correct_rate }))
    .filter((q): q is { i: number; rate: number } => q.rate !== null && q.rate !== undefined)
    .sort((a, b) => a.rate - b.rate)[0]

  const facts = [
    { icon: ListChecks, text: `${questions.length} soal · ${totalPoints(questions)} poin` },
    { icon: Target, text: `Lulus ≥ ${quiz?.passing_score ?? 70}` },
    { icon: Clock, text: quiz?.time_limit ? `${quiz.time_limit} menit` : 'Tanpa batas waktu' },
    { icon: RotateCcw, text: quiz?.max_attempts ? `${quiz.max_attempts}× kesempatan` : 'Kesempatan tanpa batas' },
  ]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {facts.map(({ icon: Icon, text }) => (
          <span key={text} className="inline-flex items-center gap-1 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[11px] font-semibold text-[#1A4602]">
            <Icon className="h-3 w-3" /> {text}
          </span>
        ))}
      </div>
      <p className="text-xs text-[#4A5A4A]">{typeCounts.map((t) => `${t.n} ${t.label.toLowerCase()}`).join(' · ')}</p>

      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#F7FAF7] px-3 py-2 text-xs text-[#4A5A4A]">
        <Users className="h-4 w-4 flex-shrink-0 text-[#587B18]" />
        {stats.attempts === 0 ? (
          <span>Belum ada peserta yang mengerjakan.</span>
        ) : (
          <>
            <span>
              <b className="tabular-nums text-[#1A1F1A]">{stats.participants}</b> peserta · <b className="tabular-nums text-[#1A1F1A]">{stats.attempts}</b> percobaan
            </span>
            <span>
              Rata-rata <b className="tabular-nums text-[#1A1F1A]">{stats.avg_score ?? '–'}</b>
            </span>
            <span>
              Lulus <b className="tabular-nums text-[#1A1F1A]">{stats.pass_rate ?? 0}%</b>
            </span>
            {hardest && difficultyOf(hardest.rate)?.tone === 'hard' && (
              <span className="inline-flex items-center gap-1 text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" /> Soal {hardest.i + 1} paling sulit ({hardest.rate}% benar)
              </span>
            )}
          </>
        )}
      </div>

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#587B18] px-3 text-xs font-semibold text-white hover:bg-[#1A4602]"
        >
          <PencilLine className="h-3.5 w-3.5" /> Ubah soal & aturan
        </button>
      )}
    </div>
  )
}

export default QuizSummary
