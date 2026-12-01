/**
 * COURSES API INDEX
 *
 * Fungsi yang tersedia:
 * - Chapter & Sub-chapter management
 * - Course CRUD operations
 * - Enrollment & payment processing
 * - Course requirements & objectives
 * - Course progress tracking
 * - Course content & reviews
 */

// Course APIs
export {
  getAllCourses,
  getAllCoursesMentor,
  addCourse,
  updateCourse,
  deleteCourse,
  setCoursePublished,
  bulkPublishCourses,
  bulkUnpublishCourses,
  deleteCoursesBulk,
  getCourseById,
} from './courseApi'

// Chapter APIs
export {
  getAllChapters,
  addChapter,
  updateChapter,
  deleteChapter,
  updateChapterOrder,
  updateSubChapterOrder,
  getChaptersByCourseId,
  deleteSubChapter,
  addSubChapter,
  updateSubChapter,
} from './chapterApi'

// Enrollment APIs
export {
  createEnrollment,
  getAllEnrollments,
  deleteEnrollment,
  getAllPayments,
  verifyPayment,
} from './enrollmentApi'

// Course Progress APIs
export {
  getCourseByEnrollment,
  getCourseContent,
  getCourseReviews,
  completeSubChapter,
  getCourseProgress,
  getSubChapterContent,
  submitCourseReview,
} from './StartCourseApi'

// Course Enrollment APIs
export { getCourseEnroll } from './CourseEnroll'

// Course Filter APIs
export { getCoursesByCategory } from './filterByCategoryApi'
export { getCoursesBySubCategory } from './filterBySubCategoryApi'

// Course Recommendation APIs
export { getCourseRecommendations } from './recommendationApi'
