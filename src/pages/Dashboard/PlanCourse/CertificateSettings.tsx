import React, { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Award,
  BadgeCheck,
  ExternalLink,
  Hourglass,
  Info,
  Loader2,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { ScaledCertificate } from '../../../components/certificate/CertificateDocument'
import { RequirementProgress } from '../../../components/certificate/CertificateUi'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { confirmDialog } from '../../../components/ui/confirm-dialog'
import { useCourseCertificate, useUpdateCourseCertificate } from '../../../hooks/queries/certificates'
import {
  certificateErrorMessage,
  type CertificateRecipient,
  type CertificateSettings as Settings,
  type RecipientStatus,
} from '../../../utils/api/certificates/certificateApi'
import { formatCertificateDate, verificationPath } from '../../../utils/certificate'

const MIN_FLOOR = 50
const PRESETS = [50, 75, 90, 100]

const getStoredCourseId = (stateCourse?: { id?: string | number }) => {
  if (stateCourse?.id) return String(stateCourse.id)
  try {
    const saved = localStorage.getItem('lastCourse')
    const id = saved ? JSON.parse(saved)?.id : null
    return id ? String(id) : undefined
  } catch {
    return undefined
  }
}

const STATUS_META: Record<RecipientStatus, { label: string; variant: 'success' | 'warning' | 'neutral' }> = {
  issued: { label: 'Sudah terbit', variant: 'success' },
  eligible: { label: 'Memenuhi syarat', variant: 'warning' },
  in_progress: { label: 'Sedang belajar', variant: 'neutral' },
}

type Filter = 'all' | RecipientStatus

const sameSettings = (a: Settings, b: Settings) =>
  a.certificate_enabled === b.certificate_enabled &&
  a.certificate_min_progress === b.certificate_min_progress &&
  (a.certificate_signer_name || '') === (b.certificate_signer_name || '') &&
  (a.certificate_signer_title || '') === (b.certificate_signer_title || '')

const Stat: React.FC<{ icon: React.ElementType; label: string; value: number; hint: string }> = ({ icon: Icon, label, value, hint }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-[#DDEADD] bg-white p-4">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F7EA] text-[#587B18]">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <div>
      <p className="text-xs font-semibold text-[#4A5A4A]">{label}</p>
      <p className="text-2xl font-extrabold leading-tight">{value}</p>
      <p className="text-xs text-[#4A5A4A]">{hint}</p>
    </div>
  </div>
)

const CertificateSettings: React.FC = () => {
  const location = useLocation()
  const courseId = getStoredCourseId((location.state as { course?: { id?: string | number } } | null)?.course)
  const query = useCourseCertificate(courseId)
  const update = useUpdateCourseCertificate(courseId)
  const data = query.data

  const [form, setForm] = useState<Settings | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    if (data?.settings) setForm({ ...data.settings })
  }, [data?.settings])

  const saved = data?.settings
  const dirty = Boolean(form && saved && !sameSettings(form, saved))
  const totalLessons = data?.stats.total_lessons ?? 0
  const requiredLessons = form ? Math.ceil((form.certificate_min_progress / 100) * totalLessons) : 0

  /** Peserta yang belum punya sertifikat tetapi langsung memenuhi syarat baru. */
  const willIssue = useMemo(() => {
    if (!form || !data || !form.certificate_enabled) return 0
    return data.participants.filter(
      (p) => p.status !== 'issued' && p.total_lessons > 0 && p.progress >= form.certificate_min_progress,
    ).length
  }, [form, data])

  const recipients = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (data?.participants ?? []).filter((p: CertificateRecipient) => {
      if (filter !== 'all' && p.status !== filter) return false
      if (!q) return true
      return [p.name, p.email, p.certificate_number].some((v) => (v || '').toLowerCase().includes(q))
    })
  }, [data?.participants, search, filter])

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))

  const save = async () => {
    if (!form || !saved) return
    if (saved.certificate_enabled && !form.certificate_enabled) {
      const ok = await confirmDialog({
        title: 'Nonaktifkan sertifikat?',
        text: `Peserta yang menyelesaikan kursus tidak akan menerima sertifikat baru. ${
          data?.stats.issued ? `${data.stats.issued} sertifikat yang sudah terbit tetap berlaku.` : ''
        }`,
        confirmText: 'Ya, nonaktifkan',
        cancelText: 'Batal',
        variant: 'destructive',
      })
      if (!ok) return
    }
    update.mutate(
      {
        certificate_enabled: form.certificate_enabled,
        certificate_min_progress: form.certificate_min_progress,
        certificate_signer_name: form.certificate_signer_name?.trim() || null,
        certificate_signer_title: form.certificate_signer_title?.trim() || null,
      },
      {
        onSuccess: (result) => {
          const issued = result?.newly_issued ?? 0
          toast.success(
            issued > 0
              ? `Pengaturan disimpan. ${issued} peserta langsung menerima sertifikat.`
              : 'Pengaturan sertifikat disimpan.',
          )
        },
        onError: (error) => toast.error(certificateErrorMessage(error, 'Gagal menyimpan pengaturan sertifikat.')),
      },
    )
  }

  if (!courseId) {
    return (
      <PlanCourseLayout title="Sertifikat">
        <div className="rounded-2xl border border-[#DDEADD] bg-white p-8 text-center text-sm text-[#4A5A4A]">
          Pilih kursus terlebih dahulu dari halaman Kursus.
        </div>
      </PlanCourseLayout>
    )
  }

  return (
    <PlanCourseLayout title="Sertifikat">
      <div className="w-full space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Sertifikat Kursus</h2>
              {saved && (
                <Badge variant={saved.certificate_enabled ? 'success' : 'neutral'}>
                  {saved.certificate_enabled ? 'Aktif' : 'Nonaktif'}
                </Badge>
              )}
            </div>
            <p className="mt-1 max-w-2xl text-sm text-[#4A5A4A]">
              Sertifikat terbit otomatis saat peserta menyelesaikan materi sesuai syarat Anda. Setiap sertifikat punya nomor
              unik yang bisa diverifikasi publik.
            </p>
          </div>
        </header>

        {query.isPending || !form || !data ? (
          query.isError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-semibold text-red-700">{certificateErrorMessage(query.error, 'Gagal memuat data sertifikat.')}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={() => query.refetch()}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#4A5A4A]">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Memuat data sertifikat…
            </div>
          )
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat icon={Users} label="Peserta terdaftar" value={data.stats.enrolled} hint="Pendaftaran disetujui" />
              <Stat icon={Award} label="Sertifikat terbit" value={data.stats.issued} hint="Sudah lulus" />
              <Stat icon={Hourglass} label="Sedang belajar" value={data.stats.in_progress} hint="Belum memenuhi syarat" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
              {/* Pengaturan */}
              <section aria-labelledby="cert-settings" className="space-y-5 rounded-[20px] border border-[#DDEADD] bg-white p-5">
                <h3 id="cert-settings" className="text-base font-bold">Pengaturan</h3>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl bg-[#F7FAF7] p-4">
                  <span>
                    <span className="block text-sm font-bold">Terbitkan sertifikat</span>
                    <span className="block text-xs text-[#4A5A4A]">
                      {form.certificate_enabled
                        ? 'Peserta yang lulus otomatis mendapat sertifikat.'
                        : 'Kursus ini tidak menerbitkan sertifikat baru.'}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    className="peer sr-only"
                    checked={form.certificate_enabled}
                    onChange={(e) => set('certificate_enabled', e.target.checked)}
                  />
                  <span
                    aria-hidden="true"
                    className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-[#C9D1C9] transition peer-checked:bg-[#587B18] peer-focus-visible:ring-2 peer-focus-visible:ring-[#C9D829] after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
                  />
                </label>

                <fieldset disabled={!form.certificate_enabled} className="space-y-5 disabled:opacity-50">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="min-progress" className="text-sm font-bold">
                        Syarat kelulusan
                      </label>
                      <span className="rounded-full bg-[#1A4602] px-3 py-1 text-sm font-extrabold text-[#C9D829]">
                        {form.certificate_min_progress}%
                      </span>
                    </div>
                    <input
                      id="min-progress"
                      type="range"
                      min={MIN_FLOOR}
                      max={100}
                      step={5}
                      value={form.certificate_min_progress}
                      onChange={(e) => set('certificate_min_progress', Number(e.target.value))}
                      className="w-full accent-[#587B18]"
                      aria-describedby="min-progress-hint"
                    />
                    <div className="flex flex-wrap gap-2">
                      {PRESETS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => set('certificate_min_progress', value)}
                          aria-pressed={form.certificate_min_progress === value}
                          className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                            form.certificate_min_progress === value
                              ? 'border-[#587B18] bg-[#587B18] text-white'
                              : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18] hover:text-[#587B18]'
                          }`}
                        >
                          {value === 100 ? 'Semua materi' : `${value}%`}
                        </button>
                      ))}
                    </div>
                    <p id="min-progress-hint" className="text-xs text-[#4A5A4A]">
                      {totalLessons > 0 ? (
                        <>
                          Peserta wajib menyelesaikan <strong className="text-[#1A1F1A]">{requiredLessons} dari {totalLessons} materi</strong>.
                        </>
                      ) : (
                        'Kursus belum memiliki materi. Tambahkan materi di Kurikulum agar peserta bisa lulus.'
                      )}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-bold">Penanda tangan</p>
                    <div className="space-y-1">
                      <label htmlFor="signer-name" className="text-xs font-semibold text-[#4A5A4A]">
                        Nama
                      </label>
                      <Input
                        id="signer-name"
                        maxLength={100}
                        value={form.certificate_signer_name ?? ''}
                        placeholder={data.preview.mentor_name || 'Nama mentor'}
                        onChange={(e) => set('certificate_signer_name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="signer-title" className="text-xs font-semibold text-[#4A5A4A]">
                        Jabatan
                      </label>
                      <Input
                        id="signer-title"
                        maxLength={100}
                        value={form.certificate_signer_title ?? ''}
                        placeholder="Mentor"
                        onChange={(e) => set('certificate_signer_title', e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-[#4A5A4A]">Kosongkan untuk memakai nama Anda dengan jabatan “Mentor”.</p>
                  </div>
                </fieldset>

                {dirty && willIssue > 0 && (
                  <p className="flex items-start gap-2 rounded-xl bg-[#F4F7EA] p-3 text-xs text-[#1A4602]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>{willIssue} peserta</strong> sudah mencapai syarat baru dan langsung menerima sertifikat setelah disimpan.
                    </span>
                  </p>
                )}
                <p className="flex items-start gap-2 text-xs text-[#4A5A4A]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  Perubahan tidak memengaruhi sertifikat yang sudah terbit.
                </p>

                <div className="flex flex-wrap gap-2 border-t border-[#DDEADD] pt-4">
                  <Button onClick={save} disabled={!dirty || update.isPending}>
                    {update.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                    Simpan Pengaturan
                  </Button>
                  {dirty && (
                    <Button variant="ghost" onClick={() => setForm({ ...saved! })} disabled={update.isPending}>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" /> Batalkan
                    </Button>
                  )}
                </div>
              </section>

              {/* Pratinjau */}
              <section aria-labelledby="cert-preview" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 id="cert-preview" className="text-base font-bold">Pratinjau sertifikat</h3>
                  <span className="text-xs text-[#4A5A4A]">Berubah langsung saat Anda mengedit</span>
                </div>
                <div
                  className={`overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_rgba(26,70,2,0.10)] ring-1 ring-[#DDEADD] transition ${
                    form.certificate_enabled ? '' : 'grayscale opacity-60'
                  }`}
                >
                  <ScaledCertificate
                    sample
                    participantName="Nama Peserta"
                    courseTitle={data.preview.course_title || 'Judul Kursus'}
                    completionDate={new Date().toISOString()}
                    certificateNumber="DAI-2026-CONTOH01"
                    signerName={form.certificate_signer_name?.trim() || data.preview.mentor_name}
                    signerTitle={form.certificate_signer_title?.trim() || 'Mentor'}
                  />
                </div>
                {!form.certificate_enabled && (
                  <p className="text-center text-xs font-semibold text-[#4A5A4A]">Sertifikat nonaktif — peserta tidak akan menerima sertifikat baru.</p>
                )}
              </section>
            </div>

            {/* Penerima */}
            <section aria-labelledby="cert-recipients" className="space-y-4 rounded-[20px] border border-[#DDEADD] bg-white p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 id="cert-recipients" className="text-base font-bold">Peserta & penerima sertifikat</h3>
                  <p className="text-xs text-[#4A5A4A]">Garis tegak pada bilah progres menandai syarat kelulusan.</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="flex rounded-full bg-[#F7FAF7] p-1" role="group" aria-label="Filter status">
                    {(
                      [
                        ['all', `Semua (${data.stats.enrolled})`],
                        ['issued', `Terbit (${data.stats.issued})`],
                        ['in_progress', `Belajar (${data.stats.in_progress})`],
                      ] as [Filter, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFilter(key)}
                        aria-pressed={filter === key}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                          filter === key ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A] hover:text-[#1A4602]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5A4A]" aria-hidden="true" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama, email, nomor"
                      className="h-9 pl-9 text-sm sm:w-64 sm:text-sm"
                      aria-label="Cari peserta"
                    />
                  </div>
                </div>
              </div>

              {data.participants.length === 0 ? (
                <div className="rounded-2xl bg-[#F7FAF7] p-8 text-center">
                  <Users className="mx-auto h-8 w-8 text-[#587B18]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold">Belum ada peserta terdaftar</p>
                  <p className="text-xs text-[#4A5A4A]">Peserta muncul di sini setelah pendaftarannya disetujui.</p>
                </div>
              ) : recipients.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#4A5A4A]">Tidak ada peserta yang cocok dengan filter.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DDEADD] text-xs uppercase tracking-wider text-[#4A5A4A]">
                        <th className="py-2 pr-4 font-semibold">Peserta</th>
                        <th className="py-2 pr-4 font-semibold">Progres</th>
                        <th className="py-2 pr-4 font-semibold">Status</th>
                        <th className="py-2 font-semibold">Sertifikat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recipients.map((p) => (
                        <tr key={p.participant_id} className="border-b border-[#EEF3EE] last:border-0">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#1A1F1A]">{p.name || '-'}</p>
                            <p className="text-xs text-[#4A5A4A]">{p.email}</p>
                          </td>
                          <td className="w-[190px] py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <RequirementProgress progress={p.progress} minProgress={saved?.certificate_min_progress ?? 100} size="sm" />
                              <span className="w-10 shrink-0 text-right text-xs font-bold">{p.progress}%</span>
                            </div>
                            <p className="mt-1 text-xs text-[#4A5A4A]">
                              {p.completed_lessons}/{p.total_lessons} materi
                            </p>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={STATUS_META[p.status].variant}>
                              {p.status === 'issued' && <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                              {STATUS_META[p.status].label}
                            </Badge>
                          </td>
                          <td className="py-3">
                            {p.certificate_number ? (
                              <div>
                                <a
                                  href={verificationPath(p.certificate_number)}
                                  target="_blank"
                                  rel="noopener"
                                  className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#1A4602] hover:underline"
                                  title="Buka halaman verifikasi"
                                >
                                  {p.certificate_number}
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                                <p className="text-xs text-[#4A5A4A]">{formatCertificateDate(p.completion_date)}</p>
                              </div>
                            ) : (
                              <span className="text-xs text-[#4A5A4A]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </PlanCourseLayout>
  )
}

export default CertificateSettings
