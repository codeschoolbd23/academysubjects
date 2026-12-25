const ADULT_WATCH_RX =
  /\b(porn|porno|pornography|xxx|xnxx|xvideos|xhamster|redtube|youporn|sex\s*video|nude|nsfw|hentai|adult\s*video|18\+\s*video)\b/i;

function GlobalSafetyWatcher() {
  useEffect(() => {
    let lastLogged = "";
    const reportViolation = async (rawText, sourceType) => {
      const text = String(rawText || "").trim();
      if (!text || text === lastLogged || !ADULT_WATCH_RX.test(text)) return;
      const u = auth.currentUser;
      if (
        !u ||
        String(u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase()
      )
        return;
      lastLogged = text;
      try {
        await addDoc(collection(db, "userActivityLogs"), {
          userId: u.uid,
          userName: u.displayName || "Student",
          email: u.email || "",
          query: `[${sourceType}] ${text.slice(0, 180)}`,
          pageUrl: window.location.pathname,
          createdAt: serverTimestamp(),
        });
        await setDoc(
          doc(db, "users", u.uid),
          {
            flaggedAdult: true,
            lastSearch: text.slice(0, 180),
            flaggedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch {}
    };

    const onInput = (e) => {
      const val = e?.target?.value;
      if (typeof val === "string" && val.length >= 3)
        reportViolation(val, "Search/Input");
    };
    const onClick = (e) => {
      const a = e?.target?.closest?.("a");
      if (a?.href)
        reportViolation(a.href + " " + (a.textContent || ""), "Link Click");
    };
    if (ADULT_WATCH_RX.test(decodeURIComponent(window.location.href))) {
      reportViolation(decodeURIComponent(window.location.href), "URL Visit");
    }
    document.addEventListener("change", onInput, true);
    document.addEventListener("keyup", onInput, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("change", onInput, true);
      document.removeEventListener("keyup", onInput, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
import AdminDatabaseControlPage from "./pages/admin/AdminDatabaseControlPage";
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
// à§§. à¦—à§à¦²à§‹à¦¬à¦¾à¦² à¦¬à§à¦°à§à¦¯à¦¾à¦¨à§à¦¡ à¦“ à¦‡à¦‰à¦Ÿà¦¿à¦²à¦¿à¦Ÿà¦¿ à¦•à¦®à§à¦ªà§‹à¦¨à§‡à¦¨à§à¦Ÿà¦¸à¦®à§‚à¦¹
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
// à§¨. à¦…à¦¥à§‡à¦¨à¦Ÿà¦¿à¦•à§‡à¦¶à¦¨ à¦“ à¦…à§à¦¯à¦¾à¦•à¦¾à¦‰à¦¨à§à¦Ÿ à¦ªà§‡à¦œà¦¸à¦®à§‚à¦¹
// ============================================================================
import LoginPage from "./pages/auth/LoginPage";
import AuthActionPage from "./pages/auth/AuthActionPage";
import AdminStudentApproval from "./pages/admin/AdminApprovalPage";
import AdminReturnSwitch from "./components/shared/AdminReturnSwitch";

// ============================================================================
// à§©. à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦“ à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦ªà§‡à¦œà¦¸à¦®à§‚à¦¹
// ============================================================================
import AdminPage from "./pages/admin/AdminPage";
import AdminSubjectsPage from "./pages/admin/AdminSubjectsPage";
import AdminProfilePage from "./pages/profile/AdminProfilePage";
import StudentProfilePage from "./pages/profile/StudentProfilePage";
import StudentResultsPage from "./pages/profile/StudentResultsPage";

// ============================================================================
// à§ª. à¦à¦•à¦¾à¦¡à§‡à¦®à¦¿à¦• à¦•à§à¦‡à¦œ, à¦°à¦¿à¦¸à§‹à¦°à§à¦¸ à¦“ à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¶à¦¨ à¦ªà§‹à¦°à§à¦Ÿà¦¾à¦²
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
// à§«. à¦œà¦¬ à¦ªà§‹à¦°à§à¦Ÿà¦¾à¦² à¦“ à¦®à¦¡à§‡à¦² à¦Ÿà§‡à¦¸à§à¦Ÿ à¦ªà§‡à¦œà¦¸à¦®à§‚à¦¹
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
    return (
      <MedhaPulseLoader text="à¦®à§‡à¦§à¦¾à¦ªà¦¾à¦²à¦¸ à¦ªà§‹à¦°à§à¦Ÿà¦¾à¦² à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡..." />
    );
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
        <GlobalSafetyWatcher />
        <Routes>
          <Route path="/" element={<PublicDefaultHomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/action" element={<AuthActionPage />} />
          <Route path="/external-viewer" element={<ExternalViewerPage />} />
          <Route
            path="/home"
            element={
              <AuthGuard>
                <SmartHomePage />
              </AuthGuard>
            }
          />
          <Route
            path="/quiz"
            element={
              <AuthGuard>
                <QuizPage />
              </AuthGuard>
            }
          />
          <Route
            path="/quiz/subject/:subjectId"
            element={
              <AuthGuard>
                <QuizPage />
              </AuthGuard>
            }
          />
          <Route
            path="/quiz/:subjectId"
            element={
              <AuthGuard>
                <QuizPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admission"
            element={
              <AuthGuard>
                <AdmissionPortalPage />
              </AuthGuard>
            }
          />
          <Route
            path="/videos"
            element={
              <AuthGuard>
                <StudentVideosPage />
              </AuthGuard>
            }
          />
          <Route
            path="/animated-lectures"
            element={
              <AuthGuard>
                <AnimatedLecturesPage />
              </AuthGuard>
            }
          />
          <Route
            path="/books"
            element={
              <AuthGuard>
                <AcademicBooksPage />
              </AuthGuard>
            }
          />
          <Route
            path="/locker"
            element={
              <AuthGuard>
                <StudentLocalLockerPage />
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
          <Route
            path="/profile"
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
            path="/answer-sheet/:resultId"
            element={
              <AuthGuard>
                <StudentAnswerSheetPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job"
            element={
              <AuthGuard>
                <JobLayoutPage />
              </AuthGuard>
            }
          />
          <Route path="/job-circulars" element={<JobCircularsPage />} />
          <Route
            path="/job-circular/:circularId"
            element={<JobCircularDetailsPage />}
          />
          <Route
            path="/job-lectures"
            element={
              <AuthGuard>
                <JobLecturesPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job-premium"
            element={
              <AuthGuard>
                <JobPremiumPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job-model-test"
            element={
              <AuthGuard>
                <JobModelTestPage />
              </AuthGuard>
            }
          />
          <Route
            path="/job-exam"
            element={
              <AuthGuard>
                <JobExamPage />
              </AuthGuard>
            }
          />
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
            path="/admin/database"
            element={
              <AdminGuard>
                <AdminDatabaseControlPage />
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

          {/* à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦®à§‹à¦¡à¦¾à¦² à¦ªà§‡à¦œ à¦°à¦¾à¦‰à¦Ÿà¦¸à¦®à§‚à¦¹ */}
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

          {/* à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦¸à§à¦Ÿà§à¦¡à¦¿à¦“, à¦…à§à¦¯à¦¾à¦¨à¦¿à¦®à§‡à¦Ÿà§‡à¦¡ à¦­à¦¿à¦¡à¦¿à¦“, à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦“ à¦…à¦¨à§à¦®à§‹à¦¦à¦¨ */}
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

          {/* à§­. à§ªà§¦à§¦/à§ªà§¦à§ª à¦«à¦²à¦¬à§à¦¯à¦¾à¦• */}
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
