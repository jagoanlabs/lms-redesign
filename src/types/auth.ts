export type UserRole = 'participant' | 'mentor' | 'admin'

export interface AuthUser {
  id: number | string | null
  name: string
  email: string
  role: UserRole | string
  token: string
  is_approved?: boolean | number | string
}

export interface LoginFormState {
  email: string
  password: string
}

export interface RegisterFormState {
  name: string
  email: string
  password: string
  confirm: string
  role: 'participant' | 'mentor'
}
