/**
 * MANAGEMENT API INDEX
 *
 * File ini berfungsi sebagai barrel export untuk semua API management.
 * Semua API management di-export dari sini untuk memudahkan import.
 *
 * API yang tersedia:
 *
 * USER MANAGEMENT:
 * - getAllUsers: Mengambil semua user
 * - updateUser: Update data user
 * - deleteUser: Hapus user
 * - changeUserRole: Ganti role user
 * - updatePassword: Update password user
 *
 * PARTNER MANAGEMENT:
 * - getAllPartners: Mengambil semua partner/mitra
 * - addPartner: Tambah partner baru
 * - deletePartner: Hapus partner
 * - updatePartner: Update data partner
 *
 * FAQ MANAGEMENT:
 * - getAllFAQ: Mengambil semua FAQ
 * - addFAQ: Tambah FAQ baru
 * - deleteFAQ: Hapus FAQ
 * - updateFAQ: Update FAQ
 *
 * COUPON MANAGEMENT:
 * - getCouponsByCourseId: Ambil kupon berdasarkan course
 * - createCoupon: Buat kupon baru
 * - updateCoupon: Update kupon
 * - deleteCoupon: Hapus kupon
 */

// User Management APIs
export {
  getAllUsers,
  getUserDetail,
  createUser,
  updateUser,
  deleteUser,
  changeUserRole,
  updatePassword,
} from './userApi'

// Partner Management APIs
export {
  getAllPartners,
  addPartner,
  deletePartner,
  updatePartner,
} from './partnerApi'

// FAQ Management APIs
export { getAllFAQ, addFAQ, deleteFAQ, updateFAQ } from './faqApi'

// Coupon Management APIs
export {
  getCouponsByCourseId,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from './coupon'
