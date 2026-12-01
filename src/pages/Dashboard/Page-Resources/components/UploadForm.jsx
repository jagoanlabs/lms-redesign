import React, { useState } from 'react'
import { FaCloudUploadAlt, FaTimes } from 'react-icons/fa'

const UploadForm = ({ handleUpload, onClose }) => {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedFile) return

    setUploading(true)
    setUploadProgress(0)

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('context', e.target.elements.context.value)
      
      const success = await handleUpload(formData)
      if (success) {
        setUploadProgress(100)
        setTimeout(() => {
          onClose()
          setSelectedFile(null)
          setUploadProgress(0)
          e.target.reset()
        }, 1000)
      }
    } catch {
      // Upload error handling
    } finally {
      setUploading(false)
      clearInterval(progressInterval)
    }
  }

  const closeModal = () => {
    if (!uploading) {
      setSelectedFile(null)
      setUploadProgress(0)
      if (onClose) {
        onClose()
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Upload Area */}
      <div className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-md p-8 text-center transition-all duration-200 ${
            dragActive 
              ? 'border-blue-500 bg-blue-50' 
              : selectedFile 
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="space-y-4">
            <div className="flex justify-center">
              <FaCloudUploadAlt className={`w-16 h-16 ${
                selectedFile ? 'text-green-500' : 'text-blue-500'
              }`} />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                {selectedFile ? selectedFile.name : 'Drag and Drop file here or Choose file'}
              </p>
            </div>
            <input
              type="file"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer"
            >
              Choose file
            </label>
          </div>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Context
          </label>
          <input
            type="text"
            name="context"
            placeholder="e.g., Course HTML CSS"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      {/* Upload Progress */}
      {uploading && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <FaCloudUploadAlt className="w-8 h-8 text-green-500" />
            <div className="flex-1">
              <p className="font-medium text-gray-900">{selectedFile?.name}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setUploading(false)
                setUploadProgress(0)
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Uploading...</span>
              <span className="text-gray-900 font-medium">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-md h-2">
              <div
                className="bg-blue-500 h-2 rounded-md transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-center pt-4 border-t border-gray-100">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={closeModal}
            disabled={uploading}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed disabled:transform-none"
          >
            {uploading ? 'Uploading...' : 'Next'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default UploadForm