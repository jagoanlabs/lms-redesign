/**
 * CONTENT API INDEX
 *
 * Fungsi yang tersedia:
 * - Category & Subcategory management
 * - Resource & file management
 * - Language support
 * - Notification system
 * - Review management
 */

// Category APIs
export {
  getAllCategories,
  addCategory,
  deleteCategory,
  deleteCategoriesBulk,
  updateCategory,
} from './categoryApi'

// SubCategory APIs
export {
  getAllSubcategories,
  getSubcategoriesByCategory,
  addSubcategory,
  updateSubcategory,
  deleteSubcategory,
  deleteSubcategoriesBulk,
} from './subCategoryApi'

// Resource APIs
export {
  getAllResources,
  addResource,
  deleteResource,
  updateResource,
} from './resourceApi'

// Resource Side APIs
export {
  getAllResources as getAllFileResources,
  openFile,
  addFile,
  deleteFile,
  getImageUrl,
} from './ResourceSideApi'

// Language APIs
export { getAllLanguages } from './languageApi'

// Notification APIs
export {
  getAllNotifications,
  markNotificationAsRead,
  deleteNotification,
  clearAllNotifications,
} from './Notification'
