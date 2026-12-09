import { describe, expect, it } from 'vitest'
import { googleErrorRedirect, readGoogleNotice, roleLabel } from './googleAuthOutcome'

const q = (s) => new URLSearchParams(s)

describe('googleErrorRedirect', () => {
  it('not_registered goes to register with the email', () => {
    expect(googleErrorRedirect(q('status=error&error=not_registered&email=a%40b.id'))).toBe(
      '/register?google_notice=not_registered&email=a%40b.id',
    )
  })

  it('role_conflict goes to login with the existing role', () => {
    expect(
      googleErrorRedirect(q('error=role_conflict&existing_role=participant&role=mentor')),
    ).toBe('/login?google_notice=role_conflict&existing_role=participant')
  })

  it('cancelled returns to the page the user came from', () => {
    expect(googleErrorRedirect(q('error=cancelled&role=mentor'))).toBe(
      '/register?google_notice=cancelled',
    )
    expect(googleErrorRedirect(q('error=cancelled'))).toBe('/login?google_notice=cancelled')
  })

  it('unknown or generic failures stay on the callback page', () => {
    expect(googleErrorRedirect(q('error=failed'))).toBeNull()
    expect(googleErrorRedirect(q('message=Something'))).toBeNull()
  })
})

describe('readGoogleNotice', () => {
  it('builds a notice that names the email and next step', () => {
    const n = readGoogleNotice('?google_notice=not_registered&email=a%40b.id')
    expect(n.tone).toBe('info')
    expect(n.email).toBe('a@b.id')
    expect(n.text).toContain('a@b.id')
    expect(n.text).toContain('Daftar dengan Google')
  })

  it('translates the existing role', () => {
    expect(readGoogleNotice('?google_notice=role_conflict&existing_role=participant').text).toContain(
      'Peserta',
    )
  })

  it('ignores pages without a notice', () => {
    expect(readGoogleNotice('?redirect=/kursus')).toBeNull()
    expect(readGoogleNotice('?google_notice=aneh')).toBeNull()
  })

  it('roleLabel falls back for unknown roles', () => {
    expect(roleLabel('mentor')).toBe('Mentor')
    expect(roleLabel(undefined)).toBe('peran lain')
  })
})
