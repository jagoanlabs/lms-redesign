import React, { Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { ConfirmDialogHost } from './components/ui/ConfirmDialogHost'
import 'react-toastify/dist/ReactToastify.css'
import { ErrorBoundary } from './components/ErrorComponent'

// Auth Components (lazy)
const Register = lazy(() => import('./pages/Auth/Register'))
const Login = lazy(() => import('./pages/Auth/Login'))
const ForgetPass = lazy(() => import('./pages/Auth/ForgetPass'))
const GoogleAuthCallback = lazy(() => import('./pages/Auth/GoogleAuthCallback'))

// Dashboard Components (lazy)
const DashboardAdmin = lazy(() => import('./pages/Dashboard/Dashboard/DashboardAdmin'))
const DashboardMentor = lazy(() => import('./pages/Dashboard/Dashboard/DashboardMentor'))
const DashboardStudent = lazy(() => import('./pages/Dashboard/Dashboard/DashboardStudent'))
const Profile = lazy(() => import('./pages/Dashboard/Page-Profile'))
const Categories = lazy(() => import('./pages/Dashboard/Page-Categories'))
const CoursesDashboard = lazy(() => import('./pages/Dashboard/CourseAdmin/Courses'))
const Mentors = lazy(() => import('./pages/Dashboard/Mentors/Mentors'))
const MentorInsight = lazy(() => import('./pages/Dashboard/Mentors/MentorProfile'))
const Students = lazy(() => import('./pages/Dashboard/Students/Students'))
const StudentProfile = lazy(() => import('./pages/Dashboard/Students/StudentProfile'))
const CourseInsight = lazy(() => import('./pages/Dashboard/CourseAdmin/insights/CourseInsight'))
const UserManagement = lazy(() => import('./pages/Dashboard/Page-UserManagement'))
const Subcategories = lazy(() => import('./pages/Dashboard/Page-Subcategories'))
const Setting = lazy(() => import('./pages/Dashboard/Setting/index'))
const Language = lazy(() => import('./pages/Dashboard/Page-Language'))
const Resources = lazy(() => import('./pages/Dashboard/Page-Resources/Resources'))
const Notifications = lazy(() => import('./pages/Dashboard/Notifications'))

// Course Admin Components (lazy)
const AddCourse = lazy(() => import('./pages/Dashboard/CourseAdmin/AddCourse'))

// Plan Course Components (lazy) - UPDATED PATH
const PlanCourse = lazy(() => import('./pages/Dashboard/PlanCourse/CourseLandingPage'))
const CourseLandingPage = lazy(() => import('./pages/Dashboard/PlanCourse/CourseLandingPage'))
const Pricing = lazy(() => import('./pages/Dashboard/PlanCourse/Pricing'))
const Promotions = lazy(() => import('./pages/Dashboard/PlanCourse/Promotions'))
const Coupons = lazy(() => import('./pages/Dashboard/PlanCourse/Page-Coupon/Coupons'))
const Reviews = lazy(() => import('./pages/Dashboard/PlanCourse/Reviews'))
const CertificateSettings = lazy(() => import('./pages/Dashboard/PlanCourse/CertificateSettings'))
// FIXED: Updated path for Curriculum
const Curriculum = lazy(() => import('./pages/Dashboard/PlanCourse/Curriculum/Curriculum'))
const IntendedLearners = lazy(() => import('./pages/Dashboard/PlanCourse/IntendedLearners'))
const Enrollment = lazy(() => import('./pages/Dashboard/Page-Enrollment'))
const SystemComponents = lazy(() => import('./pages/Dashboard/Page-SystemComponents/SystemComponents'))

// Student Management Components (lazy)
const PageStudentForMentor = lazy(() => import('./pages/Dashboard/PageStudentForMentor'))
const StudentDetail = lazy(() => import('./pages/Dashboard/StudentDetail'))

// Bank Components (lazy)
const BankPage = lazy(() => import('./pages/Dashboard/Page-Bank/Mentor-siswa'))

// Course Student Components (lazy)
const CourseStudent = lazy(() => import('./pages/Dashboard/CourseStudent/Course'))
const StartCourse = lazy(() => import('./pages/Dashboard/CourseStudent/StartCourse'))
const Certificates = lazy(() => import('./pages/Dashboard/CourseStudent/Certificates'))
const CertificateDetail = lazy(() => import('./pages/Dashboard/CourseStudent/CertificateDetail'))
const VerifyCertificate = lazy(() => import('./pages/Certificate/VerifyCertificate'))
const Payment = lazy(() => import('./pages/Dashboard/CourseStudent/Payment'))
const Transaksi = lazy(() => import('./pages/Dashboard/CourseStudent/Transaksi'))
const DetailTransaksi = lazy(() => import('./pages/Dashboard/CourseStudent/DetailTransaksi'))

const Home = lazy(() => import('./pages/Homepage/Home').then(m => ({ default: m.Home })))
const Courses = lazy(() => import('./pages/Homepage/Course/Courses'))
const DetailCourse = lazy(() => import('./pages/Homepage/Course/Detail Course/DetailCourse'))
const MentorProfile = lazy(() => import('./pages/Homepage/Course/Profile/MentorProfile'))
const ViewAllCourse = lazy(() => import('./pages/Homepage/Course/ViewAllCourse/ViewAllCourse'))
const SearchViewAllCourse = lazy(() => import('./pages/Homepage/Course/ViewAllCourse/SearchViewAllCourse'))

//Keranjang
const KeranjangBelanja = lazy(() => import('./pages/Homepage/Course/Keranjang/KeranjangBelanja'))

// Error Pages (lazy)
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage }))) // Halaman 404 untuk route yang tidak ditemukan

// Layout Components
import Navbar from './components/Navbar'
import RouteSeoDefaults from './components/RouteSeoDefaults'
import Footer from './components/Footer'
import SidebarProvider from './components/SidebarProvider'
import ProtectedRoute from './routes/ProtectedRoute'

// Constants
const ROUTES = {
  // Public routes
  HOME: '/',
  COURSES: '/courses',
  COURSE_DETAIL: '/course/:id',
  COURSES_DETAIL: '/courses/:id',
  MENTOR_PROFILE: '/mentor/:mentorId',

  // Auth routes
  LOGIN: '/login',
  REGISTER: '/register',
  FORGET_PASSWORD: '/forget-password',
  GOOGLE_AUTH_CALLBACK: '/auth/google/callback',

  // Dashboard routes
  DASHBOARD: '/dashboard',
  DASHBOARD_MENTOR: '/dashboard-mentor',
  DASHBOARD_STUDENT: '/dashboard-student',
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',

  // Admin routes
  COURSES_DASHBOARD: '/courses-dashboard',
  COURSE_INSIGHT: '/courses-dashboard/:courseId',
  STUDENTS: '/students',
  STUDENT_PROFILE: '/students/:participantId',
  MENTORS: '/mentors',
  MENTOR_INSIGHT: '/mentors/:mentorId',
  ADD_COURSE: '/dashboard/courses/add',
  USER_MANAGEMENT: '/user-management',
  CATEGORIES: '/categories',
  SUBcategories: '/subcategories',
  LANGUAGES: '/languages',
  RESOURCES: '/resources',
  SETTINGS: '/settings',
  ENROLLMENT_DASHBOARD: '/enrollment-dashboard',
  SYSTEM_COMPONENTS: '/system-components',

  // Plan Course routes
  PLAN_COURSE: '/plan-course',
  PLAN_COURSE_CURRICULUM: '/plan-course/curriculum',
  PLAN_COURSE_LANDING_PAGE: '/plan-course/landing-page',
  PLAN_COURSE_PRICING: '/plan-course/pricing',
  PLAN_COURSE_PROMOTIONS: '/plan-course/promotions',
  PLAN_COURSE_COUPONS: '/plan-course/coupons',
  PLAN_COURSE_REVIEWS: '/plan-course/reviews',
  PLAN_COURSE_CERTIFICATE: '/plan-course/certificate',
  PLAN_COURSE_INTENDED_LEARNERS: '/plan-course/intended-learners',

  // Student routes
  STUDENT_COURSES: '/student/course',
  STUDENT_COURSE: '/student/course/:id',
  STUDENT_PAYMENT: '/student/payment/:courseId',
  STUDENT_TRANSAKSI: '/transaksi',
  STUDENT_DETAIL_TRANSAKSI: '/transaksi/:id',
  STUDENT_CERTIFICATES: '/student/certificates',
  STUDENT_CERTIFICATE: '/student/certificates/:id',
  VERIFY_CERTIFICATE: '/sertifikat/verifikasi',
  VERIFY_CERTIFICATE_NUMBER: '/sertifikat/verifikasi/:number',

  // Student Management routes
  STUDENT_MANAGEMENT: '/student-management',
  STUDENT_DETAIL: '/student-management/:id',

  // Bank routes
  BANK: '/bank',
}

// Path yang tidak menampilkan Navbar/Footer
const HIDE_NAV_FOOTER_PATHS = [
  '/dashboard',
  '/dashboard-mentor',
  '/dashboard-student',
  '/profile',
  '/notifications',
  '/categories',
  '/subcategories',
  '/languages',
  '/user-management',
  '/resources',
  '/settings',
  '/system-components',
  '/courses-dashboard',
  '/students',
  '/mentors',
  '/dashboard/courses/add',
  '/plan-course',
  '/plan-course/curriculum',
  '/plan-course/landing-page',
  '/plan-course/pricing',
  '/plan-course/promotions',
  '/plan-course/coupons',
  '/plan-course/reviews',
  '/plan-course/certificate',
  '/plan-course/intended-learners',
  '/student/course', // untuk prefix
  '/student/payment', // untuk prefix
  '/student/certificates', // Sertifikat Saya + detail (prefix)
  '/transaksi', // Halaman Transaksi tidak menampilkan navbar/footer
  '/transaksi/:id', // Halaman Detail Transaksi tidak menampilkan navbar/footer
  '/enrollment-dashboard',
  '/student-management',
  '/student-management/', // untuk prefix
  '/bank', // Halaman Bank tidak menampilkan navbar/footer
  '/auth/google/callback', // Halaman Google Auth Callback tidak menampilkan navbar/footer
  '/404', // Halaman 404 tidak menampilkan navbar/footer
  '/courses/search',
]

// Konfigurasi Toast
const TOAST_CONFIG = {
  position: 'top-right',
  autoClose: 2000,
  hideProgressBar: true,
  newestOnTop: true,
  closeOnClick: true,
  rtl: false,
  pauseOnFocusLoss: true,
  draggable: true,
  pauseOnHover: true,
}

// Komponen Dashboard yang dinamis berdasarkan role
const DashboardComponent = ({ hideNavbarFooter }) => {
  const userRole = localStorage.getItem('role') || 'admin'

  const dashboardComponents = {
    participant: DashboardStudent,
    mentor: DashboardMentor,
    admin: DashboardAdmin,
  }

  const DashboardComponent = dashboardComponents[userRole] || DashboardAdmin

  return <DashboardComponent hideNavbarFooter={hideNavbarFooter} />
}

// Halaman dashboard sudah memasang sidebar sendiri lewat components/DashboardLayout;
// sebelumnya di sini juga dipasang <Sidebar /> sehingga sidebar ter-render dua kali.
const DashboardLayout = ({ children }) => <div className="bg-white">{children}</div>

// Hook untuk mengecek apakah navbar/footer harus disembunyikan
const useHideNavFooter = () => {
  const location = useLocation()
  return HIDE_NAV_FOOTER_PATHS.some(
    (path) =>
      location.pathname === path || location.pathname.startsWith(path + '/'),
  )
}

// Komponen untuk routes yang menggunakan dashboard layout
const DashboardRoute = (props) => {
  const { component: Component, ...rest } = props
  return (
    <DashboardLayout>
      <Component {...rest} />
    </DashboardLayout>
  )
}

// Grup routes berdasarkan kategori
const createRouteGroups = () => ({
  // Public routes
  publicRoutes: [
    { path: ROUTES.HOME, element: <Home /> },
    { path: ROUTES.COURSE_DETAIL, element: <DetailCourse /> },
    { path: ROUTES.COURSES, element: <ViewAllCourse /> },
    { path: '/courses/search', element: <SearchViewAllCourse /> },
    { path: ROUTES.COURSES_DETAIL, element: <DetailCourse /> },
    { path: ROUTES.MENTOR_PROFILE, element: <MentorProfile /> },
    { path: '/keranjang', element: <KeranjangBelanja /> },
    { path: ROUTES.VERIFY_CERTIFICATE, element: <VerifyCertificate /> },
    { path: ROUTES.VERIFY_CERTIFICATE_NUMBER, element: <VerifyCertificate /> },
  ],

  // Auth routes
  authRoutes: [
    { path: ROUTES.REGISTER, element: <Register /> },
    { path: ROUTES.LOGIN, element: <Login /> },
    { path: ROUTES.FORGET_PASSWORD, element: <ForgetPass /> },
    { path: ROUTES.GOOGLE_AUTH_CALLBACK, element: <GoogleAuthCallback /> },
  ],

  // Dashboard routes
  dashboardRoutes: [
    {
      path: ROUTES.DASHBOARD,
      element: (
        <DashboardRoute
          component={DashboardComponent}
          hideNavbarFooter={true}
        />
      ),
    },
    {
      path: ROUTES.DASHBOARD_MENTOR,
      element: (
        <DashboardRoute
          component={DashboardMentor}
          hideNavbarFooter={true}
        />
      ),
    },
    {
      path: ROUTES.DASHBOARD_STUDENT,
      element: (
        <DashboardRoute
          component={DashboardStudent}
          hideNavbarFooter={true}
        />
      ),
    },
    { path: ROUTES.PROFILE, element: <Profile /> },
    { path: ROUTES.NOTIFICATIONS, element: <DashboardRoute component={Notifications} /> },
  ],

  // Admin routes dengan layout
  adminRoutes: [
    { path: ROUTES.COURSES_DASHBOARD, element: <CoursesDashboard /> },
    { path: ROUTES.COURSE_INSIGHT, element: <CourseInsight /> },
    { path: ROUTES.STUDENTS, element: <Students /> },
    { path: ROUTES.STUDENT_PROFILE, element: <StudentProfile /> },
    { path: ROUTES.MENTORS, element: <Mentors /> },
    { path: ROUTES.MENTOR_INSIGHT, element: <MentorInsight /> },
    {
      path: ROUTES.ADD_COURSE,
      element: <AddCourse />,
    },
    {
      path: ROUTES.USER_MANAGEMENT,
      element: <DashboardRoute component={UserManagement} />,
    },
    { path: ROUTES.CATEGORIES, element: <Categories /> },
    {
      path: ROUTES.SUBcategories,
      element: <DashboardRoute component={Subcategories} />,
    },
    { path: ROUTES.LANGUAGES, element: <Language /> },
    { path: ROUTES.RESOURCES, element: <Resources /> },
    { path: ROUTES.SETTINGS, element: <Setting /> },
    { path: ROUTES.ENROLLMENT_DASHBOARD, element: <Enrollment /> },
    { path: ROUTES.SYSTEM_COMPONENTS, element: <SystemComponents /> },
  ],

  // Plan Course routes
  planCourseRoutes: [
    { path: ROUTES.PLAN_COURSE, element: <PlanCourse /> },
    { path: ROUTES.PLAN_COURSE_CURRICULUM, element: <Curriculum /> },
    { path: ROUTES.PLAN_COURSE_LANDING_PAGE, element: <CourseLandingPage /> },
    { path: ROUTES.PLAN_COURSE_PRICING, element: <Pricing /> },
    { path: ROUTES.PLAN_COURSE_PROMOTIONS, element: <Promotions /> },
    { path: ROUTES.PLAN_COURSE_COUPONS, element: <Coupons /> },
    { path: ROUTES.PLAN_COURSE_REVIEWS, element: <Reviews /> },
    { path: ROUTES.PLAN_COURSE_CERTIFICATE, element: <CertificateSettings /> },
    {
      path: ROUTES.PLAN_COURSE_INTENDED_LEARNERS,
      element: <IntendedLearners />,
    },
  ],

  // Student routes
  studentRoutes: [
    { path: ROUTES.STUDENT_COURSES, element: <CourseStudent /> },
    { path: '/student/courses', element: <CourseStudent /> }, // Alias untuk backward compatibility
    { path: ROUTES.STUDENT_COURSE, element: <StartCourse /> },
    { path: ROUTES.STUDENT_PAYMENT, element: <Payment /> },
    { path: ROUTES.STUDENT_TRANSAKSI, element: <Transaksi /> },
    { path: ROUTES.STUDENT_DETAIL_TRANSAKSI, element: <DetailTransaksi /> },
    { path: ROUTES.STUDENT_CERTIFICATES, element: <Certificates /> },
    { path: ROUTES.STUDENT_CERTIFICATE, element: <CertificateDetail /> },
  ],

  // Student Management routes
  studentManagementRoutes: [
    { path: ROUTES.STUDENT_MANAGEMENT, element: <PageStudentForMentor /> },
    { path: ROUTES.STUDENT_DETAIL, element: <StudentDetail /> },
  ],

  // Bank routes
  bankRoutes: [
    { path: ROUTES.BANK, element: <DashboardRoute component={BankPage} /> },
  ],
})

// Komponen utama AppRoutes
const AppRoutes = () => {
  const hide = useHideNavFooter()
  const routeGroups = createRouteGroups()

  // Daftar grup route yang perlu diproteksi (butuh login)
  const protectedGroups = [
    'dashboardRoutes',
    'adminRoutes',
    'planCourseRoutes',
    'studentRoutes',
    'studentManagementRoutes',
    'bankRoutes'
  ]

  // Wrap element dari grup yang diproteksi dengan ProtectedRoute
  protectedGroups.forEach(groupName => {
    if (routeGroups[groupName]) {
      routeGroups[groupName] = routeGroups[groupName].map(route => ({
        ...route,
        element: <ProtectedRoute>{route.element}</ProtectedRoute>
      }))
    }
  })

  // Gabungkan semua routes
  const allRoutes = [
    ...routeGroups.publicRoutes,
    ...routeGroups.authRoutes,
    ...routeGroups.dashboardRoutes,
    ...routeGroups.adminRoutes,
    ...routeGroups.planCourseRoutes,
    ...routeGroups.studentRoutes,
    ...routeGroups.studentManagementRoutes,
    ...routeGroups.bankRoutes,
    // Route untuk halaman 404 - harus di akhir agar tidak mengganggu route lain
    { path: '/404', element: <NotFoundPage /> },
    { path: '*', element: <NotFoundPage /> }, // Catch all untuk route yang tidak ditemukan
  ]

  return (
    <SidebarProvider>
      <ToastContainer {...TOAST_CONFIG} />
      <ConfirmDialogHost />
      <RouteSeoDefaults />
      {!hide && <Navbar />}
      {/* Container utama dengan flexbox untuk memastikan footer di posisi paling bawah */}
      <div className="app-container bg-white flex flex-col min-h-screen">
        {/* Main content yang akan mengisi ruang yang tersedia */}
        <main className="app-main flex-1">
          <ErrorBoundary>
            <Suspense fallback={null}>
              <Routes>
                {allRoutes.map(({ path, element }) => (
                  <Route key={path} path={path} element={element} />
                ))}
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        {/* Footer akan selalu berada di posisi paling bawah */}
        {!hide && <Footer />}
      </div>
    </SidebarProvider>
  )
}

export default AppRoutes