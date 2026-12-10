import { beforeEach, describe, expect, it, vi } from 'vitest'

const languages = vi.hoisted(() => ({ list: [] }))

vi.mock('../content/languageApi', () => ({
  getAllLanguages: vi.fn(async () => languages.list),
}))

import { getLanguageId, validateLanguage } from './courseApi'
import { invalidateRequestCache } from '../config/requestCache'

describe('getLanguageId', () => {
  beforeEach(() => {
    invalidateRequestCache()
  })

  it('takes the id from the server list, not a fixed map (production order)', async () => {
    languages.list = [
      { id: 1, name: 'Indonesia' },
      { id: 2, name: 'English' },
      { id: 4, name: 'Sunda' },
      { id: 5, name: 'Malay' },
    ]
    expect(await getLanguageId('Indonesia')).toBe(1)
    expect(await getLanguageId('Sunda')).toBe(4)
    expect(await getLanguageId('Malay')).toBe(5)
  })

  it('follows a different database order (development data)', async () => {
    languages.list = [
      { id: 1, name: 'English' },
      { id: 2, name: 'Indonesia' },
    ]
    expect(await getLanguageId('Indonesia')).toBe(2)
    expect(await getLanguageId('  english ')).toBe(1)
  })

  it('supports languages added by admin and returns null when unknown', async () => {
    languages.list = [{ id: 8, name: 'Betawi' }]
    expect(await getLanguageId('Betawi')).toBe(8)
    expect(await getLanguageId('Klingon')).toBeNull()
  })

  it('defaults an empty name to Indonesia', async () => {
    languages.list = [{ id: 3, name: 'Indonesia' }]
    expect(validateLanguage('')).toBe('Indonesia')
    expect(await getLanguageId(undefined)).toBe(3)
  })
})
