import React, { useState } from 'react'
import { Gift, Pencil, Plus, Power, Trash2, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import PlanCourseLayout from '../../../../components/PlanCourseLayout'
import { Badge } from '../../../../components/ui/badge'
import { Button } from '../../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card'
import { Input } from '../../../../components/ui/input'
import { useCoupons } from './hooks'

interface CouponItem {
  id: string | number
  name: string
  description?: string
  code: string
  type: 'percentage' | 'fixed'
  discount_value: number | string
  start_date?: string
  end_date?: string
  max_usage?: number | string
  used_count?: number
  is_active?: boolean
}

const Coupons: React.FC = () => {
  const location = useLocation()
  const userRole = localStorage.getItem('role') || 'mentor'
  const isMentor = userRole === 'mentor'
  const [showForm, setShowForm] = useState(false)

  const courseId = (() => {
    const stateCourse = (location.state as { course?: { id?: string | number } } | null)?.course
    if (stateCourse?.id) {
      localStorage.setItem('lastCourse', JSON.stringify(stateCourse))
      return stateCourse.id
    }
    try {
      const saved = localStorage.getItem('lastCourse')
      const parsed = saved ? JSON.parse(saved) : null
      if (parsed?.id) return parsed.id
    } catch {
      // ignore
    }
    return new URLSearchParams(window.location.search).get('courseId') || ''
  })()

  const {
    coupons,
    loading,
    courseInfo,
    form,
    isEditing,
    handleFormChange,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    handleSubmit,
    resetForm,
    isCouponActive,
    formatCurrency,
    formatDate,
  } = useCoupons(courseId) as {
    coupons: CouponItem[]
    loading: boolean
    courseInfo: { title?: string } | null
    form: {
      name: string
      description: string
      code: string
      type: 'percentage' | 'fixed'
      discount_value: string | number
      start_date: string
      end_date: string
      max_usage: string | number
    }
    isEditing: boolean
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    handleEdit: (coupon: CouponItem) => void
    handleDelete: (id: string | number) => void
    handleToggleStatus: (coupon: CouponItem) => void
    handleSubmit: (e: React.FormEvent) => Promise<boolean | void>
    resetForm: () => void
    isCouponActive: (coupon: CouponItem) => boolean
    formatCurrency: (val: number | string) => string
    formatDate: (val?: string) => string
  }

  const onSubmitForm = async (e: React.FormEvent) => {
    const res = await handleSubmit(e)
    if (res !== false) {
      setShowForm(false)
    }
  }

  return (
    <PlanCourseLayout title="Kupon">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Manajemen Kupon
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              {courseInfo?.title
                ? `Kelola kode promo untuk kursus "${courseInfo.title}".`
                : 'Buat dan kelola kode diskon untuk kursus Anda.'}
            </p>
          </div>
          {isMentor && (
            <Button
              type="button"
              size="sm"
              className="gap-1.5 self-start sm:self-auto"
              onClick={() => {
                resetForm()
                setShowForm(true)
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kupon</span>
            </Button>
          )}
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Kupon ({coupons.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat kupon...</p>
              </div>
            ) : coupons.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <Gift className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">Belum ada kupon</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 min-w-[180px]">Kupon</th>
                      <th className="py-3 px-4 w-32">Kode</th>
                      <th className="py-3 px-4 w-32">Diskon</th>
                      <th className="py-3 px-4 w-44">Periode</th>
                      <th className="py-3 px-4 w-24">Status</th>
                      {isMentor && <th className="py-3 px-4 w-32 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {coupons.map((c) => {
                      const active = isCouponActive(c)
                      return (
                        <tr key={c.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#1A1F1A]">{c.name}</p>
                            {c.description && (
                              <p className="text-xs text-[#4A5A4A] mt-0.5">{c.description}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="chip" className="font-mono">
                              {c.code}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#1A4602]">
                            {c.type === 'percentage'
                              ? `${c.discount_value}%`
                              : formatCurrency(c.discount_value)}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#4A5A4A]">
                            {formatDate(c.start_date)} – {formatDate(c.end_date)}
                          </td>
                          <td className="py-3.5 px-4">
                            {active ? (
                              <Badge variant="eyebrow">Aktif</Badge>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
                                Nonaktif
                              </span>
                            )}
                          </td>
                          {isMentor && (
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(c)}
                                  title="Toggle Status"
                                  className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                                >
                                  <Power className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleEdit(c)
                                    setShowForm(true)
                                  }}
                                  title="Edit"
                                  className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(c.id)}
                                  title="Hapus"
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          )}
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

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {isEditing ? 'Edit Kupon' : 'Tambah Kupon'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  resetForm()
                }}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitForm} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Nama Kupon</label>
                  <Input
                    name="name"
                    required
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="Hemat 50K"
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Kode Kupon</label>
                  <Input
                    name="code"
                    required
                    value={form.code}
                    onChange={handleFormChange}
                    placeholder="HEMAT50K"
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Deskripsi</label>
                <Input
                  name="description"
                  required
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Keterangan singkat promo"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Tipe</label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleFormChange}
                    className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A]"
                  >
                    <option value="percentage">Persentase (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Nilai Diskon</label>
                  <Input
                    type="number"
                    name="discount_value"
                    required
                    value={form.discount_value}
                    onChange={handleFormChange}
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Maks. Pemakaian</label>
                  <Input
                    type="number"
                    name="max_usage"
                    required
                    value={form.max_usage}
                    onChange={handleFormChange}
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Tanggal Mulai</label>
                  <Input
                    type="date"
                    name="start_date"
                    required
                    value={form.start_date}
                    onChange={handleFormChange}
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1">Tanggal Selesai</label>
                  <Input
                    type="date"
                    name="end_date"
                    required
                    value={form.end_date}
                    onChange={handleFormChange}
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowForm(false)
                    resetForm()
                  }}
                >
                  Batal
                </Button>
                <Button type="submit" size="sm">
                  {isEditing ? 'Simpan Perubahan' : 'Buat Kupon'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PlanCourseLayout>
  )
}

export default Coupons
