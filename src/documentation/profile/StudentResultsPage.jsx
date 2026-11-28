import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import StudentPerformanceCharts from "./StudentPerformanceCharts";
import StudentAnswerSheetTable from "./StudentAnswerSheetTable";
import AnswerReviewModal from "../quize/AnswerReviewModal";
import Footer from "../footer/Footer";

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubResults = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      const q = query(
        collection(db, "results"),
        where("userId", "==", user.uid),
      );

      unsubResults = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const timeA = a.submittedAt?.toMillis ? a.submittedAt.toMillis() : 0;
          const timeB = b.submittedAt?.toMillis ? b.submittedAt.toMillis() : 0;
          return timeB - timeA;
        });
        setResults(list);
        setLoading(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubResults) unsubResults();
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Fully Responsive & Luxury Top Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-lg shadow-blue-950/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
          {/* বামপাশে: ব্র্যান্ড লোগো ও সাবটাইটেল */}
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/quiz");
            }}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group min-w-0"
          >
            {/* <div className="w-1 sm:w-1.5 h-7 sm:h-9 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shadow-sm shadow-amber-500/30 group-hover:scale-y-110 transition-transform shrink-0" /> */}
            <div className="truncate">
              <span className="text-white font-extrabold text-sm sm:text-lg lg:text-xl tracking-wide block leading-tight group-hover:text-amber-300 transition-colors truncate">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden xs:block sm:block text-[9px] sm:text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.16em] mt-0.5 truncate">
                ফলাফল ও পারফরম্যান্স বিশ্লেষণ
              </span>
            </div>
          </div>

          {/* ডানপাশে (ডেস্কটপ ও ট্যাবলেট ভিউ: md এবং বড় স্ক্রিনে) */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-2 text-sm bg-white/10 hover:bg-white/20 text-slate-100 hover:text-white border border-white/15 font-semibold px-4 py-2 rounded-xl active:scale-95 transition-all cursor-pointer"
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/student/profile")}
              title="প্রোফাইল"
              aria-label="প্রোফাইল"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-400/20 border border-white/20 hover:border-amber-300/60 text-amber-300 flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer group"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer group"
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>

          {/* ডানপাশে (মোবাইল ভিউ: ছোট স্ক্রিনে থ্রি-লাইন মেনু বাটন) */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              title="কুইজ পাতা"
              className="text-xs bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15 font-bold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              📚 কুইজ
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="মেনু খুলুন"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15 transition cursor-pointer"
            >
              {mobileMenuOpen ? (
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* মোবাইল ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#000066] border-t border-white/15 px-4 pt-3 pb-4 space-y-2 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/quiz");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>📚</span>
              <span>কুইজ ও বিষয় তালিকা</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/student/profile");
              }}
              className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm"
            >
              <span>👤</span>
              <span>আমার প্রোফাইল</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-gray-950 font-bold text-sm mt-2"
            >
              <span>লগআউট</span>
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        )}
      </header>
      <main className="flex-1 pt-24 sm:pt-28 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-10 space-y-6">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
              ফলাফল ও চার্ট লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <>
            <StudentAnswerSheetTable
              results={results}
              onReviewResult={(res) => setSelectedResultForReview(res)}
            />
            <StudentPerformanceCharts results={results} />
          </>
        )}
      </main>

      <AnswerReviewModal
        result={selectedResultForReview}
        onClose={() => setSelectedResultForReview(null)}
      />

      <Footer />
    </div>
  );
}
