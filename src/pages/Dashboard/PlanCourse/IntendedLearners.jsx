import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardHeader from '../../../components/DashboardHeader'
import TabResponsive from '../../../components/Tab'
import { useSidebar } from '../../../hooks/useSidebar'
import { FaUsers, FaCheck, FaPlus, FaTrash } from 'react-icons/fa'
import {
  updateCourseRequirements,
  getCourseRequirements,
} from '../../../utils/api/courses/IntendedLearners'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

const IntendedLearners = () => {
  const { isCollapsed } = useSidebar()
  const location = useLocation()
  let course = location.state?.course

  // Ambil course dari localStorage jika tidak ada di location.state
  if (!course) {
    const saved = localStorage.getItem('lastCourse')
    if (saved) {
      course = JSON.parse(saved)
    }
  }

  // Ambil data dari localStorage jika ada
  const getInitialData = () => {
    if (course?.id) {
      // PERBAIKAN: Prioritas data dari database
      const dbSaved = localStorage.getItem(`intendedLearners_${course.id}_saved_to_db`)
      if (dbSaved) {
        try {
          const dbData = JSON.parse(dbSaved)
          return dbData.data
        } catch {
          // Error parsing database data
        }
      }
      
      // Fallback ke localStorage biasa
      const saved = localStorage.getItem(`intendedLearnersForm_${course.id}`)
      if (saved) return JSON.parse(saved)
    }
    return null
  }

  const savedData = getInitialData()

  const [objectives, setObjectives] = useState(savedData?.objectives || [''])
  const [requirements, setRequirements] = useState(savedData?.requirements || [''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isAutoSaving, setIsAutoSaving] = useState(false)

  // Auto-save functionality - Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    const formData = {
      objectives,
      requirements,
    }
    if (course?.id) {
      localStorage.setItem(
        `intendedLearnersForm_${course.id}`,
        JSON.stringify(formData),
      )
    }
  }, [objectives, requirements, course?.id])

  // PERBAIKAN: Auto-save ke database dengan debounce
  useEffect(() => {
    if (!course?.id || (objectives.length === 0 && requirements.length === 0)) return

    const timeoutId = setTimeout(async () => {
      try {
        setIsAutoSaving(true)
        await updateCourseRequirements(course.id, requirements, objectives)
        
        // Simpan flag database save
        localStorage.setItem(`intendedLearners_${course.id}_saved_to_db`, JSON.stringify({
          timestamp: Date.now(),
          data: { objectives, requirements }
        }))
        
        
        // Dispatch event untuk memberitahu komponen lain
        window.dispatchEvent(new CustomEvent('intendedLearnersDataSaved', {
          detail: { courseId: course.id, timestamp: Date.now() }
        }))
      } catch {
        // Error auto-saving to database
      } finally {
        setIsAutoSaving(false)
      }
    }, 2000) // Debounce 2 detik

    return () => clearTimeout(timeoutId)
  }, [objectives, requirements, course?.id])

  // Auto-save notification untuk user
  useEffect(() => {
    if (course?.id && (objectives.length > 0 || requirements.length > 0)) {
      // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
      window.dispatchEvent(new CustomEvent('intendedLearnersDataSaved', {
        detail: { courseId: course.id, timestamp: Date.now() }
      }))
    }
  }, [objectives, requirements, course?.id])

  const fetchRequirements = React.useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await getCourseRequirements(course.id)


      // Set objectives (course_objectives)
      if (data.course_objectives && data.course_objectives.length > 0) {
        setObjectives(data.course_objectives)
      } else {
        setObjectives([''])
      }

      // Set requirements
      if (data.requirements && data.requirements.length > 0) {
        setRequirements(data.requirements)
      } else {
        setRequirements([''])
      }

    } catch (err) {
      setError(err.message)

      // Set default values jika error
      setObjectives([''])
      setRequirements([''])
    } finally {
      setLoading(false)
    }
  }, [course?.id])

  const handleSave = React.useCallback(async (e) => {
    e.preventDefault()

    if (!course?.id) {
      await Swal.fire({
        icon: 'error',
        title: 'Kursus tidak ditemukan',
        text: 'Silakan pilih kursus terlebih dahulu',
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
      return
    }

    try {
      setLoading(true)
      setError(null)


      await updateCourseRequirements(course.id, requirements, objectives)


      // Simpan flag database save
      localStorage.setItem(`intendedLearners_${course.id}_saved_to_db`, JSON.stringify({
        timestamp: Date.now(),
        data: { objectives, requirements }
      }))

      await Swal.fire({
        icon: 'success',
        title: 'Data Tersimpan!',
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
        showConfirmButton: false,
        timer: 1500,
      })
    } catch (err) {
      setError(err.message)

      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan',
        text: err.message,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    } finally {
      setLoading(false)
    }
  }, [course?.id, requirements, objectives])

  // Listen untuk event save dari sidebar
  useEffect(() => {
    const handleSidebarSave = () => {
      if (course?.id && (objectives.length > 0 || requirements.length > 0)) {
        handleSave({ preventDefault: () => {} })
      }
    }

    // Listen untuk event dari sidebar
    window.addEventListener('sidebarSaveRequested', handleSidebarSave)
    
    return () => {
      window.removeEventListener('sidebarSaveRequested', handleSidebarSave)
    }
  }, [course?.id, objectives, requirements, handleSave])

  // PERBAIKAN: Auto-save saat berpindah tab atau halaman
  useEffect(() => {
    const handleBeforeUnload = async () => {
      if (course?.id && (objectives.length > 0 || requirements.length > 0)) {
        
        // Simpan ke localStorage terlebih dahulu (synchronous)
        const formData = {
          objectives,
          requirements,
        }
        localStorage.setItem(
          `intendedLearnersForm_${course.id}`,
          JSON.stringify(formData),
        )
        
        // Coba simpan ke database (asynchronous, tidak bisa menunggu)
        try {
          updateCourseRequirements(course.id, requirements, objectives)
            .then(() => {
              localStorage.setItem(`intendedLearners_${course.id}_saved_to_db`, JSON.stringify({
                timestamp: Date.now(),
                data: { objectives, requirements }
              }))
            })
            .catch(() => {
              // Error auto-saving to database
            })
        } catch {
          // Error in before unload save
        }
      }
    }

    const handleRouteChange = async () => {
      if (course?.id && (objectives.length > 0 || requirements.length > 0)) {
        
        try {
          // Simpan ke database
          await updateCourseRequirements(course.id, requirements, objectives)
          
          // Simpan flag database save
          localStorage.setItem(`intendedLearners_${course.id}_saved_to_db`, JSON.stringify({
            timestamp: Date.now(),
            data: { objectives, requirements }
          }))
          
          // Simpan ke localStorage sebagai backup
          const formData = {
            objectives,
            requirements,
          }
          localStorage.setItem(
            `intendedLearnersForm_${course.id}`,
            JSON.stringify(formData),
          )
          
          // Dispatch event untuk memberitahu komponen lain
          window.dispatchEvent(new CustomEvent('intendedLearnersDataSaved', {
            detail: { courseId: course.id, timestamp: Date.now() }
          }))
        } catch {
          
          // Fallback: simpan ke localStorage saja
          const formData = {
            objectives,
            requirements,
          }
          localStorage.setItem(
            `intendedLearnersForm_${course.id}`,
            JSON.stringify(formData),
          )
        }
      }
    }

    // Listen untuk beforeunload event
    window.addEventListener('beforeunload', handleBeforeUnload)
    
    // Listen untuk route change (menggunakan popstate untuk back/forward)
    window.addEventListener('popstate', handleRouteChange)
    
    // Listen untuk custom route change event
    window.addEventListener('routeChange', handleRouteChange)
    
    // Listen untuk tab change event dari sidebar
    window.addEventListener('tabChange', handleRouteChange)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handleRouteChange)
      window.removeEventListener('routeChange', handleRouteChange)
      window.removeEventListener('tabChange', handleRouteChange)
    }
  }, [course?.id, objectives, requirements])

  // PERBAIKAN: Auto-save saat location berubah (untuk React Router)
  useEffect(() => {
    const handleLocationChange = async () => {
      if (course?.id && (objectives.length > 0 || requirements.length > 0)) {
        
        try {
          // Simpan ke database
          await updateCourseRequirements(course.id, requirements, objectives)
          
          // Simpan flag database save
          localStorage.setItem(`intendedLearners_${course.id}_saved_to_db`, JSON.stringify({
            timestamp: Date.now(),
            data: { objectives, requirements }
          }))
          
          // Simpan ke localStorage sebagai backup
          const formData = {
            objectives,
            requirements,
          }
          localStorage.setItem(
            `intendedLearnersForm_${course.id}`,
            JSON.stringify(formData),
          )
          
          // Dispatch event untuk memberitahu komponen lain
          window.dispatchEvent(new CustomEvent('intendedLearnersDataSaved', {
            detail: { courseId: course.id, timestamp: Date.now() }
          }))
        } catch {
          
          // Fallback: simpan ke localStorage saja
          const formData = {
            objectives,
            requirements,
          }
          localStorage.setItem(
            `intendedLearnersForm_${course.id}`,
            JSON.stringify(formData),
          )
        }
      }
    }

    // Trigger auto-save saat component akan unmount
    return () => {
      handleLocationChange()
    }
  }, [course?.id, objectives, requirements])

  // PERBAIKAN: Auto-save saat visibility change (user berpindah tab browser)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && course?.id && (objectives.length > 0 || requirements.length > 0)) {
        
        // Simpan ke localStorage
        const formData = {
          objectives,
          requirements,
        }
        localStorage.setItem(
          `intendedLearnersForm_${course.id}`,
          JSON.stringify(formData),
        )
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [course?.id, objectives, requirements])

  useEffect(() => {
    if (course?.id) {
      fetchRequirements()
    }
  }, [course?.id, fetchRequirements])

  const handleObjectiveChange = (idx, value) => {
    const newObjectives = [...objectives]
    newObjectives[idx] = value
    setObjectives(newObjectives)
  }

  const handleAddObjective = () => setObjectives([...objectives, ''])

  const handleRemoveObjective = (idx) => {
    if (objectives.length > 1) {
      const newObjectives = objectives.filter((_, i) => i !== idx)
      setObjectives(newObjectives)
    }
  }

  const handleRequirementChange = (idx, value) => {
    const newRequirements = [...requirements]
    newRequirements[idx] = value
    setRequirements(newRequirements)
  }

  const handleAddRequirement = () => setRequirements([...requirements, ''])

  const handleRemoveRequirement = (idx) => {
    if (requirements.length > 1) {
      const newRequirements = requirements.filter((_, i) => i !== idx)
      setRequirements(newRequirements)
    }
  }

  if (!course) {
    return (
      <div className="flex h-screen bg-gray-50">
        <TabResponsive />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col items-center justify-center min-h-[400px]">
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Tidak Ada Data Kursus
              </h1>
              <p className="text-sm text-gray-500">
                Silakan tambahkan kursus terlebih dahulu atau navigasi dari dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <TabResponsive />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Target Peserta
                </h1>
                <p className="text-sm text-gray-600">
                  Tentukan target audiens dan tujuan kursus Anda
                </p>
              </div>
              {isAutoSaving && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span>Menyimpan...</span>
                </div>
              )}
            </div>
          </div>

            {loading && (
              <div className="space-y-4">
                {/* Skeleton untuk Objectives Section */}
                <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-3 mb-3 sm:mb-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-pink-200 rounded animate-pulse"></div>
                    </div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-200 rounded animate-pulse mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 sm:space-y-3">
                    {[1, 2, 3].map((idx) => (
                      <div key={idx} className="flex items-start gap-2 sm:gap-3">
                        <div className="flex-1">
                          <div className="h-10 sm:h-12 bg-gray-200 rounded-md animate-pulse"></div>
                        </div>
                        <div className="w-10 h-10 bg-gray-200 rounded-md animate-pulse"></div>
                      </div>
                    ))}
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-48"></div>
                  </div>
                </div>

                {/* Skeleton untuk Requirements Section */}
                <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-3 mb-3 sm:mb-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-pink-200 rounded animate-pulse"></div>
                    </div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-200 rounded animate-pulse mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 sm:space-y-3">
                    {[1, 2].map((idx) => (
                      <div key={idx} className="flex items-start gap-2 sm:gap-3">
                        <div className="flex-1">
                          <div className="h-10 sm:h-12 bg-gray-200 rounded-md animate-pulse"></div>
                        </div>
                        <div className="w-10 h-10 bg-gray-200 rounded-md animate-pulse"></div>
                      </div>
                    ))}
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-40"></div>
                  </div>
                </div>

                {/* Skeleton untuk Tips Section */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-md p-3 sm:p-4 border border-green-100">
                  <div className="h-6 bg-gray-200 rounded animate-pulse mb-3 w-3/4"></div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
                    {[1, 2, 3, 4].map((idx) => (
                      <div key={idx} className="flex items-start gap-2 sm:gap-3">
                        <div className="w-2 h-2 bg-gray-300 rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded animate-pulse flex-1"></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skeleton untuk Save Button */}
                <div className="flex justify-end mt-6">
                  <div className="h-12 bg-gray-200 rounded-md animate-pulse w-48"></div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-600 text-xs">!</span>
                  </div>
                  <span className="text-red-800 font-medium">{error}</span>
                  <button
                    onClick={fetchRequirements}
                    className="ml-auto px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            )}

          <form onSubmit={handleSave} className="space-y-4">
            {/* What Students Will Learn */}
            <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                    <FaCheck className="w-4 h-4 sm:w-5 sm:h-5 text-pink-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">
                      Apa yang Akan Dipelajari Siswa
                    </h3>
                    <p className="text-xs text-gray-500">
                      Daftarkan tujuan pembelajaran utama untuk kursus Anda
                    </p>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-3">
                  {objectives.map((objective, idx) => (
                    <div key={idx} className="flex items-start gap-2 sm:gap-3">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={objective}
                          onChange={(e) =>
                            handleObjectiveChange(idx, e.target.value)
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-200 focus:border-green-500 transition-colors text-sm"
                          placeholder={`Tujuan pembelajaran ${idx + 1}...`}
                          disabled={loading}
                        />
                      </div>
                      {objectives.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveObjective(idx)}
                          className="p-2 sm:p-3 text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                          disabled={loading}
                        >
                          <FaTrash className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddObjective}
                    className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium text-xs disabled:opacity-50"
                    disabled={loading}
                  >
                    <FaPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                    Tambah Tujuan Pembelajaran
                  </button>
                </div>
              </div>

              {/* Requirements */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                    <FaUsers className="w-4 h-4 sm:w-5 sm:h-5 text-pink-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">
                      Persyaratan
                    </h3>
                    <p className="text-xs text-gray-500">
                      Apa yang perlu diketahui siswa sebelum mengambil kursus Anda
                    </p>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-3">
                  {requirements.map((requirement, idx) => (
                    <div key={idx} className="flex items-start gap-2 sm:gap-3">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={requirement}
                          onChange={(e) =>
                            handleRequirementChange(idx, e.target.value)
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors text-sm"
                          placeholder={`Persyaratan ${idx + 1}...`}
                          disabled={loading}
                        />
                      </div>
                      {requirements.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRequirement(idx)}
                          className="p-2 sm:p-3 text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                          disabled={loading}
                        >
                          <FaTrash className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddRequirement}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-xs disabled:opacity-50"
                    disabled={loading}
                  >
                    <FaPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                    Tambah Persyaratan
                  </button>
                </div>
              </div>

              {/* Tips Section */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-md p-4 border border-green-100 mb-0">
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                  💡 Tips Menulis Tujuan Pembelajaran yang Baik
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs text-gray-600">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>
                      Gunakan kata kerja aksi seperti "membuat", "menganalisis", "menerapkan"
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>Spesifik tentang apa yang dapat dilakukan siswa</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>Buat tujuan yang terukur dan dapat dicapai</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>Fokus pada keterampilan praktis dan aplikasi dunia nyata</p>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white font-bold px-6 py-3 rounded-md text-sm shadow-lg transition-all duration-200 hover:scale-[1.02] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <FaCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                      Simpan
                    </>
                  )}
                </button>
              </div>
            </form>
        </div>
      </div>
    </div>
  )
}

export default IntendedLearners
