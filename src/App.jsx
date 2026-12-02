import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { ADMIN_EMAIL } from './config';
import LoginPage from './documentation/account/LoginPage';
import AdminPage from './documentation/admin/AdminPage';
import AdminProfilePage from './documentation/profile/AdminProfilePage';
import StudentProfilePage from './documentation/profile/StudentProfilePage';
import StudentResultsPage from './documentation/profile/StudentResultsPage';
import AdminStudentApproval from './documentation/account/AdminApprovalPage';
import StudentVideosPage from './documentation/youtube/StudentVideosPage';
import AcademicBooksPage from './documentation/book/AcademicBooksPage';
import StudentLocalLockerPage from './documentation/LockerPage/StudentLocalLockerPage';
import AdminReturnSwitch from './documentation/account/AdminReturnSwitch';
import JobLayoutPage from './documentation/job/JobLayoutPage';
import JobExamPage from './documentation/job/JobExamPage';
import JobModelTestPage from './documentation/job/JobModelTestPage';
import LeaderboardPage from './documentation/leaderboard/LeaderboardPage';
import GlobalBrandWrapper from './documentation/brand/GlobalBrandWrapper';
import QuizPage from './documentation/studentQuiz/QuizPage';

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
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-gray-600 font-medium">লোড হচ্ছে...</p>
      </div>
    );
  }

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <BrowserRouter>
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

        {/* স্টুডেন্ট কুইজ পেজ */}
        <Route
          path="/home"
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
          element={!user ? <Navigate to="/" replace /> : <StudentProfilePage />}
        />

        {/* পুরোনো /profile লিংকে গেলে রোল অনুযায়ী রিডাইরেক্ট */}
        <Route
          path="/profile"
          element={
            !user ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to={isAdmin ? "/admin/profile" : "/profile"} replace />
            )
          }
        />
        <Route path="/results" element={<StudentResultsPage />} />
        <Route path="/admin/approval" element={<AdminStudentApproval />} />
        <Route path="/videos" element={<StudentVideosPage />} />
        <Route path="/books" element={<AcademicBooksPage />} />
        <Route path="/locker" element={<StudentLocalLockerPage />} />
        {/* job side */}
        <Route path="/job" element={<JobLayoutPage />} />
        {/* <Route path="/job/model-test" element={<JobModelTestPage />} /> */}
        <Route
          path="/job/model-test/:category"
          element={<JobModelTestPage />}
        />

        <Route path="/job/exam" element={<JobExamPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
      </Routes>
    </GlobalBrandWrapper>
      <AdminReturnSwitch />
    </BrowserRouter>
  );
}
