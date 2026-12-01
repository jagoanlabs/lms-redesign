import React, { useState } from 'react'
import { FiMail } from 'react-icons/fi'
import { FaLinkedinIn, FaYoutube, FaInstagram } from 'react-icons/fa'
import getAssetUrl from '../../../../utils/url/getAssetUrl'

// Format social links to remove any trailing slashes
const formatSocialLink = (url) => {
  if (!url) return null;
  return url.endsWith('/') ? url.slice(0, -1) : url;
};

// Normalize email to mailto link (basic validation)
const normalizeEmail = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  let e = raw.trim();
  if (e === '') return null;
  if (/^mailto:/i.test(e)) return e;
  // simple email check
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(e)) return null;
  return `mailto:${e}`;
};

// Normalize and validate URLs (prepend https if missing, then validate)
const normalizeUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  let u = raw.trim();
  if (u === '') return null;
  if (!/^https?:\/\//i.test(u)) {
    u = 'https://' + u;
  }
  u = formatSocialLink(u);
  try {
    // Will throw if invalid
    new URL(u);
    return u;
  } catch {
    return null;
  }
};

const AvatarCard = ({ mentor }) => {
  const [imageLoaded, setImageLoaded] = useState(false)

  // Compute email URL once for rendering (mailto:)
  const emailUrl = normalizeEmail(
    mentor?.email || mentor?.mail || mentor?.contact_email,
  )

  return (
    <>
      {/* Floating Avatar Card Desktop dengan animasi */}
      <div className="hidden lg:block absolute top-10 xl:top-10 2xl:top-10 z-20 w-[340px] lg:w-[360px] animate-fade-in-right" 
           style={{ 
             left: 'calc(50% + 180px)'
           }}>
        <div className="flex flex-col items-center bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-md border border-pink-100/50 w-full hover:shadow-md transition-all duration-300 transform hover:-translate-y-2">
          <div className="relative">
            <div className="relative w-34 h-34 rounded-full border-0 overflow-hidden bg-transparent transition-all duration-300 transform hover:scale-105">
              {mentor?.profile ? (
                <img
                  src={getAssetUrl(mentor.profile)}
                  alt={mentor?.name || 'Mentor'}
                  className="w-full h-full object-cover"
                  onLoad={() => setImageLoaded(true)}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/mentor-placeholder.jpg';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-pink-100 to-pink-300 flex items-center justify-center">
                  <span className="text-3xl xl:text-4xl font-bold text-pink-600">
                    {mentor?.name?.charAt(0) || 'M'}
                  </span>
                </div>
              )}
              {!imageLoaded && (
                <div className="w-full h-full bg-gray-200 animate-pulse"></div>
              )}
            </div>
          </div>

          {/* Social Media Links dengan hover effects */}
          <div className="flex gap-5 mt-5">
            {/* Email icon (mailto) - always visible; disabled if no email */}
            {emailUrl ? (
              <a
                href={emailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 hover:shadow-lg group"
                aria-label="Kirim Email"
                title="Kirim Email"
              >
                <FiMail size={24} className="text-pink-600 group-hover:text-pink-700" />
              </a>
            ) : (
              <div
                className="p-2.5 rounded-xl border border-pink-200 text-pink-400 cursor-not-allowed"
                aria-disabled="true"
                title="Email tidak tersedia"
              >
                <FiMail size={24} />
              </div>
            )}
            {normalizeUrl(mentor?.linkedin) && (
              <a
                href={normalizeUrl(mentor.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 hover:shadow-lg group"
                aria-label="LinkedIn Profile"
                title="LinkedIn"
              >
                <FaLinkedinIn
                  size={24}
                  className="text-pink-600 group-hover:text-pink-700"
                />
              </a>
            )}
            {normalizeUrl(mentor?.instagram) && (
              <a
                href={normalizeUrl(mentor.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 hover:shadow-lg group"
                aria-label="Instagram Profile"
                title="Instagram"
              >
                <FaInstagram
                  size={24}
                  className="text-pink-600 group-hover:text-pink-700"
                />
              </a>
            )}
            {normalizeUrl(mentor?.youtube) && (
              <a
                href={normalizeUrl(mentor.youtube)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 hover:shadow-lg group"
                aria-label="YouTube Channel"
                title="YouTube"
              >
                <FaYoutube
                  size={24}
                  className="text-pink-600 group-hover:text-pink-700"
                />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Floating Avatar Card Mobile/tablet dengan animasi */}
      <div className="block lg:hidden w-full flex justify-center mt-12 sm:mt-14 md:mt-16 px-4 sm:px-6 animate-fade-in-up">
        <div className="flex flex-col items-center bg-white/90 backdrop-blur-sm rounded-3xl p-5 sm:p-6 shadow-xl border border-pink-100/50 w-full max-w-xs sm:max-w-sm md:max-w-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="relative">
            <img
              src={
                mentor?.profile
                  ? getAssetUrl(mentor.profile)
                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor?.name || '-')}&background=fff&color=e11d48&size=160`
              }
              alt={mentor?.name || '-'}
              className={`w-32 h-32 xs:w-36 xs:h-36 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-full object-cover mb-3 sm:mb-4 shadow-lg border-0 transition-all duration-300 ${
                imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                e.target.onerror = null
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor?.name || '-')}&background=fff&color=e11d48&size=160`
              }}
            />
          </div>

          {/* Social Media Links - Responsive to profile photo size */}
          <div className="relative w-full flex items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-5">
            {/* Email icon (mailto) - always visible; disabled if no email */}
            {emailUrl ? (
              <a
                href={emailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border-2 border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 group"
                aria-label="Kirim Email"
                title="Kirim Email"
              >
                <FiMail className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 group-hover:text-pink-700" />
              </a>
            ) : (
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border-2 border-pink-200 text-pink-400 cursor-not-allowed"
                aria-disabled="true"
                title="Email tidak tersedia"
              >
                <FiMail className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            )}
            {normalizeUrl(mentor?.linkedin) && (
              <a
                href={normalizeUrl(mentor.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border-2 border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 group"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FaLinkedinIn className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 group-hover:text-pink-700" />
              </a>
            )}
            {normalizeUrl(mentor?.instagram) && (
              <a
                href={normalizeUrl(mentor.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border-2 border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 group"
                aria-label="Instagram"
                title="Instagram"
              >
                <FaInstagram className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 group-hover:text-pink-700" />
              </a>
            )}
            {normalizeUrl(mentor?.youtube) && (
              <a
                href={normalizeUrl(mentor.youtube)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border-2 border-pink-200 hover:border-pink-400 hover:bg-pink-50 transition-all duration-200 transform hover:scale-110 group"
                aria-label="YouTube Channel"
                title="YouTube"
              >
                <FaYoutube className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 group-hover:text-pink-700" />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default AvatarCard
