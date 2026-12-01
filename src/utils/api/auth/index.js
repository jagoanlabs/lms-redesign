/**
 * AUTHENTICATION API INDEX
 *
 * Fungsi yang tersedia:
 * - User registration dan login
 * - Profile management (mentor & participant)
 * - Password reset dengan OTP
 * - User authentication status
 * - Clear user data from storage
 */

// Authentication APIs
export {
  register,
  login,
  getMe,
  clearUserData,
  updateProfileMentor,
  getProfileMentor,
  updateProfileParticipant,
  requestResetPassword,
  verifyOtp,
  updatePasswordWithOtp,
} from './authApi'
