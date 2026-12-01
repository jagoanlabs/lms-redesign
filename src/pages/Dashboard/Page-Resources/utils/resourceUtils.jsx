import React from 'react'

// Utility functions untuk Resources page

// Filter resources berdasarkan search term dan type
export const filterResources = (resources, searchTerm, selectedType) => {
  return resources.filter((resource) => {
    const matchesSearch =
      (resource.name &&
        resource.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (resource.description &&
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = selectedType === 'All' || resource.type === selectedType
    return matchesSearch && matchesType
  })
}

// Get unique types dari resources
export const getResourceTypes = (resources) => {
  return ['All', ...new Set(resources.map((r) => r.type))]
}

// Get icon berdasarkan type
export const getTypeIcon = (type) => {
  const icons = {
    dokumen: (
      <svg
        className="w-6 h-6 text-red-500"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
          clipRule="evenodd"
        />
      </svg>
    ),
    gambar: (
      <svg
        className="w-6 h-6 text-green-500"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
          clipRule="evenodd"
        />
      </svg>
    ),
  }
  return (
    icons[type] || (
      <svg
        className="w-6 h-6 text-gray-500"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
          clipRule="evenodd"
        />
      </svg>
    )
  )
}

// Get color berdasarkan type
export const getTypeColor = (type) => {
  const colors = {
    dokumen: 'bg-red-100 text-red-800',
    gambar: 'bg-green-100 text-green-800',
  }
  return colors[type] || 'bg-gray-100 text-gray-800'
}

// Format date untuk display
export const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
