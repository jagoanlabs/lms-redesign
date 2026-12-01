import React, { useState, useEffect } from 'react'
import { FiX, FiHash } from 'react-icons/fi'
import { FaBuilding } from 'react-icons/fa'
import { updateBank } from '../../../../utils/api/Bank'

const EditBankModal = ({ show, onClose, onBankUpdated, selectedBank }) => {
  const [form, setForm] = useState({ name: '', code: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Update form ketika selectedBank berubah
  useEffect(() => {
    if (selectedBank) {
      setForm({
        name: selectedBank.name || '',
        code: selectedBank.code || ''
      })
    }
  }, [selectedBank])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedBank) return

    setLoading(true)
    setError('')
    
    try {
      await updateBank(selectedBank.id, form)
      onBankUpdated && onBankUpdated()
      onClose()
      setForm({ name: '', code: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setForm({ name: '', code: '' })
    setError('')
    onClose()
  }

  if (!show || !selectedBank) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-pink-100 rounded-md flex items-center justify-center">
                <FaBuilding className="w-5 h-5 text-pink-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Edit Bank</h2>
                <p className="text-sm text-gray-500">Ubah informasi bank yang dipilih</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-md hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              <FiX className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Nama Bank */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <FaBuilding className="w-4 h-4" />
              Nama Bank
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Bank BCA"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm"
              required
            />
          </div>

          {/* Kode Bank */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <FiHash className="w-4 h-4" />
              Kode Bank
            </label>
            <input
              type="text"
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="Contoh: BCA"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm"
              required
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-md font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-md animate-spin"></div>
                  Menyimpan...
                </>
              ) : (
                'Simpan Perubahan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditBankModal
