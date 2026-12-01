import React from 'react'
import { FiCalendar, FiPercent, FiPlus, FiX } from 'react-icons/fi'

const CouponForm = ({
  form,
  isEditing,
  loading,
  onFormChange,
  onSubmit,
  onClose,
  courseInfo, // Tambahkan courseInfo
}) => {
  // Auto-save handler untuk setiap perubahan form
  const handleFormChangeWithAutoSave = (e) => {
    // Panggil original handler
    onFormChange(e)
    
    // Trigger auto-save event
    const formData = {
      ...form,
      [e.target.name]: e.target.value
    }
    
    // Dispatch event untuk auto-save
    window.dispatchEvent(new CustomEvent('couponFormFieldChanged', {
      detail: { 
        fieldName: e.target.name,
        fieldValue: e.target.value,
        formData,
        timestamp: Date.now()
      }
    }))
  }

  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {isEditing ? 'Edit Kupon' : 'Buat Kupon Baru'}
          </h3>
          <p className="text-sm text-gray-600">
            {isEditing
              ? `Perbarui kode diskon untuk ${courseInfo?.title || 'kursus ini'}`
              : `Buat kode diskon untuk ${courseInfo?.title || 'kursus ini'}`}
          </p>
        </div>
        <button
          type="button"
          className="text-gray-400 hover:text-gray-600 p-2 rounded-md hover:bg-gray-100 transition-colors"
          onClick={onClose}
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Coupon Name */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Nama Kupon *
            </label>
            <input
              type="text"
              name="name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
              placeholder="e.g., Hemat 50K"
              value={form.name}
              onChange={handleFormChangeWithAutoSave}
              required
            />
          </div>

          {/* Coupon Description */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Deskripsi *
            </label>
            <input
              type="text"
              name="description"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
              placeholder="e.g., Kupon hemat 50K"
              value={form.description}
              onChange={handleFormChangeWithAutoSave}
              required
            />
          </div>

          {/* Coupon Code */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Kode Kupon *
            </label>
            <input
              type="text"
              name="code"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
              placeholder="e.g., HEMAT50K"
              value={form.code}
              onChange={handleFormChangeWithAutoSave}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Gunakan huruf kapital dan angka
            </p>
          </div>

          {/* Discount Type */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Tipe Diskon *
            </label>
            <select
              name="type"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
              value={form.type}
              onChange={handleFormChangeWithAutoSave}
            >
              <option value="percentage">Persentase (%)</option>
              <option value="fixed">Jumlah Tetap (Rp)</option>
            </select>
          </div>

          {/* Discount Value */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Nilai Diskon *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {form.type === 'percentage' ? (
                  <FiPercent className="w-4 h-4 text-gray-500" />
                ) : (
                  <span className="text-gray-500 text-sm">Rp</span>
                )}
              </div>
              <input
                type="number"
                name="discount_value"
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                placeholder={form.type === 'percentage' ? '10' : '50000'}
                value={form.discount_value}
                onChange={handleFormChangeWithAutoSave}
                required
              />
            </div>
          </div>

          {/* Max Usage */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Maksimal Penggunaan
            </label>
            <input
              type="number"
              name="max_usage"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
              placeholder="100"
              value={form.max_usage}
              onChange={handleFormChangeWithAutoSave}
            />
            <p className="text-xs text-gray-500 mt-1">
              Kosongkan untuk tidak terbatas
            </p>
          </div>

          {/* Start Date */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Tanggal Mulai
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiCalendar className="w-4 h-4 text-gray-500" />
              </div>
              <input
                type="date"
                name="start_date"
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                value={form.start_date}
                onChange={handleFormChangeWithAutoSave}
              />
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Tanggal Berakhir
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiCalendar className="w-4 h-4 text-gray-500" />
              </div>
              <input
                type="date"
                name="end_date"
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                value={form.end_date}
                onChange={handleFormChangeWithAutoSave}
              />
            </div>
          </div>

          {/* Status Aktif */}
          <div>
            <label className="block font-semibold text-gray-900 mb-2 text-sm">
              Status Kupon
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="is_active"
                  value="1"
                  checked={form.is_active === '1'}
                  onChange={handleFormChangeWithAutoSave}
                  className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 focus:ring-pink-500 focus:ring-2"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">
                  Aktif
                </span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="is_active"
                  value="0"
                  checked={form.is_active === '0'}
                  onChange={handleFormChangeWithAutoSave}
                  className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 focus:ring-pink-500 focus:ring-2"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">
                  Tidak Aktif
                </span>
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Kupon tidak aktif tidak dapat digunakan untuk diskon
            </p>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-gray-50 rounded-md p-4">
          <h4 className="font-semibold text-gray-900 mb-2 text-sm">
            Preview Kupon
          </h4>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-md border border-gray-200">
              <span className="font-mono text-base font-bold text-pink-600">
                {form.code || 'KODEKUPON'}
              </span>
            </div>
            <div className="text-gray-600 text-sm">
              {form.type === 'percentage' ? (
                <span className="font-semibold">
                  {form.discount_value}% off
                </span>
              ) : (
                <span className="font-semibold">
                  Rp
                  {parseInt(form.discount_value || 0).toLocaleString(
                    'id-ID',
                  )}{' '}
                  off
                </span>
              )}
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                form.is_active === '1'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {form.is_active === '1' ? 'Aktif' : 'Tidak Aktif'}
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-md transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <FiPlus className="w-4 h-4" />
          )}
          {isEditing ? 'Update Kupon' : 'Buat Kupon'}
        </button>
      </form>
    </div>
  )
}

export default CouponForm
