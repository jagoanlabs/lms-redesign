import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderPlus,
  Globe,
  Layers,
  ListVideo,
  Plus,
  Rocket,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../components/ui/confirm-dialog'
import PlanCourseLayout from '../../../../components/PlanCourseLayout'
import { Button } from '../../../../components/ui/button'
import { Card, CardContent } from '../../../../components/ui/card'
import { Input } from '../../../../components/ui/input'
import ChapterCard from './components/ChapterCard'
import { CONTENT_TYPES, getContentTypeMeta, hasContent } from './components/CurriculumUi'
import ErrorBoundary from './components/ErrorBoundary'
import AttachmentModal from '../../../../components/attachments/AttachmentModal'
import type { Attachment } from '../../../../components/attachments/attachmentUtils'
import SubchapterCard from './components/SubchapterCard'
import SubchapterForm from './components/SubchapterForm'
import QuizBuilder from './components/QuizBuilder'
import AssignmentBuilder from './components/AssignmentBuilder'
import AssignmentReview from './components/AssignmentReview'
import { useCurriculumManager } from './hooks/useCurriculumManager'

interface SubchapterItem {
  id: string | number
  title?: string
  description?: string
  content_type?: string
  is_preview?: boolean
  [key: string]: unknown
}

interface ChapterItem {
  id: string | number
  title: string
  subchapters?: SubchapterItem[]
}

const GUIDE_STEPS = [
  {
    icon: FolderPlus,
    title: 'Buat chapter',
    text: 'Kelompokkan materi per topik besar, mis. "Validasi Ide" atau "Model Bisnis".',
  },
  {
    icon: ListVideo,
    title: 'Tambah materi',
    text: 'Isi tiap chapter dengan video, PDF, artikel, audio, kuis, atau tugas praktik yang Anda nilai.',
  },
  {
    icon: Globe,
    title: 'Pilih pratinjau gratis',
    text: 'Tandai 1–2 materi sebagai pratinjau gratis agar calon peserta bisa mencoba sebelum membeli.',
  },
]

const StatTile: React.FC<{
  icon: React.ElementType
  label: string
  value: React.ReactNode
  hint?: string
  tone?: 'default' | 'warning'
}> = ({ icon: Icon, label, value, hint, tone = 'default' }) => (
  <div
    className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
      tone === 'warning' ? 'border-amber-200 bg-amber-50/70' : 'border-[#DDEADD] bg-white'
    }`}
  >
    <span
      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${
        tone === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-[#F0F7E0] text-[#587B18]'
      }`}
      aria-hidden="true"
    >
      <Icon className="h-5 w-5" />
    </span>
    <div className="min-w-0">
      <p className="text-xl font-bold leading-tight tabular-nums text-[#1A1F1A]">{value}</p>
      <p className="text-xs text-[#4A5A4A]">{label}</p>
      {hint && <p className="text-[11px] text-[#4A5A4A]/80">{hint}</p>}
    </div>
  </div>
)

const Curriculum: React.FC = () => {
  const {
    chapters,
    loading,
    error,
    createChapter,
    updateChapterData,
    removeChapter,
    createSubchapter,
    updateSubchapterData,
    removeSubchapter,
    toggleSubchapterPreview,
    deleteResourceFromSubchapter,
    appendResourceToSubchapter,
    reorderChapters,
    reorderSubchapters,
    toggleChapterExpansion,
    isChapterExpanded,
    fetchChapters,
    setError,
  } = useCurriculumManager() as unknown as {
    chapters: ChapterItem[]
    loading: boolean
    error: string | null
    createChapter: (title: string) => Promise<void>
    updateChapterData: (id: string | number, data: unknown) => Promise<void>
    removeChapter: (id: string | number) => Promise<void>
    createSubchapter: (chapterId: string | number | null, data: unknown) => Promise<unknown>
    updateSubchapterData: (id: string | number, data: unknown) => Promise<void>
    removeSubchapter: (id: string | number) => Promise<void>
    toggleSubchapterPreview: (id: string | number, isPreview: boolean) => Promise<void>
    deleteResourceFromSubchapter: (resId: string | number) => Promise<void>
    appendResourceToSubchapter: (id: string | number, resource: Attachment) => void
    reorderChapters: (next: ChapterItem[]) => Promise<void>
    reorderSubchapters: (chapterId: string | number, next: SubchapterItem[]) => Promise<void>
    toggleChapterExpansion: (id: string | number) => void
    isChapterExpanded: (id: string | number) => boolean
    fetchChapters: () => Promise<void>
    setError: (err: string | null) => void
  }

  const [showChapterForm, setShowChapterForm] = useState(false)
  const [showSubchapterForm, setShowSubchapterForm] = useState(false)
  const [showResourceModal, setShowResourceModal] = useState(false)
  const [editingSubchapter, setEditingSubchapter] = useState<SubchapterItem | null>(null)
  const [assignmentDraft, setAssignmentDraft] = useState<{ chapterId?: string | number | null; subChapterId?: string | number; title?: string; description?: string } | null>(null)
  const [reviewId, setReviewId] = useState<string | number | null>(() => new URLSearchParams(window.location.search).get('review'))
  const [quizDraft, setQuizDraft] = useState<{ chapterId?: string | number | null; subChapterId?: string | number; title?: string; description?: string } | null>(null)
  const [selectedChapterId, setSelectedChapterId] = useState<string | number | null>(null)
  const [selectedSubchapterId, setSelectedSubchapterId] = useState<string | number | null>(null)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isReordering, setIsReordering] = useState(false)

  const list = useMemo(() => chapters || [], [chapters])
  const selectedSub = useMemo(
    () => list.flatMap((c) => c.subchapters || []).find((sc) => sc.id === selectedSubchapterId) as (SubchapterItem & { resources?: unknown[] }) | undefined,
    [list, selectedSubchapterId],
  )

  // Buka semua chapter saat data pertama kali dimuat, lalu buka otomatis setiap chapter baru,
  // agar mentor langsung melihat isinya (dan ajakan menambah materi pada chapter kosong).
  const knownChapterIds = useRef<Set<string | number> | null>(null)
  useEffect(() => {
    if (list.length === 0) return
    const known = knownChapterIds.current
    list.forEach((c) => {
      if ((!known || !known.has(c.id)) && !isChapterExpanded(c.id)) toggleChapterExpansion(c.id)
    })
    knownChapterIds.current = new Set(list.map((c) => c.id))
  }, [list, isChapterExpanded, toggleChapterExpansion])

  const stats = useMemo(() => {
    const subs = list.flatMap((c) => c.subchapters || [])
    const byType: Record<string, number> = {}
    subs.forEach((s) => {
      if (!hasContent(s)) return
      const key = s.content_type && CONTENT_TYPES[s.content_type as keyof typeof CONTENT_TYPES] ? s.content_type : 'lainnya'
      byType[key] = (byType[key] || 0) + 1
    })
    return {
      chapters: list.length,
      materi: subs.length,
      preview: subs.filter((s) => s.is_preview).length,
      missing: subs.filter((s) => !hasContent(s)).length,
      emptyChapters: list.filter((c) => !c.subchapters || c.subchapters.length === 0).length,
      byType,
    }
  }, [list])

  const allExpanded = list.length > 0 && list.every((c) => isChapterExpanded(c.id))
  const setAllExpanded = (open: boolean) => {
    list.forEach((c) => {
      if (isChapterExpanded(c.id) !== open) toggleChapterExpansion(c.id)
    })
  }

  const showError = (message: string) => {
    toast.error(message)
  }

  const openAddSubchapter = (chapterId: string | number) => {
    setSelectedChapterId(chapterId)
    setEditingSubchapter(null)
    setShowSubchapterForm(true)
  }

  const closeChapterForm = () => {
    setShowChapterForm(false)
    setNewChapterTitle('')
  }

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newChapterTitle.trim()) return
    setIsSubmitting(true)
    try {
      await createChapter(newChapterTitle.trim())
      closeChapterForm()
      toast.success('Chapter berhasil ditambahkan!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat chapter')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteChapter = async (chapterId: string | number) => {
    const chapter = list.find((c) => c.id === chapterId)
    const count = chapter?.subchapters?.length || 0
    const confirmed = await confirmDialog({
      title: `Hapus chapter "${chapter?.title ?? ''}"?`,
      text:
        count > 0
          ? `${count} materi di dalamnya beserta lampirannya juga akan terhapus. Tindakan ini tidak bisa dibatalkan.`
          : 'Chapter ini masih kosong. Tindakan ini tidak bisa dibatalkan.',
      confirmText: count > 0 ? `Hapus chapter & ${count} materi` : 'Hapus chapter',
      cancelText: 'Batal',
      variant: 'destructive',
    })
    if (!confirmed) return
    try {
      await removeChapter(chapterId)
      toast.success('Chapter berhasil dihapus!')
    } catch {
      toast.error('Gagal menghapus chapter.')
    }
  }

  const handleCreateSubchapter = async (data: unknown) => {
    try {
      await createSubchapter(selectedChapterId, data)
      if (selectedChapterId !== null && !isChapterExpanded(selectedChapterId)) {
        toggleChapterExpansion(selectedChapterId)
      }
      setShowSubchapterForm(false)
      setSelectedChapterId(null)
      toast.success('Materi berhasil disimpan!')
    } catch (err: unknown) {
      showError(`Gagal membuat materi: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`)
    }
  }

  const handleEditSubchapter = async (data: unknown) => {
    if (!editingSubchapter?.id) {
      showError('ID materi tidak ditemukan.')
      return
    }
    try {
      await updateSubchapterData(editingSubchapter.id, data)
      setShowSubchapterForm(false)
      setEditingSubchapter(null)
      toast.success('Materi berhasil diperbarui!')
    } catch (err: unknown) {
      showError(`Gagal memperbarui materi: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`)
    }
  }

  const handleDeleteSubchapter = async (subchapterId: string | number) => {
    const sub = list.flatMap((c) => c.subchapters || []).find((s) => s.id === subchapterId)
    const resCount = Array.isArray(sub?.resources) ? (sub?.resources as unknown[]).length : 0
    const confirmed = await confirmDialog({
      title: `Hapus materi "${sub?.title ?? ''}"?`,
      text: `Konten materi${resCount ? ` dan ${resCount} lampiran` : ''} akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmText: 'Hapus materi',
      cancelText: 'Batal',
      variant: 'destructive',
    })
    if (!confirmed) return
    try {
      await removeSubchapter(subchapterId)
      toast.success('Materi berhasil dihapus!')
    } catch {
      toast.error('Gagal menghapus materi.')
    }
  }

  const handleDeleteResource = async (resourceId: string | number, title?: string) => {
    const confirmed = await confirmDialog({
      title: 'Hapus lampiran?',
      text: `Lampiran "${title ?? ''}" akan dihapus dari materi ini.`,
      confirmText: 'Hapus lampiran',
      cancelText: 'Batal',
      variant: 'destructive',
    })
    if (!confirmed) return
    try {
      await deleteResourceFromSubchapter(resourceId)
      toast.success('Lampiran dihapus!')
    } catch {
      toast.error('Gagal menghapus lampiran.')
    }
  }

  const handleTogglePreview = async (subchapterId: string | number, isPreview: boolean) => {
    try {
      await toggleSubchapterPreview(subchapterId, isPreview)
      toast.success(
        isPreview
          ? 'Materi kini bisa ditonton gratis oleh calon peserta.'
          : 'Materi kini hanya bisa diakses peserta terdaftar.',
      )
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah status pratinjau')
    }
  }

  const handleInlineEdit = async (data: SubchapterItem) => {
    if (!data.id) return
    try {
      await updateSubchapterData(data.id, { title: data.title, description: data.description })
      await fetchChapters()
      toast.success('Perubahan tersimpan!')
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Gagal memperbarui materi')
    }
  }

  const runReorder = async (fn: () => Promise<void>) => {
    setIsReordering(true)
    try {
      await fn()
    } catch {
      toast.error('Gagal mengubah urutan. Coba lagi.')
    } finally {
      setIsReordering(false)
    }
  }

  const handleMoveChapter = (chapterId: string | number, dir: -1 | 1) => {
    const idx = list.findIndex((c) => c.id === chapterId)
    const target = idx + dir
    if (idx < 0 || target < 0 || target >= list.length) return
    const next = [...list]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    return runReorder(() => reorderChapters(next))
  }

  const handleMoveSubchapter = (subId: string | number, dir: -1 | 1) => {
    const parent = list.find((c) => c.subchapters?.some((s) => s.id === subId))
    if (!parent?.subchapters) return
    const idx = parent.subchapters.findIndex((s) => s.id === subId)
    const target = idx + dir
    if (idx < 0 || target < 0 || target >= parent.subchapters.length) return
    const next = [...parent.subchapters]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    return runReorder(() => reorderSubchapters(parent.id, next))
  }

  const typeEntries = Object.entries(stats.byType)

  return (
    <PlanCourseLayout title="Kurikulum">
      <ErrorBoundary>
        <div className="w-full space-y-6 pb-20">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Kurikulum Kursus</h2>
              <p className="mt-1 text-sm text-[#4A5A4A]">
                Susun materi ke dalam chapter. Urutan di sini sama dengan urutan yang dilihat peserta.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => setShowChapterForm(true)}
              className="gap-1.5 self-start sm:self-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Chapter</span>
            </Button>
          </div>

          {loading ? (
            <Card className="border-[#DDEADD] bg-white shadow-sm">
              <CardContent className="py-12 text-center">
                <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#DDEADD] border-t-[#587B18]" />
                <p className="text-sm text-[#4A5A4A]">Memuat kurikulum...</p>
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="space-y-3 py-8 text-center">
                <p className="text-sm text-red-700">{error}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setError(null)
                    fetchChapters()
                  }}
                >
                  Coba Lagi
                </Button>
              </CardContent>
            </Card>
          ) : list.length === 0 ? (
            <Card className="border-dashed border-[#C9DDB0] bg-white">
              <CardContent className="space-y-6 px-6 py-10">
                <div className="space-y-2 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0F7E0] text-[#587B18]">
                    <BookOpen className="h-6 w-6" />
                  </span>
                  <p className="text-base font-semibold text-[#1A1F1A]">Kurikulum masih kosong</p>
                  <p className="mx-auto max-w-md text-sm text-[#4A5A4A]">
                    Mulai dengan membuat chapter pertama. Berikut alur singkat menyusun kurikulum:
                  </p>
                </div>
                <ol className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
                  {GUIDE_STEPS.map((step, i) => (
                    <li key={step.title} className="rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-4">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#587B18] text-xs font-bold text-white">
                          {i + 1}
                        </span>
                        <step.icon className="h-4 w-4 text-[#587B18]" aria-hidden="true" />
                        <span className="text-sm font-semibold text-[#1A1F1A]">{step.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4A5A4A]">{step.text}</p>
                    </li>
                  ))}
                </ol>
                <div className="text-center">
                  <Button type="button" size="sm" onClick={() => setShowChapterForm(true)} className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>Buat Chapter Pertama</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <section aria-label="Ringkasan kurikulum" className="space-y-3">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <StatTile icon={Layers} label="Chapter" value={stats.chapters} />
                  <StatTile icon={ListVideo} label="Materi" value={stats.materi} />
                  <StatTile
                    icon={Globe}
                    label="Pratinjau gratis"
                    value={stats.preview}
                    hint={stats.preview === 0 && stats.materi > 0 ? 'Disarankan 1–2 materi' : undefined}
                  />
                  <StatTile
                    icon={stats.missing > 0 ? AlertTriangle : Rocket}
                    label={stats.missing > 0 ? 'Materi belum ada konten' : 'Semua materi berisi konten'}
                    value={stats.missing > 0 ? stats.missing : '✓'}
                    tone={stats.missing > 0 ? 'warning' : 'default'}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#4A5A4A]">
                    <span className="font-semibold">Tipe konten:</span>
                    {typeEntries.length === 0 ? (
                      <span>belum ada</span>
                    ) : (
                      typeEntries.map(([type, n]) => {
                        const meta = getContentTypeMeta(type)
                        const Icon = meta.icon
                        return (
                          <span
                            key={type}
                            className="inline-flex items-center gap-1 rounded-full border border-[#DDEADD] bg-white px-2.5 py-1 font-semibold text-[#1A4602]"
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            {n} {type === 'lainnya' ? 'Lainnya' : meta.label}
                          </span>
                        )
                      })
                    )}
                    {stats.emptyChapters > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                        {stats.emptyChapters} chapter tanpa materi
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAllExpanded(!allExpanded)}
                    className="gap-1.5"
                    aria-label={allExpanded ? 'Tutup semua chapter' : 'Buka semua chapter'}
                  >
                    {allExpanded ? <ChevronsDownUp className="h-4 w-4" /> : <ChevronsUpDown className="h-4 w-4" />}
                    <span>{allExpanded ? 'Tutup semua' : 'Buka semua'}</span>
                  </Button>
                </div>
              </section>

              <div className="space-y-4">
                {list.map((chapter, chIdx) => (
                  <ChapterCard
                    key={chapter.id}
                    chapter={chapter}
                    index={chIdx}
                    isExpanded={isChapterExpanded(chapter.id)}
                    onToggleExpand={() => toggleChapterExpansion(chapter.id)}
                    onEdit={async (id: string | number, data: unknown) => {
                      try {
                        await updateChapterData(id, data)
                        toast.success('Judul chapter diperbarui!')
                      } catch {
                        toast.error('Gagal memperbarui judul chapter.')
                      }
                    }}
                    onDelete={handleDeleteChapter}
                    onAddSubchapter={openAddSubchapter}
                    onMoveUp={(id: string | number) => handleMoveChapter(id, -1)}
                    onMoveDown={(id: string | number) => handleMoveChapter(id, 1)}
                    isFirst={chIdx === 0}
                    isLast={chIdx === list.length - 1}
                    reorderDisabled={isReordering}
                  >
                    {!chapter.subchapters || chapter.subchapters.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-6 text-center">
                        <p className="text-sm font-semibold text-[#1A1F1A]">Chapter ini belum punya materi</p>
                        <p className="max-w-sm text-xs text-[#4A5A4A]">
                          Tambahkan video, PDF, artikel, audio, kuis, atau tugas. Materi baru akan muncul di urutan paling bawah.
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openAddSubchapter(chapter.id)}
                          className="mt-1 gap-1.5"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Tambah materi pertama</span>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {chapter.subchapters.map((subchapter, subIndex) => (
                          <SubchapterCard
                            key={subchapter.id}
                            subchapter={subchapter}
                            number={`${chIdx + 1}.${subIndex + 1}`}
                            onInlineEdit={handleInlineEdit}
                            onDelete={handleDeleteSubchapter}
                            onTogglePreview={handleTogglePreview}
                            onAddResource={(subId: string | number) => {
                              setSelectedSubchapterId(subId)
                              setShowResourceModal(true)
                            }}
                            onDeleteResource={handleDeleteResource}
                            onEditQuiz={(sub: SubchapterItem) => setQuizDraft({ subChapterId: sub.id })}
                            onEditAssignment={(sub: SubchapterItem) => setAssignmentDraft({ subChapterId: sub.id })}
                            onReviewAssignment={(sub: SubchapterItem) => setReviewId(sub.id)}
                            onMoveUp={(id: string | number) => handleMoveSubchapter(id, -1)}
                            onMoveDown={(id: string | number) => handleMoveSubchapter(id, 1)}
                            isFirst={subIndex === 0}
                            isLast={subIndex === (chapter.subchapters?.length || 0) - 1}
                            reorderDisabled={isReordering}
                          />
                        ))}
                      </div>
                    )}
                  </ChapterCard>
                ))}
              </div>
            </>
          )}

          <SubchapterForm
            isOpen={showSubchapterForm}
            onClose={() => {
              setShowSubchapterForm(false)
              setEditingSubchapter(null)
              setSelectedChapterId(null)
            }}
            onSubmit={editingSubchapter ? handleEditSubchapter : handleCreateSubchapter}
            initialData={editingSubchapter}
            chapterId={selectedChapterId}
            showError={showError}
            onStartQuiz={(draft: { title: string; description: string; chapterId: string | number | null }) => {
              setShowSubchapterForm(false)
              setQuizDraft(draft)
            }}
            onStartAssignment={(draft: { title: string; description: string; chapterId: string | number | null }) => {
              setShowSubchapterForm(false)
              setAssignmentDraft(draft)
            }}
          />

          <AssignmentBuilder
            open={assignmentDraft !== null}
            chapterId={assignmentDraft?.chapterId}
            subChapterId={assignmentDraft?.subChapterId}
            initialTitle={assignmentDraft?.title}
            initialDescription={assignmentDraft?.description}
            onClose={() => {
              setAssignmentDraft(null)
              setSelectedChapterId(null)
            }}
            onSaved={async (data) => {
              await fetchChapters()
              if (!isChapterExpanded(data.sub_chapter.chapter_id)) toggleChapterExpansion(data.sub_chapter.chapter_id)
            }}
          />

          <AssignmentReview
            open={reviewId !== null}
            subChapterId={reviewId}
            onClose={() => {
              setReviewId(null)
              // Hapus ?review= dari URL agar tidak terbuka lagi saat dimuat ulang
              const url = new URL(window.location.href)
              if (url.searchParams.has('review')) {
                url.searchParams.delete('review')
                window.history.replaceState(window.history.state, '', url.pathname + url.search)
              }
            }}
          />

          <QuizBuilder
            open={quizDraft !== null}
            chapterId={quizDraft?.chapterId}
            subChapterId={quizDraft?.subChapterId}
            initialTitle={quizDraft?.title}
            initialDescription={quizDraft?.description}
            onClose={() => {
              setQuizDraft(null)
              setSelectedChapterId(null)
            }}
            onSaved={async (data) => {
              await fetchChapters()
              if (!isChapterExpanded(data.sub_chapter.chapter_id)) toggleChapterExpansion(data.sub_chapter.chapter_id)
            }}
          />

          <AttachmentModal
            isOpen={showResourceModal}
            subChapterId={selectedSubchapterId}
            subChapterTitle={selectedSub?.title}
            existingCount={selectedSub?.resources?.length ?? 0}
            onClose={() => {
              setShowResourceModal(false)
              setSelectedSubchapterId(null)
            }}
            onUploaded={(att: Attachment) => {
              if (selectedSubchapterId == null) return
              appendResourceToSubchapter(selectedSubchapterId, att)
              toast.success(`Lampiran "${att.title}" ditambahkan`)
            }}
          />

          {showChapterForm && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-chapter-title"
              onKeyDown={(e) => {
                if (e.key === 'Escape') closeChapterForm()
              }}
            >
              <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#DDEADD] bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-[#DDEADD] bg-[#F7FAF7] px-5 py-4">
                  <h3 id="new-chapter-title" className="text-base font-semibold text-[#1A1F1A]">
                    Buat Chapter Baru
                  </h3>
                  <button
                    type="button"
                    onClick={closeChapterForm}
                    aria-label="Tutup"
                    title="Tutup"
                    className="rounded-lg p-1 text-[#4A5A4A] hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <form onSubmit={handleCreateChapter} className="space-y-4 p-5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4A5A4A]">Judul chapter</span>
                    <Input
                      type="text"
                      required
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      placeholder="mis. Validasi Ide Bisnis AgTech"
                      autoFocus
                      className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                    />
                  </label>
                  <p className="text-xs text-[#4A5A4A]">
                    Chapter baru ditambahkan di urutan paling bawah dan bisa dipindah kapan saja.
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={closeChapterForm}>
                      Batal
                    </Button>
                    <Button type="submit" size="sm" disabled={!newChapterTitle.trim() || isSubmitting}>
                      {isSubmitting ? 'Menyimpan...' : 'Buat Chapter'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </ErrorBoundary>
    </PlanCourseLayout>
  )
}

export default Curriculum
