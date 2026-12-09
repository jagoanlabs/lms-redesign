/**
 * CART API FUNCTIONS
 * 
 * Fungsi yang tersedia:
 * - getCart: Mengambil data keranjang
 * - addToCart: Menambahkan course ke keranjang
 * - removeFromCart: Menghapus course dari keranjang
 */

import { API_BASE_URL, getHeaders } from '../config/baseApi.js'

/**
 * Mengambil data keranjang
 * @returns {Promise<Object>} Response dari API
 */
export const getCart = async () => {
  try {
    // Check if user is authenticated before making API call
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    
    if (!token) {
      // Return immediately without making any network request
      return { data: [], message: 'User not authenticated' }
    }

    // Double check token validity
    if (token.trim() === '') {
      return { data: [], message: 'User not authenticated' }
    }

    const response = await fetch(`${API_BASE_URL}/carts`, {
      method: 'GET',
      headers: getHeaders(),
    })


    if (!response.ok) {
      // Don't log 403 errors as they're expected for unauthenticated users
      if (response.status === 403) {
        return { data: [], message: 'User not authenticated' }
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    // Only log non-403 errors
    if (!error.message.includes('403')) {
      console.error('Error fetching cart:', error)
    }
    // Return empty cart instead of throwing error for 403
    if (error.message.includes('403')) {
      return { data: [], message: 'User not authenticated' }
    }
    throw error
  }
}

/**
 * Menambahkan course ke keranjang
 * @param {string} courseId - ID course yang akan ditambahkan
 * @returns {Promise<Object>} Response dari API
 */
export const addToCart = async (courseId) => {
  try {
    // Check if user is authenticated before making API call
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      return { success: false, message: 'User not authenticated' }
    }

    // Validate courseId
    if (!courseId || typeof courseId !== 'string' || courseId.trim() === '') {
      console.error('Invalid courseId:', courseId)
      return { success: false, message: 'Invalid course ID' }
    }

    // Try different possible request body formats
    const formatsToTry = [
      { course_ids: [courseId.trim()] }, // Server expects course_ids as array
      { course_id: courseId.trim() },
      { courseId: courseId.trim() },
      { id: courseId.trim() },
      { course_ids: [courseId.trim()], quantity: 1 },
      { course_ids: [courseId.trim()], user_id: token },
      { course_ids: [parseInt(courseId)] }, // Try as integer array
      { course_ids: [courseId.trim()], status: 'active' },
      { course_ids: [courseId.trim()], created_at: new Date().toISOString() },
      { course_ids: [courseId.trim()], type: 'course' },
      { course_ids: [courseId.trim()], price: 0 },
      null // Try without body (URL parameters)
    ]


    // Try each format until one succeeds
    for (let i = 0; i < formatsToTry.length; i++) {
      const requestBody = formatsToTry[i]

      try {
        // Try different endpoints
        const endpointsToTry = [
          `${API_BASE_URL}/carts`,
          `${API_BASE_URL}/cart`,
          `${API_BASE_URL}/cart/add`,
          `${API_BASE_URL}/cart/items`,
          `${API_BASE_URL}/api/cart/add`
        ]
        
        const endpoint = endpointsToTry[Math.min(i, endpointsToTry.length - 1)]
        
        // Try different HTTP methods
        const methodsToTry = ['POST', 'PUT', 'PATCH']
        const method = methodsToTry[Math.min(i, methodsToTry.length - 1)]
        
        
        // Prepare request options
        const requestOptions = {
          method: method,
          headers: {
            ...getHeaders(),
            'Content-Type': 'application/json'
          }
        }
        
        // Add body only if requestBody is not null
        if (requestBody !== null) {
          requestOptions.body = JSON.stringify(requestBody)
        } else {
          // Try URL parameters instead
          const urlWithParams = `${endpoint}?course_ids[]=${encodeURIComponent(courseId.trim())}`
          
          const response = await fetch(urlWithParams, requestOptions)
          
          
          if (response.ok) {
            const data = await response.json()
            return data
          }
          
          if (response.status === 403) {
            return { success: false, message: 'User not authenticated' }
          }
          
          if (response.status === 422) {
            try {
              const errorData = await response.json()
              console.error(`Format ${i + 1} 422 Error details:`, errorData)
              if (i === formatsToTry.length - 1) {
                let errorMessage = 'Invalid data sent to server'
                if (errorData.message) {
                  errorMessage = errorData.message
                } else if (errorData.errors) {
                  const errorMessages = Object.values(errorData.errors).flat()
                  errorMessage = errorMessages.join(', ')
                }
                return { success: false, message: errorMessage, details: errorData }
              }
              continue
            } catch (e) {
              console.error(`Could not parse 422 error response for format ${i + 1}`, e)
              if (i === formatsToTry.length - 1) {
                return { success: false, message: 'Invalid data sent to server' }
              }
              continue
            }
          }
          
          if (i === formatsToTry.length - 1) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }
          continue
        }
        
        const response = await fetch(endpoint, requestOptions)


        if (response.ok) {
          const data = await response.json()
          return data
        }

        if (response.status === 403) {
          return { success: false, message: 'User not authenticated' }
        }

        if (response.status === 422) {
          // Try to get error details from response
          try {
            const errorData = await response.json()
            console.error(`Format ${i + 1} 422 Error details:`, errorData)
            console.error(`Format ${i + 1} Full error object:`, JSON.stringify(errorData, null, 2))
            
            // Log the specific validation errors
            if (errorData.errors) {
              console.error(`Format ${i + 1} Validation errors:`, errorData.errors)
              Object.keys(errorData.errors).forEach(field => {
                console.error(`Format ${i + 1} Field '${field}' errors:`, errorData.errors[field])
              })
            }
            
            // If this is the last format, return the error
            if (i === formatsToTry.length - 1) {
              let errorMessage = 'Invalid data sent to server'
              if (errorData.message) {
                errorMessage = errorData.message
              } else if (errorData.errors) {
                const errorMessages = Object.values(errorData.errors).flat()
                errorMessage = errorMessages.join(', ')
              }
              return { success: false, message: errorMessage, details: errorData }
            }
            // Otherwise, continue to next format
            continue
          } catch (e) {
            console.error(`Could not parse 422 error response for format ${i + 1}`, e)
            if (i === formatsToTry.length - 1) {
              return { success: false, message: 'Invalid data sent to server' }
            }
            continue
          }
        }

        // For other errors, throw immediately
        if (i === formatsToTry.length - 1) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
      } catch (error) {
        console.error(`Error with format ${i + 1}:`, error)
        if (i === formatsToTry.length - 1) {
          throw error
        }
        continue
      }
    }

    // This should not be reached, but just in case
    return { success: false, message: 'All formats failed' }
  } catch (error) {
    console.error('Error adding to cart:', error)
    throw error
  }
}

/**
 * Menghapus course dari keranjang
 * @param {string} courseId - ID course yang akan dihapus
 * @returns {Promise<Object>} Response dari API
 */
export const removeFromCart = async (courseId) => {
  try {
    // Check if user is authenticated before making API call
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      return { success: false, message: 'User not authenticated' }
    }

    // Validate courseId
    if (!courseId || typeof courseId !== 'string' || courseId.trim() === '') {
      console.error('Invalid courseId for removal:', courseId)
      return { success: false, message: 'Invalid course ID' }
    }


    // Try different approaches to remove the item
    const approaches = [
      // Approach 1: Try to find cart ID first, then delete
      async () => {
        
        // Get the cart to find the correct cart ID for this course
        const cartResponse = await fetch(`${API_BASE_URL}/carts`, {
          method: 'GET',
          headers: getHeaders(),
        })

        if (!cartResponse.ok) {
          if (cartResponse.status === 403) {
            return { success: false, message: 'User not authenticated' }
          }
          throw new Error(`Failed to get cart data: ${cartResponse.status}`)
        }

        const cartData = await cartResponse.json()

        // Find the cart item that matches the courseId
        let cartItemToRemove = null
        if (cartData.data && Array.isArray(cartData.data)) {
          cartItemToRemove = cartData.data.find(item => 
            item.course_id === courseId || 
            item.id === courseId ||
            (item.course && item.course.id === courseId)
          )
        }

        if (!cartItemToRemove) {
          return { success: false, message: 'Item tidak ditemukan di keranjang' }
        }

        // Use the cart item's ID (which should be bigint) for deletion
        const cartItemId = cartItemToRemove.id

        // Use the correct endpoint with cart item ID: DELETE /api/carts/{cartItemId}
        const endpoint = `${API_BASE_URL}/carts/${cartItemId}`

        const response = await fetch(endpoint, {
          method: 'DELETE',
          headers: getHeaders(),
        })


        if (response.ok) {
          const data = await response.json()
          return { 
            success: true, 
            message: data.message || 'Item berhasil dihapus dari keranjang',
            data: data 
          }
        }

        if (response.status === 403) {
          return { success: false, message: 'User not authenticated' }
        }

        if (response.status === 404) {
          return { success: false, message: 'Item tidak ditemukan di keranjang' }
        }

        // Try to get error details for other errors
        try {
          const errorData = await response.json()
          console.error('removeFromCart: Error details:', errorData)
          return { 
            success: false, 
            message: errorData.message || `HTTP error! status: ${response.status}`,
            details: errorData
          }
        } catch (e) {
          console.error('removeFromCart: Failed to parse error response', e)
          throw new Error(`HTTP error! status: ${response.status}`)
        }
      },

      // Approach 2: Try to delete using course_id directly with different endpoints
      async () => {
        
        const endpointsToTry = [
          `${API_BASE_URL}/carts/remove/${courseId}`,
          `${API_BASE_URL}/cart/remove/${courseId}`,
          `${API_BASE_URL}/carts/delete/${courseId}`,
          `${API_BASE_URL}/cart/delete/${courseId}`
        ]

        for (const endpoint of endpointsToTry) {
          
          try {
            const response = await fetch(endpoint, {
              method: 'DELETE',
              headers: getHeaders(),
            })


            if (response.ok) {
              const data = await response.json()
              return { 
                success: true, 
                message: data.message || 'Item berhasil dihapus dari keranjang',
                data: data 
              }
            }

            if (response.status === 403) {
              return { success: false, message: 'User not authenticated' }
            }

            if (response.status === 404) {
              continue
            }

            // For other errors, try next endpoint
            continue

          } catch (error) {
            console.error('removeFromCart: Error with endpoint:', error)
            continue
          }
        }

        return { success: false, message: 'All endpoints failed' }
      },

      // Approach 3: Try POST with course_id in body
      async () => {
        
        const endpointsToTry = [
          `${API_BASE_URL}/carts/remove`,
          `${API_BASE_URL}/cart/remove`,
          `${API_BASE_URL}/carts/delete`,
          `${API_BASE_URL}/cart/delete`
        ]

        const bodyFormats = [
          { course_id: courseId },
          { courseId: courseId },
          { id: courseId },
          { course_ids: [courseId] }
        ]

        for (let i = 0; i < endpointsToTry.length; i++) {
          const endpoint = endpointsToTry[i]
          const bodyFormat = bodyFormats[i % bodyFormats.length]
          
          
          try {
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                ...getHeaders(),
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(bodyFormat)
            })


            if (response.ok) {
              const data = await response.json()
              return { 
                success: true, 
                message: data.message || 'Item berhasil dihapus dari keranjang',
                data: data 
              }
            }

            if (response.status === 403) {
              return { success: false, message: 'User not authenticated' }
            }

            if (response.status === 404) {
              continue
            }

            // For other errors, try next endpoint
            continue

          } catch (error) {
            console.error('removeFromCart: Error with endpoint:', error)
            continue
          }
        }

        return { success: false, message: 'All POST endpoints failed' }
      }
    ]

    // Try each approach until one succeeds
    for (let i = 0; i < approaches.length; i++) {
      try {
        const result = await approaches[i]()
        
        if (result.success) {
          return result
        }
        
        if (result.message && !result.message.includes('All endpoints failed') && !result.message.includes('All POST endpoints failed')) {
          return result
        }
        
        continue
        
      } catch (error) {
        console.error(`removeFromCart: Error with approach ${i + 1}:`, error)
        if (i === approaches.length - 1) {
          throw error
        }
        continue
      }
    }

    return { success: false, message: 'All approaches failed' }

  } catch (error) {
    console.error('Error removing from cart:', error)
    return { success: false, message: error.message }
  }
}

/**
 * Menambahkan multiple courses ke keranjang sekaligus
 * @param {Array<string>} courseIds - Array of course IDs yang akan ditambahkan
 * @returns {Promise<Object>} Response dari API
 */
export const addMultipleToCart = async (courseIds) => {
  try {
    // Check if user is authenticated before making API call
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      return { success: false, message: 'User not authenticated' }
    }

    // Validate courseIds
    if (!Array.isArray(courseIds) || courseIds.length === 0) {
      console.error('Invalid courseIds:', courseIds)
      return { success: false, message: 'Invalid course IDs array' }
    }

    const validCourseIds = courseIds.filter(id => 
      id && typeof id === 'string' && id.trim() !== ''
    ).map(id => id.trim())

    if (validCourseIds.length === 0) {
      return { success: false, message: 'No valid course IDs provided' }
    }


    const requestBody = {
      course_ids: validCourseIds
    }


    const response = await fetch(`${API_BASE_URL}/carts`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })


    if (!response.ok) {
      if (response.status === 403) {
        return { success: false, message: 'User not authenticated' }
      }
      
      if (response.status === 400) {
        try {
          const errorData = await response.json()
          console.error('addMultipleToCart 400 Error details:', errorData)
          
          let errorMessage = 'Bad request - invalid data sent to server'
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat()
            errorMessage = errorMessages.join(', ')
          }
          
          return { success: false, message: errorMessage, details: errorData }
        } catch (e) {
          console.error('Could not parse 400 error response', e)
          return { success: false, message: 'Bad request - invalid data sent to server' }
        }
      }
      
      if (response.status === 422) {
        try {
          const errorData = await response.json()
          console.error('addMultipleToCart 422 Error details:', errorData)
          
          let errorMessage = 'Invalid data sent to server'
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat()
            errorMessage = errorMessages.join(', ')
          }
          
          return { success: false, message: errorMessage, details: errorData }
        } catch (e) {
          console.error('Could not parse 422 error response', e)
          return { success: false, message: 'Invalid data sent to server' }
        }
      }
      
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error adding multiple to cart:', error)
    throw error
  }
}

/**
 * Menghapus semua item dari keranjang
 * @returns {Promise<Object>} Response dari API
 */
export const clearCart = async () => {
  try {
    // Check if user is authenticated before making API call
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      return { success: false, message: 'User not authenticated' }
    }


    // Try different possible endpoints for clearing cart
    const endpointsToTry = [
      `${API_BASE_URL}/carts/clear`,
      `${API_BASE_URL}/carts`,
      `${API_BASE_URL}/cart/clear`,
      `${API_BASE_URL}/cart`
    ]

    for (let i = 0; i < endpointsToTry.length; i++) {
      const endpoint = endpointsToTry[i]

      try {
        const response = await fetch(endpoint, {
          method: 'DELETE',
          headers: getHeaders(),
        })


        if (response.ok) {
          const data = await response.json()
          return { 
            success: true, 
            message: data.message || 'Keranjang berhasil dikosongkan',
            data: data 
          }
        }

        if (response.status === 403) {
          return { success: false, message: 'User not authenticated' }
        }

        if (response.status === 404) {
          continue
        }

        // If this is the last endpoint, return error
        if (i === endpointsToTry.length - 1) {
          try {
            const errorData = await response.json()
            console.error('clearCart: Error details:', errorData)
            return { 
              success: false, 
              message: errorData.message || `HTTP error! status: ${response.status}`,
              details: errorData
            }
          } catch (e) {
            console.error('clearCart: Could not parse error response', e)
            return { success: false, message: `HTTP error! status: ${response.status}` }
          }
        }

        // For other errors, continue to next endpoint
        continue

      } catch (error) {
        console.error(`clearCart: Error with endpoint ${i + 1}:`, error)
        
        // If this is the last endpoint, return error
        if (i === endpointsToTry.length - 1) {
          return { success: false, message: error.message }
        }
        
        // Otherwise, continue to next endpoint
        continue
      }
    }

    // This should not be reached, but just in case
    return { success: false, message: 'All endpoints failed' }

  } catch (error) {
    console.error('Error clearing cart:', error)
    return { success: false, message: error.message }
  }
}
