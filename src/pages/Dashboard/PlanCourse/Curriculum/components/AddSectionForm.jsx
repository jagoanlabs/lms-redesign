import React from 'react'

const AddSectionForm = ({
  newSection,
  setNewSection,
  onSubmit,
  loading = false
}) => {
  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 sm:p-6">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-900 mb-1">Tambah Bab Baru</h3>
          <p className="text-sm text-gray-500 mb-4">Buat bab baru untuk mengorganisir konten kursus Anda</p>
          
          <form onSubmit={onSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1">
              <input
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-sm"
                placeholder="Masukkan nama bab..."
                value={newSection}
                onChange={(e) => setNewSection(e.target.value)}
                disabled={loading}
              />
            </div>
            
            <button
              type="submit"
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 text-sm shadow-sm ${
                loading
                  ? 'bg-gray-400 text-white cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white hover:scale-[1.02]'
              }`}
              disabled={loading || !newSection.trim()}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Membuat...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Tambah Bab</span>
                </div>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddSectionForm