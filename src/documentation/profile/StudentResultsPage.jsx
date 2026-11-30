import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import StudentPerformanceCharts from "./StudentPerformanceCharts";
import StudentAnswerSheetTable from "./StudentAnswerSheetTable";
import AnswerReviewModal from "../quize/AnswerReviewModal";
import { doc, getDoc } from "firebase/firestore";
import Footer from "../footer/Footer";

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const navigate = useNavigate();

  // কম্পোনেন্টের ভেতরে:
  const [isJobTrack, setIsJobTrack] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const cls = String(snap.data()?.studentClass || "").toLowerCase();
        setIsJobTrack(
          cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs"),
        );
      } catch (err) {
        console.error(err);
      }
    });
    return () => unsub();
  }, []);
  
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
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-lg shadow-blue-950/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
          {/* বামপাশে: ব্র্যান্ড লোগো ও সাবটাইটেল */}
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/quiz");
            }}
            className="flex items-center gap-2.5 sm:gap-3  group min-w-0"
          >
            {/* <div className="w-1 sm:w-1.5 h-7 sm:h-9 rounded-full bg-linear-to-b from-amber-300 via-amber-400 to-orange-500 shadow-sm shadow-amber-500/30 group-hover:scale-y-110 transition-transform shrink-0" /> */}
            <div className="truncate">
              <span className="text-white font-extrabold text-sm sm:text-lg lg:text-xl tracking-wide block leading-tight group-hover:text-amber-300 transition-colors truncate">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden xs:block sm:block text-[9px] sm:text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.16em] mt-0.5 truncate">
                ফলাফল ও পারফরম্যান্স বিশ্লেষণ
              </span>
            </div>
          </div>
          {/* ডানপাশে (ডেস্কটপ ও ট্যাবলেট ভিউ: স্মার্ট হোভার ও আধুনিক আইকনসহ) */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {/* ১. কুইজ পাতা বাটন /জব পাতা*/}

            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/quiz")}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 px-4 py-2 rounded-full text-xs sm:text-sm font-black transition cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-yellow-400 text-[#000080] flex items-center justify-center text-xs shrink-0">
                {isJobTrack ? "💼" : "📋"}
              </span>
              <span>{isJobTrack ? "জব পাতা" : "কুইজ পাতা"}</span>
            </button>

            {/* ২. প্রোফাইল আইকন বাটন */}
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group w-10 h-10 bg-white/12 hover:bg-amber-400 border-2 border-white/25 hover:border-white text-amber-300 hover:text-[#000080] !rounded-full flex items-center justify-center shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              >
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {/* ৩. লগআউট বাটন (তীর চিহ্নের বদলে আধুনিক Power Off আইকন) */}
            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="group w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-500 hover:to-rose-600 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:shadow-[0_8px_20px_-4px_rgba(239,68,68,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 group-hover:rotate-12 transition-transform"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          </div>

          {/* ডানপাশে (মোবাইল ভিউ: ছোট স্ক্রিনে থ্রি-লাইন মেনু বাটন) */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              title="কুইজ পাতা"
              className="text-xs bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15 font-bold px-2.5 py-1.5 rounded-lg transition "
            >
              📚 কুইজ
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="মেনু খুলুন"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15 transition "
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
                navigate("/profile");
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
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 text-gray-950 font-bold text-sm mt-2"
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
