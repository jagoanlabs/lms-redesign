import { afterEach, describe, expect, it } from 'vitest'
import { connectQueryClient, createQueryClient } from './queryClient'
import { notifyAuthChanged } from '../utils/api/auth/authEvents'
import { clearUserData } from '../utils/api/auth/authApi'

let disconnect

afterEach(() => disconnect?.())

function setup() {
  const client = createQueryClient()
  disconnect = connectQueryClient(client)
  client.setQueryData(['notifications'], [{ id: 'milik-akun-lama' }])
  return client
}

describe('connectQueryClient', () => {
  it('mengosongkan cache saat logout/login (auth:changed)', () => {
    const client = setup()
    notifyAuthChanged()
    expect(client.getQueryData(['notifications'])).toBeUndefined()
  })

  it('login baru lewat clearUserData ikut mengosongkan cache', () => {
    const client = setup()
    clearUserData()
    expect(client.getQueryData(['notifications'])).toBeUndefined()
  })

  it('mengosongkan cache saat sesi berakhir', () => {
    const client = setup()
    window.dispatchEvent(new CustomEvent('auth:session-expired'))
    expect(client.getQueryData(['notifications'])).toBeUndefined()
  })

  it('tidak lagi bereaksi setelah dilepas', () => {
    const client = setup()
    disconnect()
    disconnect = null
    notifyAuthChanged()
    expect(client.getQueryData(['notifications'])).toEqual([{ id: 'milik-akun-lama' }])
  })
})
