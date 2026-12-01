import React from 'react'
import { FiSearch, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'
import { FaBuilding } from 'react-icons/fa'

const AvailableBanksList = ({
  banks,
  searchTerm,
  setSearchTerm,
  onEditBank,
  onDeleteBank,
}) => {
  // Filter banks berdasarkan search term
  const filteredBanks = banks.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="bg-white rounded-md border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Daftar Bank Tersedia</h3>
            <p className="text-sm text-gray-500 mt-1">
              Kelola bank yang tersedia di sistem
            </p>
          </div>
          <div className="text-sm text-gray-500">
            {filteredBanks.length} bank
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 border-b border-gray-100">
        <div className="relative max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari bank..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Banks List - Table Format */}
      <div className="overflow-x-auto -mx-6 sm:mx-0">
        <div className="min-w-full inline-block align-middle">
          {filteredBanks.length === 0 ? (
            <div className="text-center py-8 sm:py-12 px-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <FaBuilding className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                {searchTerm ? 'Bank tidak ditemukan' : 'Tidak ada bank tersedia'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                {searchTerm 
                  ? `Tidak ada bank yang cocok dengan "${searchTerm}"`
                  : 'Belum ada bank yang ditambahkan ke sistem'
                }
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]">
                    Bank
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px]">
                    Kode
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px]">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBanks.map((bank, index) => (
                  <tr
                    key={bank.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <div className="text-xs sm:text-sm font-medium text-gray-900 truncate max-w-[120px] sm:max-w-none" title={bank.name}>
                        {bank.name}
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                      <div className="truncate max-w-[60px] sm:max-w-none" title={bank.code || 'N/A'}>
                        {bank.code || 'N/A'}
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                      <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                        <button
                          onClick={() => onEditBank && onEditBank(bank)}
                          className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors cursor-pointer"
                          title="Edit Bank"
                        >
                          <FiEdit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteBank && onDeleteBank(bank)}
                          className="p-1.5 sm:p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          title="Delete Bank"
                        >
                          <FiTrash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default AvailableBanksList
