import React, { useState, useEffect } from 'react'
import { FaTrash, FaEdit, FaPlus } from 'react-icons/fa'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  getAllPartners,
  addPartner,
  deletePartner,
  updatePartner,
} from '../../../utils/api/management'
import { API_BASE_URL } from '../../../utils/api/config'

const PartnerManagement = () => {
  // State untuk Partner
  const [partners, setPartners] = useState([])
  const [partnerLoading, setPartnerLoading] = useState(false)
  const [partnerError, setPartnerError] = useState(null)

  // State untuk form add Partner
  const [showAddPartner, setShowAddPartner] = useState(false)
  const [partnerForm, setPartnerForm] = useState({ name: '', logo: null })
  const [partnerFormLoading, setPartnerFormLoading] = useState(false)
  const [partnerFormError, setPartnerFormError] = useState(null)

  // State untuk form edit Partner
  const [showEditPartner, setShowEditPartner] = useState(false)
  const [editPartner, setEditPartner] = useState(null)
  const [editPartnerForm, setEditPartnerForm] = useState({
    name: '',
    logo: null,
  })
  const [editPartnerLoading, setEditPartnerLoading] = useState(false)
  const [editPartnerError, setEditPartnerError] = useState(null)
  const [logoVersion, setLogoVersion] = useState(() => Date.now())

  // Fetch Partner
  useEffect(() => {
    fetchPartners()
  }, [])

  const fetchPartners = () => {
    setPartnerLoading(true)
    setPartnerError(null)
    getAllPartners()
      .then((data) => {
        setPartners(data)
      })
      .catch((e) => {
        setPartnerError(e.message)
        toast.error('Gagal memuat data Partner!')
      })
      .finally(() => setPartnerLoading(false))
  }

  // Add Partner
  const handleAddPartner = async (e) => {
    e.preventDefault()
    setPartnerFormLoading(true)
    setPartnerFormError(null)
    try {
      const formData = new FormData()
      formData.append('name', partnerForm.name)
      if (partnerForm.logo) {
        formData.append('logo', partnerForm.logo)
      }

      await addPartner(formData)
      setShowAddPartner(false)
      setPartnerForm({ name: '', logo: null })
      fetchPartners()
      toast.success('Partner berhasil ditambahkan!')
    } catch (err) {
      setPartnerFormError(err.message)
      toast.error('Gagal menambah Partner!')
    } finally {
      setPartnerFormLoading(false)
    }
  }

  // Delete Partner
  const handleDeletePartner = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Delete this partner?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Yes',
      customClass: { popup: 'rounded-md' },
    })
    if (!result.isConfirmed) return
    try {
      await deletePartner(id)
      fetchPartners()
      await Swal.fire({
        icon: 'success',
        title: 'Partner deleted!',
        showConfirmButton: false,
        timer: 1200,
        customClass: { popup: 'rounded-md' },
        position: 'center',
      })
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Failed to delete partner',
        text: err.message,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    }
  }

  // Edit Partner handlers
  const openEditPartner = (partner) => {
    setEditPartner(partner)
    setEditPartnerForm({ name: partner.name, logo: null })
    setShowEditPartner(true)
    setEditPartnerError(null)
  }

  const closeEditPartner = () => {
    setShowEditPartner(false)
    setEditPartner(null)
    setEditPartnerError(null)
  }

  const handleEditPartner = async (e) => {
    e.preventDefault()
    setEditPartnerLoading(true)
    setEditPartnerError(null)
    try {
      const formData = new FormData()
      formData.append('name', editPartnerForm.name)
      if (editPartnerForm.logo) {
        formData.append('logo', editPartnerForm.logo)
      }

      await updatePartner(editPartner.id, formData)
      setLogoVersion(Date.now())
      closeEditPartner()
      fetchPartners()
      toast.success('Partner berhasil diupdate!')
    } catch (err) {
      setEditPartnerError(err.message)
      toast.error('Gagal update Partner!')
    } finally {
      setEditPartnerLoading(false)
    }
  }

  const getLogoUrl = (logo) => {
    if (!logo) return null
    const base = logo.startsWith('http')
      ? logo
      : `${API_BASE_URL.replace('/api', '')}/${logo}`
    const sep = base.includes('?') ? '&' : '?'
    return `${base}${sep}v=${logoVersion}`
  }

  return (
    <div>
      {/* Add Partner Button - Mobile Responsive */}
      <div className="flex justify-end mb-4 sm:mb-6">
        <button
          onClick={() => setShowAddPartner(true)}
          className="bg-pink-600 text-white px-3 sm:px-4 py-2 rounded-md hover:bg-pink-700 transition-colors duration-200 flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm"
        >
          <FaPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden xs:inline">Tambah Partner</span>
          <span className="xs:hidden">Tambah</span>
        </button>
      </div>

      {/* Error Message - Mobile Responsive */}
      {partnerError && (
        <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 rounded-md p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-4 w-4 sm:h-5 sm:w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-2 sm:ml-3">
              <p className="text-xs sm:text-sm text-red-800">{partnerError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State - Mobile Responsive */}
      {partnerLoading && (
        <div className="text-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
          <p className="text-sm sm:text-base text-gray-600">Loading Partners...</p>
        </div>
      )}

      {/* Partner List - Mobile Responsive */}
      {!partnerLoading && partners.length === 0 && (
        <div className="text-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
            No Partners found
          </h3>
          <p className="text-sm sm:text-base text-gray-500">
            Start by adding your first partner company.
          </p>
        </div>
      )}

      {/* Partner Items - Mobile Responsive */}
      {!partnerLoading && partners.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="border border-gray-200 rounded-md p-3 sm:p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate flex-1 min-w-0">{partner.name}</h3>
                <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 ml-2">
                  <button
                    onClick={() => openEditPartner(partner)}
                    className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    title="Edit Partner"
                  >
                    <FaEdit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePartner(partner.id)}
                    className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete Partner"
                  >
                    <FaTrash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
              {partner.logo && (
                <div className="flex justify-center">
                  <img
                    src={getLogoUrl(partner.logo)}
                    alt={partner.name}
                    className="h-12 sm:h-16 w-auto object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Partner Modal - Mobile Responsive */}
      {showAddPartner && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-md p-4 sm:p-6 max-w-md w-full max-h-[95vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
              Add New Partner
            </h3>

            {partnerFormError && (
              <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 rounded-md p-2 sm:p-3">
                <p className="text-xs sm:text-sm text-red-800">{partnerFormError}</p>
              </div>
            )}

            <form onSubmit={handleAddPartner} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                  Partner Name
                </label>
                <input
                  type="text"
                  value={partnerForm.name}
                  onChange={(e) =>
                    setPartnerForm({ ...partnerForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                  placeholder="Enter partner name"
                  required
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                  Partner Logo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file && file.size > 2 * 1024 * 1024) {
                      // 2MB limit
                      alert('File size must not be greater than 2MB')
                      e.target.value = ''
                      return
                    }
                    setPartnerForm({ ...partnerForm, logo: file })
                  }}
                  className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload partner company logo (optional, max 2MB)
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddPartner(false)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={partnerFormLoading}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {partnerFormLoading ? 'Adding...' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Partner Modal - Mobile Responsive */}
      {showEditPartner && editPartner && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-md p-4 sm:p-6 max-w-md w-full max-h-[95vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
              Edit Partner
            </h3>

            {editPartnerError && (
              <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 rounded-md p-2 sm:p-3">
                <p className="text-xs sm:text-sm text-red-800">{editPartnerError}</p>
              </div>
            )}

            <form onSubmit={handleEditPartner} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                  Partner Name
                </label>
                <input
                  type="text"
                  value={editPartnerForm.name}
                  onChange={(e) =>
                    setEditPartnerForm({
                      ...editPartnerForm,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                  placeholder="Enter partner name"
                  required
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                  Partner Logo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file && file.size > 2 * 1024 * 1024) {
                      // 2MB limit
                      alert('File size must not be greater than 2MB')
                      e.target.value = ''
                      return
                    }
                    setEditPartnerForm({
                      ...editPartnerForm,
                      logo: file,
                    })
                  }}
                  className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload new logo to replace existing one (optional, max 2MB)
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeEditPartner}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editPartnerLoading}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {editPartnerLoading ? 'Updating...' : 'Update Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PartnerManagement
