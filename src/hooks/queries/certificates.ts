import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  claimCertificate,
  getCourseCertificate,
  getMyCertificate,
  getMyCertificates,
  updateCourseCertificate,
  verifyCertificate,
  type CertificateSettings,
} from '../../utils/api/certificates/certificateApi'

export const certificateKeys = {
  mine: ['certificates', 'mine'] as const,
  detail: (id: string) => ['certificates', 'detail', id] as const,
  verify: (number: string) => ['certificates', 'verify', number] as const,
  course: (courseId: string) => ['certificates', 'course', courseId] as const,
}

export function useMyCertificates({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: certificateKeys.mine, queryFn: getMyCertificates, enabled })
}

export function useMyCertificate(id: string | undefined) {
  return useQuery({
    queryKey: certificateKeys.detail(id ?? ''),
    queryFn: () => getMyCertificate(String(id)),
    enabled: Boolean(id),
    retry: false,
  })
}

export function useClaimCertificate() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (courseId: string) => claimCertificate(courseId),
    onSuccess: () => client.invalidateQueries({ queryKey: certificateKeys.mine }),
  })
}

export function useVerifyCertificate(number: string | undefined) {
  return useQuery({
    queryKey: certificateKeys.verify(number ?? ''),
    queryFn: () => verifyCertificate(String(number)),
    enabled: Boolean(number),
    retry: false,
  })
}

export function useCourseCertificate(courseId: string | undefined) {
  return useQuery({
    queryKey: certificateKeys.course(courseId ?? ''),
    queryFn: () => getCourseCertificate(String(courseId)),
    enabled: Boolean(courseId),
  })
}

export function useUpdateCourseCertificate(courseId: string | undefined) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (settings: Partial<CertificateSettings>) => updateCourseCertificate(String(courseId), settings),
    onSuccess: (data) => client.setQueryData(certificateKeys.course(String(courseId)), data),
  })
}
