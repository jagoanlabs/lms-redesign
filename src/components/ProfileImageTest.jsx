import React from 'react'
import { resolveProfileImage } from '../utils/profileImageHelper'

const ProfileImageTest = ({ profile }) => {
  const imageUrl = resolveProfileImage(profile)
  
  console.log('🧪 ProfileImageTest - Profile data:', profile)
  console.log('🧪 ProfileImageTest - Resolved URL:', imageUrl)
  
  return (
    <div className="p-4 border rounded">
      <h3 className="font-bold mb-2">Profile Image Test</h3>
      <div className="mb-2">
        <strong>Profile Data:</strong>
        <pre className="text-xs bg-gray-100 p-2 rounded mt-1">
          {JSON.stringify(profile, null, 2)}
        </pre>
      </div>
      <div className="mb-2">
        <strong>Resolved URL:</strong>
        <div className="text-sm text-blue-600 break-all">{imageUrl || 'No URL'}</div>
      </div>
      {imageUrl && (
        <div className="mb-2">
          <strong>Image Preview:</strong>
          <div className="w-20 h-20 border rounded overflow-hidden bg-gray-100 flex items-center justify-center">
            <img 
              src={imageUrl} 
              alt="Test" 
              className="w-full h-full object-cover"
              onLoad={(e) => {
                console.log('✅ Test image loaded successfully')
                console.log('✅ Image dimensions:', e.target.naturalWidth, 'x', e.target.naturalHeight)
                console.log('✅ Image src:', e.target.src)
              }}
              onError={(e) => {
                console.error('❌ Test image failed to load:', e)
                console.error('❌ Failed URL:', imageUrl)
                console.error('❌ Error type:', e.type)
                console.error('❌ Error target:', e.target)
              }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
              Open URL in new tab
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileImageTest
