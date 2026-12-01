/**
 * BANK & FINANCIAL MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllBanks: Ambil semua data bank yang tersedia
 * - getAllBankAccounts: Ambil semua data bank account
 * - createBankAccount: Buat bank account baru
 * - updateBankAccount: Update data bank account
 * - deleteBankAccount: Hapus bank account berdasarkan ID
 * - tambah bank baru di admin
 * - update bank di admin
 * - delete bank di admin
 */

// API untuk Bank dan Keuangan
import { API_BASE_URL, getHeaders } from '../config/index'
import axios from 'axios'

// Tambah bank baru (POST /api/banks)
export async function createBank(data) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/banks`,
      data,
      {
        headers: getHeaders(),
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal membuat bank',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil semua data bank (GET /api/banks)
export async function getAllBanks() {
  try {
    const response = await axios.get(`${API_BASE_URL}/banks`, {
      headers: getHeaders(),
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengambil data bank',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil semua data bank account (GET /api/bank-accounts)
export async function getAllBankAccounts() {
  try {
    const response = await axios.get(`${API_BASE_URL}/bank-accounts`, {
      headers: getHeaders(),
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengambil data bank account',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Buat bank account baru (POST /api/bank-accounts)
export async function createBankAccount(data) {
  try {
    // Data yang dikirim sesuai dengan Postman: bank_id, account_number, account_name
    const formData = new FormData()
    formData.append('bank_id', data.bank_id)
    formData.append('account_number', data.account_number)
    formData.append('account_name', data.account_name)

    const response = await axios.post(
      `${API_BASE_URL}/bank-accounts`,
      formData,
      {
        headers: {
          ...getHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal membuat bank account',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update bank account (PUT /api/bank-accounts/{id})
export async function updateBankAccount(accountId, data) {
  try {
    const requestData = {
      bank_id: data.bank_id || '',
      account_number: data.account_number || '',
      account_name: data.account_name || '',
    }

    const response = await axios.put(
      `${API_BASE_URL}/bank-accounts/${accountId}`,
      requestData,
      {
        headers: {
          ...getHeaders(),
          'Content-Type': 'application/json',
        },
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengupdate bank account',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus bank account (DELETE /api/bank-accounts/{id})
export async function deleteBankAccount(accountId) {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/bank-accounts/${accountId}`,
      {
        headers: getHeaders(),
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal menghapus bank account',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update bank (PUT /api/banks/{id})
export async function updateBank(bankId, data) {
  try {
    const requestData = {
      name: data.name || '',
      code: data.code || '',
    }

    const response = await axios.put(
      `${API_BASE_URL}/banks/${bankId}`,
      requestData,
      {
        headers: {
          ...getHeaders(),
          'Content-Type': 'application/json',
        },
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengupdate bank',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus bank (DELETE /api/banks/{id})
export async function deleteBank(bankId) {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/banks/${bankId}`,
      {
        headers: getHeaders(),
      },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response?.status === 422) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal menghapus bank',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}