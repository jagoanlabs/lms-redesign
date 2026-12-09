import { api, API_BASE_URL, cachedRequest } from '../config'

// Get all testimonials
export const getAllTestimonials = async () => {
  try {
    // Endpoint sesuai Postman: GET /testimonies (tanpa /api karena sudah ada di baseURL)
    return await cachedRequest('/testimonies', () =>
      api.get('/testimonies').then((res) => res.data),
    )
  } catch (error) {
    // Jika error 404 atau network error, coba dengan fetch langsung
    if (error.response?.status === 404 || error.code === 'NETWORK_ERROR') {
      try {
        // Gunakan URL yang sama dengan Postman
        const fetchResponse = await fetch(`${API_BASE_URL}/testimonies`)
        if (fetchResponse.ok) {
          const data = await fetchResponse.json()
          return data
        } else {
          // fetch response not ok, continue to fallback
          throw new Error('Fetch response not ok')
        }
      } catch {
        // fetch fallback failed, will return dummy data
        return {
          message: 'Using fallback data',
          data: getFallbackTestimonials(),
        }
      }
    }

    throw error
  }
}

// Get testimonials by course ID
export const getTestimonialsByCourseId = async (courseId) => {
  const response = await api.get(`/testimonies/course/${courseId}`)
  return response.data
}

// Create new testimonial
export const createTestimonial = async (testimonialData) => {
  const response = await api.post('/testimonies', testimonialData)
  return response.data
}

// Update testimonial
export const updateTestimonial = async (id, testimonialData) => {
  const response = await api.put(`/testimonies/${id}`, testimonialData)
  return response.data
}

// Delete testimonial
export const deleteTestimonial = async (id) => {
  const response = await api.delete(`/testimonies/${id}`)
  return response.data
}

// Fallback data jika API gagal
const getFallbackTestimonials = () => [
  {
    rating: '5',
    comment:
      'Learning at Digital Agtech Indonesia has been a game-changer for my career. The courses are well-structured and the instructors are incredibly knowledgeable.',
    course_id: 'fallback-1',
    participant: 'Sarah Johnson',
    profile: 'https://randomuser.me/api/portraits/women/44.jpg',
    organization: 'Software Developer',
  },
  {
    rating: '5',
    comment:
      'The hands-on projects and industry-relevant content have prepared me well for my career. The platform is user-friendly.',
    course_id: 'fallback-2',
    participant: 'James Brown',
    profile: 'https://randomuser.me/api/portraits/men/32.jpg',
    organization: 'Web Developer',
  },
  {
    rating: '4',
    comment:
      'The flexible learning schedule makes it easy for me to balance work and education. Highly recommend!',
    course_id: 'fallback-3',
    participant: 'Michael Chen',
    profile: 'https://randomuser.me/api/portraits/men/85.jpg',
    organization: 'UX Designer',
  },
  {
    rating: '5',
    comment:
      'I love the practical projects and real-world case studies. The instructors are always available to help.',
    course_id: 'fallback-4',
    participant: 'David Kim',
    profile: 'https://randomuser.me/api/portraits/men/65.jpg',
    organization: 'Data Scientist',
  },
  {
    rating: '5',
    comment:
      'Materi yang diajarkan sangat relevan dengan kebutuhan industri saat ini. Saya merasa lebih percaya diri setelah mengikuti kursus ini.',
    course_id: 'fallback-5',
    participant: 'Ayu Lestari',
    profile: 'https://randomuser.me/api/portraits/women/68.jpg',
    organization: 'Frontend Developer',
  },
  {
    rating: '4',
    comment:
      'Instruktur sangat responsif dan selalu membantu jika ada kesulitan. Platformnya juga mudah digunakan.',
    course_id: 'fallback-6',
    participant: 'Rizky Pratama',
    profile: 'https://randomuser.me/api/portraits/men/43.jpg',
    organization: 'Backend Developer',
  },
]
