import LanguageSwitcher from "./documentation/brand/LanguageSwitcher";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { ADMIN_EMAIL } from "./config";
import LoginPage from "./documentation/account/LoginPage";
import AdminPage from "./documentation/admin/AdminPage";
import AdminProfilePage from "./documentation/profile/AdminProfilePage";
import StudentProfilePage from "./documentation/profile/StudentProfilePage";
import StudentResultsPage from "./documentation/profile/StudentResultsPage";
import AdminStudentApproval from "./documentation/account/AdminApprovalPage";
import StudentVideosPage from "./documentation/youtube/StudentVideosPage";
import AcademicBooksPage from "./documentation/book/AcademicBooksPage";
import StudentLocalLockerPage from "./documentation/LockerPage/StudentLocalLockerPage";
import AdminReturnSwitch from "./documentation/account/AdminReturnSwitch";
import JobLayoutPage from "./documentation/job/JobLayoutPage";
import JobExamPage from "./documentation/job/JobExamPage";
import JobModelTestPage from "./documentation/job/JobModelTestPage";
import LeaderboardPage from "./documentation/leaderboard/LeaderboardPage";
import GlobalBrandWrapper from "./documentation/brand/GlobalBrandWrapper";
import QuizPage from "./documentation/studentQuiz/QuizPage";
import InstallAppBanner from "./documentation/brand/InstallAppBanner";
import MedhaPulseLoader from "./documentation/brand/MedhaPulseLoader";
import NotFoundPage from "./documentation/brand/NotFoundPage";
import OfflinePage from "./documentation/brand/OfflinePage";
import ExternalLinkInterceptor from "./documentation/brand/ExternalLinkInterceptor";
import ExternalViewerPage from "./documentation/brand/ExternalViewerPage";
import JobCircularDetailsPage from "./documentation/job/JobCircularDetailsPage";
import AuthActionPage from "./documentation/account/AuthActionPage";

export default function App() {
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

  return (
    <BrowserRouter>
      <LanguageSwitcher />
      <OfflinePage />
      <ExternalLinkInterceptor />
      <GlobalBrandWrapper>
        <Routes>
          {/* লগইন পেজ */}
          <Route
            path="/"
            element={
              user ? (
                <Navigate to={isAdmin ? "/admin" : "/home"} replace />
              ) : (
                <LoginPage />
              )
            }
          />

          {/* স্টুডেন্ট কুইজ পেজ (/home এবং /quiz উভয় রাউট সাপোর্ট) */}
          <Route
            path="/home"
            element={user ? <QuizPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/quiz"
            element={user ? <QuizPage /> : <Navigate to="/" replace />}
          />

          {/* অ্যাডমিন ড্যাশবোর্ড */}
          <Route
            path="/admin"
            element={
              !user ? (
                <Navigate to="/" replace />
              ) : isAdmin ? (
                <AdminPage />
              ) : (
                <Navigate to="/home" replace />
              )
            }
          />

          {/* অ্যাডমিন প্রোফাইল (শুধুমাত্র অ্যাডমিনের জন্য সুরক্ষিত) */}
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

          {/* স্টুডেন্ট প্রোফাইল */}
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
            path="/results"
            element={
              user ? <StudentResultsPage /> : <Navigate to="/" replace />
            }
          />
          <Route
            path="/admin/approval"
            element={
              isAdmin ? <AdminStudentApproval /> : <Navigate to="/" replace />
            }
          />
          <Route
            path="/videos"
            element={user ? <StudentVideosPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/books"
            element={user ? <AcademicBooksPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/locker"
            element={
              user ? <StudentLocalLockerPage /> : <Navigate to="/" replace />
            }
          />

          {/* জব পোর্টাল ও পূর্ণাঙ্গ মডেল টেস্ট */}
          <Route
            path="/job"
            element={user ? <JobLayoutPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/job/circular"
            element={
              user ? <JobCircularDetailsPage /> : <Navigate to="/" replace />
            }
          />
          <Route
            path="/job/circular/:id"
            element={
              user ? <JobCircularDetailsPage /> : <Navigate to="/" replace />
            }
          />

          <Route
            path="/job/model-test"
            element={user ? <JobModelTestPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/job/model-test/:category"
            element={user ? <JobModelTestPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/job/full-model"
            element={user ? <JobModelTestPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/job/exam"
            element={user ? <JobExamPage /> : <Navigate to="/" replace />}
          />

          <Route
            path="/leaderboard"
            element={user ? <LeaderboardPage /> : <Navigate to="/" replace />}
          />

          {/* অজানা যেকোনো রাউটে গেলে নিরাপদে হোম বা লগইনে ফেরত */}
          <Route
            path="*"
            element={
              <Navigate
                to={user ? (isAdmin ? "/admin" : "/home") : "/"}
                replace
              />
            }
          />
          <Route
            path="*"
            element={
              <NotFoundPage isAdmin={isAdmin} isLoggedIn={Boolean(user)} />
            }
          />
          <Route path="/external" element={<ExternalViewerPage />} />
          <Route path="/auth-action" element={<AuthActionPage />} />
        </Routes>
      </GlobalBrandWrapper>
      <AdminReturnSwitch />
      <InstallAppBanner />
    </BrowserRouter>
  );
}
