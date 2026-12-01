import React, { useMemo } from 'react'
import ReactQuill from 'react-quill'

// Import React Quill CSS
import 'react-quill/dist/quill.snow.css'

const DescriptionEditor = ({
  value,
  onChange,
  placeholder = "Masukkan deskripsi untuk sub-chapter ini...",
  disabled = false,
  className = ""
}) => {
  // Quill modules configuration
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link'],
      ['clean']
    ],
  }), [])

  // Quill formats configuration
  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'list', 'bullet', 'indent',
    'align', 'link'
  ]

  return (
    <div className={`description-editor ${className}`}>
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={disabled}
        modules={modules}
        formats={formats}
        style={{
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          border: '1px solid #d1d5db'
        }}
      />
      
      {/* Custom styles for better integration */}
      <style jsx global>{`
        .description-editor .ql-editor {
          min-height: 120px;
          font-size: 14px;
          line-height: 1.5;
          color: #374151;
        }
        
        .description-editor .ql-editor.ql-blank::before {
          color: #9ca3af;
          font-style: normal;
        }
        
        .description-editor .ql-toolbar {
          border-top: 1px solid #d1d5db;
          border-left: 1px solid #d1d5db;
          border-right: 1px solid #d1d5db;
          border-bottom: none;
          border-radius: 0.5rem 0.5rem 0 0;
        }
        
        .description-editor .ql-container {
          border-bottom: 1px solid #d1d5db;
          border-left: 1px solid #d1d5db;
          border-right: 1px solid #d1d5db;
          border-top: none;
          border-radius: 0 0 0.5rem 0.5rem;
        }
        
        .description-editor .ql-editor:focus {
          outline: none;
        }
        
        .description-editor .ql-editor:focus-within {
          box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
          border-color: #ec4899;
        }
        
        .description-editor .ql-toolbar .ql-stroke {
          stroke: #6b7280;
        }
        
        .description-editor .ql-toolbar .ql-fill {
          fill: #6b7280;
        }
        
        .description-editor .ql-toolbar button:hover .ql-stroke {
          stroke: #ec4899;
        }
        
        .description-editor .ql-toolbar button:hover .ql-fill {
          fill: #ec4899;
        }
        
        .description-editor .ql-toolbar button.ql-active .ql-stroke {
          stroke: #ec4899;
        }
        
        .description-editor .ql-toolbar button.ql-active .ql-fill {
          fill: #ec4899;
        }
      `}</style>
    </div>
  )
}

export default DescriptionEditor
