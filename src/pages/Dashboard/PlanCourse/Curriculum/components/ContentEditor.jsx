import React from 'react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { FaPlus, FaPlay, FaRegEdit, FaRegFileAlt, FaBold, FaItalic, FaUnderline, FaListUl, FaListOl, FaQuoteLeft, FaCode, FaLink, FaImage, FaTable, FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify, FaUndo, FaRedo, FaSuperscript, FaSubscript, FaStrikethrough, FaTextHeight, FaPalette } from 'react-icons/fa'
import { getYouTubeEmbedUrl } from '../utils/curriculumHelpers.jsx'

// CSS untuk konsistensi styling antara edit dan view mode - SIMPLE & EFFECTIVE
const quillViewStyles = `
  /* Gunakan styling yang sama dengan ReactQuill default */
  .ql-editor {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    line-height: 1.4;
    color: #374151;
  }
  
  /* Pastikan semua formatting ReactQuill terpreserve */
  .ql-editor p { margin: 0 0 1em 0; }
  .ql-editor ol, .ql-editor ul { padding-left: 1.5em; margin: 0 0 1em 0; }
  .ql-editor li { margin: 0.25em 0; }
  .ql-editor blockquote { border-left: 4px solid #e5e7eb; margin: 0 0 1em 0; padding-left: 1em; color: #6b7280; }
  .ql-editor code { background-color: #f3f4f6; padding: 0.125em 0.25em; border-radius: 0.25em; font-family: "Courier New", monospace; font-size: 0.875em; }
  .ql-editor pre { background-color: #f3f4f6; padding: 1em; border-radius: 0.5em; margin: 0 0 1em 0; overflow-x: auto; }
  .ql-editor pre code { background: none; padding: 0; }
  
  /* Preserve semua formatting tanpa override yang berlebihan */
  .ql-editor strong, .ql-editor b { font-weight: bold; }
  .ql-editor em, .ql-editor i { font-style: italic; }
  .ql-editor u { text-decoration: underline; }
  .ql-editor s, .ql-editor strike { text-decoration: line-through; }
  
  /* Preserve font sizes - ini yang penting untuk text besar */
  .ql-editor .ql-size-small { font-size: 0.75em; }
  .ql-editor .ql-size-large { font-size: 1.5em; }
  .ql-editor .ql-size-huge { font-size: 2.5em; }
  
  /* Preserve colors */
  .ql-editor .ql-color-white { color: #fff; }
  .ql-editor .ql-color-red { color: #e60000; }
  .ql-editor .ql-color-orange { color: #f90; }
  .ql-editor .ql-color-yellow { color: #ff0; }
  .ql-editor .ql-color-green { color: #008a00; }
  .ql-editor .ql-color-blue { color: #06c; }
  .ql-editor .ql-color-purple { color: #93f; }
  
  /* Preserve background colors */
  .ql-editor .ql-bg-black { background-color: #000; }
  .ql-editor .ql-bg-red { background-color: #e60000; }
  .ql-editor .ql-bg-orange { background-color: #f90; }
  .ql-editor .ql-bg-yellow { background-color: #ff0; }
  .ql-editor .ql-bg-green { background-color: #008a00; }
  .ql-editor .ql-bg-blue { background-color: #06c; }
  .ql-editor .ql-bg-purple { background-color: #93f; }
  
  /* Preserve alignment */
  .ql-editor .ql-align-center { text-align: center; }
  .ql-editor .ql-align-justify { text-align: justify; }
  .ql-editor .ql-align-right { text-align: right; }
  
  /* Preserve script formatting */
  .ql-editor .ql-script[value="sub"] { vertical-align: sub; }
  .ql-editor .ql-script[value="super"] { vertical-align: super; }
  
  /* Clean & Professional Toolbar Styling */
  .ql-toolbar {
    border: 1px solid #e5e7eb !important;
    border-bottom: none !important;
    background: white !important;
    padding: 8px 12px !important;
  }
  
  .ql-toolbar .ql-formats {
    margin-right: 12px !important;
  }
  
  .ql-toolbar button {
    width: 24px !important;
    height: 24px !important;
    border-radius: 2px !important;
    margin: 0 1px !important;
    transition: background-color 0.15s ease !important;
  }
  
  .ql-toolbar button:hover {
    background-color: #f3f4f6 !important;
  }
  
  .ql-toolbar button.ql-active {
    background-color: #374151 !important;
    color: white !important;
  }
  
  .ql-toolbar .ql-picker {
    border: 1px solid #d1d5db !important;
    background: white !important;
    border-radius: 2px !important;
  }
  
  .ql-toolbar .ql-picker:hover {
    border-color: #9ca3af !important;
  }
  
  /* Clean placeholder styling */
  .ql-editor.ql-blank::before {
    color: #9ca3af !important;
    font-style: normal !important;
  }
`

const ContentEditor = ({
  item,
  sectionIdx,
  itemIdx,
  contentEdit,
  setContentEdit,
  onSaveContent,
  loadingStates,
}) => {
  const isEditing = contentEdit.sectionIdx === sectionIdx && contentEdit.itemIdx === itemIdx
  const quillRef = React.useRef(null)

  // Inject CSS styles untuk konsistensi
  React.useEffect(() => {
    const styleId = 'quill-view-styles'
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style')
      style.id = styleId
      style.textContent = quillViewStyles
      document.head.appendChild(style)
    }
  }, [])


  // Konfigurasi React Quill yang simple, clean, dan profesional  
  const quillModules = {
    toolbar: [
      // Essential formatting only
      ['bold', 'italic'],
      [{ 'header': [1, 2, false] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link'],
      ['clean']
    ],
    clipboard: {
      matchVisual: false,
    },
    history: {
      delay: 1000,
      maxStack: 50,
      userOnly: true
    }
  }

  const quillFormats = [
    'header',
    'bold', 'italic',
    'list', 'bullet',
    'link',
    'clean'
  ]


  
  // Auto focus untuk text content
  React.useEffect(() => {
    if (isEditing && item.contentType === 'text' && quillRef.current) {
      const quill = quillRef.current.getEditor()
      if (quill) {
        // Focus ke editor dan pindahkan cursor ke akhir
        setTimeout(() => {
          quill.focus()
          const length = quill.getLength()
          quill.setSelection(length, length)
        }, 100)
      }
    }
  }, [isEditing, item.contentType])

  const renderVideoContent = () => {
    const isSaving = loadingStates.savingContent?.sectionIdx === sectionIdx && 
                     loadingStates.savingContent?.itemIdx === itemIdx

    // PERBAIKAN: Hanya tampilkan konten video jika contentType adalah 'video'
    const hasVideoContent = item.contentType === 'video' && item.content_link

    return (
      <div className="mb-4">
        <span className="font-semibold text-xs">Video URL</span>
        {isEditing ? (
          <div className="flex gap-2 mt-1">
            <input
              className="border rounded-md px-3 py-2 w-full"
              type="text"
              placeholder="Masukkan link video (YouTube, Vimeo, dll)"
              value={contentEdit.value}
              onChange={(e) => setContentEdit({ ...contentEdit, value: e.target.value })}
              autoFocus
              disabled={isSaving}
            />
            <button
              className={`px-4 py-1 rounded-md font-semibold transition-all duration-200 ${
                isSaving
                  ? 'bg-gray-400 text-white cursor-not-allowed opacity-75'
                  : 'bg-pink-600 hover:bg-pink-700 text-white shadow-md hover:shadow-lg'
              }`}
              onClick={onSaveContent}
              disabled={isSaving}
              type="button"
            >
              {isSaving ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Menyimpan...</span>
                </div>
              ) : (
                'Simpan'
              )}
            </button>
            <button
              className="text-gray-500 px-3 py-1 disabled:opacity-50"
              onClick={() => setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })}
              disabled={isSaving}
              type="button"
            >
              Batal
            </button>
          </div>
        ) : hasVideoContent ? (
        <>
          <div
            className="text-pink-700 underline cursor-pointer mt-1 mb-1 text-xs"
            onClick={() => window.open(item.content_link, '_blank')}
          >
            {item.content_link}
          </div>
          <button
            className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group mt-1"
            onClick={() => setContentEdit({ sectionIdx, itemIdx, value: item.content_link, file: null })}
            type="button"
          >
            Edit Link Video
          </button>
          {/* YouTube Video Player */}
          {getYouTubeEmbedUrl(item.content_link) && (
            <div className="mt-2">
              <div className="relative w-full max-w-2xl mx-auto aspect-video rounded-md overflow-hidden border shadow-sm">
                <iframe
                  src={getYouTubeEmbedUrl(item.content_link)}
                  title="YouTube Video Player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <div className="mt-2 text-center">
                <a
                  href={item.content_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-600 hover:text-pink-800 text-xs underline"
                >
                  Buka di YouTube
                </a>
              </div>
            </div>
          )}
        </>
      ) : (
        <button
          className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-pink-600 mt-1"
          onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
          type="button"
        >
          <FaPlus className="text-gray-400" /> Tambah Link Video
        </button>
      )}
    </div>
    )
  }

  const renderSlideContent = () => {
    const isSaving = loadingStates.savingContent?.sectionIdx === sectionIdx && 
                     loadingStates.savingContent?.itemIdx === itemIdx
    
    // PERBAIKAN: Hanya tampilkan konten slide jika contentType adalah 'slide' 
    // Dan konten tersebut memang disimpan sebagai slide (bukan video yang dipindah ke slide)
    const hasSlideLink = item.contentType === 'slide' && item.content_link && item.content_link !== ''
    const hasSlideFile = item.contentType === 'slide' && item.content_file && item.content_file !== ''
    
    return (
    <div className="mb-4">
      <span className="font-semibold text-xs">Slide</span>
      {isEditing ? (
        <div className="flex flex-col gap-2 mt-1">
          <input
            className="border rounded-md px-3 py-2 w-full"
            type="text"
            placeholder="Masukkan link slide (Google Slides, PDF viewer, dll)"
            value={contentEdit.value}
            onChange={(e) => setContentEdit({ ...contentEdit, value: e.target.value })}
            disabled={isSaving}
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">atau</span>
            <div className="relative w-full">
              <input
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                type="file"
                accept="application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={(e) => setContentEdit({ ...contentEdit, file: e.target.files[0] })}
                id={`file-upload-${sectionIdx}-${itemIdx}`}
                disabled={isSaving}
              />
              <label
                htmlFor={`file-upload-${sectionIdx}-${itemIdx}`}
                className={`flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-md transition-all duration-200 bg-white ${
                  isSaving 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 cursor-pointer hover:border-pink-400 hover:bg-pink-50'
                }`}
              >
                <FaPlus className="text-gray-400 text-xs" />
                <span className="text-xs font-medium text-gray-500">
                  {contentEdit.file ? contentEdit.file.name : 'Upload File Baru'}
                </span>
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              className={`px-4 py-1 rounded-md font-semibold transition-all duration-200 ${
                isSaving
                  ? 'bg-gray-400 text-white cursor-not-allowed opacity-75'
                  : 'bg-pink-600 hover:bg-pink-700 text-white shadow-md hover:shadow-lg'
              }`}
              onClick={onSaveContent}
              disabled={isSaving}
              type="button"
            >
              {isSaving ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{contentEdit.file ? 'Uploading...' : 'Menyimpan...'}</span>
                </div>
              ) : (
                'Simpan'
              )}
            </button>
            <button
              className="text-gray-500 px-3 py-1 disabled:opacity-50"
              onClick={() => setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })}
              disabled={isSaving}
              type="button"
            >
              Batal
            </button>
          </div>
        </div>
      ) : hasSlideLink ? (
        <>
          <div
            className="text-pink-700 underline cursor-pointer mt-1 mb-1 text-xs"
            onClick={() => window.open(item.content_link, '_blank')}
          >
            {item.content_link}
          </div>
          <button
            className="ml-0 text-xs text-gray-500 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group"
            onClick={() => setContentEdit({ sectionIdx, itemIdx, value: item.content_link || '', file: null })}
            type="button"
          >
            Edit Link Slide
          </button>
        </>
      ) : hasSlideFile ? (
        <>
          <div className="flex items-center gap-2 mb-2">
            <FaRegFileAlt className="text-purple-700 text-lg" />
            <span className="font-semibold text-purple-800 text-xs truncate max-w-[160px] md:max-w-[240px] lg:max-w-[320px]">
              {item.content_file.split('/').pop()}
            </span>
            <button
              className="ml-2 text-xs text-pink-600 underline hover:text-pink-800"
              onClick={() => {
                // PERBAIKAN: Gunakan URL langsung dari backend tanpa getAssetUrl
                const url = item.content_file
                const newWindow = window.open(url, '_blank')
                if (!newWindow) {
                  // Fallback: jika popup diblokir, coba download
                  const link = document.createElement('a')
                  link.href = url
                  link.download = item.content_file.split('/').pop()
                  link.click()
                }
              }}
              type="button"
            >
              Buka di Tab Baru
            </button>
            <button
              className="ml-2 text-xs text-gray-500 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group"
              onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
              type="button"
            >
              Edit Slide
            </button>
          </div>
          

        </>
      ) : (
        <button
          className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-pink-600 mt-1"
          onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
          type="button"
        >
          <FaPlus className="text-gray-400" /> Tambah Link / Upload Slide
        </button>
      )}
    </div>
    )
  }

  const renderTextContent = () => {
    const isSaving = loadingStates.savingContent?.sectionIdx === sectionIdx && 
                     loadingStates.savingContent?.itemIdx === itemIdx

    // PERBAIKAN: Hanya tampilkan konten text jika contentType adalah 'text'
    const hasTextContent = item.contentType === 'text' && item.content_text

    return (
      <div className="mb-4">
        <span className="font-semibold text-xs">Text Content</span>
        {isEditing ? (
          <div className="flex flex-col gap-4 mt-1">
            {/* Clean Text Editor */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700">Text Editor</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {contentEdit.value.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length} kata
                  </div>
                </div>
              </div>
              
              <ReactQuill
                ref={quillRef}
                value={contentEdit.value}
                onChange={(value) => setContentEdit({ ...contentEdit, value })}
                modules={quillModules}
                formats={quillFormats}
                placeholder="Mulai menulis konten Anda di sini..."
                style={{ 
                  height: '300px',
                  border: 'none'
                }}
                theme="snow"
                readOnly={isSaving}
              />
            </div>
            
            {/* Simple Tips Section */}
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <FaPalette className="text-gray-400" />
                <span>Tips: Gunakan <strong>Bold</strong> untuk poin penting, <em>Headers</em> untuk judul, dan <strong>Lists</strong> untuk struktur yang jelas.</span>
              </div>
            </div>
            
            {/* Clean Action Buttons */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {isSaving ? 'Menyimpan...' : 'Tersimpan'}
              </div>
              <div className="flex gap-2">
                <button
                  className="px-4 py-2 text-xs text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
                  onClick={() => setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })}
                  disabled={isSaving}
                  type="button"
                >
                  Batal
                </button>
                <button
                  className={`px-6 py-2 text-xs font-medium rounded-md transition-all duration-200 ${
                    isSaving
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-pink-600 text-white hover:bg-pink-700 shadow-md hover:shadow-lg'
                  }`}
                  onClick={onSaveContent}
                  disabled={isSaving}
                  type="button"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
      ) : hasTextContent ? (
        <>
          <div className="mt-2">
            {/* Clean View Mode */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700">Text Editor</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.content_text.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length} kata
                  </div>
                </div>
              </div>
              
              {/* Content area dengan styling yang sama seperti ReactQuill - PRESERVE FORMATTING */}
              <div 
                className="ql-editor"
                style={{ 
                  minHeight: '300px',
                  padding: '12px 15px',
                  border: 'none',
                  outline: 'none'
                }}
                dangerouslySetInnerHTML={{ __html: item.content_text }}
              />
            </div>
            
            <div className="flex items-center gap-2 mt-2">
              <button
                className="flex items-center gap-2 text-xs text-gray-600 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group"
                onClick={() => setContentEdit({ sectionIdx, itemIdx, value: item.content_text, file: null })}
                type="button"
              >
                <FaRegEdit className="text-gray-400 group-hover:text-pink-600 transition-colors duration-200" /> Edit
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-2">
          <div className="bg-gray-50 rounded-md border border-gray-200 p-4 text-center">
            <div className="text-gray-500 text-xs mb-3">
              Belum ada konten text
            </div>
            <button
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group mx-auto"
              onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
              type="button"
            >
              <FaPlus className="text-gray-400 group-hover:text-pink-600 transition-colors duration-200" /> Tambah Konten
            </button>
          </div>
        </div>
      )}
    </div>
    )
  }

  const renderAudioContent = () => {
    const isSaving = loadingStates.savingContent?.sectionIdx === sectionIdx && 
                     loadingStates.savingContent?.itemIdx === itemIdx

    // PERBAIKAN: Hanya tampilkan konten audio jika contentType adalah 'audio'
    const hasAudioContent = item.contentType === 'audio' && item.content_file

    return (
      <div className="mb-4">
        <span className="font-semibold text-xs">Audio Content</span>
        {isEditing ? (
          <div className="flex flex-col gap-2 mt-1">
            <div className="relative w-full">
              <input
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                type="file"
                accept="audio/*"
                onChange={(e) => setContentEdit({ ...contentEdit, file: e.target.files[0] })}
                id={`audio-upload-${sectionIdx}-${itemIdx}`}
                disabled={isSaving}
              />
              <label
                htmlFor={`audio-upload-${sectionIdx}-${itemIdx}`}
                className={`flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-md transition-all duration-200 bg-white ${
                  isSaving 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 cursor-pointer hover:border-pink-400 hover:bg-pink-50'
                }`}
              >
                <FaPlus className="text-gray-400 text-xs" />
                <span className="text-xs font-medium text-gray-500">
                  {contentEdit.file ? contentEdit.file.name : 'Upload File Audio'}
                </span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                className={`px-4 py-1 rounded-md font-semibold transition-all duration-200 ${
                  isSaving
                    ? 'bg-gray-400 text-white cursor-not-allowed opacity-75'
                    : 'bg-pink-600 hover:bg-pink-700 text-white shadow-md hover:shadow-lg'
                }`}
                onClick={onSaveContent}
                disabled={isSaving}
                type="button"
              >
                {isSaving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Menyimpan...</span>
                  </div>
                ) : (
                  'Simpan'
                )}
              </button>
              <button
                className="text-gray-500 px-3 py-1 disabled:opacity-50"
                onClick={() => setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })}
                disabled={isSaving}
                type="button"
              >
                Batal
              </button>
            </div>
          </div>
      ) : hasAudioContent ? (
        <>
          <div className="mt-2">
            <div className="bg-white rounded-md border p-3">
              <div className="bg-gray-50 rounded-md p-3 border">
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-medium text-xs text-gray-700">Audio File</span>
                </div>
                
                {/* Audio Player */}
                <div className="mb-3">
                  <audio 
                    controls 
                    className="w-full h-10"
                    preload="metadata"
                  >
                    <source 
                      src={item.content_file} 
                      type="audio/mpeg"
                    />
                    <source 
                      src={item.content_file} 
                      type="audio/wav"
                    />
                    <source 
                      src={item.content_file} 
                      type="audio/ogg"
                    />
                    Browser Anda tidak mendukung audio player.
                  </audio>
                </div>
                
                {/* File Info */}
                <div className="flex items-center gap-2">
                  <FaPlay className="text-pink-600 text-xs" />
                  <a
                    href={item.content_file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-pink-600 hover:text-pink-800 text-xs break-all"
                    onClick={() => {
                      // Opening audio URL
                    }}
                  >
                    {item.content_file.split('/').pop()}
                  </a>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group"
                onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
                type="button"
              >
                <FaRegEdit className="text-gray-400 group-hover:text-pink-600 transition-colors duration-200" /> Edit Audio
              </button>
            </div>
          </div>
        </>
      ) : (
        <button
          className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-pink-600 hover:bg-pink-50 px-2 py-1 rounded-md transition-all duration-200 group mt-1"
          onClick={() => setContentEdit({ sectionIdx, itemIdx, value: '', file: null })}
          type="button"
        >
          <FaPlus className="text-gray-400 group-hover:text-pink-600 transition-colors duration-200" /> Upload File Audio
        </button>
      )}
    </div>
    )
  }

  // Render content based on content type
  // PERBAIKAN: Pastikan konten ditampilkan berdasarkan tipe konten yang dipilih
  if (!item.contentType) {
    return (
      <div className="mb-4">
        <div className="text-center py-8">
          <div className="text-gray-500 text-xs mb-2">Pilih tipe konten terlebih dahulu</div>
          <div className="text-xs text-gray-400">Gunakan dropdown di atas untuk memilih jenis konten</div>
        </div>
      </div>
    )
  }

  switch (item.contentType) {
    case 'video':
      return renderVideoContent()
    case 'slide':
      return renderSlideContent()
    case 'text':
      return renderTextContent()
    case 'audio':
      return renderAudioContent()
    default:
      return (
        <div className="mb-4">
          <div className="text-center py-8">
            <div className="text-gray-500 text-xs mb-2">Tipe konten tidak dikenali</div>
            <div className="text-xs text-gray-400">Tipe konten: {item.contentType}</div>
          </div>
        </div>
      )
  }
}

export default ContentEditor