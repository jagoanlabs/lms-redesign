import { useState, useEffect } from 'react'
import { getAllResources } from '../../../../utils/api/content/ResourceSideApi'

export const useResourceData = () => {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchResources = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllResources()

      // Ensure we have valid data before setting state
      const validData = Array.isArray(data) ? data : []
      setResources(validData)
    } catch (err) {
      setError(err.message || 'Gagal memuat data resources')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResources()
  }, [])

  return {
    resources,
    setResources,
    loading,
    error,
    fetchResources,
  }
}
