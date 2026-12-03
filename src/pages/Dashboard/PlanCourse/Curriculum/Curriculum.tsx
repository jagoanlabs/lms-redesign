import React, { useState } from 'react'
import { BookOpen, Plus, X } from 'lucide-react'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import PlanCourseLayout from '../../../../components/PlanCourseLayout'
import { Button } from '../../../../components/ui/button'
import { Card, CardContent } from '../../../../components/ui/card'
import { Input } from '../../../../components/ui/input'
import ChapterCard from './components/ChapterCard'
import ErrorBoundary from './components/ErrorBoundary'
import ResourceModal from './components/ResourceModal'
import SubchapterCard from './components/SubchapterCard'
import SubchapterForm from './components/SubchapterForm'
import { useCurriculumManager } from './hooks/useCurriculumManager'

interface SubchapterItem {
  id: string | number
  title?: string
  description?: string
  [key: string]: unknown
}

interface ChapterItem {
  id: string | number
  title: string
  subchapters?: SubchapterItem[]
}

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
    addResourceToSubchapter,
    deleteResourceFromSubchapter,
    reorderChapters,
    reorderSubchapters,
    toggleChapterExpansion,
    isChapterExpanded,
    fetchChapters,
    setError,
  } = useCurriculumManager() as {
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
    addResourceToSubchapter: (id: string | number | null, resource: unknown) => Promise<void>
    deleteResourceFromSubchapter: (subId: string | number, resId: string | number) => Promise<void>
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
  const [selectedChapterId, setSelectedChapterId] = useState<string | number | null>(null)
  const [selectedSubchapterId, setSelectedSubchapterId] = useState<string | number | null>(null)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const showError = (message: string) => {
    toast.error(message)
  }

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newChapterTitle.trim()) return
    setIsSubmitting(true)
    try {
      await createChapter(newChapterTitle.trim())
      setNewChapterTitle('')
      setShowChapterForm(false)
      toast.success('Chapter berhasil ditambahkan!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat chapter')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteChapter = async (chapterId: string | number) => {
    const result = await Swal.fire({
      title: 'Hapus Chapter?',
      text: 'Semua subchapter di dalamnya juga akan ikut terhapus.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#587B18',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-xl' },
    })
    if (!result.isConfirmed) return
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
      setShowSubchapterForm(false)
      setSelectedChapterId(null)
      toast.success('Subchapter berhasil disimpan!')
    } catch (err: unknown) {
      showError(`Gagal membuat subchapter: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`)
    }
  }

  const handleEditSubchapter = async (data: unknown) => {
    if (!editingSubchapter?.id) {
      showError('ID subchapter tidak ditemukan.')
      return
    }
    try {
      await updateSubchapterData(editingSubchapter.id, data)
      setShowSubchapterForm(false)
      setEditingSubchapter(null)
      toast.success('Subchapter berhasil diperbarui!')
    } catch (err: unknown) {
      showError(`Gagal memperbarui subchapter: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`)
    }
  }

  const handleDeleteSubchapter = async (subchapterId: string | number) => {
    const result = await Swal.fire({
      title: 'Hapus Subchapter?',
      text: 'Data subchapter yang dihapus tidak dapat dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#587B18',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-xl' },
    })
    if (!result.isConfirmed) return
    try {
      await removeSubchapter(subchapterId)
      toast.success('Subchapter berhasil dihapus!')
    } catch {
      toast.error('Gagal menghapus subchapter.')
    }
  }

  const handleTogglePreview = async (subchapterId: string | number, isPreview: boolean) => {
    try {
      await toggleSubchapterPreview(subchapterId, isPreview)
      toast.success(isPreview ? 'Ditambahkan ke preview!' : 'Dihapus dari preview!')
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah status preview')
    }
  }

  const handleInlineEdit = async (data: SubchapterItem) => {
    if (!data.id) return
    try {
      await updateSubchapterData(data.id, { title: data.title, description: data.description })
      await fetchChapters()
      toast.success('Perubahan tersimpan!')
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Gagal memperbarui subchapter')
    }
  }

  const handleMoveChapter = async (chapterId: string | number, dir: -1 | 1) => {
    const idx = chapters.findIndex((c) => c.id === chapterId)
    const target = idx + dir
    if (idx < 0 || target < 0 || target >= chapters.length) return
    const next = [...chapters]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    await reorderChapters(next)
  }

  const handleMoveSubchapter = async (subId: string | number, dir: -1 | 1) => {
    const parent = chapters.find((c) => c.subchapters?.some((s) => s.id === subId))
    if (!parent?.subchapters) return
    const idx = parent.subchapters.findIndex((s) => s.id === subId)
    const target = idx + dir
    if (idx < 0 || target < 0 || target >= parent.subchapters.length) return
    const next = [...parent.subchapters]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    await reorderSubchapters(parent.id, next)
  }

  return (
    <PlanCourseLayout title="Kurikulum">
      <ErrorBoundary>
        <div className="max-w-5xl mx-auto space-y-6 pb-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
                Kurikulum Kursus
              </h2>
              <p className="text-sm text-[#4A5A4A] mt-1">
                Susun materi pembelajaran ke dalam chapter dan subchapter.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => setShowChapterForm(true)}
              className="gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Chapter</span>
            </Button>
          </div>

          {loading ? (
            <Card className="border-[#DDEADD] bg-white shadow-sm">
              <CardContent className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat kurikulum...</p>
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="py-8 text-center space-y-3">
                <p className="text-sm text-red-700">{error}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => setError(null)}>
                  Coba Lagi
                </Button>
              </CardContent>
            </Card>
          ) : !chapters || chapters.length === 0 ? (
            <Card className="border-dashed border-[#DDEADD] bg-white">
              <CardContent className="py-14 text-center space-y-3">
                <BookOpen className="w-9 h-9 text-[#587B18]/60 mx-auto" />
                <p className="text-sm font-semibold text-[#1A1F1A]">Belum ada chapter</p>
                <p className="text-xs text-[#4A5A4A]">
                  Buat chapter pertama untuk mulai menyusun materi kursus.
                </p>
                <Button type="button" size="sm" onClick={() => setShowChapterForm(true)} className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>Buat Chapter Pertama</span>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {chapters.map((chapter, chIdx) => (
                <ChapterCard
                  key={chapter.id}
                  chapter={chapter}
                  isExpanded={isChapterExpanded(chapter.id)}
                  onToggleExpand={() => toggleChapterExpansion(chapter.id)}
                  onEdit={(id: string | number, data: unknown) => updateChapterData(id, data)}
                  onDelete={handleDeleteChapter}
                  onAddSubchapter={(chapterId: string | number) => {
                    setSelectedChapterId(chapterId)
                    setEditingSubchapter(null)
                    setShowSubchapterForm(true)
                  }}
                  onMoveUp={(id: string | number) => handleMoveChapter(id, -1)}
                  onMoveDown={(id: string | number) => handleMoveChapter(id, 1)}
                  isFirst={chIdx === 0}
                  isLast={chIdx === chapters.length - 1}
                >
                  {!chapter.subchapters || chapter.subchapters.length === 0 ? (
                    <div className="text-center py-6 text-xs text-[#4A5A4A]">
                      <p>Belum ada subchapter</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(chapter.id)
                          setEditingSubchapter(null)
                          setShowSubchapterForm(true)
                        }}
                        className="mt-1.5 text-[#587B18] hover:text-[#1A4602] font-semibold"
                      >
                        + Tambah subchapter pertama
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {chapter.subchapters.map((subchapter, subIndex) => (
                        <SubchapterCard
                          key={subchapter.id}
                          subchapter={subchapter}
                          onEdit={(sub: SubchapterItem) => {
                            setEditingSubchapter(sub)
                            setSelectedChapterId(null)
                            setShowSubchapterForm(true)
                          }}
                          onInlineEdit={handleInlineEdit}
                          onDelete={handleDeleteSubchapter}
                          onTogglePreview={handleTogglePreview}
                          onAddResource={(subId: string | number) => {
                            setSelectedSubchapterId(subId)
                            setShowResourceModal(true)
                          }}
                          onDeleteResource={async (subId: string | number, resId: string | number) => {
                            await deleteResourceFromSubchapter(subId, resId)
                            toast.success('Resource dihapus!')
                          }}
                          onMoveUp={(id: string | number) => handleMoveSubchapter(id, -1)}
                          onMoveDown={(id: string | number) => handleMoveSubchapter(id, 1)}
                          isFirst={subIndex === 0}
                          isLast={subIndex === (chapter.subchapters?.length || 0) - 1}
                        />
                      ))}
                    </div>
                  )}
                </ChapterCard>
              ))}
            </div>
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
          />

          <ResourceModal
            isOpen={showResourceModal}
            onClose={() => {
              setShowResourceModal(false)
              setSelectedSubchapterId(null)
            }}
            onSelectResource={async (res: unknown) => {
              await addResourceToSubchapter(selectedSubchapterId, res)
              setShowResourceModal(false)
              toast.success('Resource ditambahkan!')
            }}
            onUploadFile={async (res: unknown) => {
              await addResourceToSubchapter(selectedSubchapterId, res)
              setShowResourceModal(false)
              toast.success('Resource diupload & ditambahkan!')
            }}
            subchapterId={selectedSubchapterId}
          />

          {showChapterForm && (
            <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
              <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
                  <h3 className="text-base font-semibold text-[#1A1F1A]">Buat Chapter Baru</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChapterForm(false)
                      setNewChapterTitle('')
                    }}
                    className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleCreateChapter} className="p-5 space-y-4">
                  <Input
                    type="text"
                    required
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    placeholder="Masukkan judul chapter..."
                    autoFocus
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowChapterForm(false)
                        setNewChapterTitle('')
                      }}
                    >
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
