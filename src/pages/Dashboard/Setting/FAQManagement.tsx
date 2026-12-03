import React, { useEffect, useState } from 'react'
import { HelpCircle, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import { addFAQ, deleteFAQ, getAllFAQ, updateFAQ } from '../../../utils/api/management'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'

interface FaqItem {
  id: number | string
  question: string
  answer: string
}

const FAQManagement: React.FC = () => {
  const [faqs, setFaqs] = useState<FaqItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null)
  const [form, setForm] = useState({ question: '', answer: '' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fetchFaqs = () => {
    setLoading(true)
    setError(null)
    getAllFAQ()
      .then((data) => setFaqs(Array.isArray(data) ? data : []))
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Gagal memuat data FAQ'
        setError(message)
        toast.error('Gagal memuat data FAQ!')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchFaqs()
  }, [])

  const openAddModal = () => {
    setEditingFaq(null)
    setForm({ question: '', answer: '' })
    setFormError(null)
    setModalOpen(true)
  }

  const openEditModal = (faq: FaqItem) => {
    setEditingFaq(faq)
    setForm({ question: faq.question, answer: faq.answer })
    setFormError(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingFaq(null)
    setForm({ question: '', answer: '' })
    setFormError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    try {
      if (editingFaq) {
        await updateFAQ(editingFaq.id, form)
        toast.success('FAQ berhasil diupdate!')
      } else {
        await addFAQ(form)
        toast.success('FAQ berhasil ditambahkan!')
      }
      closeModal()
      fetchFaqs()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan'
      setFormError(message)
      toast.error(editingFaq ? 'Gagal update FAQ!' : 'Gagal menambah FAQ!')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number | string) => {
    const result = await Swal.fire({
      title: 'Hapus FAQ?',
      text: 'Data FAQ yang dihapus tidak dapat dikembalikan.',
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
      await deleteFAQ(id)
      fetchFaqs()
      toast.success('FAQ berhasil dihapus!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus FAQ')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#4A5A4A]">
          Total <span className="font-semibold text-[#1A1F1A]">{faqs.length}</span> pertanyaan terdaftar
        </p>
        <Button type="button" onClick={openAddModal} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Tambah FAQ</span>
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[#4A5A4A]">Memuat data FAQ...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : faqs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
          <HelpCircle className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#1A1F1A]">Belum ada FAQ</p>
          <p className="text-xs text-[#4A5A4A] mt-1">
            Klik &quot;Tambah FAQ&quot; untuk menambahkan pertanyaan baru.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#DDEADD] bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                <th className="py-3 px-4 w-12">No</th>
                <th className="py-3 px-4 min-w-[200px]">Pertanyaan</th>
                <th className="py-3 px-4 min-w-[260px]">Jawaban</th>
                <th className="py-3 px-4 w-28 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDEADD] text-sm">
              {faqs.map((faq, idx) => (
                <tr key={faq.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                  <td className="py-3.5 px-4 text-[#4A5A4A] align-top">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-medium text-[#1A1F1A] align-top">
                    {faq.question}
                  </td>
                  <td className="py-3.5 px-4 text-[#4A5A4A] align-top leading-relaxed">
                    {faq.answer}
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(faq)}
                        title="Edit FAQ"
                        className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(faq.id)}
                        title="Hapus FAQ"
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {editingFaq ? 'Edit FAQ' : 'Tambah FAQ'}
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
                  Pertanyaan
                </label>
                <Input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))}
                  placeholder="Masukkan pertanyaan..."
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Jawaban
                </label>
                <Textarea
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) => setForm((prev) => ({ ...prev, answer: e.target.value }))}
                  placeholder="Masukkan jawaban..."
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={closeModal}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingFaq ? 'Simpan Perubahan' : 'Tambah'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default FAQManagement
