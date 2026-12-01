// File: src/utils/authHelper.js

/**
 * Authentication Helper Utilities
 * Centralized authentication management for Google OAuth and regular login
 */

// Role constants
export const USER_ROLES = {
  ADMIN: "admin",
  MENTOR: "mentor",
  PARTICIPANT: "participant",
};

// Dashboard routes berdasarkan role
export const DASHBOARD_ROUTES = {
  [USER_ROLES.ADMIN]: "/dashboard",
  [USER_ROLES.MENTOR]: "/dashboard-mentor",
  [USER_ROLES.PARTICIPANT]: "/dashboard-student",
  default: "/dashboard",
};

// Storage keys
export const STORAGE_KEYS = {
  TOKEN: "token",
  ROLE: "role",
  NAME: "name",
  EMAIL: "email",
  MENTOR_ID: "mentor_id",
  REMEMBER_ME: "rememberMeChecked",
  GOOGLE_AUTH_URL: "googleAuthUrl",
};

/**
 * Save authentication data to storage
 * @param {Object} data - User data to save
 * @param {string} data.token - JWT token
 * @param {string} data.role - User role
 * @param {string} data.name - User name
 * @param {string} data.email - User email
 * @param {string} data.mentorId - Mentor ID (if applicable)
 * @param {boolean} rememberMe - Whether to persist in localStorage
 */
export const saveAuthData = (data, rememberMe = true) => {
  const { token, role, name, email, mentorId } = data;

  if (!token) {
    return false;
  }

  try {
    // Save token based on remember me preference
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
    }

    // Save other user data to localStorage
    if (role) localStorage.setItem(STORAGE_KEYS.ROLE, normalizeRole(role));
    if (name) localStorage.setItem(STORAGE_KEYS.NAME, name);
    if (email) localStorage.setItem(STORAGE_KEYS.EMAIL, email);
    if (mentorId) localStorage.setItem(STORAGE_KEYS.MENTOR_ID, mentorId);

    // Save complete user object to localStorage for consistency
    const userData = {
      id: mentorId || null,
      name: name || '',
      email: email || '',
      role: normalizeRole(role) || 'participant',
      token: token
    };
    localStorage.setItem('user', JSON.stringify(userData));

    return true;
  } catch {
    return false;
  }
};

/**
 * Get authentication data from storage
 * @returns {Object} User authentication data
 */
export const getAuthData = () => {
  return {
    token: getToken(),
    role: localStorage.getItem(STORAGE_KEYS.ROLE),
    name: localStorage.getItem(STORAGE_KEYS.NAME),
    email: localStorage.getItem(STORAGE_KEYS.EMAIL),
    mentorId: localStorage.getItem(STORAGE_KEYS.MENTOR_ID),
  };
};

/**
 * Get token from storage (checks both localStorage and sessionStorage)
 * @returns {string|null} JWT token
 */
export const getToken = () => {
  return (
    localStorage.getItem(STORAGE_KEYS.TOKEN) ||
    sessionStorage.getItem(STORAGE_KEYS.TOKEN) ||
    null
  );
};

/**
 * Check if user is authenticated
 * @returns {boolean} Authentication status
 */
export const isAuthenticated = () => {
  return !!getToken();
};

/**
 * Get user role from storage
 * @returns {string|null} User role
 */
export const getUserRole = () => {
  return localStorage.getItem(STORAGE_KEYS.ROLE) || null;
};

/**
 * Normalize role to lowercase and validate
 * @param {string} role - Role to normalize
 * @returns {string} Normalized role
 */
export const normalizeRole = (role) => {
  if (!role) return USER_ROLES.PARTICIPANT;

  const normalizedRole = role.toLowerCase();
  const validRoles = Object.values(USER_ROLES);

  return validRoles.includes(normalizedRole)
    ? normalizedRole
    : USER_ROLES.PARTICIPANT;
};

/**
 * Get dashboard route based on user role
 * @param {string} role - User role
 * @returns {string} Dashboard route path
 */
export const getDashboardRoute = (role) => {
  const normalizedRole = normalizeRole(role);
  return DASHBOARD_ROUTES[normalizedRole] || DASHBOARD_ROUTES.default;
};

/**
 * Clear all authentication data
 */
export const clearAuthData = () => {
  // Clear from both storages
  const keys = Object.values(STORAGE_KEYS);

  keys.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

/**
 * Logout user and clear data
 * @param {Function} navigateCallback - Optional navigation callback
 */
export const logout = (navigateCallback) => {
  clearAuthData();

  if (navigateCallback && typeof navigateCallback === "function") {
    navigateCallback("/login");
  } else {
    window.location.href = "/login";
  }
};

/**
 * Handle Google OAuth callback parameters
 * @param {URLSearchParams} searchParams - URL search parameters
 * @returns {Object} Processed auth data and status
 */
export const processGoogleAuthCallback = (searchParams) => {
  const token = searchParams.get("token");
  const role = searchParams.get("role");
  const name = searchParams.get("name");
  const email = searchParams.get("email");
  const error = searchParams.get("error");
  const errorMessage = searchParams.get("message");

  // Check for errors
  if (error || errorMessage) {
    return {
      success: false,
      error: errorMessage || "Authentication failed",
      data: null,
    };
  }

  // Validate token
  if (!token) {
    return {
      success: false,
      error: "Token not found",
      data: null,
    };
  }

  // Determine final role
  let finalRole = USER_ROLES.PARTICIPANT;

  if (role) {
    finalRole = normalizeRole(role);
  } else if (email) {
    // Fallback: determine role from email
    if (email.includes("admin")) {
      finalRole = USER_ROLES.ADMIN;
    } else if (email.includes("mentor")) {
      finalRole = USER_ROLES.MENTOR;
    }
  }

  return {
    success: true,
    error: null,
    data: {
      token,
      role: finalRole,
      name,
      email,
    },
  };
};

/**
 * Check if user has specific role
 * @param {string|string[]} allowedRoles - Role(s) to check
 * @returns {boolean} Whether user has the role
 */
export const hasRole = (allowedRoles) => {
  const userRole = getUserRole();

  if (!userRole) return false;

  if (Array.isArray(allowedRoles)) {
    return allowedRoles.includes(userRole);
  }

  return userRole === allowedRoles;
};

/**
 * Check if user is admin
 * @returns {boolean} Whether user is admin
 */
export const isAdmin = () => hasRole(USER_ROLES.ADMIN);

/**
 * Check if user is mentor
 * @returns {boolean} Whether user is mentor
 */
export const isMentor = () => hasRole(USER_ROLES.MENTOR);

/**
 * Check if user is participant
 * @returns {boolean} Whether user is participant
 */
export const isParticipant = () => hasRole(USER_ROLES.PARTICIPANT);

/**
 * Get user display name or fallback
 * @returns {string} Display name
 */
export const getUserDisplayName = () => {
  const name = localStorage.getItem(STORAGE_KEYS.NAME);
  const email = localStorage.getItem(STORAGE_KEYS.EMAIL);

  if (name) return name;
  if (email) return email.split("@")[0];
  return "User";
};

/**
 * Build Google Auth URL for backend
 * @param {string} baseUrl - Backend base URL
 * @param {string} redirectUri - Frontend callback URL
 * @returns {string} Complete Google Auth URL
 */
export const buildGoogleAuthUrl = (baseUrl, redirectUri) => {
  const params = new URLSearchParams({
    redirect_uri: redirectUri,
  });

  return `${baseUrl}/auth/google?${params.toString()}`;
};

// Export all utilities
export default {
  USER_ROLES,
  DASHBOARD_ROUTES,
  STORAGE_KEYS,
  saveAuthData,
  getAuthData,
  getToken,
  isAuthenticated,
  getUserRole,
  normalizeRole,
  getDashboardRoute,
  clearAuthData,
  logout,
  processGoogleAuthCallback,
  hasRole,
  isAdmin,
  isMentor,
  isParticipant,
  getUserDisplayName,
  buildGoogleAuthUrl,
};
