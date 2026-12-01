import React from 'react'
import { FaUser, FaEnvelope, FaUserTag, FaCalendar, FaPhone, FaMapMarkerAlt, FaLinkedin, FaInstagram, FaBriefcase, FaBuilding, FaInfoCircle, FaTrophy, FaStar } from 'react-icons/fa'

const UserDetailModal = ({
  showDetail,
  userDetail,
  detailLoading,
  detailError,
  closeDetail,
}) => {
  if (!showDetail) return null

  if (detailLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl relative">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
            <span className="ml-3 text-gray-600">Memuat detail pengguna...</span>
          </div>
        </div>
      </div>
    )
  }

  if (detailError) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl relative">
          <button
            className="absolute top-2 right-3 text-gray-400 hover:text-pink-600 text-2xl font-bold"
            onClick={closeDetail}
          >
            ×
          </button>
          <div className="text-center py-8">
            <div className="text-red-500 text-lg font-semibold mb-2">
              Gagal memuat detail pengguna
            </div>
            <div className="text-gray-600">{detailError}</div>
          </div>
        </div>
      </div>
    )
  }

  if (!userDetail) return null

  // Coba akses data dari berbagai kemungkinan struktur
  const data = userDetail?.data || userDetail
  
  // Tentukan apakah user adalah mentor - cek berbagai kemungkinan field
  const isMentor = data?.role === 'mentor' || 
                   data?.user_role === 'mentor' ||
                   data?.occupation === 'mentor'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-2 right-3 text-gray-400 hover:text-pink-600 text-2xl font-bold z-10"
          onClick={closeDetail}
        >
          ×
        </button>
        
        <h2 className="text-xl font-bold mb-6 text-pink-700 pr-8">
          Detail Pengguna
        </h2>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <FaUser className="mr-2 text-pink-600" />
              Informasi Dasar
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <FaUser className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Nama</div>
                  <div className="font-medium">{data?.name || '-'}</div>
                </div>
              </div>
              <div className="flex items-center">
                <FaEnvelope className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Email</div>
                  <div className="font-medium">{data?.email || '-'}</div>
                </div>
              </div>
              <div className="flex items-center">
                <FaUserTag className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Role</div>
                  <div className="font-medium">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isMentor ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {isMentor ? 'Mentor' : 'Peserta'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <FaPhone className="mr-2 text-pink-600" />
              Informasi Kontak
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <FaPhone className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">No. Telepon</div>
                  <div className="font-medium">{data?.phone_number || 'Belum diisi'}</div>
                </div>
              </div>
              <div className="flex items-center">
                <FaCalendar className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Tanggal Lahir</div>
                  <div className="font-medium">{data?.date_of_birth || 'Belum diisi'}</div>
                </div>
              </div>
              <div className="flex items-center">
                <FaMapMarkerAlt className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Alamat</div>
                  <div className="font-medium">{data?.address || 'Belum diisi'}</div>
                </div>
              </div>
              {/* Pekerjaan untuk participant */}
              {!isMentor && (
                <div className="flex items-center">
                  <FaBriefcase className="text-gray-400 mr-3 w-4" />
                  <div>
                    <div className="text-sm text-gray-500">Pekerjaan</div>
                    <div className="font-medium">{data?.job || data?.occupation || 'Belum diisi'}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Additional Info for Participant */}
          {!isMentor && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <FaInfoCircle className="mr-2 text-pink-600" />
                Informasi Tambahan
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FaBuilding className="text-gray-400 mr-3 w-4" />
                  <div>
                    <div className="text-sm text-gray-500">Afiliasi</div>
                    <div className="font-medium">{data?.affiliate || 'Belum diisi'}</div>
                  </div>
                </div>
                <div className="flex items-center">
                  <FaInfoCircle className="text-gray-400 mr-3 w-4" />
                  <div>
                    <div className="text-sm text-gray-500">Sumber Informasi</div>
                    <div className="font-medium">{data?.source_information || 'Belum diisi'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Social Media */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <FaLinkedin className="mr-2 text-pink-600" />
              Media Sosial
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <FaLinkedin className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">LinkedIn</div>
                  <div className="font-medium">{data?.linkedin || 'Belum diisi'}</div>
                </div>
              </div>
              <div className="flex items-center">
                <FaInstagram className="text-gray-400 mr-3 w-4" />
                <div>
                  <div className="text-sm text-gray-500">Instagram</div>
                  <div className="font-medium">{data?.instagram || 'Belum diisi'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* PROFESSIONAL SECTIONS - HANYA UNTUK MENTOR */}
          {isMentor && (
            <>
              {/* Professional Information - Skills */}
              {data?.skill && Array.isArray(data.skill) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                    <FaStar className="mr-2 text-pink-600" />
                    Keahlian
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.skill.map((skill, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Professional Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <FaBriefcase className="mr-2 text-pink-600" />
                  Informasi Profesional
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <FaBriefcase className="text-gray-400 mr-3 w-4" />
                    <div>
                      <div className="text-sm text-gray-500">Posisi</div>
                      <div className="font-medium">{data?.job_role || 'Belum diisi'}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <FaBuilding className="text-gray-400 mr-3 w-4" />
                    <div>
                      <div className="text-sm text-gray-500">Afiliasi</div>
                      <div className="font-medium">{data?.affiliate || 'Belum diisi'}</div>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaInfoCircle className="text-gray-400 mr-3 w-4 mt-1" />
                    <div>
                      <div className="text-sm text-gray-500">Bio</div>
                      <div className="font-medium text-sm leading-relaxed">{data?.bio || 'Belum diisi'}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <FaStar className="text-gray-400 mr-3 w-4" />
                    <div>
                      <div className="text-sm text-gray-500">Pengalaman</div>
                      <div className="font-medium">{data?.experience ? `${data.experience} tahun` : 'Belum diisi'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contributions */}
              {data?.contributions && Array.isArray(data.contributions) && data.contributions.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                    <FaBuilding className="mr-2 text-pink-600" />
                    Kontribusi
                  </h3>
                  <ul className="space-y-2">
                    {data.contributions.map((contribution, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-pink-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-gray-700 text-sm">{contribution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Achievements */}
              {data?.achievements && Array.isArray(data.achievements) && data.achievements.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                    <FaTrophy className="mr-2 text-pink-600" />
                    Prestasi
                  </h3>
                  <ul className="space-y-2">
                    {data.achievements.map((achievement, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-gray-700 text-sm">{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Additional Info for Mentor */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <FaInfoCircle className="mr-2 text-pink-600" />
                  Informasi Tambahan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <FaBuilding className="text-gray-400 mr-3 w-4" />
                    <div>
                      <div className="text-sm text-gray-500">Afiliasi</div>
                      <div className="font-medium">{data?.affiliate || 'Belum diisi'}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <FaInfoCircle className="text-gray-400 mr-3 w-4" />
                    <div>
                      <div className="text-sm text-gray-500">Profile URL</div>
                      <div className="font-medium text-xs break-all">{data?.profile ? (
                        <a href={data.profile} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          Lihat Profile
                        </a>
                      ) : 'Belum diisi'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Close Button */}
        <div className="mt-6 flex justify-end">
          <button
            className="px-6 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 focus:ring-2 focus:ring-pink-200 transition-colors"
            onClick={closeDetail}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserDetailModal