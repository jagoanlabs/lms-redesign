import { api } from '../utils/api/config'

export const me = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

// Register user baru
export function register(data) {
  return api.post('/auth/register', data)
}

// Login user
export function login(data) {
  return api.post('/auth/login', data)
}

// Ambil data user yang sedang login
export function getMe() {
  return api.get('/auth/me').then((response) => response.data)
}

// Update profile mentor
// Logika pembuatan FormData tetap sama, tetapi panggilannya lebih bersih
export function updateProfileMentor(data) {
  const formData = new FormData()

  // Mengisi FormData dari objek data
  for (const key in data) {
    if (data[key] !== undefined && data[key] !== null) {
      formData.append(key, data[key])
    }
  }
  formData.append('_method', 'PUT') // Untuk Laravel agar mengenali sebagai PUT

  return api.post('/auth/update-profile', formData)
}

// Update profile participant
export function updateProfileParticipant(data) {
  return api.put('/auth/update-profile', data)
}
