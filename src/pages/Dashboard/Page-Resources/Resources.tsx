import React, { useEffect, useState } from 'react'
import {
  Eye,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { getImageUrl } from '../../../utils/api/content/ResourceSideApi'
import { useImagePreview, useResourceActions, useResourceData } from './hooks'
import { filterResources, formatDate, getResourceTypes } from './utils/index'

interface ResourceItem {
  id: string | number
  name: string
  type?: string
  file_type?: string
  description?: string
  downloadUrl?: string
  createdAt?: string
}

interface PreviewImage {
  url: string
  name: string
}

const Resources: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('All')
  const [showUploadModal, setShowUploadModal] = useState(false)

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [contextText, setContextText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const { resources, loading, error, fetchResources } = useResourceData() as {
    resources: ResourceItem[]
    loading: boolean
    error: string | null
    fetchResources: () => void
  }

  const {
    handleDelete,
    handleUpload,
    showConfirmModal,
    showNotificationModal,
    modalData,
    notificationData,
    closeConfirmModal,
    closeNotificationModal,
  } = useResourceActions(fetchResources) as {
    handleDelete: (id: string | number, name: string) => void
    handleUpload: (formData: FormData) => Promise<boolean>
    showConfirmModal: boolean
    showNotificationModal: boolean
    modalData: { title?: string; message?: string; fileName?: string; onConfirm?: () => void }
    notificationData: { title?: string; message?: string; type?: string }
    closeConfirmModal: () => void
    closeNotificationModal: () => void
  }

  const { previewImage, setPreviewImage } = useImagePreview() as {
    previewImage: PreviewImage | null
    setPreviewImage: (img: PreviewImage | null) => void
  }

  useEffect(() => {
    if (showNotificationModal && notificationData.message) {
      if (notificationData.type === 'error') {
        toast.error(notificationData.message)
      } else {
        toast.success(notificationData.message)
      }
      closeNotificationModal()
    }
  }, [showNotificationModal, notificationData, closeNotificationModal])

  const filteredResources = filterResources(resources, searchTerm, selectedType) as ResourceItem[]
  const resourceTypes = getResourceTypes(resources) as string[]
  const uniqueTypeCount = new Set(resources.map((r) => r.file_type || r.type).filter(Boolean)).size

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('context', contextText)

      const ok = await handleUpload(formData)
      if (ok) {
        setShowUploadModal(false)
        setSelectedFile(null)
        setContextText('')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <DashboardLayout title="Resource">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Resource Library
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Kelola file dokumen dan gambar pendukung pembelajaran.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setShowUploadModal(true)}
            size="sm"
            className="gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Upload File</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            variant="hero"
            title="Total Resources"
            value={resources.length}
            subtitle="Semua file tersimpan"
            icon={FolderOpen}
          />
          <MetricCard
            title="Hasil Filter"
            value={filteredResources.length}
            subtitle="Ditampilkan saat ini"
            icon={Search}
          />
          <MetricCard
            title="Tipe File"
            value={uniqueTypeCount}
            subtitle="Kategori berkas"
            icon={Layers}
          />
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar File ({filteredResources.length})
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                {resourceTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'Semua Tipe' : type}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama atau deskripsi..."
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat file resource...</p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
                <p className="text-sm text-red-700">{error}</p>
                <Button type="button" variant="outline" size="sm" onClick={fetchResources}>
                  Coba Lagi
                </Button>
              </div>
            ) : filteredResources.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <FolderOpen className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">
                  {searchTerm || selectedType !== 'All'
                    ? 'File tidak ditemukan'
                    : 'Belum ada resource'}
                </p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  Klik &quot;Upload File&quot; untuk menambahkan materi atau aset.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 w-16">Preview</th>
                      <th className="py-3 px-4 min-w-[220px]">Nama File</th>
                      <th className="py-3 px-4 w-32">Tipe</th>
                      <th className="py-3 px-4 w-36">Tanggal</th>
                      <th className="py-3 px-4 w-28 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {filteredResources.map((res) => {
                      const isImage = res.type === 'gambar'
                      const imageUrl = isImage ? getImageUrl(res.downloadUrl, res.id) : ''
                      return (
                        <tr key={res.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                          <td className="py-3 px-4">
                            {isImage && imageUrl ? (
                              <button
                                type="button"
                                onClick={() => setPreviewImage({ url: imageUrl, name: res.name })}
                                className="w-12 h-10 rounded-lg border border-[#DDEADD] overflow-hidden bg-[#F7FAF7] block cursor-pointer"
                              >
                                <img
                                  src={imageUrl}
                                  alt={res.name}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ) : (
                              <div className="w-12 h-10 rounded-lg border border-[#DDEADD] bg-[#F7FAF7] flex items-center justify-center text-[#587B18]">
                                {isImage ? (
                                  <ImageIcon className="w-4 h-4" />
                                ) : (
                                  <FileText className="w-4 h-4" />
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#1A1F1A] truncate max-w-md">
                              {res.name}
                            </p>
                            {res.description && (
                              <p className="text-xs text-[#4A5A4A] truncate max-w-md mt-0.5">
                                {res.description}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="chip" className="capitalize">
                              {res.type || res.file_type || 'file'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#4A5A4A]">
                            {res.createdAt ? formatDate(res.createdAt) : '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              {isImage && imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewImage({ url: imageUrl, name: res.name })}
                                  title="Preview"
                                  className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(res.id, res.name)}
                                title="Hapus"
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Upload File</h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="p-5 space-y-4">
              <label
                onDragEnter={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  if (e.dataTransfer.files?.[0]) setSelectedFile(e.dataTransfer.files[0])
                }}
                className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 cursor-pointer transition-colors ${
                  dragActive
                    ? 'border-[#587B18] bg-[#F0F7E0]/60'
                    : 'border-[#DDEADD] bg-[#F7FAF7] hover:border-[#587B18]'
                }`}
              >
                <Upload className="w-6 h-6 text-[#587B18]" />
                <span className="text-xs font-medium text-[#1A1F1A] text-center">
                  {selectedFile ? selectedFile.name : 'Klik atau seret file ke sini'}
                </span>
                <input
                  type="file"
                  required
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Konteks / Deskripsi
                </label>
                <Input
                  type="text"
                  name="context"
                  required
                  value={contextText}
                  onChange={(e) => setContextText(e.target.value)}
                  placeholder="Contoh: Modul Bab 1, Cover Materi..."
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowUploadModal(false)}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={uploading || !selectedFile}>
                  {uploading ? 'Mengupload...' : 'Upload'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {modalData.title || 'Konfirmasi Hapus'}
              </h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {modalData.message} {modalData.fileName ? `(${modalData.fileName})` : ''}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeConfirmModal}>
                Batal
              </Button>
              <Button type="button" variant="destructive" size="sm" onClick={modalData.onConfirm}>
                Ya, Hapus
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-xl overflow-hidden max-w-3xl w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#DDEADD]">
              <p className="text-sm font-semibold text-[#1A1F1A] truncate">{previewImage.name}</p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#F7FAF7] flex items-center justify-center max-h-[75vh]">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-[68vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Resources
