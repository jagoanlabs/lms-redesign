import { clearUserData } from '../../../utils/api/auth'
import type { AuthUser } from '../../../types/auth'

/**
 * Persist authenticated user session consistently across localStorage & sessionStorage.
 * shortcut: mirrors token/role in both storages for legacy callers regardless of remember flag.
 */
export function persistAuthSession(user: AuthUser): void {
  clearUserData()
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')

  localStorage.setItem('token', user.token)
  sessionStorage.setItem('token', user.token)

  if (user.role) {
    localStorage.setItem('role', String(user.role))
    sessionStorage.setItem('role', String(user.role))
  }
  if (user.name) {
    localStorage.setItem('name', user.name)
    sessionStorage.setItem('name', user.name)
  }
  if (user.email) {
    localStorage.setItem('email', user.email)
    sessionStorage.setItem('email', user.email)
  }
  if (user.id != null) {
    localStorage.setItem('mentor_id', String(user.id))
    sessionStorage.setItem('mentor_id', String(user.id))
  }

  localStorage.setItem('user', JSON.stringify(user))
}
