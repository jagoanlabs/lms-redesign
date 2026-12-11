import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  Eye,
  FileType2,
  Globe,
  Link2,
  Lock,
  Paperclip,
  Pencil,
  Play,
  Presentation,
  Trash2,
  X,
} from 'lucide-react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from '../utils/curriculumHelpers'
import { sanitizeHtml } from '../../../../../utils/sanitizeHtml'
import {
  IconButton,
  ReorderControls,
  getContentTypeMeta,
  getFileName,
  hasContent,
  isPersisted,
  resolveFileUrl,
} from './CurriculumUi'
import QuizSummary from './QuizSummary'
import AssignmentSummary from './AssignmentSummary'

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    ['link'],
    ['clean'],
  ],
}

const quillFormats = ['header', 'bold', 'italic', 'underline', 'strike', 'list', 'bullet', 'indent', 'link']

const stripHtml = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const isImageUrl = (url) => /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url || '')
const isVideoUrl = (url) => /youtube\.com|youtu\.be|vimeo\.com/i.test(url || '')

const resourceUrl = (resource) =>
  resource.file_type === 'link' ? resource.link : resolveFileUrl(resource.file_path)

/* ---------- Pratinjau konten ---------- */

const OpenLink = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs font-semibold text-[#1A4602] transition-colors hover:bg-[#F0F7E0]"
  >
    {children}
    <ExternalLink className="h-3.5 w-3.5" />
  </a>
)

const VideoPreview = ({ url, title }) => {
  const [playing, setPlaying] = useState(false)
  const [thumbFailed, setThumbFailed] = useState(false)
  const thumb = thumbFailed ? null : getYouTubeThumbnail(url)
  const embed = getYouTubeEmbedUrl(url)

  if (playing && embed) {
    return (
      <div className="space-y-2">
        <div className="relative w-full max-w-2xl overflow-hidden rounded-lg bg-black pt-[56.25%]">
          <iframe
            src={`${embed}?autoplay=1&rel=0`}
            title={`Video: ${title}`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPlaying(false)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
          >
            <X className="h-3.5 w-3.5" /> Tutup video
          </button>
          <OpenLink href={url}>Buka di YouTube</OpenLink>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {thumb ? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Putar video ${title}`}
          className="group relative aspect-video w-full flex-shrink-0 overflow-hidden rounded-lg bg-[#1A1F1A] sm:w-48"
        >
          <img
            src={thumb}
            alt=""
            className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
            loading="lazy"
            onError={() => setThumbFailed(true)}
            onLoad={(e) => {
              // YouTube mengembalikan gambar abu-abu 120px bila video tidak ditemukan.
              if (e.currentTarget.naturalWidth <= 120) setThumbFailed(true)
            }}
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#1A4602] shadow-lg transition-transform group-hover:scale-110">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => embed && setPlaying(true)}
          disabled={!embed}
          aria-label={embed ? `Putar video ${title}` : 'Pratinjau tidak tersedia'}
          className="flex aspect-video w-full flex-shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-[#F0F7E0] text-[#587B18] sm:w-48"
        >
          {embed ? <Play className="h-6 w-6 fill-current" /> : <Link2 className="h-6 w-6" />}
          <span className="text-[11px] font-medium text-[#4A5A4A]">Thumbnail tidak tersedia</span>
        </button>
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-xs text-[#4A5A4A]">
          Video dari <span className="font-semibold text-[#1A1F1A]">{hostOf(url)}</span>
        </p>
        <p className="truncate text-xs text-[#4A5A4A]/80" title={url}>
          {url}
        </p>
        <div className="flex flex-wrap gap-2">
          {embed && (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#587B18] px-3 text-xs font-semibold text-white hover:bg-[#1A4602]"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Putar di sini
            </button>
          )}
          <OpenLink href={url}>Buka tautan</OpenLink>
        </div>
      </div>
    </div>
  )
}

const FilePreview = ({ icon: Icon, kind, name, url, extra }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#1A1F1A]" title={name}>
          {name || 'File'}
        </p>
        <p className="text-xs text-[#4A5A4A]">{kind}</p>
      </div>
    </div>
    {extra}
    {url && <OpenLink href={url}>Buka {kind.split(' ')[0]}</OpenLink>}
  </div>
)

const PdfPreview = ({ file, link, title }) => {
  const [showInline, setShowInline] = useState(false)
  const url = link || resolveFileUrl(file)
  const name = link ? hostOf(link) : getFileName(file)
  return (
    <div className="space-y-3">
      <FilePreview
        icon={FileType2}
        kind="PDF Slide"
        name={name}
        url={url}
        extra={
          url && (
            <button
              type="button"
              onClick={() => setShowInline((v) => !v)}
              aria-expanded={showInline}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
            >
              <Eye className="h-3.5 w-3.5" /> {showInline ? 'Sembunyikan' : 'Lihat di sini'}
            </button>
          )
        }
      />
      {showInline && url && (
        <iframe src={url} title={`PDF: ${title}`} className="h-[480px] w-full rounded-lg border border-[#DDEADD] bg-[#F7FAF7]" />
      )}
    </div>
  )
}

const ContentPreview = ({ sub, onEditQuiz, onEditAssignment, onReviewAssignment }) => {
  if (sub.content_type === 'assignment') {
    return isPersisted(sub.id) ? (
      <AssignmentSummary
        subChapterId={sub.id}
        onEdit={onEditAssignment ? () => onEditAssignment(sub) : undefined}
        onReview={onReviewAssignment ? () => onReviewAssignment(sub) : undefined}
      />
    ) : null
  }
  if (sub.content_type === 'quiz') {
    return isPersisted(sub.id) ? <QuizSummary subChapterId={sub.id} onEdit={onEditQuiz ? () => onEditQuiz(sub) : undefined} /> : null
  }
  if (!hasContent(sub)) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-3 py-2.5 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <span>
          Materi ini belum punya konten. Peserta akan melihat halaman kosong — lengkapi konten sebelum kursus diterbitkan.
        </span>
      </div>
    )
  }

  switch (sub.content_type) {
    case 'video':
      return <VideoPreview url={sub.content_link} title={sub.title} />
    case 'slide':
      return <PdfPreview file={sub.content_file} link={sub.content_link} title={sub.title} />
    case 'google_slide':
      return (
        <FilePreview icon={Presentation} kind="Google Slide" name={hostOf(sub.content_link)} url={sub.content_link} />
      )
    case 'audio': {
      const url = resolveFileUrl(sub.content_file)
      return (
        <div className="space-y-2">
          <p className="truncate text-sm font-semibold text-[#1A1F1A]">{getFileName(sub.content_file)}</p>
          {url && <audio controls preload="none" src={url} className="w-full max-w-md" />}
        </div>
      )
    }
    case 'text':
      return (
        <div
          className="prose prose-sm max-h-48 max-w-none overflow-y-auto text-sm text-[#1A1F1A]"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(sub.content_text) }}
        />
      )
    default:
      return null
  }
}

/* ---------- Kartu materi ---------- */

const SubchapterCard = ({
  subchapter,
  number,
  onInlineEdit,
  onDelete,
  onTogglePreview,
  onAddResource,
  onDeleteResource,
  onMoveUp,
  onMoveDown,
  onEditQuiz,
  onEditAssignment,
  onReviewAssignment,
  isFirst,
  isLast,
  reorderDisabled,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(true)
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [editTitle, setEditTitle] = useState(subchapter.title || '')
  const [editDescription, setEditDescription] = useState(subchapter.description || '')
  const [previewResource, setPreviewResource] = useState(null)
  const [togglingPreview, setTogglingPreview] = useState(false)

  useEffect(() => {
    setEditTitle(subchapter.title || '')
    setEditDescription(subchapter.description || '')
  }, [subchapter.title, subchapter.description])

  const persisted = isPersisted(subchapter.id)
  const meta = getContentTypeMeta(subchapter.content_type)
  const TypeIcon = meta.icon
  const filled = hasContent(subchapter)
  const isQuiz = subchapter.content_type === 'quiz'
  const isAssignment = subchapter.content_type === 'assignment'
  const isPreview = !!subchapter.is_preview
  const resources = subchapter.resources || []
  const descText = stripHtml(subchapter.description)
  const longDesc = descText.length > 160

  const handleSave = () => {
    if (!editTitle.trim()) return
    onInlineEdit({ ...subchapter, title: editTitle.trim(), description: editDescription.trim() })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditTitle(subchapter.title || '')
    setEditDescription(subchapter.description || '')
    setIsEditing(false)
  }

  const handleTogglePreview = async () => {
    if (!persisted || togglingPreview) return
    setTogglingPreview(true)
    try {
      await onTogglePreview(subchapter.id, !isPreview)
    } finally {
      setTogglingPreview(false)
    }
  }

  const busyLabel = 'Materi sedang diproses…'
  const contentId = `sub-content-${subchapter.id}`

  return (
    <article
      className={`rounded-xl border bg-[#FBFDFB] transition-colors ${
        filled ? 'border-[#DDEADD]' : 'border-amber-200'
      } hover:border-[#C9DDB0]`}
    >
      <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:p-4">
        <div className="flex min-w-0 flex-1 items-start gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            aria-expanded={isExpanded}
            aria-controls={contentId}
            aria-label={isExpanded ? 'Sembunyikan pratinjau konten' : 'Tampilkan pratinjau konten'}
            title={isExpanded ? 'Sembunyikan pratinjau konten' : 'Tampilkan pratinjau konten'}
            disabled={isEditing}
            className="mt-1 inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 disabled:opacity-40"
          >
            <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
          </button>

          <span
            className={`mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${
              filled ? 'bg-[#F0F7E0] text-[#587B18]' : 'bg-amber-50 text-amber-600'
            }`}
            aria-hidden="true"
          >
            <TypeIcon className="h-[18px] w-[18px]" />
          </span>

          {isEditing ? (
            <div className="min-w-0 flex-1 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Judul materi</span>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) handleSave()
                    else if (e.key === 'Escape') handleCancel()
                  }}
                  className="w-full rounded-lg border border-[#DDEADD] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/50"
                  placeholder="Judul materi"
                  autoFocus
                />
              </label>
              <div>
                <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Deskripsi</span>
                <div className="rounded-lg border border-[#DDEADD] bg-white">
                  <ReactQuill
                    value={editDescription}
                    onChange={setEditDescription}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Jelaskan singkat apa yang dipelajari di materi ini..."
                    style={{ minHeight: '100px' }}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!editTitle.trim()}
                  className="inline-flex h-9 items-center rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex h-9 items-center rounded-lg border border-[#DDEADD] bg-white px-4 text-sm font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-xs font-bold tabular-nums text-[#587B18]">{number}</span>
                <h4 className="min-w-0 break-words text-sm font-semibold text-[#1A1F1A] sm:text-base">
                  {subchapter.title}
                </h4>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    filled
                      ? 'border-[#DDEADD] bg-white text-[#1A4602]'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {filled ? meta.label : 'Belum ada konten'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    isPreview
                      ? 'border-[#C9DDB0] bg-[#F0F7E0] text-[#1A4602]'
                      : 'border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]'
                  }`}
                >
                  {isPreview ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  {isPreview ? 'Pratinjau gratis' : 'Khusus peserta'}
                </span>
                {resources.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#DDEADD] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4A5A4A]">
                    <Paperclip className="h-3 w-3" /> {resources.length} lampiran
                  </span>
                )}
              </div>
              {descText && (
                <div className="mt-2 text-xs text-[#4A5A4A] sm:text-sm">
                  <div
                    className={`prose prose-sm max-w-none text-[#4A5A4A] ${
                      longDesc && !isDescriptionExpanded ? 'line-clamp-2' : ''
                    }`}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(subchapter.description) }}
                  />
                  {longDesc && (
                    <button
                      type="button"
                      onClick={() => setIsDescriptionExpanded((v) => !v)}
                      className="mt-1 text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
                    >
                      {isDescriptionExpanded ? 'Lihat lebih sedikit' : 'Lihat selengkapnya'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {!isEditing && (
          <div className="flex flex-shrink-0 items-center gap-1 self-end sm:self-start">
            <ReorderControls
              itemLabel="materi"
              isFirst={isFirst}
              isLast={isLast}
              disabled={reorderDisabled || !persisted}
              onUp={() => onMoveUp?.(subchapter.id)}
              onDown={() => onMoveDown?.(subchapter.id)}
            />
            <IconButton
              label={
                !persisted
                  ? busyLabel
                  : isPreview
                    ? 'Jadikan khusus peserta'
                    : 'Jadikan pratinjau gratis'
              }
              tone={isPreview ? 'active' : 'default'}
              pressed={isPreview}
              disabled={!persisted || togglingPreview}
              onClick={handleTogglePreview}
            >
              {isPreview ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            </IconButton>
            <IconButton
              label={persisted ? 'Tambah lampiran' : busyLabel}
              disabled={!persisted}
              onClick={() => onAddResource(subchapter.id)}
            >
              <Paperclip className="h-4 w-4" />
            </IconButton>
            <IconButton
              label={isQuiz && onEditQuiz ? 'Ubah kuis' : isAssignment && onEditAssignment ? 'Ubah tugas' : 'Ubah judul & deskripsi'}
              onClick={() =>
                isQuiz && onEditQuiz
                  ? onEditQuiz(subchapter)
                  : isAssignment && onEditAssignment
                    ? onEditAssignment(subchapter)
                    : setIsEditing(true)
              }
            >
              <Pencil className="h-4 w-4" />
            </IconButton>
            <IconButton
              label={persisted ? 'Hapus materi' : busyLabel}
              tone="danger"
              disabled={!persisted}
              onClick={() => onDelete(subchapter.id)}
            >
              <Trash2 className="h-4 w-4" />
            </IconButton>
          </div>
        )}
      </div>

      {isExpanded && !isEditing && (
        <div id={contentId} className="space-y-3 border-t border-[#EEF3EE] px-3 pb-3 pt-3 sm:px-4 sm:pb-4 sm:pl-[88px]">
          <div className="rounded-lg border border-[#DDEADD] bg-white p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5A4A]">Konten</p>
            <ContentPreview
              sub={subchapter}
              onEditQuiz={onEditQuiz}
              onEditAssignment={onEditAssignment}
              onReviewAssignment={onReviewAssignment}
            />
          </div>

          {resources.length > 0 && (
            <div className="rounded-lg border border-[#DDEADD] bg-white p-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5A4A]">
                Lampiran ({resources.length})
              </p>
              <ul className="divide-y divide-[#EEF3EE]">
                {resources.map((resource, index) => {
                  const url = resourceUrl(resource)
                  const canPreview = isImageUrl(url) || isVideoUrl(url)
                  const resPersisted = resource.id && resource.id !== 'undefined' && isPersisted(resource.id)
                  return (
                    <li key={resource.id || index} className="flex items-center gap-2 py-1.5 text-sm">
                      {resource.file_type === 'link' ? (
                        <Link2 className="h-4 w-4 flex-shrink-0 text-[#587B18]" />
                      ) : (
                        <Paperclip className="h-4 w-4 flex-shrink-0 text-[#587B18]" />
                      )}
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-w-0 flex-1 truncate text-[#1A1F1A] hover:text-[#1A4602] hover:underline"
                        >
                          {resource.title}
                        </a>
                      ) : (
                        <span className="min-w-0 flex-1 truncate text-[#1A1F1A]">{resource.title}</span>
                      )}
                      {canPreview && (
                        <IconButton size="sm" label="Pratinjau lampiran" onClick={() => setPreviewResource({ url, name: resource.title })}>
                          <Eye className="h-3.5 w-3.5" />
                        </IconButton>
                      )}
                      {onDeleteResource && resPersisted && (
                        <IconButton
                          size="sm"
                          tone="danger"
                          label="Hapus lampiran"
                          onClick={() => onDeleteResource(resource.id, resource.title)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </IconButton>
                      )}
                      {resource.id && !isPersisted(resource.id) && (
                        <span className="rounded bg-[#F7FAF7] px-2 py-0.5 text-xs text-[#4A5A4A]">Menyinkronkan…</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {previewResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setPreviewResource(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${previewResource.name}`}
        >
          <div className="max-h-full w-full max-w-3xl overflow-auto rounded-xl bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#DDEADD] p-4">
              <h3 className="truncate text-base font-semibold text-[#1A1F1A]">{previewResource.name}</h3>
              <IconButton label="Tutup pratinjau" onClick={() => setPreviewResource(null)}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>
            <div className="p-4">
              {getYouTubeEmbedUrl(previewResource.url) ? (
                <div className="relative w-full overflow-hidden rounded-lg bg-black pt-[56.25%]">
                  <iframe
                    src={getYouTubeEmbedUrl(previewResource.url)}
                    title={previewResource.name}
                    className="absolute inset-0 h-full w-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                <img src={previewResource.url} alt={previewResource.name} className="max-h-[70vh] w-full object-contain" />
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

export default SubchapterCard
