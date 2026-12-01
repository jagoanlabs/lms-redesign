import React, { useState, useEffect } from 'react'
import { FaTrash, FaEdit, FaPlus } from 'react-icons/fa'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  getAllFAQ,
  addFAQ,
  deleteFAQ,
  updateFAQ,
} from '../../../utils/api/management'

const FAQManagement = () => {
  // State untuk FAQ
  const [faqs, setFaqs] = useState([])
  const [faqLoading, setFaqLoading] = useState(false)
  const [faqError, setFaqError] = useState(null)

  // State untuk form add FAQ
  const [showAddFaq, setShowAddFaq] = useState(false)
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' })
  const [faqFormLoading, setFaqFormLoading] = useState(false)
  const [faqFormError, setFaqFormError] = useState(null)

  // State untuk form edit FAQ
  const [showEditFaq, setShowEditFaq] = useState(false)
  const [editFaq, setEditFaq] = useState(null)
  const [editFaqForm, setEditFaqForm] = useState({ question: '', answer: '' })
  const [editFaqLoading, setEditFaqLoading] = useState(false)
  const [editFaqError, setEditFaqError] = useState(null)

  // Fetch FAQ
  useEffect(() => {
    fetchFaqs()
  }, [])

  const fetchFaqs = () => {
    setFaqLoading(true)
    setFaqError(null)
    getAllFAQ()
      .then((data) => {
        setFaqs(data)
      })
      .catch((e) => {
        setFaqError(e.message)
        toast.error('Gagal memuat data FAQ!')
      })
      .finally(() => setFaqLoading(false))
  }

  // Add FAQ
  const handleAddFaq = async (e) => {
    e.preventDefault()
    setFaqFormLoading(true)
    setFaqFormError(null)
    try {
      await addFAQ(faqForm)
      setShowAddFaq(false)
      setFaqForm({ question: '', answer: '' })
      fetchFaqs()
      toast.success('FAQ berhasil ditambahkan!')
    } catch (err) {
      setFaqFormError(err.message)
      toast.error('Gagal menambah FAQ!')
    } finally {
      setFaqFormLoading(false)
    }
  }

  // Delete FAQ
  const handleDeleteFaq = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Delete this FAQ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Yes',
      customClass: { popup: 'rounded-md' },
    })
    if (!result.isConfirmed) return
    try {
      await deleteFAQ(id)
      fetchFaqs()
      await Swal.fire({
        icon: 'success',
        title: 'FAQ deleted!',
        showConfirmButton: false,
        timer: 1200,
        customClass: { popup: 'rounded-md' },
        position: 'center',
      })
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Failed to delete FAQ',
        text: err.message,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    }
  }

  // Edit FAQ
  const openEditFaq = (faq) => {
    setEditFaq(faq)
    setEditFaqForm({ question: faq.question, answer: faq.answer })
    setShowEditFaq(true)
  }

  const closeEditFaq = () => {
    setShowEditFaq(false)
    setEditFaq(null)
    setEditFaqForm({ question: '', answer: '' })
    setEditFaqError(null)
  }

  const handleEditFaq = async (e) => {
    e.preventDefault()
    setEditFaqLoading(true)
    setEditFaqError(null)
    try {
      await updateFAQ(editFaq.id, editFaqForm)
      closeEditFaq()
      fetchFaqs()
      toast.success('FAQ berhasil diupdate!')
    } catch (err) {
      setEditFaqError(err.message)
      toast.error('Gagal update FAQ!')
    } finally {
      setEditFaqLoading(false)
    }
  }

  return (
    <div>
      {/* Add FAQ Button - Mobile Responsive */}
      <div className="flex justify-end mb-4 sm:mb-6">
        <button
          onClick={() => setShowAddFaq(true)}
          className="bg-pink-600 text-white px-3 sm:px-4 py-2 rounded-md hover:bg-pink-700 transition-colors duration-200 flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm"
        >
          <FaPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden xs:inline">Tambah FAQ</span>
          <span className="xs:hidden">Tambah</span>
        </button>
      </div>

      {/* Error Message - Mobile Responsive */}
      {faqError && (
        <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 rounded-md p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-4 w-4 sm:h-5 sm:w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-2 sm:ml-3">
              <p className="text-xs sm:text-sm text-red-800">{faqError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State - Mobile Responsive */}
      {faqLoading && (
        <div className="text-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
          <p className="text-sm sm:text-base text-gray-600">Loading FAQs...</p>
        </div>
      )}

      {/* FAQ List - Mobile Responsive */}
      {!faqLoading && faqs.length === 0 && (
        <div className="text-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
            No FAQs found
          </h3>
          <p className="text-sm sm:text-base text-gray-500">
            Start by adding your first FAQ to help users.
          </p>
        </div>
      )}

      {/* FAQ Items - Mobile Responsive */}
      {!faqLoading && faqs.length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="border border-gray-200 rounded-md p-3 sm:p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 text-xs sm:text-sm">{faq.answer}</p>
                </div>
                <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                  <button
                    onClick={() => openEditFaq(faq)}
                    className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    title="Edit FAQ"
                  >
                    <FaEdit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteFaq(faq.id)}
                    className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete FAQ"
                  >
                    <FaTrash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add FAQ Modal - Mobile Responsive */}
      {showAddFaq && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-md shadow-xl max-w-md w-full max-h-[95vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Add New FAQ
                </h3>
                <button
                  onClick={() => setShowAddFaq(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {faqFormError && (
                <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 rounded-md p-2 sm:p-3">
                  <p className="text-xs sm:text-sm text-red-800">{faqFormError}</p>
                </div>
              )}

              <form onSubmit={handleAddFaq} className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Question
                  </label>
                  <textarea
                    value={faqForm.question}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, question: e.target.value })
                    }
                    className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                    rows="3"
                    placeholder="Enter the question..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Answer
                  </label>
                  <textarea
                    value={faqForm.answer}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, answer: e.target.value })
                    }
                    className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                    rows="5"
                    placeholder="Enter the answer..."
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowAddFaq(false)}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={faqFormLoading}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 text-sm"
                  >
                    {faqFormLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Meyimpan...</span>
                      </>
                    ) : (
                      <span>Tambah FAQ</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit FAQ Modal - Mobile Responsive */}
      {showEditFaq && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-md shadow-xl max-w-md w-full max-h-[95vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Edit FAQ
                </h3>
                <button
                  onClick={closeEditFaq}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {editFaqError && (
                <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 rounded-md p-2 sm:p-3">
                  <p className="text-xs sm:text-sm text-red-800">{editFaqError}</p>
                </div>
              )}

              <form onSubmit={handleEditFaq} className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Question
                  </label>
                  <textarea
                    value={editFaqForm.question}
                    onChange={(e) =>
                      setEditFaqForm({
                        ...editFaqForm,
                        question: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                    rows="3"
                    placeholder="Enter the question..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Answer
                  </label>
                  <textarea
                    value={editFaqForm.answer}
                    onChange={(e) =>
                      setEditFaqForm({ ...editFaqForm, answer: e.target.value })
                    }
                    className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                    rows="5"
                    placeholder="Enter the answer..."
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeEditFaq}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editFaqLoading}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 text-sm"
                  >
                    {editFaqLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Update FAQ</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FAQManagement
