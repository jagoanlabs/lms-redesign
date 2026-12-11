import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { FaStar } from 'react-icons/fa'
import {
  FiCheckCircle,
  FiMaximize2,
  FiMinimize2,
  FiX,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import ErrorComponent from '../../../components/ErrorComponent'
import NavbarCourse from '../../../components/NavbarCourse'
import { getCourseEnroll } from '../../../utils/api/courses'
import {
  completeSubChapterWithTime,
  saveIndividualCompletions,
  submitCourseReview,
} from '../../../utils/api/courses/StartCourseApi'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { useLearningHeartbeat } from '../../../hooks/useLearningHeartbeat'
import BottomBar, { CourseLectureItem, CourseSectionItem } from './BottomBar'
import RightBarCourse, { CompletedLectureRef } from './RightBarCourse'
import { useQueryClient } from '@tanstack/react-query'
import { learningTargetKeys, useCourseTargets } from '../../../hooks/queries/learningTargets'
import TargetPlanner from './targets/TargetPlanner'
import TargetBar from './targets/TargetBar'
import QuizPlayer from './quiz/QuizPlayer'
import AssignmentPlayer from './assignment/AssignmentPlayer'
import { BookOpen, CheckCircle2, Paperclip, ClipboardList, ExternalLink, FileText, Headphones, ListChecks, NotebookPen, PlayCircle, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react'
import { fileExt, LECTURE_KIND_LABEL, lectureKind, nextLecture, toDrivePreview, type LectureKind } from './protection/contentProtection'
import { useContentProtection } from './protection/useContentProtection'
import ProtectedPdfViewer from './protection/ProtectedPdfViewer'
import Watermark from './protection/Watermark'
import LectureNotes from './protection/LectureNotes'
import AttachmentList from '../../../components/attachments/AttachmentList'
import type { Attachment } from '../../../components/attachments/attachmentUtils'

const KIND_ICON: Record<LectureKind, LucideIcon> = {
  video: PlayCircle,
  document: FileText,
  audio: Headphones,
  reading: BookOpen,
  quiz: ListChecks,
  assignment: ClipboardList,
}

interface PendingCompletion {
  sub_chapter_id: number | string
  is_completed: boolean
}

function toYouTubeEmbed(url: string): string {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
  )
  return match
    ? `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`
    : url
}

const StartCourse: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const contentRef = useRef<HTMLDivElement | null>(null)

  const [courseData, setCourseData] = useState<Record<string, unknown> | null>(null)
  const [sections, setSections] = useState<CourseSectionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeSection, setActiveSection] = useState(0)
  const [activeLecture, setActiveLecture] = useState(0)
  const [completedLectures, setCompletedLectures] = useState<CompletedLectureRef[]>([])
  const [pendingCompletions, setPendingCompletions] = useState<PendingCompletion[]>([])
  const [isLectureRead, setIsLectureRead] = useState(false)

  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const [isFullscreen, setIsFullscreen] = useState(false)

  const [hasProgress, setHasProgress] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [autoSaveDisabled, setAutoSaveDisabled] = useState(false)
  const [errorCount, setErrorCount] = useState(0)
  const [isNavigatingBack, setIsNavigatingBack] = useState(false)

  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewSubmitted, setReviewSubmitted] = useState(false)
  const [showTargets, setShowTargets] = useState(false)
  const targetsQuery = useCourseTargets(id)
  const queryClient = useQueryClient()
  // Penyelesaian materi memakai client axios sendiri, jadi status target disegarkan manual
  const refreshTargets = useCallback(() => queryClient.invalidateQueries({ queryKey: learningTargetKeys.all }), [queryClient])
  const targetsByChapter = useMemo(
    () => Object.fromEntries((targetsQuery.data?.chapters ?? []).map((c) => [c.chapter_id, c])),
    [targetsQuery.data],
  )

  useEffect(() => {
    const onResize = () => setIsSidebarOpen(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return
      try {
        setLoading(true)
        setError(null)
        const data = await getCourseEnroll(id)
        setCourseData(data)

        const chapters = Array.isArray(data?.chapters) ? data.chapters : []
        const transformed: CourseSectionItem[] = chapters.map(
          (chapter: Record<string, unknown>) => {
            const subs = Array.isArray(chapter.sub_chapters) ? chapter.sub_chapters : []
            return {
              id: chapter.id as number | string,
              title: String(chapter.title || ''),
              lectures: subs.map((sub: Record<string, unknown>) => {
                const cType = String(sub.content_type || 'text')
                const cLink = sub.content_link ? String(sub.content_link) : null
                const cFile = sub.content_file ? String(sub.content_file) : null
                const resolvedFile = cFile ? getAssetUrl(cFile) : null
                const title = String(sub.title || '')
                // Kuis & tugas punya pemutar sendiri, bukan media
                const isQuiz = cType === 'quiz' || cType === 'assignment'

                const isVideo =
                  !isQuiz && (cType === 'video' ||
                  Boolean(cLink && (cLink.includes('youtube.com') || cLink.includes('youtu.be') || cLink.includes('drive.google.com'))) ||
                  Boolean(cFile && /\.(mp4|avi|mov|webm|mkv)$/i.test(cFile)))

                const isSlide =
                  !isQuiz && (cType === 'slide' ||
                  title.toLowerCase().includes('slide') ||
                  Boolean(cFile && /\.(pdf|ppt|pptx)$/i.test(cFile)) ||
                  Boolean(cLink && /\.(pdf|ppt|pptx)$/i.test(cLink)))

                const isAudio =
                  !isQuiz && (cType === 'audio' ||
                  title.toLowerCase().includes('audio') ||
                  Boolean(cFile && /\.(mp3|wav|ogg|aac|flac|m4a)$/i.test(cFile)))

                return {
                  id: sub.id as number | string,
                  title,
                  content: cType,
                  videoUrl: isVideo
                    ? cLink
                      ? cLink.includes('drive.google.com') ? toDrivePreview(cLink) : toYouTubeEmbed(cLink)
                      : resolvedFile
                    : null,
                  slideUrl: isSlide ? (cLink ? toDrivePreview(cLink) : resolvedFile) : null,
                  audioUrl: isAudio ? cLink || resolvedFile : null,
                  contentText: sub.content_text ? String(sub.content_text) : null,
                  description: sub.description ? String(sub.description) : null,
                  resources: Array.isArray(sub.resources)
                    ? (sub.resources as Array<Record<string, unknown>>)
                    : [],
                  order: Number(sub.order || 0),
                  originalContentType: cType,
                  originalContentFile: resolvedFile,
                  originalContentLink: cLink,
                }
              }),
            }
          },
        )

        setSections(transformed)
        setHasProgress(true)
      } catch (err: unknown) {
        setError((err as { message?: string })?.message || 'Gagal memuat kursus')
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [id])

  const section = sections[activeSection]
  const lecture: CourseLectureItem | undefined = section?.lectures?.[activeLecture]
  const kind: LectureKind = lecture ? lectureKind(lecture) : 'reading'
  const KindIcon = KIND_ICON[kind]
  const lecturePosition = useMemo(
    () => sections.slice(0, activeSection).reduce((sum, sec) => sum + (sec.lectures?.length || 0), 0) + activeLecture + 1,
    [sections, activeSection, activeLecture],
  )
  const upNext = useMemo(() => {
    const n = nextLecture(sections, activeSection, activeLecture)
    if (!n) return null
    const item = sections[n.section].lectures[n.lecture]
    return { ...n, item, kind: lectureKind(item), sameChapter: n.section === activeSection }
  }, [sections, activeSection, activeLecture])
  const isLectureDone = completedLectures.some((c) => c.section === activeSection && c.lecture === activeLecture)
  const [infoTab, setInfoTab] = useState<'about' | 'notes'>('about')
  useEffect(() => {
    setInfoTab(lecture?.description ? 'about' : 'notes')
  }, [lecture?.id, lecture?.description])
  // Materi tidak bisa disalin, diunduh, atau dicetak (kolom isian tetap bisa)
  useContentProtection(contentRef, Boolean(lecture))

  const totalLectures = useMemo(
    () => sections.reduce((sum, sec) => sum + (sec.lectures?.length || 0), 0),
    [sections],
  )

  const uniqueCompletedCount = useMemo(() => {
    const keys = new Set(completedLectures.map((c) => `${c.section}-${c.lecture}`))
    return keys.size
  }, [completedLectures])

  const progress = totalLectures > 0 ? uniqueCompletedCount / totalLectures : 0
  const isCourseCompleted = progress >= 1

  useEffect(() => {
    setIsLectureRead(activeSection === 0 && activeLecture === 0)
  }, [activeSection, activeLecture])

  useEffect(() => {
    const delay =
      lecture?.videoUrl ? 3000 : lecture?.audioUrl ? 8000 : 4000
    const timer = setTimeout(() => setIsLectureRead(true), delay)
    return () => clearTimeout(timer)
  }, [activeSection, activeLecture, lecture?.videoUrl, lecture?.audioUrl])

  // Waktu belajar per kursus & per materi dicatat lewat detak tiap 30 detik.
  // Sebelumnya total waktu dikirim saat keluar lalu ditambahkan lagi oleh server (terhitung ganda).
  const { flush: flushActivity } = useLearningHeartbeat(
    id,
    lecture?.id !== undefined ? String(lecture.id) : undefined,
    hasProgress,
  )

  const handleLectureComplete = useCallback(
    async (
      sectionIdx: number,
      lectureIdx: number,
      isCompleted: boolean,
      targetLecture?: CourseLectureItem,
    ) => {
      setCompletedLectures((prev) => {
        const exists = prev.some(
          (c) => c.section === sectionIdx && c.lecture === lectureIdx,
        )
        if (isCompleted && !exists) {
          return [...prev, { section: sectionIdx, lecture: lectureIdx }]
        }
        if (!isCompleted && exists) {
          return prev.filter(
            (c) => !(c.section === sectionIdx && c.lecture === lectureIdx),
          )
        }
        return prev
      })

      if (!targetLecture?.id) return
      try {
        const result = (await completeSubChapterWithTime(targetLecture.id)) as {
          data?: { new_certificate?: { id: string; certificate_number: string } }
        } | null
        refreshTargets()
        const certificate = result?.data?.new_certificate
        if (certificate?.id) {
          toast.success(
            <div>
              <p className="font-bold">Selamat, Anda lulus! 🎉</p>
              <p className="text-sm">Sertifikat {certificate.certificate_number} sudah terbit.</p>
              <button
                type="button"
                className="mt-1 text-sm font-semibold underline"
                onClick={() => navigate(`/student/certificates/${certificate.id}`)}
              >
                Lihat sertifikat
              </button>
            </div>,
            { autoClose: 8000 },
          )
        }
      } catch {
        setPendingCompletions((prev) => [
          ...prev.filter((p) => p.sub_chapter_id !== targetLecture.id),
          { sub_chapter_id: targetLecture.id, is_completed: isCompleted },
        ])
      }
    },
    [navigate, refreshTargets],
  )

  // Materi kuis selesai lewat kelulusan kuis, bukan otomatis saat dibuka
  const handleQuizPassed = useCallback(
    (info: { fresh: boolean; certificate?: { id: string; certificate_number: string } | null }) => {
      setCompletedLectures((prev) =>
        prev.some((c) => c.section === activeSection && c.lecture === activeLecture)
          ? prev
          : [...prev, { section: activeSection, lecture: activeLecture }],
      )
      if (!info.fresh) return
      refreshTargets()
      if (info.certificate?.id) {
        const cert = info.certificate
        toast.success(
          <div>
            <p className="font-bold">Selamat, Anda lulus kursus! 🎉</p>
            <p className="text-sm">Sertifikat {cert.certificate_number} sudah terbit.</p>
            <button type="button" className="mt-1 text-sm font-semibold underline" onClick={() => navigate(`/student/certificates/${cert.id}`)}>
              Lihat sertifikat
            </button>
          </div>,
          { autoClose: 8000 },
        )
      } else {
        toast.success('Kuis lulus — materi ditandai selesai.')
      }
    },
    [activeSection, activeLecture, refreshTargets, navigate],
  )

  useEffect(() => {
    if (!isLectureRead || !lecture) return
    if (lecture.originalContentType === 'quiz' || lecture.originalContentType === 'assignment') return
    const already = completedLectures.some(
      (c) => c.section === activeSection && c.lecture === activeLecture,
    )
    if (!already) {
      handleLectureComplete(activeSection, activeLecture, true, lecture)
    }
  }, [
    isLectureRead,
    activeSection,
    activeLecture,
    lecture,
    completedLectures,
    handleLectureComplete,
  ])

  const saveAllPendingCompletions = useCallback(async () => {
    if (pendingCompletions.length === 0 || autoSaveDisabled) return
    try {
      setIsSaving(true)
      const res = await saveIndividualCompletions(pendingCompletions)
      if (res && res.success === false) {
        const nextCount = errorCount + 1
        setErrorCount(nextCount)
        if (nextCount >= 3) setAutoSaveDisabled(true)
        return
      }
      setPendingCompletions([])
      setErrorCount(0)
      refreshTargets()
    } catch {
      const nextCount = errorCount + 1
      setErrorCount(nextCount)
      if (nextCount >= 3) setAutoSaveDisabled(true)
    } finally {
      setIsSaving(false)
    }
  }, [pendingCompletions, autoSaveDisabled, errorCount, refreshTargets])

  const handleBackToDashboard = async () => {
    try {
      setIsNavigatingBack(true)
      flushActivity()
      if (pendingCompletions.length > 0) {
        await saveAllPendingCompletions()
      }
      window.dispatchEvent(
        new CustomEvent('dashboardDataRefresh', {
          detail: { courseId: id, timestamp: new Date().toISOString() },
        }),
      )
    } finally {
      setIsNavigatingBack(false)
      navigate('/dashboard-student')
    }
  }

  const handleSubmitReview = async () => {
    if (!courseData?.id || reviewRating === 0) {
      toast.warning('Silakan pilih rating bintang terlebih dahulu')
      return
    }
    try {
      setIsSubmittingReview(true)
      await submitCourseReview(courseData.id as string | number, {
        rating: reviewRating,
        comment: reviewComment.trim() || 'Sangat bermanfaat',
      })
      setReviewSubmitted(true)
      toast.success('Terima kasih atas ulasan Anda!')
    } catch {
      toast.error('Gagal mengirim ulasan. Silakan coba lagi.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FAF7] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#4A5A4A]">Memuat materi kursus...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return <ErrorComponent message={error} />
  }

  if (!courseData) {
    return <ErrorComponent message="Kursus tidak ditemukan." />
  }

  const courseTitle = String(courseData.course_title || courseData.title || 'Kursus')

  return (
    <div className={`min-h-screen bg-[#F7FAF7] flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {!isFullscreen && (
        <NavbarCourse
          title={courseTitle}
          progress={progress}
          onLeaveRating={() => setShowReviewModal(true)}
          onBackToDashboard={handleBackToDashboard}
          isNavigatingBack={isNavigatingBack}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
          onSaveTimeBeforeLeave={async () => {
            flushActivity()
          }}
        />
      )}

      {!isFullscreen && targetsQuery.data && (
        <TargetBar data={targetsQuery.data} activeChapterId={section?.id} onOpen={() => setShowTargets(true)} />
      )}

      {(isSaving || autoSaveDisabled) && (
        <div className="bg-[#F0F7E0] border-b border-[#DDEADD] px-4 py-1.5 text-xs flex items-center justify-between text-[#1A4602]">
          <span>
            {isSaving
              ? 'Menyimpan progres belajar...'
              : 'Auto-save sementara nonaktif karena kendala koneksi.'}
          </span>
          {autoSaveDisabled && (
            <button
              type="button"
              onClick={() => {
                setAutoSaveDisabled(false)
                setErrorCount(0)
                saveAllPendingCompletions()
              }}
              className="px-2.5 py-0.5 rounded bg-[#587B18] text-white font-semibold"
            >
              Simpan Manual
            </button>
          )}
        </div>
      )}

      <div className="flex-1 flex min-h-0 pb-16">
        <main
          ref={contentRef}
          onScroll={(e) => {
            const el = e.currentTarget
            if (el.scrollHeight - el.scrollTop - el.clientHeight < 32) {
              setIsLectureRead(true)
            }
          }}
          className="flex-1 overflow-y-auto p-4 sm:p-6"
          data-protected
        >
          <div className="max-w-5xl mx-auto space-y-5">
            {lecture ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#4A5A4A]">
                      <span className="font-semibold text-[#587B18]">{section?.title}</span>
                      <span> · Materi {lecturePosition} dari {totalLectures}</span>
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1F1A]">
                      {lecture.title}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">
                        <KindIcon className="h-3.5 w-3.5" /> {LECTURE_KIND_LABEL[kind]}
                      </span>
                      {isLectureDone ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#587B18] px-2 py-0.5 text-white">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#D6DFBD] bg-white px-2 py-0.5 text-[#4A5A4A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C9D829]" /> Sedang dipelajari
                        </span>
                      )}
                      {kind !== 'quiz' && kind !== 'assignment' && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full border border-[#DDEADD] bg-white px-2 py-0.5 text-[#4A5A4A]"
                          title="Materi hanya bisa dipelajari di halaman ini: tidak dapat disalin, diunduh, atau dicetak."
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#587B18]" /> Materi dilindungi
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen((v) => !v)}
                    className="p-2 rounded-lg border border-[#DDEADD] bg-white text-[#4A5A4A] hover:text-[#1A4602] hover:bg-[#F0F7E0] transition-colors"
                    title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                  >
                    {isFullscreen ? (
                      <FiMinimize2 className="w-4 h-4" />
                    ) : (
                      <FiMaximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {lecture.originalContentType === 'quiz' && (
                  <QuizPlayer subChapterId={String(lecture.id)} onPassed={handleQuizPassed} />
                )}

                {lecture.originalContentType === 'assignment' && (
                  <AssignmentPlayer subChapterId={String(lecture.id)} onPassed={handleQuizPassed} />
                )}

                {/* Video — watermark di atas pemutar, tanpa tombol unduh */}
                {lecture.videoUrl && (
                  <div className="relative bg-black rounded-xl overflow-hidden border border-[#DDEADD] select-none">
                    {/\.(mp4|avi|mov|webm|mkv)$/i.test(lecture.videoUrl) ? (
                      <video
                        src={lecture.videoUrl}
                        controls
                        controlsList="nodownload noremoteplayback"
                        disablePictureInPicture
                        onContextMenu={(e) => e.preventDefault()}
                        className="w-full max-h-[70vh]"
                      />
                    ) : (
                      <iframe
                        src={lecture.videoUrl}
                        title={lecture.title}
                        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full aspect-video border-0"
                      />
                    )}
                    <Watermark dark className="bottom-14" />
                  </div>
                )}

                {/* Dokumen / slide — PDF lewat penampil terlindungi, tautan lewat mode pratinjau */}
                {lecture.slideUrl &&
                  (lecture.originalContentLink ? (
                    <div className="relative bg-white rounded-xl border border-[#DDEADD] overflow-hidden select-none">
                      <div className="px-4 py-2.5 border-b border-[#DDEADD] bg-[#F7FAF7] flex items-center gap-1.5 text-xs font-semibold text-[#1A1F1A]">
                        <FileText className="w-4 h-4 text-[#587B18]" />
                        <span className="truncate">{lecture.title}</span>
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#F0F7E0] px-2 py-0.5 text-[10px] text-[#1A4602]">
                          <ShieldCheck className="h-3 w-3" /> Hanya baca
                        </span>
                      </div>
                      <div className="relative">
                        <iframe
                          src={`${lecture.slideUrl}${lecture.slideUrl.includes('#') ? '' : '#toolbar=0&navpanes=0'}`}
                          title={lecture.title}
                          className="w-full h-[70vh] border-0"
                        />
                        <Watermark />
                      </div>
                    </div>
                  ) : fileExt(lecture.originalContentFile) === 'pdf' ? (
                    <ProtectedPdfViewer subChapterId={lecture.id} title={lecture.title} />
                  ) : (
                    <div className="bg-white rounded-xl border border-[#DDEADD] p-6 flex items-start gap-3">
                      <FileText className="w-6 h-6 flex-shrink-0 text-[#587B18]" />
                      <div>
                        <p className="text-sm font-bold text-[#1A1F1A]">Dokumen belum bisa ditampilkan</p>
                        <p className="text-xs text-[#4A5A4A]">
                          Format {fileExt(lecture.originalContentFile).toUpperCase() || 'file'} tidak dapat dibaca di penampil aman. Mintalah mentor mengunggah versi PDF.
                        </p>
                      </div>
                    </div>
                  ))}

                {/* Audio */}
                {lecture.audioUrl && (
                  <div className="bg-white rounded-xl border border-[#DDEADD] p-5 flex items-center gap-4">
                    <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]">
                      <Headphones className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="text-xs font-semibold text-[#4A5A4A]">Audio materi · dengarkan sampai selesai</p>
                      <audio
                        src={lecture.audioUrl}
                        controls
                        controlsList="nodownload noremoteplayback"
                        onContextMenu={(e) => e.preventDefault()}
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {/* Bacaan utama — tidak bisa diseleksi/disalin, diberi watermark */}
                {kind !== 'quiz' && kind !== 'assignment' && lecture.contentText && (
                  <article className="relative overflow-hidden bg-white rounded-xl border border-[#DDEADD] p-5 sm:p-8 select-none">
                    <div
                      className="prose prose-sm sm:prose-base max-w-none text-[#1A1F1A]"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(lecture.contentText) }}
                    />
                    <Watermark />
                  </article>
                )}

                {/* Tautan luar yang tidak cocok dengan penampil mana pun */}
                {kind !== 'quiz' &&
                  kind !== 'assignment' &&
                  !lecture.videoUrl &&
                  !lecture.slideUrl &&
                  !lecture.audioUrl &&
                  (lecture.originalContentLink || lecture.originalContentFile) && (
                    <div className="bg-white rounded-xl border border-[#DDEADD] p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-[#1A1F1A]">Materi pendukung</p>
                        <p className="text-xs text-[#4A5A4A]">
                          {lecture.originalContentLink
                            ? 'Materi ini berada di situs lain dan akan terbuka di tab baru.'
                            : 'Lampiran ini tidak dapat ditampilkan di penampil aman. Hubungi mentor bila perlu.'}
                        </p>
                      </div>
                      {lecture.originalContentLink && (
                        <a
                          href={lecture.originalContentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
                        >
                          <ExternalLink className="w-4 h-4" /> Buka tautan
                        </a>
                      )}
                    </div>
                  )}

                {/* Lampiran yang sengaja disediakan mentor untuk diunduh */}
                {(lecture.resources?.length ?? 0) > 0 && (
                  <section className="bg-white rounded-xl border border-[#DDEADD] p-4 sm:p-5">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
                        <Paperclip className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#1A1F1A]">Lampiran materi ({lecture.resources?.length})</h3>
                        <p className="text-[11px] text-[#4A5A4A]">File pendukung dari mentor yang boleh Anda unduh</p>
                      </div>
                    </div>
                    <AttachmentList attachments={(lecture.resources ?? []) as unknown as Attachment[]} />
                  </section>
                )}

                {/* Deskripsi & catatan pribadi */}
                {kind !== 'quiz' && kind !== 'assignment' && (
                  <section className="bg-white rounded-xl border border-[#DDEADD] overflow-hidden">
                    <div role="tablist" aria-label="Info materi" className="flex gap-1 border-b border-[#DDEADD] px-3 pt-2">
                      {([
                        ...(lecture.description ? [{ key: 'about' as const, label: 'Tentang materi', icon: BookOpen }] : []),
                        { key: 'notes' as const, label: 'Catatan saya', icon: NotebookPen },
                      ]).map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          role="tab"
                          aria-selected={infoTab === t.key}
                          onClick={() => setInfoTab(t.key)}
                          className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${
                            infoTab === t.key ? 'border-[#587B18] text-[#1A4602]' : 'border-transparent text-[#4A5A4A] hover:text-[#1A1F1A]'
                          }`}
                        >
                          <t.icon className="h-4 w-4" /> {t.label}
                        </button>
                      ))}
                    </div>
                    <div className="p-5 sm:p-6">
                      {infoTab === 'about' && lecture.description ? (
                        <div
                          className="prose prose-sm max-w-none text-[#4A5A4A] select-none"
                          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(lecture.description) }}
                        />
                      ) : (
                        <LectureNotes courseId={id ?? ''} lectureId={lecture.id} />
                      )}
                    </div>
                  </section>
                )}

                {/* Materi berikutnya */}
                {upNext && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection(upNext.section)
                      setActiveLecture(upNext.lecture)
                      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className={`group w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-colors ${
                      isLectureDone ? 'border-[#587B18] bg-[#F0F7E0] hover:bg-[#E6F0D2]' : 'border-[#DDEADD] bg-white hover:border-[#D6DFBD] hover:bg-[#F7FAF7]'
                    }`}
                  >
                    <span className={`inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${isLectureDone ? 'bg-[#587B18] text-white' : 'bg-[#F4F7EA] text-[#587B18]'}`}>
                      {isLectureDone ? <Sparkles className="h-5 w-5" /> : React.createElement(KIND_ICON[upNext.kind], { className: 'h-5 w-5' })}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#587B18]">
                        {isLectureDone ? 'Materi selesai · lanjutkan' : 'Berikutnya'}
                        {!upNext.sameChapter && ' · bab baru'}
                      </span>
                      <span className="block truncate text-sm font-bold text-[#1A1F1A]">{upNext.item.title}</span>
                      <span className="block text-xs text-[#4A5A4A]">
                        {LECTURE_KIND_LABEL[upNext.kind]}
                        {!upNext.sameChapter && ` · ${sections[upNext.section].title}`}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-[#587B18] group-hover:translate-x-0.5 transition-transform">→</span>
                  </button>
                )}
              </>
            ) : (
              <div className="bg-white rounded-xl border border-[#DDEADD] p-8 text-center text-sm text-[#4A5A4A]">
                Pilih materi dari daftar di samping untuk mulai belajar.
              </div>
            )}
          </div>
        </main>

        <RightBarCourse
          sections={sections}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          activeLecture={activeLecture}
          setActiveLecture={setActiveLecture}
          completedLectures={completedLectures}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          onLectureComplete={handleLectureComplete}
          targets={targetsByChapter}
          onOpenTargets={targetsQuery.data ? () => setShowTargets(true) : undefined}
        />
      </div>

      <BottomBar
        sections={sections}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        activeLecture={activeLecture}
        setActiveLecture={setActiveLecture}
        isCourseCompleted={isCourseCompleted}
        onCourseComplete={() => setShowReviewModal(true)}
      />

      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1F1A]">
                {reviewSubmitted
                  ? 'Ulasan Terkirim'
                  : isCourseCompleted
                    ? 'Beri Rating & Ulasan'
                    : 'Selesaikan Kursus'}
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="p-1 text-[#4A5A4A] hover:bg-[#F7FAF7] rounded"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {reviewSubmitted ? (
              <div className="text-center space-y-4 py-2">
                <FiCheckCircle className="w-12 h-12 text-[#587B18] mx-auto" />
                <p className="text-sm text-[#4A5A4A]">
                  Terima kasih telah menyelesaikan kursus dan memberikan ulasan.
                </p>
                <button
                  type="button"
                  onClick={handleBackToDashboard}
                  className="w-full py-2.5 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
                >
                  Kembali ke Dashboard
                </button>
              </div>
            ) : !isCourseCompleted ? (
              <div className="space-y-4">
                <p className="text-sm text-[#4A5A4A]">
                  Selesaikan seluruh materi terlebih dahulu ({Math.round(progress * 100)}% selesai) sebelum memberikan ulasan.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
                  >
                    Lanjutkan Belajar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 py-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`Rating ${star} bintang`}
                    >
                      <FaStar
                        className={`w-7 h-7 ${
                          star <= reviewRating ? 'text-amber-400' : 'text-[#DDEADD]'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  placeholder="Bagikan pengalaman belajar Anda..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitReview}
                    disabled={isSubmittingReview}
                    className="px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {isSubmittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {showTargets && targetsQuery.data && id && (
        <TargetPlanner courseId={id} data={targetsQuery.data} activeChapterId={section?.id} onClose={() => setShowTargets(false)} />
      )}
    </div>
  )
}

export default StartCourse
