import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import YouTubeStylePlayer from "./YouTubeStylePlayer";
import Footer from "../footer/Footer";

export default function StudentVideosPage() {
  const [videos, setVideos] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [userClass, setUserClass] = useState("all");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let unsubVideos = null;
    let unsubSubjects = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      if (user.email !== ADMIN_EMAIL) {
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (uSnap.exists()) {
          setUserClass(uSnap.data().studentClass || "all");
        }
      }

      unsubSubjects = onSnapshot(collection(db, "subjects"), (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });

      unsubVideos = onSnapshot(collection(db, "subjectVideos"), (snap) => {
        setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      });
    });

    return () => {
      unsubAuth();
      if (unsubVideos) unsubVideos();
      if (unsubSubjects) unsubSubjects();
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const validSubjects = subjects.filter(
    (s) =>
      userClass === "all" ||
      !s.targetClass ||
      s.targetClass === "all" ||
      s.targetClass === userClass,
  );

  const validSubjectIds = new Set(validSubjects.map((s) => s.id));
  const subjectTitleMap = Object.fromEntries(
    validSubjects.map((s) => [s.id, s.title]),
  );

  const enrichedVideos = videos
    .filter((v) => validSubjectIds.has(v.subjectId))
    .map((v) => ({
      ...v,
      subjectTitle: subjectTitleMap[v.subjectId] || "",
    }));

  const filteredVideos =
    selectedSubjectFilter === "all"
      ? enrichedVideos
      : enrichedVideos.filter((v) => v.subjectId === selectedSubjectFilter);

  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/quiz");
            }}
            className="flex items-center gap-2.5 cursor-pointer min-w-0"
          >
           
            <div className="truncate">
              <span className="text-white font-extrabold text-sm sm:text-lg lg:text-xl tracking-wide block leading-tight truncate">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden sm:block text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.18em]">
                ভিডিও লেকচার থিয়েটার
              </span>
            </div>
          </div>
          {/* ডেস্কটপ ও ট্যাবলেট স্মার্ট হোভার বাটনসমূহ (তীর চিহ্ন ছাড়া আধুনিক ভেক্টর আইকনসহ) */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {/* ১. কুইজ পাতা বাটন */}
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm bg-white/12 hover:bg-amber-400 text-white hover:text-[#000080] border border-white/25 hover:border-amber-300 font-extrabold px-4 py-2 !rounded-xl shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <span className="w-5 h-5 !rounded-full bg-amber-400 group-hover:bg-[#000080] text-[#000080] group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </span>
              <span>কুইজ পাতা</span>
            </button>

            {/* ২. প্রোফাইল আইকন বাটন */}
            <button
              type="button"
              onClick={() => navigate("/student/profile")}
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

          {/* মোবাইল থ্রি-লাইন মেনু বাটন */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="মেনু খুলুন"
            className="sm:hidden p-2 bg-white/10 hover:bg-white/20 text-amber-300 border border-white/25 cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="w-5 h-5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="w-5 h-5"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {/* মোবাইল ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-[#000066] border-t border-white/15 px-3.5 py-3 space-y-2 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/quiz");
              }}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 bg-white/10 text-white font-bold text-xs cursor-pointer"
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/student/profile");
              }}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 bg-white/10 text-white font-bold text-xs cursor-pointer"
            >
              <span>👤</span>
              <span>শিক্ষার্থী প্রোফাইল</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left flex items-center gap-2 px-3.5 py-2.5 bg-red-600 text-white font-bold text-xs cursor-pointer"
            >
              <span>🚪</span>
              <span>লগআউট</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-20 sm:pt-26 max-w-7xl w-full mx-auto px-3 sm:px-6 pb-10 space-y-4">
        {/* বিষয় ফিল্টার বাটন বার (ডানে স্ক্রল ছাড়াই সব বিষয় একসাথে দেখাবে) */}
        <div className="bg-white border-2 border-[#000080]/15 p-3 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-blue-100 pb-1.5">
            <span className="text-xs font-extrabold text-[#000080] flex items-center gap-1.5">
              <span>📚</span>
              <span>বিষয় নির্বাচন করুন</span>
            </span>
            <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 border border-orange-200">
              মোট {validSubjects.length}টি বিষয়
            </span>
          </div>

          {/* flex-wrap ব্যবহার করায় ডানপাশে স্ক্রল ছাড়াই সব বিষয় একসাথে দেখা যাবে */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubjectFilter("all")}
              className={`px-3.5 py-2 rounded-none border-b-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                selectedSubjectFilter === "all"
                  ? "bg-[#000080] text-yellow-300 border-red-600 shadow-xs"
                  : "bg-blue-50/70 text-[#000080] border-blue-200 hover:bg-blue-100"
              }`}
            >
              সকল বিষয় ({enrichedVideos.length})
            </button>

            {validSubjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubjectFilter(sub.id)}
                className={`px-3.5 py-2 rounded-none border-b-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  selectedSubjectFilter === sub.id
                    ? "bg-red-600 text-white border-yellow-400 shadow-xs"
                    : "bg-slate-50 text-[#000080] border-slate-200 hover:bg-orange-50 hover:border-orange-300"
                }`}
              >
                {sub.title}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-none p-10 text-center border-2 border-blue-200">
            <p className="text-sm font-extrabold text-[#000080]">
              ভিডিও লেকচার লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <YouTubeStylePlayer videos={filteredVideos} />
        )}
      </main>

      <Footer />
    </div>
  );
}
