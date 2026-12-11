import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FileText, Loader2, Maximize, Minimize, MoveHorizontal, ShieldCheck, ZoomIn, ZoomOut } from 'lucide-react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import api from '../../../../utils/api/config/api'
import Watermark from './Watermark'

type PdfJs = typeof import('pdfjs-dist')
let pdfjsPromise: Promise<PdfJs> | null = null

/** pdf.js dimuat saat pertama dibutuhkan agar tidak membebani halaman lain. */
function loadPdfJs(): Promise<PdfJs> {
  pdfjsPromise ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default
    return lib
  })
  return pdfjsPromise
}

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2]

/**
 * Penampil PDF terlindungi: dokumen diambil lewat API (khusus peserta terdaftar) lalu
 * digambar ke canvas — tanpa tombol unduh/cetak dan tanpa lapisan teks yang bisa disalin.
 */
const ProtectedPdfViewer: React.FC<{ subChapterId: string | number; title: string }> = ({ subChapterId, title }) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [ratio, setRatio] = useState(1.414)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [width, setWidth] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Ambil & buka dokumen
  useEffect(() => {
    let cancelled = false
    let loaded: PDFDocumentProxy | null = null
    setDoc(null)
    setError(null)
    setProgress(0)
    setPage(1)
    ;(async () => {
      try {
        const [lib, res] = await Promise.all([
          loadPdfJs(),
          api.get(`/participant/sub-chapters/${subChapterId}/document`, {
            responseType: 'arraybuffer',
            onDownloadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
          }),
        ])
        if (cancelled) return
        loaded = await lib.getDocument({ data: new Uint8Array(res.data as ArrayBuffer) }).promise
        const first = await loaded.getPage(1)
        const vp = first.getViewport({ scale: 1 })
        if (cancelled) return
        setRatio(vp.height / vp.width)
        setDoc(loaded)
      } catch (err) {
        if (cancelled) return
        const status = (err as { response?: { status?: number } })?.response?.status
        setError(status === 404 ? 'Dokumen materi belum tersedia.' : 'Dokumen gagal dimuat. Periksa koneksi Anda.')
      }
    })()
    return () => {
      cancelled = true
      loaded?.destroy()
    }
  }, [subChapterId, reloadKey])

  // Lebar area baca
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === wrapRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const total = doc?.numPages ?? 0
  const pageWidth = Math.max(240, Math.floor((width - 32) * zoom))

  const goTo = useCallback(
    (n: number) => {
      const target = Math.min(Math.max(1, n), total || 1)
      scrollRef.current?.querySelector<HTMLElement>(`[data-page="${target}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setPage(target)
    },
    [total],
  )

  const zoomBy = (dir: 1 | -1) => {
    const idx = ZOOMS.findIndex((z) => z >= zoom - 0.001)
    setZoom(ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, (idx < 0 ? 2 : idx) + dir))])
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else wrapRef.current?.requestFullscreen().catch(() => {})
  }

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(page + 1)
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(page - 1)
      }}
      className="flex flex-col overflow-hidden rounded-xl border border-[#DDEADD] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/40"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[#DDEADD] bg-[#F7FAF7] px-3 py-2">
        <span className="mr-auto inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[#1A1F1A]">
          <FileText className="h-4 w-4 flex-shrink-0 text-[#587B18]" />
          <span className="truncate">{title}</span>
          <span className="hidden items-center gap-1 rounded-full bg-[#F0F7E0] px-2 py-0.5 text-[10px] text-[#1A4602] sm:inline-flex" title="Dokumen hanya bisa dibaca di halaman ini">
            <ShieldCheck className="h-3 w-3" /> Hanya baca
          </span>
        </span>
        {doc && (
          <>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Halaman sebelumnya" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <label className="flex items-center gap-1 text-xs text-[#4A5A4A]">
                <input
                  type="number"
                  min={1}
                  max={total}
                  value={page}
                  onChange={(e) => goTo(Number(e.target.value) || 1)}
                  aria-label="Nomor halaman"
                  className="h-7 w-11 rounded-md border border-[#DDEADD] bg-white text-center text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                />
                / {total}
              </label>
              <button type="button" onClick={() => goTo(page + 1)} disabled={page >= total} aria-label="Halaman berikutnya" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-1 border-l border-[#DDEADD] pl-2">
              <button type="button" onClick={() => zoomBy(-1)} disabled={zoom <= ZOOMS[0]} aria-label="Perkecil" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white disabled:opacity-40">
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-xs tabular-nums text-[#4A5A4A]">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => zoomBy(1)} disabled={zoom >= ZOOMS[ZOOMS.length - 1]} aria-label="Perbesar" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white disabled:opacity-40">
                <ZoomIn className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setZoom(1)} title="Sesuaikan lebar" aria-label="Sesuaikan lebar" className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white">
                <MoveHorizontal className="h-4 w-4" />
              </button>
              <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Keluar layar penuh' : 'Layar penuh'} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4A5A4A] hover:bg-white">
                {fullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>
            </div>
          </>
        )}
      </div>

      <div ref={scrollRef} className={`overflow-auto bg-[#EEF3EE] p-4 ${fullscreen ? 'flex-1' : 'h-[70vh]'}`}>
        {error ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <FileText className="h-10 w-10 text-[#4A5A4A]/60" />
            <p className="text-sm font-semibold text-[#1A1F1A]">{error}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="text-xs font-semibold text-[#587B18] underline">
              Coba lagi
            </button>
          </div>
        ) : !doc || !width ? (
          <div className="flex h-full flex-col items-center justify-center gap-3" aria-live="polite">
            <Loader2 className="h-6 w-6 animate-spin text-[#587B18]" />
            <p className="text-xs text-[#4A5A4A]">Memuat dokumen{progress ? ` ${progress}%` : '…'}</p>
            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <div className="mx-auto flex flex-col items-center gap-4" style={{ width: pageWidth }}>
            {Array.from({ length: total }, (_, i) => (
              <PdfPage key={i + 1} doc={doc} pageNumber={i + 1} width={pageWidth} ratio={ratio} root={scrollRef} onVisible={setPage} />
            ))}
            <p className="pb-2 text-[11px] text-[#4A5A4A]">Akhir dokumen · {total} halaman</p>
          </div>
        )}
      </div>
    </div>
  )
}

/** Satu halaman: digambar saat mendekati layar, dibuang saat jauh (hemat memori). */
const PdfPage: React.FC<{
  doc: PDFDocumentProxy
  pageNumber: number
  width: number
  ratio: number
  root: React.RefObject<HTMLDivElement | null>
  onVisible: (n: number) => void
}> = ({ doc, pageNumber, width, ratio, root, onVisible }) => {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(pageNumber <= 2)
  const [height, setHeight] = useState(Math.round(width * ratio))

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const lazy = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: root.current, rootMargin: '800px 0px' })
    const current = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(pageNumber), { root: root.current, threshold: 0.5 })
    lazy.observe(el)
    current.observe(el)
    return () => {
      lazy.disconnect()
      current.disconnect()
    }
  }, [root, pageNumber, onVisible])

  useEffect(() => {
    if (!near) return
    let task: RenderTask | null = null
    let cancelled = false
    doc.getPage(pageNumber).then((p) => {
      if (cancelled || !canvasRef.current) return
      const base = p.getViewport({ scale: 1 })
      const scale = width / base.width
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const vp = p.getViewport({ scale: scale * dpr })
      const canvas = canvasRef.current
      canvas.width = Math.floor(vp.width)
      canvas.height = Math.floor(vp.height)
      setHeight(Math.round(vp.height / dpr))
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      task = p.render({ canvasContext: ctx, viewport: vp })
      task.promise.catch(() => {})
    })
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [near, doc, pageNumber, width])

  return (
    <div ref={boxRef} data-page={pageNumber} className="relative w-full overflow-hidden rounded bg-white shadow-sm" style={{ height }}>
      {near ? <canvas ref={canvasRef} className="block h-full w-full" /> : <div className="h-full w-full animate-pulse bg-white" />}
      <Watermark />
      <span className="absolute bottom-2 right-2 z-[6] rounded bg-[#1A1F1A]/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">{pageNumber}</span>
    </div>
  )
}

export default ProtectedPdfViewer
