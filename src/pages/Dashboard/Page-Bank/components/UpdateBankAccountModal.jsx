import React from 'react'
import { FiCreditCard, FiX } from 'react-icons/fi'

const UpdateBankAccountModal = ({
  showUpdateModal,
  selectedAccount,
  formData,
  formErrors,
  isSubmitting,
  banks,
  handleInputChange,
  handleSubmitForm,
  handleCloseModal,
}) => {
  // Debug logs removed to comply with ESLint hooks rules
  if (!showUpdateModal || !selectedAccount) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-md sm:rounded-lg shadow-2xl w-full max-w-sm sm:max-w-md lg:max-w-lg max-h-[95vh] sm:max-h-[90vh] overflow-y-auto mx-2 transform transition-all duration-300 scale-100 opacity-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 lg:p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
            <div className="p-2 sm:p-3 bg-pink-100 rounded-md sm:rounded-md flex-shrink-0">
              <FiCreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 truncate">
                Update Bank Account
              </h3>
              <p className="text-sm sm:text-base text-gray-600 truncate">
                Update informasi akun bank Anda
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="p-2 sm:p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md sm:rounded-md transition-all duration-200 flex-shrink-0 ml-2 sm:ml-3"
          >
            <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleSubmitForm}
          className="p-4 sm:p-5 lg:p-6 space-y-4 sm:space-y-5 lg:space-y-6"
        >
          {/* Current Account Info */}
          <div className="bg-gray-50 rounded-md sm:rounded-md p-4 sm:p-5 border border-gray-200">
            <h4 className="text-base sm:text-lg font-medium text-gray-800 mb-3 sm:mb-4">
              Informasi Akun Saat Ini
            </h4>
            <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <span className="text-gray-600 font-medium w-24 sm:w-32">Bank:</span>
                <span className="ml-0 sm:ml-2 font-semibold text-gray-800">
                  {selectedAccount.bank_name}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center">
                <span className="text-gray-600 font-medium w-24 sm:w-32">No. Rekening:</span>
                <span className="ml-0 sm:ml-2 font-semibold text-gray-800 font-mono">
                  {selectedAccount.account_number}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center">
                <span className="text-gray-600 font-medium w-24 sm:w-32">Nama Pemilik:</span>
                <span className="ml-0 sm:ml-2 font-semibold text-gray-800">
                  {selectedAccount.account_name}
                </span>
              </div>
            </div>
          </div>

          {/* Bank Selection */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Pilih Bank <span className="text-red-500">*</span>
            </label>
            <select
              name="bank_id"
              value={formData.bank_id || ''}
              onChange={handleInputChange}
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 pr-10 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white appearance-none ${formErrors.bank_id ? 'border-red-300' : 'border-gray-200'}`}
              style={{
                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'%3E%3Cpath fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/%3E%3C/svg%3E")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.5rem center',
                backgroundSize: '8px 10px'
              }}
            >
              <option value="">Pilih bank...</option>
              {banks.map((bank) => (
                <option key={bank.id} value={String(bank.id)}>
                  {bank.name}
                </option>
              ))}
            </select>
            {formErrors.bank_id && (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.bank_id}
              </p>
            )}
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Nomor Rekening <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="account_number"
              value={formData.account_number}
              onChange={handleInputChange}
              placeholder="Masukkan nomor rekening (hanya angka)"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={16}
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                formErrors.account_number
                  ? 'border-red-300'
                  : formData.account_number.length >= 10 &&
                      formData.account_number.length <= 16
                    ? 'border-green-300'
                    : 'border-gray-200'
              }`}
            />
            {formErrors.account_number ? (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.account_number}
              </p>
            ) : (
              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                Panjang nomor rekening: {formData.account_number.length}/16
              </p>
            )}
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Nama Pemilik Rekening <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="account_name"
              value={formData.account_name}
              onChange={handleInputChange}
              placeholder="Masukkan nama pemilik rekening"
              maxLength={50}
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                formErrors.account_name ? 'border-red-300' : 'border-gray-200'
              }`}
            />
            {formErrors.account_name && (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.account_name}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 sm:pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 sm:py-4 px-6 sm:px-8 rounded-md sm:rounded-md font-semibold text-sm sm:text-base transition-all duration-200 ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-pink-600 hover:bg-pink-700 hover:scale-105 active:scale-95'
              } text-white shadow-lg hover:shadow-xl`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-md h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                  <span>Mengupdate...</span>
                </div>
              ) : (
                'Update Bank Account'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdateBankAccountModal