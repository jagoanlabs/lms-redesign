import React, { useEffect, useState } from 'react'
import { Building2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  addPartner,
  deletePartner,
  getAllPartners,
  updatePartner,
} from '../../../utils/api/management'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'

interface PartnerItem {
  id: number | string
  name: string
  logo?: string
}

const PartnerManagement: React.FC = () => {
  const [partners, setPartners] = useState<PartnerItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [logoVersion, setLogoVersion] = useState(() => Date.now())

  const [modalOpen, setModalOpen] = useState(false)
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(null)
  const [name, setName] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const getLogoUrl = (logoPath?: string) => {
    if (!logoPath) return ''
    const base = logoPath.startsWith('http')
      ? logoPath
      : `${BASE_URL}/storage/${logoPath}`
    const sep = base.includes('?') ? '&' : '?'
    return `${base}${sep}v=${logoVersion}`
  }

  const fetchPartners = () => {
    setLoading(true)
    setError(null)
    getAllPartners()
      .then((data) => {
        setPartners(Array.isArray(data) ? data : [])
        setLogoVersion(Date.now())
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Gagal memuat data partner'
        setError(message)
        toast.error('Gagal memuat data partner!')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPartners()
  }, [])

  const openAddModal = () => {
    setEditingPartner(null)
    setName('')
    setLogoFile(null)
    setFormError(null)
    setModalOpen(true)
  }

  const openEditModal = (partner: PartnerItem) => {
    setEditingPartner(partner)
    setName(partner.name)
    setLogoFile(null)
    setFormError(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingPartner(null)
    setName('')
    setLogoFile(null)
    setFormError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    try {
      const formData = new FormData()
      formData.append('name', name)
      if (logoFile) {
        formData.append('logo', logoFile)
      }

      if (editingPartner) {
        await updatePartner(editingPartner.id, formData)
        toast.success('Partner berhasil diupdate!')
      } else {
        await addPartner(formData)
        toast.success('Partner berhasil ditambahkan!')
      }
      closeModal()
      fetchPartners()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan'
      setFormError(message)
      toast.error(editingPartner ? 'Gagal update partner!' : 'Gagal menambah partner!')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number | string) => {
    const result = await Swal.fire({
      title: 'Hapus Partner?',
      text: 'Data partner yang dihapus tidak dapat dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#587B18',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-xl' },
    })
    if (!result.isConfirmed) return

    try {
      await deletePartner(id)
      fetchPartners()
      toast.success('Partner berhasil dihapus!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus partner')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#4A5A4A]">
          Total <span className="font-semibold text-[#1A1F1A]">{partners.length}</span> mitra terdaftar
        </p>
        <Button type="button" onClick={openAddModal} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Tambah Partner</span>
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[#4A5A4A]">Memuat data partner...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : partners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
          <Building2 className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#1A1F1A]">Belum ada Partner</p>
          <p className="text-xs text-[#4A5A4A] mt-1">
            Klik &quot;Tambah Partner&quot; untuk menambahkan mitra baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="rounded-xl border border-[#DDEADD] bg-white p-4 hover:border-[#587B18]/50 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1A1F1A] truncate">
                  {partner.name}
                </h3>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(partner)}
                    title="Edit Partner"
                    className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(partner.id)}
                    title="Hapus Partner"
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-20 rounded-lg bg-[#F7FAF7] border border-[#DDEADD]/60 flex items-center justify-center p-3">
                {partner.logo ? (
                  <img
                    src={getLogoUrl(partner.logo)}
                    alt={partner.name}
                    className="h-12 sm:h-14 w-auto object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <span className="text-xs text-[#4A5A4A]">Tanpa logo</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {editingPartner ? 'Edit Partner' : 'Tambah Partner'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white hover:text-[#1A1F1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Nama Partner
                </label>
                <Input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama mitra..."
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Logo {editingPartner ? '(Opsional jika tidak diganti)' : ''}
                </label>
                <label className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-4 cursor-pointer hover:border-[#587B18] transition-colors">
                  <Upload className="w-4 h-4 text-[#587B18]" />
                  <span className="text-xs text-[#4A5A4A] text-center truncate max-w-full">
                    {logoFile ? logoFile.name : 'Pilih file gambar (PNG, JPG, SVG)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required={!editingPartner}
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>

                {editingPartner?.logo && !logoFile && (
                  <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-[#DDEADD] bg-[#F7FAF7] p-2.5">
                    <img
                      src={getLogoUrl(editingPartner.logo)}
                      alt={editingPartner.name}
                      className="h-9 w-auto object-contain"
                    />
                    <span className="text-xs text-[#4A5A4A]">Logo saat ini</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={closeModal}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={submitting}>
                  {submitting
                    ? 'Menyimpan...'
                    : editingPartner
                      ? 'Simpan Perubahan'
                      : 'Tambah'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PartnerManagement
