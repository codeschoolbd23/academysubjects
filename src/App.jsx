import WrittenGuideReaderPage from "./shared/medhaserise/WrittenGuideReaderPage";
import StudentWrittenHubPage from "./shared/medhaserise/StudentWrittenHubPage";
import EnglishFirstPaperPage from "./shared/medhaserise/EnglishFirstPaperPage";
import FullPartAExamPage from "./shared/medhaserise/FullPartAExamPage";
import EnglishSecondPaperHubPage from "./shared/grammar/EnglishSecondPaperHubPage";
import EnglishSecondPaperPage from "./shared/grammar/EnglishSecondPaperPage";
import eng2Data from "./shared/grammar/hsc_eng2_grammar.json";
import AdminWrittenHub from "./features/admin/AdminWrittenHub";
import AdmissionModelTestPage from "./pages/student/AdmissionModelTestPage";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import InstalledAppCloseButton from "./components/shared/InstalledAppCloseButton";
import StudentSupportChat from "./features/chat/StudentSupportChat";
import StudentAnswerSheetPage from "./pages/profile/StudentAnswerSheetPage";
import PublicFreeHeader from "./components/shared/PublicFreeHeader";
import PublicDefaultHomePage from "./pages/public/PublicDefaultHomePage";
import JobRouteGuard from "./shared/utils/JobRouteGuard";
import MedhaSirPrefaceHomePage from "./shared/pages/MedhaSirPrefaceHomePage";
import StudentClassCatalogPage from "./sections/student/pages/StudentClassCatalogPage";
import StudentQuizPracticePage from "./sections/student/pages/StudentQuizPracticePage";
import StudentBooksGuidePage from "./sections/student/pages/StudentBooksGuidePage";
import SectionAdmissionPortalPage from "./sections/admission/pages/AdmissionPortalPage";
import JobPortalHomePage from "./sections/job/pages/JobPortalHomePage";
import SectionJobModelTestPage from "./sections/job/pages/JobModelTestPage";
import JobCircularListPage from "./sections/job/pages/JobCircularListPage";
import AdminMultiPermissionPage from "./sections/admin/pages/AdminMultiPermissionPage";
import PortalOverviewPage from "./shared/components/PortalOverviewPage";
import StudentSectionLayout from "./sections/student/layouts/StudentSectionLayout";
import AdmissionSectionLayout from "./sections/admission/layouts/AdmissionSectionLayout";
import JobSectionLayout from "./sections/job/layouts/JobSectionLayout";
import AdminSectionLayout from "./sections/admin/layouts/AdminSectionLayout";
import PermissionGuard from "./components/shared/PermissionGuard";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebase";
import { ADMIN_EMAIL } from "./config";

// ============================================================================
// ১. গ্লোবাল ব্র্যান্ড ও ইউটিলিটি কম্পোনেন্টসমূহ
// ============================================================================
import LanguageSwitcher from "./components/shared/LanguageSwitcher";
import GlobalBrandWrapper from "./components/shared/GlobalBrandWrapper";
import InstallAppBanner from "./components/shared/InstallAppBanner";
import MedhaPulseLoader from "./components/shared/MedhaPulseLoader";
import OfflinePage from "./components/shared/OfflinePage";
import NotFoundPage from "./components/shared/NotFoundPage";
import ExternalLinkInterceptor from "./components/shared/ExternalLinkInterceptor";
import ExternalViewerPage from "./pages/auth/ExternalViewerPage";

// ============================================================================
// ২. অথেনটিকেশন ও অ্যাকাউন্ট পেজসমূহ
// ============================================================================
import LoginPage from "./pages/auth/LoginPage";
import AuthActionPage from "./pages/auth/AuthActionPage";
import AdminStudentApproval from "./pages/admin/AdminApprovalPage";
import AdminReturnSwitch from "./components/shared/AdminReturnSwitch";

// ============================================================================
// ৩. অ্যাডমিন ও প্রোফাইল পেজসমূহ
// ============================================================================
import AdminPage from "./pages/admin/AdminPage";
import AdminSubjectsPage from "./pages/admin/AdminSubjectsPage";
import AdminProfilePage from "./pages/profile/AdminProfilePage";
import StudentProfilePage from "./pages/profile/StudentProfilePage";
import StudentResultsPage from "./pages/profile/StudentResultsPage";

// ============================================================================
// ৪. একাডেমিক কুইজ, রিসোর্স ও অ্যাডমিশন পোর্টাল
// ============================================================================
import QuizPage from "./pages/student/QuizPage";
import SmartHomePage from "./pages/student/SmartHomePage";
import AdmissionPortalPage from "./pages/student/AdmissionPortalPage";
import StudentVideosPage from "./pages/student/StudentVideosPage";
import AcademicBooksPage from "./pages/student/AcademicBooksPage";
import StudentLocalLockerPage from "./pages/student/StudentLocalLockerPage";
import LeaderboardPage from "./pages/student/LeaderboardPage";
import VideoStudioPage from "./pages/admin/VideoStudioPage";
import AdminAnimatedVideosPage from "./pages/admin/AdminAnimatedVideosPage";
import AnimatedLecturesPage from "./pages/student/AnimatedLecturesPage";

// ============================================================================
// ৫. জব পোর্টাল ও মডেল টেস্ট পেজসমূহ
// ============================================================================
import JobLayoutPage from "./pages/job/JobLayoutPage";
import JobCircularDetailsPage from "./pages/job/JobCircularDetailsPage";
import JobCircularsPage from "./pages/job/JobCircularsPage";
import JobLecturesPage from "./pages/job/JobLecturesPage";
import JobPremiumPage from "./pages/job/JobPremiumPage";
import JobModelTestPage from "./pages/job/JobModelTestPage";
import JobExamPage from "./pages/job/JobExamPage";

export default function App() {
  useEffect(() => {
    let iv = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (iv) clearInterval(iv);
      if (u && u.email && u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        const ref = doc(db, "siteConfig", "adminPresence");
        const ping = () =>
          setDoc(
            ref,
            {
              isOnline: true,
              lastSeenMs: Date.now(),
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          ).catch(() => {});
        ping();
        iv = setInterval(ping, 25000);
      }
    });
    return () => {
      if (iv) clearInterval(iv);
      unsubAuth();
    };
  }, []);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <MedhaPulseLoader text="মেধাপালস পোর্টাল লোড হচ্ছে..." />;
  }

  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const AdminGuard = ({ children }) => {
    if (!user) return <Navigate to="/" replace />;
    if (!isAdmin) return <Navigate to="/home" replace />;
    return children;
  };

  const AuthGuard = ({ children }) => {
    if (!user) return <Navigate to="/" replace />;
    return children;
  };

  return (
    <BrowserRouter>
      <InstalledAppCloseButton />
      <LanguageSwitcher />
      <OfflinePage />
      <ExternalLinkInterceptor />

      <GlobalBrandWrapper>
        <PublicFreeHeader />
        <Routes>
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          {/* ১. পাবলিক ও লগইন রাউট */}
          <Route
            path="/"
            element={
              user ? (
                <Navigate to={isAdmin ? "/admin/quizzes" : "/home"} replace />
              ) : (
                <PublicDefaultHomePage />
              )
            }
          />
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to={isAdmin ? "/admin/quizzes" : "/home"} replace />
              ) : (
                <LoginPage />
              )
            }
          />
          <Route path="/auth-action" element={<AuthActionPage />} />
          <Route path="/external" element={<ExternalViewerPage />} />

          {/* ২. শিক্ষার্থী ড্যাশবোর্ড, কুইজ ও ভর্তি পোর্টাল */}
          <Route
            path="/home"
            element={
              <AuthGuard>
                <SmartHomePage />
              </AuthGuard>
            }
          />
          <Route path="/quiz/subject/:subjectId" element={<QuizPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route
            path="/admission"
            element={
              <AuthGuard>
                <AdmissionPortalPage />
              </AuthGuard>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <AuthGuard>
                <LeaderboardPage />
              </AuthGuard>
            }
          />

          {/* ৩. একাডেমিক বই, ভিডিও ক্লাস ও স্টাডি লকার */}
          <Route path="/books" element={<AcademicBooksPage />} />
          <Route path="/videos" element={<StudentVideosPage />} />
          <Route
            path="/animated-lectures"
            element={
              <AuthGuard>
                <AnimatedLecturesPage />
              </AuthGuard>
            }
          />
          <Route path="/locker" element={<StudentLocalLockerPage />} />

          {/* ৪. প্রোফাইল ও ফলাফল রাউটসমূহ (মোডাল পেজসহ) */}
          <Route
            path="/profile"
            element={
              !user ? (
                <Navigate to="/" replace />
              ) : isAdmin ? (
                <Navigate to="/admin/profile" replace />
              ) : (
                <StudentProfilePage />
              )
            }
          />
          <Route
            path="/profile/payment"
            element={
              <AuthGuard>
                <StudentProfilePage />
              </AuthGuard>
            }
          />
          <Route
            path="/results"
            element={
              <AuthGuard>
                <StudentResultsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/results/answer-review"
            element={
              <AuthGuard>
                <StudentResultsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/results/certificate"
            element={
              <AuthGuard>
                <StudentResultsPage />
              </AuthGuard>
            }
          />

          {/* ৫. জব পোর্টাল, নিয়োগ বিজ্ঞপ্তি ও মডেল টেস্ট */}
          <Route
            path="/job"
            element={
              <AuthGuard>
                <JobLayoutPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/lectures"
            element={
              <AuthGuard>
                <JobLecturesPage />
              </AuthGuard>
            }
          />
          <Route path="/job/circulars" element={<JobCircularsPage />} />
          <Route
            path="/job/circulars/:id"
            element={<JobCircularDetailsPage />}
          />
          <Route
            path="/payment"
            element={
              <AuthGuard>
                <JobPremiumPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/circular"
            element={
              <AuthGuard>
                <JobCircularDetailsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/circular/:id"
            element={
              <AuthGuard>
                <JobCircularDetailsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/model-test"
            element={
              <AuthGuard>
                <JobModelTestPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/model-test/:category"
            element={
              <AuthGuard>
                <JobModelTestPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/full-model"
            element={
              <AuthGuard>
                <JobModelTestPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/exam"
            element={
              <AuthGuard>
                <JobExamPage />
              </AuthGuard>
            }
          />

          {/* ৬. অ্যাডমিন ড্যাশবোর্ড ও সব সাব-রাউট */}
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/subjects"
            element={
              <AdminGuard>
                <AdminSubjectsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/circulars"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/results"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/students"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/pdfs"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/videos"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/books"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />

          {/* অ্যাডমিন মোডাল পেজ রাউটসমূহ */}
          <Route
            path="/admin/add-subject"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/add-chapter"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/edit-subject"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/edit-chapter"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/answer-review"
            element={
              <AdminGuard>
                <AdminPage />
              </AdminGuard>
            }
          />

          {/* অ্যাডমিন স্টুডিও, অ্যানিমেটেড ভিডিও, প্রোফাইল ও অনুমোদন */}
          <Route
            path="/admin/video-studio"
            element={
              <AdminGuard>
                <VideoStudioPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/animated-videos"
            element={
              <AdminGuard>
                <AdminAnimatedVideosPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/profile"
            element={
              !user ? (
                <Navigate to="/" replace />
              ) : isAdmin ? (
                <AdminProfilePage />
              ) : (
                <Navigate to="/profile" replace />
              )
            }
          />
          <Route
            path="/admin/approval"
            element={
              <AdminGuard>
                <AdminStudentApproval />
              </AdminGuard>
            }
          />

          {/* ৭. ৪০০/৪০৪ ফলব্যাক */}
          <Route
            path="/lecture-pdfs"
            element={
              <AuthGuard>
                <QuizPage defaultTab="pdf" />
              </AuthGuard>
            }
          />
          <Route path="/portal" element={<PortalOverviewPage />} />
          <Route
            path="/section/student"
            element={
              <AuthGuard>
                <StudentSectionLayout />
              </AuthGuard>
            }
          />
          <Route
            path="/section/admission"
            element={
              <AuthGuard>
                <AdmissionSectionLayout />
              </AuthGuard>
            }
          />
          <Route
            path="/section/job"
            element={
              <AuthGuard>
                <JobSectionLayout />
              </AuthGuard>
            }
          />
          <Route
            path="/section/admin"
            element={
              <AdminGuard>
                <AdminSectionLayout />
              </AdminGuard>
            }
          />
          {/* Semantic Section Routes (Student, Admission, Job, Admin) */}
          <Route path="/preface" element={<MedhaSirPrefaceHomePage />} />
          <Route
            path="/student/classes"
            element={<StudentClassCatalogPage />}
          />
          <Route path="/student/quiz" element={<StudentQuizPracticePage />} />
          <Route path="/student/books" element={<StudentBooksGuidePage />} />
          <Route
            path="/admission/portal"
            element={<SectionAdmissionPortalPage />}
          />
          <Route
            path="/job/portal"
            element={
              <JobRouteGuard>
                <JobPortalHomePage />
              </JobRouteGuard>
            }
          />
          <Route
            path="/job/practice"
            element={
              <JobRouteGuard>
                <SectionJobModelTestPage />
              </JobRouteGuard>
            }
          />
          <Route
            path="/job/circular-list"
            element={
              <JobRouteGuard>
                <JobCircularListPage />
              </JobRouteGuard>
            }
          />
          <Route
            path="/admin/multi-permission"
            element={<AdminMultiPermissionPage />}
          />
          <Route
            path="/results/answer-sheet/:resultId"
            element={
              <AuthGuard>
                <StudentAnswerSheetPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job/:track"
            element={
              <AuthGuard>
                <JobLayoutPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admission/:track"
            element={
              <AuthGuard>
                <AdmissionPortalPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admission/model-test"
            element={
              <AuthGuard>
                <AdmissionModelTestPage />
              </AuthGuard>
            }
          />
          <Route
            path="/english-first-paper"
            element={<EnglishFirstPaperPage />}
          />
          <Route path="/english-reading" element={<FullPartAExamPage />} />
          <Route
            path="/english-second-paper"
            element={<EnglishSecondPaperHubPage />}
          />
          <Route
            path="/english-grammar"
            element={<EnglishSecondPaperPage examData={eng2Data} />}
          />
          <Route path="/admin/medhaseris" element={<AdminWrittenHub />} />
          <Route
            path="/medhaseris-guide"
            element={<WrittenGuideReaderPage />}
          />
          <Route
            path="/written"
            element={<Navigate to="/medhaseris" replace />}
          />
          <Route path="/medhaseris" element={<StudentWrittenHubPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </GlobalBrandWrapper>

      <AdminReturnSwitch />
      <InstallAppBanner />
      <StudentSupportChat />
    </BrowserRouter>
  );
}
