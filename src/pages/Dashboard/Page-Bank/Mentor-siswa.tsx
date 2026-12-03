import React, { useState } from 'react'
import { Building2, Copy, CreditCard, Landmark, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { createBank, deleteBank, deleteBankAccount, updateBank } from '../../../utils/api/Bank'
import { useBankData, useBankForm, useBankUpdate } from './hooks'
import { copyAccountNumber, filterBankAccounts, getBankNames } from './utils/bankUtils'

interface BankItem {
  id: string | number
  name: string
  code?: string
}

interface BankAccountItem {
  id: string | number
  bank_id?: string | number
  bank_name: string
  account_number: string
  account_name: string
}

const BankPage: React.FC = () => {
  const userRole = localStorage.getItem('role') || 'participant'
  const isAdmin = userRole === 'admin'

  const [searchTerm, setSearchTerm] = useState('')
  const [filterBank, setFilterBank] = useState('all')
  const [bankSearchTerm, setBankSearchTerm] = useState('')

  // Admin bank modal state
  const [bankModalOpen, setBankModalOpen] = useState(false)
  const [editingBank, setEditingBank] = useState<BankItem | null>(null)
  const [bankForm, setBankForm] = useState({ name: '', code: '' })
  const [bankSubmitting, setBankSubmitting] = useState(false)

  // Delete confirm state
  const [deleteAccountTarget, setDeleteAccountTarget] = useState<BankAccountItem | null>(null)
  const [deleteBankTarget, setDeleteBankTarget] = useState<BankItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { bankAccounts, banks, loading, loadData } = useBankData() as {
    bankAccounts: BankAccountItem[]
    banks: BankItem[]
    loading: boolean
    loadData: () => Promise<void>
  }

  const notify = (message: string, type: string) => {
    const clean = message.replace(/^[✅❌]\s*/, '')
    if (type === 'success') toast.success(clean)
    else toast.error(clean)
  }

  const {
    showAddModal,
    setShowAddModal,
    formData,
    formErrors,
    isSubmitting,
    handleInputChange,
    handleSubmitForm,
    handleCloseModal,
  } = useBankForm(loadData, notify) as {
    showAddModal: boolean
    setShowAddModal: (v: boolean) => void
    formData: { bank_id: string | number; account_number: string; account_name: string }
    formErrors: Record<string, string>
    isSubmitting: boolean
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    handleSubmitForm: (e: React.FormEvent) => void
    handleCloseModal: () => void
  }

  const {
    showUpdateModal,
    formData: updateFormData,
    formErrors: updateFormErrors,
    isSubmitting: isUpdating,
    handleInputChange: handleUpdateInputChange,
    handleSubmitForm: handleUpdateSubmitForm,
    handleCloseModal: handleUpdateCloseModal,
    handleOpenUpdateModal,
  } = useBankUpdate(loadData, notify, banks) as {
    showUpdateModal: boolean
    formData: { bank_id: string | number; account_number: string; account_name: string }
    formErrors: Record<string, string>
    isSubmitting: boolean
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    handleSubmitForm: (e: React.FormEvent) => void
    handleCloseModal: () => void
    handleOpenUpdateModal: (acc: BankAccountItem) => void
  }

  const filteredAccounts = !isAdmin
    ? (filterBankAccounts(bankAccounts, searchTerm, filterBank) as BankAccountItem[])
    : []
  const bankNames = !isAdmin ? (getBankNames(bankAccounts) as string[]) : []
  const filteredMasterBanks = banks.filter((b) =>
    (b.name || '').toLowerCase().includes(bankSearchTerm.toLowerCase()),
  )

  const handleCopy = (accountNumber: string) => {
    copyAccountNumber(accountNumber)
    toast.success(`Nomor rekening ${accountNumber} disalin!`)
  }

  const confirmDeleteAccount = async () => {
    if (!deleteAccountTarget) return
    setDeleting(true)
    try {
      await deleteBankAccount(deleteAccountTarget.id)
      await loadData()
      toast.success(`Akun bank ${deleteAccountTarget.bank_name} berhasil dihapus.`)
      setDeleteAccountTarget(null)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus akun bank')
    } finally {
      setDeleting(false)
    }
  }

  const handleSaveMasterBank = async (e: React.FormEvent) => {
    e.preventDefault()
    setBankSubmitting(true)
    try {
      if (editingBank) {
        await updateBank(editingBank.id, bankForm)
        toast.success('Bank berhasil diperbarui!')
      } else {
        await createBank(bankForm)
        toast.success('Bank berhasil ditambahkan!')
      }
      setBankModalOpen(false)
      setEditingBank(null)
      setBankForm({ name: '', code: '' })
      await loadData()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan data bank')
    } finally {
      setBankSubmitting(false)
    }
  }

  const confirmDeleteBank = async () => {
    if (!deleteBankTarget) return
    setDeleting(true)
    try {
      await deleteBank(deleteBankTarget.id)
      await loadData()
      toast.success(`Bank "${deleteBankTarget.name}" berhasil dihapus.`)
      setDeleteBankTarget(null)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus bank')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout title="Akun Bank">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              {isAdmin ? 'Master Data Bank' : 'Akun Bank Saya'}
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              {isAdmin
                ? 'Kelola daftar bank yang didukung oleh sistem pembayaran.'
                : 'Kelola rekening bank untuk menerima pencairan pembayaran kursus.'}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            className="gap-1.5 self-start sm:self-auto"
            onClick={() => {
              if (isAdmin) {
                setEditingBank(null)
                setBankForm({ name: '', code: '' })
                setBankModalOpen(true)
              } else {
                setShowAddModal(true)
              }
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{isAdmin ? 'Tambah Bank' : 'Tambah Akun Bank'}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            variant="hero"
            title={isAdmin ? 'Total Bank Terdaftar' : 'Rekening Tersimpan'}
            value={isAdmin ? banks.length : bankAccounts.length}
            subtitle={isAdmin ? 'Bank aktif di sistem' : 'Rekening pencairan Anda'}
            icon={Landmark}
          />
          <MetricCard
            title={isAdmin ? 'Ditampilkan' : 'Bank Tersedia'}
            value={isAdmin ? filteredMasterBanks.length : banks.length}
            subtitle={isAdmin ? 'Sesuai pencarian' : 'Pilihan bank yang didukung'}
            icon={Building2}
          />
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              {isAdmin ? 'Daftar Bank' : 'Daftar Rekening'}
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              {!isAdmin && bankNames.length > 0 && (
                <select
                  value={filterBank}
                  onChange={(e) => setFilterBank(e.target.value)}
                  className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
                >
                  <option value="all">Semua Bank</option>
                  {bankNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={isAdmin ? bankSearchTerm : searchTerm}
                  onChange={(e) =>
                    isAdmin ? setBankSearchTerm(e.target.value) : setSearchTerm(e.target.value)
                  }
                  placeholder={isAdmin ? 'Cari nama bank...' : 'Cari rekening atau bank...'}
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat data bank...</p>
              </div>
            ) : isAdmin ? (
              filteredMasterBanks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                  <Landmark className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#1A1F1A]">Belum ada data bank</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                        <th className="py-3 px-4 w-14">No</th>
                        <th className="py-3 px-4">Nama Bank</th>
                        <th className="py-3 px-4 w-32">Kode</th>
                        <th className="py-3 px-4 w-28 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDEADD] text-sm">
                      {filteredMasterBanks.map((bank, idx) => (
                        <tr key={bank.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                          <td className="py-3 px-4 text-[#4A5A4A]">{idx + 1}</td>
                          <td className="py-3 px-4 font-medium text-[#1A1F1A]">{bank.name}</td>
                          <td className="py-3 px-4">
                            <Badge variant="chip">{bank.code || '-'}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBank(bank)
                                  setBankForm({ name: bank.name || '', code: bank.code || '' })
                                  setBankModalOpen(true)
                                }}
                                title="Edit"
                                className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteBankTarget(bank)}
                                title="Hapus"
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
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
              )
            ) : filteredAccounts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <CreditCard className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">Belum ada akun bank</p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  Tambahkan rekening bank untuk menerima pembayaran kursus.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-[#DDEADD] bg-white p-4 hover:border-[#587B18]/50 hover:shadow-sm transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="eyebrow">{acc.bank_name}</Badge>
                        <p className="text-base font-bold text-[#1A1F1A] mt-2 tracking-wide">
                          {acc.account_number}
                        </p>
                        <p className="text-xs text-[#4A5A4A] mt-0.5">a.n. {acc.account_name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.account_number)}
                        title="Salin Nomor Rekening"
                        className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex justify-end gap-1.5 pt-2 border-t border-[#DDEADD]">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenUpdateModal(acc)}
                        className="gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteAccountTarget(acc)}
                        className="gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add / Edit Bank Account Modal (Mentor/Participant) */}
      {(showAddModal || showUpdateModal) && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {showUpdateModal ? 'Edit Akun Bank' : 'Tambah Akun Bank'}
              </h3>
              <button
                type="button"
                onClick={showUpdateModal ? handleUpdateCloseModal : handleCloseModal}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={showUpdateModal ? handleUpdateSubmitForm : handleSubmitForm}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Bank</label>
                <select
                  name="bank_id"
                  required
                  value={(showUpdateModal ? updateFormData.bank_id : formData.bank_id) || ''}
                  onChange={showUpdateModal ? handleUpdateInputChange : handleInputChange}
                  className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
                >
                  <option value="">Pilih bank...</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                {(showUpdateModal ? updateFormErrors.bank_id : formErrors.bank_id) && (
                  <p className="mt-1 text-xs text-red-600">
                    {showUpdateModal ? updateFormErrors.bank_id : formErrors.bank_id}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Nomor Rekening
                </label>
                <Input
                  type="text"
                  name="account_number"
                  required
                  maxLength={16}
                  value={showUpdateModal ? updateFormData.account_number : formData.account_number}
                  onChange={showUpdateModal ? handleUpdateInputChange : handleInputChange}
                  placeholder="Masukkan nomor rekening"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
                {(showUpdateModal
                  ? updateFormErrors.account_number
                  : formErrors.account_number) && (
                  <p className="mt-1 text-xs text-red-600">
                    {showUpdateModal
                      ? updateFormErrors.account_number
                      : formErrors.account_number}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Nama Pemilik Rekening
                </label>
                <Input
                  type="text"
                  name="account_name"
                  required
                  maxLength={50}
                  value={showUpdateModal ? updateFormData.account_name : formData.account_name}
                  onChange={showUpdateModal ? handleUpdateInputChange : handleInputChange}
                  placeholder="Nama sesuai buku tabungan"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
                {(showUpdateModal ? updateFormErrors.account_name : formErrors.account_name) && (
                  <p className="mt-1 text-xs text-red-600">
                    {showUpdateModal ? updateFormErrors.account_name : formErrors.account_name}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={showUpdateModal ? handleUpdateCloseModal : handleCloseModal}
                >
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting || isUpdating}>
                  {isSubmitting || isUpdating ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Add/Edit Master Bank Modal */}
      {bankModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {editingBank ? 'Edit Bank' : 'Tambah Bank'}
              </h3>
              <button
                type="button"
                onClick={() => setBankModalOpen(false)}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMasterBank} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Nama Bank</label>
                <Input
                  type="text"
                  required
                  value={bankForm.name}
                  onChange={(e) => setBankForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Bank BCA"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Kode Bank (Opsional)
                </label>
                <Input
                  type="text"
                  value={bankForm.code}
                  onChange={(e) => setBankForm((p) => ({ ...p, code: e.target.value }))}
                  placeholder="Contoh: 014"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setBankModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={bankSubmitting}>
                  {bankSubmitting ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account / Bank Confirm Modal */}
      {(deleteAccountTarget || deleteBankTarget) && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">Konfirmasi Hapus</h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {deleteAccountTarget
                  ? `Hapus rekening ${deleteAccountTarget.bank_name} (${deleteAccountTarget.account_number})?`
                  : `Hapus bank "${deleteBankTarget?.name || ''}"?`}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setDeleteAccountTarget(null)
                  setDeleteBankTarget(null)
                }}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deleting}
                onClick={deleteAccountTarget ? confirmDeleteAccount : confirmDeleteBank}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default BankPage
