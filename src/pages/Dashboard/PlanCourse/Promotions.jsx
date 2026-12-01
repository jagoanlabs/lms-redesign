import React, { useState } from 'react'
import DashboardHeader from '../../../components/DashboardHeader'
import TabResponsive from '../../../components/Tab'
import {
  FaTag,
  FaShare,
  FaCopy,
  FaLink,
  FaCalendar,
  FaUsers,
  FaChartLine,
} from 'react-icons/fa'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

const Promotions = () => {
  const [promotionType, setPromotionType] = useState('social')
  const [message, setMessage] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState([])

  const platforms = [
    { id: 'facebook', name: 'Facebook', icon: '📘', color: 'bg-blue-500' },
    { id: 'twitter', name: 'Twitter', icon: '🐦', color: 'bg-blue-400' },
    { id: 'instagram', name: 'Instagram', icon: '📷', color: 'bg-pink-500' },
    { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'bg-blue-600' },
    { id: 'youtube', name: 'YouTube', icon: '📺', color: 'bg-red-500' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵', color: 'bg-black' },
  ]

  const handlePlatformToggle = (platformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((id) => id !== platformId)
        : [...prev, platformId],
    )
  }

  const handleCopy = async () => {
    const courseUrl = 'https://jagoanacademy.com/course/your-course-id'
    try {
      await navigator.clipboard.writeText(courseUrl)
      await Swal.fire({
        icon: 'success',
        title: 'Link copied!',
        showConfirmButton: false,
        timer: 1500,
        customClass: { popup: 'rounded-md' },
        position: 'center',
      })
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Failed to copy link',
        text: err.message,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await Swal.fire({
      icon: 'success',
      title: 'Promotion campaign created!',
      showConfirmButton: false,
      timer: 1500,
      customClass: { popup: 'rounded-md' },
      position: 'center',
    })
  }

  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className="flex-1 flex flex-col ml-0 md:ml-64">
        <DashboardHeader />
        <main className="flex-1 p-3 sm:p-6 md:p-8 pb-6 sm:pb-8 md:pb-10">
          <div className="max-w-5xl mx-auto">
            {/* Header Section */}
            <div className="mb-4 sm:mb-6">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                Course Promotions
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Create promotional campaigns to boost your course enrollments
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Promotion Type */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-md flex items-center justify-center">
                    <FaTag className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Promotion Type
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Choose how you want to promote your course
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <label className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="promotionType"
                      value="social"
                      checked={promotionType === 'social'}
                      onChange={(e) => setPromotionType(e.target.value)}
                      className="sr-only"
                    />
                    <div
                      className={`p-4 sm:p-6 rounded-md border-2 transition-all duration-200 ${
                        promotionType === 'social'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FaShare
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${promotionType === 'social' ? 'text-purple-600' : 'text-gray-600'}`}
                        />
                        <div>
                          <div
                            className={`font-semibold text-sm sm:text-base ${promotionType === 'social' ? 'text-purple-900' : 'text-gray-900'}`}
                          >
                            Social Media
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 mt-1">
                            Share on social platforms
                          </div>
                        </div>
                      </div>
                    </div>
                  </label>

                  <label className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="promotionType"
                      value="email"
                      checked={promotionType === 'email'}
                      onChange={(e) => setPromotionType(e.target.value)}
                      className="sr-only"
                    />
                    <div
                      className={`p-4 sm:p-6 rounded-md border-2 transition-all duration-200 ${
                        promotionType === 'email'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FaLink
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${promotionType === 'email' ? 'text-purple-600' : 'text-gray-600'}`}
                        />
                        <div>
                          <div
                            className={`font-semibold text-sm sm:text-base ${promotionType === 'email' ? 'text-purple-900' : 'text-gray-900'}`}
                          >
                            Email Marketing
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 mt-1">
                            Send to your email list
                          </div>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Social Media Platforms */}
              {promotionType === 'social' && (
                <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                    Select Platforms
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
                    {platforms.map((platform) => (
                      <label
                        key={platform.id}
                        className="relative cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPlatforms.includes(platform.id)}
                          onChange={() => handlePlatformToggle(platform.id)}
                          className="sr-only"
                        />
                        <div
                          className={`p-3 sm:p-4 rounded-md border-2 transition-all duration-200 text-center ${
                            selectedPlatforms.includes(platform.id)
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl sm:text-3xl mb-2">
                            {platform.icon}
                          </div>
                          <div
                            className={`text-xs sm:text-sm font-medium ${
                              selectedPlatforms.includes(platform.id)
                                ? 'text-purple-900'
                                : 'text-gray-900'
                            }`}
                          >
                            {platform.name}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Promotion Message */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                  Promotion Message
                </h3>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-colors text-sm sm:text-base"
                  rows={4}
                  placeholder="Write an engaging message to promote your course..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  Include key benefits and a call-to-action to encourage
                  enrollments
                </p>
              </div>

              {/* Course Link */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                  Course Link
                </h3>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      value="https://jagoanacademy.com/course/your-course-id"
                      readOnly
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md bg-gray-50 text-sm sm:text-base"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors text-sm sm:text-base"
                  >
                    <FaCopy className="w-4 h-4 sm:w-5 sm:h-5" />
                    Copy Link
                  </button>
                </div>
              </div>

              {/* Campaign Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white rounded-md shadow-sm p-4 sm:p-6 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-md flex items-center justify-center">
                      <FaUsers className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-gray-900">
                        0
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        Total Views
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-md shadow-sm p-4 sm:p-6 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-md flex items-center justify-center">
                      <FaChartLine className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-gray-900">
                        0
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        Clicks
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-md shadow-sm p-4 sm:p-6 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-md flex items-center justify-center">
                      <FaCalendar className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-gray-900">
                        0
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        Enrollments
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Promotion Tips */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-md p-3 sm:p-4 border border-purple-100 mb-0">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                  💡 Promotion Best Practices
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
                    <p>
                      Share at optimal times when your audience is most active
                    </p>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
                    <p>Use engaging visuals and compelling copy</p>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
                    <p>Include testimonials and social proof</p>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
                    <p>Track performance and adjust your strategy</p>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end mb-4 sm:mb-6">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-md text-base sm:text-lg shadow-lg transition-all duration-200 hover:scale-[1.02] flex items-center gap-2"
                >
                  <FaTag className="w-4 h-4 sm:w-5 sm:h-5" />
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Promotions
