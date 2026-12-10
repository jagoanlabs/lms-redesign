import React, { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react'
import { Button } from '../../../components/ui/button'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { mentorChecklist, toList, waitingLabel, type PendingMentor } from './mentorReview'

type Decision = 'approve' | 'reject'

const REASON_MAX = 1000
// Titik awal catatan yang sering dipakai; admin tetap bisa menulis bebas
const REASON_SUGGESTIONS = [
  { label: 'Profil belum lengkap', text: 'Profil belum lengkap. Silakan lengkapi bio, keahlian, dan pengalaman lalu daftar ulang.' },
  { label: 'Keahlian belum sesuai', text: 'Bidang keahlian belum sesuai dengan topik kursus di platform ini.' },
  { label: 'Data belum terverifikasi', text: 'Data identitas atau pengalaman belum dapat kami verifikasi.' },
]

interface Props {
  mentor: PendingMentor
  busy: boolean
  onClose: () => void
  onDecide: (decision: Decision, mentor: PendingMentor, reason?: string) => Promise<void> | void
}

const formatDate = (iso?: string | null) => {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const initials = (name?: string) =>
  (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')

const safeUrl = (url?: string | null) => {
  if (!url || !url.trim()) return null
  const u = url.trim()
  return /^https?:\/\//i.test(u) ? u : `https://${u}`
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">{title}</h3>
      {children}
    </section>
  )
}

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return <p className="text-sm text-[#8A988A] italic">Tidak ada.</p>
  return (
    <ul className="list-disc space-y-1 pl-4 text-sm leading-snug text-[#2E3A2E] marker:text-[#9DB58A]">
      {items.map((s) => <li key={s}>{s}</li>)}
    </ul>
  )
}

function Chips({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="text-sm text-[#8A988A] italic">{empty}</p>
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span key={s} className="rounded-full bg-[#F1F6EC] border border-[#DDEADD] px-2.5 py-0.5 text-xs text-[#2E3A2E]">
          {s}
        </span>
      ))}
    </div>
  )
}

export default function MentorReviewPanel({ mentor, busy, onClose, onDecide }: Props) {
  const [confirm, setConfirm] = useState<Decision | null>(null)
  const [photoFailed, setPhotoFailed] = useState(false)
  // Disimpan walau konfirmasi dibatalkan, supaya tulisan admin tidak hilang
  const [reason, setReason] = useState('')
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (confirm === 'reject') reasonRef.current?.focus()
  }, [confirm])
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || busy) return
      if (confirm) setConfirm(null)
      else onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [busy, confirm, onClose])

  const checklist = mentorChecklist(mentor)
  const missingRequired = checklist.filter((c) => c.required && !c.ok)
  const doneCount = checklist.filter((c) => c.ok).length
  const waiting = waitingLabel(mentor.registered_at)
  const photo = mentor.profile ? getAssetUrl(mentor.profile) : ''
  const links = [
    { label: 'LinkedIn', url: safeUrl(mentor.linkedin) },
    { label: 'Instagram', url: safeUrl(mentor.instagram) },
    { label: 'YouTube', url: safeUrl(mentor.youtube) },
  ].filter((l) => l.url)
  const contributions = toList(mentor.contributions)
  const achievements = toList(mentor.achievements)

  const contact = [
    { icon: Mail, value: mentor.email, href: mentor.email ? `mailto:${mentor.email}` : undefined },
    { icon: Phone, value: mentor.phone_number },
    { icon: MapPin, value: mentor.address },
    { icon: CalendarDays, value: formatDate(mentor.date_of_birth) && `Lahir ${formatDate(mentor.date_of_birth)}` },
  ]

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="mentor-review-title">
      <button
        type="button"
        aria-label="Tutup panel"
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px] cursor-default"
        onClick={() => !busy && onClose()}
        tabIndex={-1}
      />
      <aside className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <header className="flex items-start gap-3 border-b border-[#DDEADD] p-5">
          {photo && !photoFailed ? (
            <img src={photo} alt="" onError={() => setPhotoFailed(true)} className="h-14 w-14 rounded-full object-cover border border-[#DDEADD]" />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E8F2DF] text-lg font-semibold text-[#3E6B1F]">
              {initials(mentor.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">Tinjau pengajuan mentor</p>
            <h2 id="mentor-review-title" className="truncate text-lg font-semibold text-[#1A1F1A]">{mentor.name || 'Tanpa nama'}</h2>
            <p className="text-sm text-[#4A5A4A] truncate">
              {[mentor.job_role, mentor.affiliate].filter(Boolean).join(' · ') || 'Pekerjaan dan afiliasi belum diisi'}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-[#4A5A4A] hover:bg-[#F1F6EC] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <div className="flex flex-wrap gap-2 text-xs">
            {waiting && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-amber-800">
                <Clock className="h-3.5 w-3.5" /> Mendaftar {waiting}
                {formatDate(mentor.registered_at) && <span className="text-amber-700/80">({formatDate(mentor.registered_at)})</span>}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F6EC] border border-[#DDEADD] px-2.5 py-1 text-[#2E3A2E]">
              <Briefcase className="h-3.5 w-3.5" />
              {mentor.experience ? `${mentor.experience} tahun pengalaman` : 'Pengalaman belum diisi'}
            </span>
          </div>

          <Section title={`Kelengkapan profil · ${doneCount}/${checklist.length}`}>
            {missingRequired.length > 0 && (
              <p className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                Data wajib belum lengkap: {missingRequired.map((c) => c.label.toLowerCase()).join(', ')}.
                Mentor tetap bisa disetujui dan melengkapinya nanti.
              </p>
            )}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
              {checklist.map((c) => (
                <li key={c.label} className={`flex items-center gap-1.5 ${c.ok ? 'text-[#2E3A2E]' : 'text-[#8A988A]'}`}>
                  {c.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-[#4F8A2B]" aria-label="Terisi" />
                  ) : (
                    <Circle className={`h-4 w-4 ${c.required ? 'text-amber-500' : ''}`} aria-label="Belum diisi" />
                  )}
                  {c.label}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Bio">
            {mentor.bio?.trim() ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#2E3A2E]">{mentor.bio}</p>
            ) : (
              <p className="text-sm text-[#8A988A] italic">Belum menulis bio.</p>
            )}
          </Section>

          <Section title="Keahlian">
            <Chips items={toList(mentor.skill)} empty="Belum mencantumkan keahlian." />
          </Section>

          {(contributions.length > 0 || achievements.length > 0) && (
            <div className="grid gap-6 sm:grid-cols-2">
              <Section title="Kontribusi">
                <Bullets items={contributions} />
              </Section>
              <Section title="Pencapaian">
                <Bullets items={achievements} />
              </Section>
            </div>
          )}

          <Section title="Kontak">
            <ul className="space-y-1.5 text-sm">
              {contact.map(({ icon: Icon, value, href }, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5A4A]" />
                  {value ? (
                    href ? <a href={href} className="text-[#2E3A2E] hover:underline break-all">{value}</a>
                      : <span className="text-[#2E3A2E] break-words">{value}</span>
                  ) : (
                    <span className="text-[#8A988A] italic">Belum diisi</span>
                  )}
                </li>
              ))}
              {mentor.affiliate && (
                <li className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5A4A]" />
                  <span className="text-[#2E3A2E]">{mentor.affiliate}</span>
                </li>
              )}
            </ul>
          </Section>

          <Section title="Tautan">
            {links.length ? (
              <div className="flex flex-wrap gap-2">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DDEADD] px-2.5 py-1 text-xs font-medium text-[#2E3A2E] hover:bg-[#F1F6EC]"
                  >
                    {l.label} <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#8A988A] italic">Tidak ada tautan media sosial atau portofolio.</p>
            )}
          </Section>
        </div>

        {/* Footer / keputusan */}
        <footer className="border-t border-[#DDEADD] bg-[#F7FAF7] p-4">
          {confirm ? (
            <div className="space-y-3" role="alertdialog" aria-labelledby="mentor-confirm-title">
              <div>
                <p id="mentor-confirm-title" className="text-sm font-semibold text-[#1A1F1A]">
                  {confirm === 'approve' ? `Setujui ${mentor.name || 'mentor ini'}?` : `Tolak ${mentor.name || 'mentor ini'}?`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5A4A]">
                  {confirm === 'approve'
                    ? 'Mentor langsung bisa membuat dan menerbitkan kursus. Email pemberitahuan dikirim ke alamat di atas.'
                    : 'Mentor tidak akan bisa masuk ke akunnya lagi. Email pemberitahuan penolakan dikirim ke alamat di atas.'}
                </p>
              </div>
              {confirm === 'reject' && (
                <div className="space-y-1.5">
                  <label htmlFor="mentor-reject-reason" className="block text-xs font-medium text-[#2E3A2E]">
                    Catatan untuk mentor <span className="font-normal text-[#8A988A]">(opsional)</span>
                  </label>
                  <textarea
                    id="mentor-reject-reason"
                    ref={reasonRef}
                    value={reason}
                    onChange={(e) => setReason(e.target.value.slice(0, REASON_MAX))}
                    rows={3}
                    disabled={busy}
                    placeholder="Jelaskan alasan penolakan atau apa yang perlu diperbaiki."
                    aria-describedby="mentor-reject-reason-help"
                    className="w-full resize-y rounded-lg border border-[#DDEADD] bg-white px-3 py-2 text-sm text-[#1A1F1A] placeholder:text-[#8A988A] focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 disabled:opacity-60"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {REASON_SUGGESTIONS.map(({ label, text }) => (
                      <button
                        key={label}
                        title={text}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setReason((cur) => (cur.trim() ? `${cur.trim()} ${text}` : text).slice(0, REASON_MAX))
                          reasonRef.current?.focus()
                        }}
                        className="rounded-full border border-[#DDEADD] bg-white px-2 py-0.5 text-[11px] text-[#4A5A4A] hover:bg-[#F1F6EC] disabled:opacity-50"
                      >
                        + {label}
                      </button>
                    ))}
                  </div>
                  <p id="mentor-reject-reason-help" className="flex justify-between gap-2 text-[11px] text-[#8A988A]">
                    <span>Dikirim di email penolakan dan ditampilkan saat mentor mencoba masuk.</span>
                    <span className="shrink-0 tabular-nums">{reason.length}/{REASON_MAX}</span>
                  </p>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setConfirm(null)}>
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={confirm === 'approve' ? 'primary' : 'destructive'}
                  disabled={busy}
                  onClick={() => onDecide(confirm, mentor, confirm === 'reject' ? reason.trim() || undefined : undefined)}
                >
                  {busy ? 'Memproses...' : confirm === 'approve' ? 'Ya, setujui' : 'Ya, tolak'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirm('reject')} className="gap-1 text-red-700 border-red-200 hover:bg-red-50">
                <X className="h-4 w-4" /> Tolak
              </Button>
              <Button type="button" size="sm" onClick={() => setConfirm('approve')} className="gap-1">
                <Check className="h-4 w-4" /> Setujui mentor
              </Button>
            </div>
          )}
        </footer>
      </aside>
    </div>
  )
}
