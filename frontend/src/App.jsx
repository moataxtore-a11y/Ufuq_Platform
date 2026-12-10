import { lazy, Suspense } from 'react'
import RouteLoading from './components/ui/RouteLoading.jsx'
import { Navigate, Route, Routes } from 'react-router-dom'
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage.jsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppShell from './components/layout/AppShell.jsx'
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))

const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage.jsx'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage.jsx'))
const AdminCoursesPage = lazy(() => import('./pages/admin/AdminCoursesPage.jsx'))
const AdminWalletTopupsPage = lazy(() => import('./pages/admin/AdminWalletTopupsPage.jsx'))
const AdminLandingPage = lazy(() => import('./pages/admin/AdminLandingPage.jsx'))
import AdminLandingLayout from './components/layout/AdminLandingLayout.jsx'
const AdminJoinTeachersApplicationsPage = lazy(() => import('./pages/admin/AdminJoinTeachersApplicationsPage.jsx'))
const AdminJoinTeachersApplicationDetailsPage = lazy(() => import('./pages/admin/AdminJoinTeachersApplicationDetailsPage.jsx'))

const TeacherCoursesPage = lazy(() => import('./pages/teacher/TeacherCoursesPage.jsx'))
const TeacherCourseDetailPage = lazy(() => import('./pages/teacher/TeacherCourseDetailPage.jsx'))
const TeacherAssignmentsPage = lazy(() => import('./pages/teacher/TeacherAssignmentsPage.jsx'))
const TeacherGradesPage = lazy(() => import('./pages/teacher/TeacherGradesPage.jsx'))
const TeacherAssessmentsPage = lazy(() => import('./pages/teacher/TeacherAssessmentsPage.jsx'))
const TeacherManualGradingPage = lazy(() => import('./pages/teacher/TeacherManualGradingPage.jsx'))
const TeacherStudentsPage = lazy(() => import('./pages/teacher/TeacherStudentsPage.jsx'))
const TeacherTeamPage = lazy(() => import('./pages/teacher/TeacherTeamPage.jsx'))
const TeacherLandingPage = lazy(() => import('./pages/teacher/TeacherLandingPage.jsx'))
import TeacherLandingLayout from './components/layout/TeacherLandingLayout.jsx'
const TeacherAccessCodesPage = lazy(() => import('./pages/teacher/TeacherAccessCodesPage.jsx'))

const TeamQueuePage = lazy(() => import('./pages/team/TeamQueuePage.jsx'))
const ApprovalsPage = lazy(() => import('./pages/team/ApprovalsPage.jsx'))
const TeamAssessmentsPage = lazy(() => import('./pages/team/TeamAssessmentsPage.jsx'))
const TeamManualGradingPage = lazy(() => import('./pages/team/TeamManualGradingPage.jsx'))
const TeamStudentsPage = lazy(() => import('./pages/team/TeamStudentsPage.jsx'))
const TeamCoursesPage = lazy(() => import('./pages/team/TeamCoursesPage.jsx'))
const TeamCourseDetailPage = lazy(() => import('./pages/team/TeamCourseDetailPage.jsx'))
const TeamLandingPage = lazy(() => import('./pages/team/TeamLandingPage.jsx'))
import TeamLandingLayout from './components/layout/TeamLandingLayout.jsx'
const TeamAccessCodesPage = lazy(() => import('./pages/team/TeamAccessCodesPage.jsx'))

const AssessmentReportPage = lazy(() => import('./pages/shared/AssessmentReportPage.jsx'))
const AssessmentEditPage = lazy(() => import('./pages/shared/AssessmentEditPage.jsx'))

const StudentCoursesPage = lazy(() => import('./pages/student/StudentCoursesPage.jsx'))
const StudentCourseDetailPage = lazy(() => import('./pages/student/StudentCourseDetailPage.jsx'))
const StudentAssignmentsPage = lazy(() => import('./pages/student/StudentAssignmentsPage.jsx'))
const StudentGradesPage = lazy(() => import('./pages/student/StudentGradesPage.jsx'))
const StudentAssessmentsPage = lazy(() => import('./pages/student/StudentAssessmentsPage.jsx'))
const StudentAssessmentAttemptPage = lazy(() => import('./pages/student/StudentAssessmentAttemptPage.jsx'))
const StudentAssessmentResultPage = lazy(() => import('./pages/student/StudentAssessmentResultPage.jsx'))
const StudentSelectionPage = lazy(() => import('./pages/student/StudentSelectionPage.jsx'))
const StudentLandingPage = lazy(() => import('./pages/student/StudentLandingPage.jsx'))
const StudentTeacherCoursesPage = lazy(() => import('./pages/student/StudentTeacherCoursesPage.jsx'))
const StudentCheckoutPage = lazy(() => import('./pages/student/StudentCheckoutPage.jsx'))
const StudentRedeemCodePage = lazy(() => import('./pages/student/StudentRedeemCodePage.jsx'))
const StudentWalletPage = lazy(() => import('./pages/student/StudentWalletPage.jsx'))
const StudentStatsPage = lazy(() => import('./pages/student/StudentStatsPage.jsx'))
import StudentLandingLayout from './components/layout/StudentLandingLayout.jsx'
import HomePage from './pages/HomePage.jsx'

const PendingApprovalPage = lazy(() => import('./pages/PendingApprovalPage.jsx'))
const AccountRejectedPage = lazy(() => import('./pages/AccountRejectedPage.jsx'))

const TeacherPublicPage = lazy(() => import('./pages/public/TeacherPublicPage.jsx'))
const CoursePreviewPage = lazy(() => import('./pages/public/CoursePreviewPage.jsx'))
const SubjectCoursesPage = lazy(() => import('./pages/public/SubjectCoursesPage.jsx'))
const SearchResultsPage = lazy(() => import('./pages/public/SearchResultsPage.jsx'))
const JoinTeachersPage = lazy(() => import('./pages/JoinTeachersPage.jsx'))
const MotivationalMessageAdminPage = lazy(() => import('./pages/shared/MotivationalMessageAdminPage.jsx'))

export default function App() {
  return (
    <Suspense fallback={<RouteLoading />}><Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/teachers/:teacherId" element={<TeacherPublicPage />} />
      <Route path="/subjects/:subject" element={<SubjectCoursesPage />} />
      <Route path="/courses/:courseId/preview" element={<CoursePreviewPage />} />
      <Route path="/search" element={<SearchResultsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/pending-approval" element={<PendingApprovalPage />} />
      <Route path="/account-rejected" element={<AccountRejectedPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/join-teachers" element={<JoinTeachersPage />} />
      <Route path="/change-password" element={<ChangePasswordPage />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppShell titleKey="profile" />
          </ProtectedRoute>
        }
      >
        <Route index element={<ProfilePage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminLandingLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminLandingPage />} />
        <Route path="overview" element={<AdminOverviewPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="courses" element={<AdminCoursesPage />} />
        <Route path="wallet-topups" element={<AdminWalletTopupsPage />} />
        <Route path="motivational-message" element={<MotivationalMessageAdminPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="applications" element={<AdminJoinTeachersApplicationsPage />} />
        <Route path="applications/:id" element={<AdminJoinTeachersApplicationDetailsPage />} />
        <Route path="assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route
        path="/teacher"
        element={
          <ProtectedRoute roles={["teacher"]}>
            <TeacherLandingLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherLandingPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="motivational-message" element={<MotivationalMessageAdminPage />} />
        <Route path="courses" element={<TeacherCoursesPage />} />
        <Route path="courses/new" element={<Navigate to="/teacher/courses" replace />} />
        <Route path="courses/:courseId" element={<TeacherCourseDetailPage />} />
        <Route path="access-codes" element={<TeacherAccessCodesPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="assignments" element={<TeacherAssignmentsPage />} />
        <Route path="assessments" element={<TeacherAssessmentsPage />} />
        <Route path="assessments/all" element={<TeacherAssessmentsPage />} />
        <Route path="assessments/course/:courseId" element={<TeacherAssessmentsPage />} />
        <Route path="assessments/:assessmentId/edit" element={<AssessmentEditPage />} />
        <Route path="assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        <Route path="assessments/grading" element={<TeacherManualGradingPage />} />
        <Route path="students" element={<TeacherStudentsPage />} />
        <Route path="team" element={<TeacherTeamPage />} />
        <Route path="grades" element={<TeacherGradesPage />} />
      </Route>

      <Route
        path="/team"
        element={
          <ProtectedRoute roles={["team"]}>
            <TeamLandingLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeamLandingPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="motivational-message" element={<MotivationalMessageAdminPage />} />
        <Route path="queue" element={<TeamQueuePage />} />
        <Route path="courses" element={<TeamCoursesPage />} />
        <Route path="courses/:courseId" element={<TeamCourseDetailPage />} />
        <Route path="access-codes" element={<TeamAccessCodesPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="assessments" element={<TeamAssessmentsPage />} />
        <Route path="assessments/all" element={<TeamAssessmentsPage />} />
        <Route path="assessments/course/:courseId" element={<TeamAssessmentsPage />} />
        <Route path="assessments/:assessmentId/edit" element={<AssessmentEditPage />} />
        <Route path="assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        <Route path="assessments/grading" element={<TeamManualGradingPage />} />
        <Route path="students" element={<TeamStudentsPage />} />
      </Route>

      <Route
        path="/student"
        element={
          <ProtectedRoute roles={["student"]}>
            <StudentLandingLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentLandingPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="courses" element={<StudentCoursesPage />} />
        <Route path="select" element={<StudentSelectionPage />} />
        <Route path="courses/:courseId" element={<StudentCourseDetailPage />} />
        <Route path="checkout/:courseId" element={<StudentCheckoutPage />} />
        <Route path="wallet" element={<StudentWalletPage />} />
        <Route path="stats" element={<StudentStatsPage />} />
        <Route path="redeem" element={<StudentRedeemCodePage />} />
        <Route path="teachers/:teacherId" element={<StudentTeacherCoursesPage />} />
        <Route path="assignments" element={<StudentAssignmentsPage />} />
        <Route path="assessments" element={<StudentAssessmentsPage />} />
        <Route path="assessments/:assessmentId/attempt" element={<StudentAssessmentAttemptPage />} />
        <Route path="assessments/attempts/:attemptId/result" element={<StudentAssessmentResultPage />} />
        <Route path="grades" element={<StudentGradesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense>
  )
}
