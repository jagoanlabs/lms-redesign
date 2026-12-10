/**
 * API modul sertifikat.
 * - Peserta: daftar/detail sertifikat milik sendiri, klaim sertifikat kursus.
 * - Mentor: pengaturan sertifikat per kursus + daftar penerima.
 * - Publik: verifikasi keaslian berdasarkan nomor sertifikat.
 */
import api from '../config/api'

export interface CertificateData {
  id?: string
  certificate_number: string
  participant_name: string | null
  course_id: string | null
  course_title: string | null
  course_category?: string | null
  course_level?: string | null
  mentor_name: string | null
  signer_name: string | null
  signer_title: string | null
  completion_date: string | null
  issued_at?: string | null
}

export interface InProgressCourse {
  course_id: string
  course_title: string
  thumbnail?: string | null
  mentor_name?: string | null
  certificate_enabled: boolean
  min_progress: number
  progress: number
  completed_lessons: number
  total_lessons: number
}

export interface ParticipantCertificates {
  certificates: CertificateData[]
  in_progress: InProgressCourse[]
}

export interface CertificateSettings {
  certificate_enabled: boolean
  certificate_min_progress: number
  certificate_signer_name: string | null
  certificate_signer_title: string | null
}

export type RecipientStatus = 'issued' | 'eligible' | 'in_progress'

export interface CertificateRecipient {
  participant_id: string
  name: string | null
  email: string | null
  progress: number
  completed_lessons: number
  total_lessons: number
  status: RecipientStatus
  certificate_number: string | null
  completion_date: string | null
}

export interface MentorCertificateOverview {
  settings: CertificateSettings
  stats: { enrolled: number; issued: number; eligible: number; in_progress: number; total_lessons: number }
  participants: CertificateRecipient[]
  preview: { course_title: string | null; mentor_name: string | null }
  newly_issued?: number
}

const unwrap = <T,>(response: { data?: { data?: T } }) => response?.data?.data as T

/** Pesan error dari backend (Bahasa Indonesia) bila ada. */
export function certificateErrorMessage(error: unknown, fallback: string): string {
  const err = error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
  const errors = err?.response?.data?.errors
  if (errors) {
    const first = Object.values(errors).flat()[0]
    if (first) return first
  }
  return err?.response?.data?.message || fallback
}

export async function getMyCertificates(): Promise<ParticipantCertificates> {
  const data = unwrap<ParticipantCertificates>(await api.get('/participant/certificates'))
  return { certificates: data?.certificates ?? [], in_progress: data?.in_progress ?? [] }
}

export async function getMyCertificate(id: string): Promise<CertificateData> {
  return unwrap<CertificateData>(await api.get(`/participant/certificates/${id}`))
}

export async function claimCertificate(courseId: string): Promise<CertificateData> {
  return unwrap<CertificateData>(await api.post(`/participant/courses/${courseId}/certificate`))
}

export async function verifyCertificate(number: string): Promise<CertificateData> {
  return unwrap<CertificateData>(await api.get(`/certificates/verify/${encodeURIComponent(number.trim())}`))
}

export async function getCourseCertificate(courseId: string): Promise<MentorCertificateOverview> {
  return unwrap<MentorCertificateOverview>(await api.get(`/mentor/courses/${courseId}/certificate`))
}

export async function updateCourseCertificate(
  courseId: string,
  settings: Partial<CertificateSettings>,
): Promise<MentorCertificateOverview> {
  return unwrap<MentorCertificateOverview>(await api.put(`/mentor/courses/${courseId}/certificate`, settings))
}
