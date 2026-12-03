import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import YouTubeStylePlayer from "./YouTubeStylePlayer";
import Footer from "../footer/Footer";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

export default function StudentVideosPage() {
  const [videos, setVideos] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [userClass, setUserClass] = useState("all");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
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
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden bg-slate-50 font-sans">
      {/* Fixed Navbar */}
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-amber-400/30 bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/home");
            }}
            className="flex min-w-0 items-center gap-2.5"
          >
            <div className="truncate">
              <MedhaPulseLogo
                subtitle="ভিডিও লেকচার থিয়েটার"
                badgeText={isJobTrack ? "JOB" : "QUIZ"}
              />
            </div>
          </div>
          {/* ডেস্কটপ ও ট্যাবলেট স্মার্ট হোভার বাটনসমূহ (তীর চিহ্ন ছাড়া আধুনিক ভেক্টর আইকনসহ) */}
          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            {/* ১. হোম পেইজ বাটন */}
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/home")}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-yellow-400 hover:text-[#000080] sm:text-sm"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-xs text-[#000080]">
                {isJobTrack ? "💼" : "📋"}
              </span>
              <span>{isJobTrack ? "জব পাতা" : "হোম পেইজ"}</span>
            </button>

            {/* ২. প্রোফাইল আইকন বাটন */}
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="আমার প্রোফাইল"
              aria-label="আমার প্রোফাইল"
              className="group flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/25 bg-white/12 text-amber-300 shadow-sm transition-all duration-200 hover:scale-105 hover:border-white hover:bg-amber-400 hover:text-[#000080] hover:shadow-[0_8px_20px_-4px_rgba(251,191,36,0.5)] active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5 transition-transform group-hover:scale-110"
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
              className="group flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/40 bg-gradient-to-br from-amber-400 to-orange-500 text-gray-950 shadow-md transition-all duration-200 hover:scale-105 hover:border-white hover:from-red-500 hover:to-rose-600 hover:text-white hover:shadow-[0_8px_20px_-4px_rgba(239,68,68,0.55)] active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 transition-transform group-hover:rotate-12"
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
            className="shrink-0 border border-white/25 bg-white/10 p-2 text-amber-300 hover:bg-white/20 sm:hidden"
          >
            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="h-5 w-5"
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
                className="h-5 w-5"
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
          <div className="space-y-2 border-t border-white/15 bg-[#000066] px-3.5 py-3 shadow-xl sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/home");
              }}
              className="flex w-full items-center gap-2 bg-white/10 px-3.5 py-2.5 text-left text-xs font-bold text-white"
            >
              <span>📚</span>
              <span>হোম পেইজ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/profile");
              }}
              className="flex w-full items-center gap-2 bg-white/10 px-3.5 py-2.5 text-left text-xs font-bold text-white"
            >
              <span>👤</span>
              <span>শিক্ষার্থী প্রোফাইল</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 bg-red-600 px-3.5 py-2.5 text-left text-xs font-bold text-white"
            >
              <span>🚪</span>
              <span>লগআউট</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-3 pt-20 pb-10 sm:px-6 sm:pt-26">
        {/* বিষয় ফিল্টার বাটন বার (ডানে স্ক্রল ছাড়াই সব বিষয় একসাথে দেখাবে) */}
        <div className="space-y-2.5 border-2 border-[#000080]/15 bg-white p-3 shadow-2xs">
          <div className="flex items-center justify-between border-b border-blue-100 pb-1.5">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#000080]">
              <span>📚</span>
              <span>বিষয় নির্বাচন করুন</span>
            </span>
            <span className="border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-600">
              মোট {validSubjects.length}টি বিষয়
            </span>
          </div>

          {/* flex-wrap ব্যবহার করায় ডানপাশে স্ক্রল ছাড়াই সব বিষয় একসাথে দেখা যাবে */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubjectFilter("all")}
              className={`rounded-none border-b-2 px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                selectedSubjectFilter === "all"
                  ? "border-red-600 bg-[#000080] text-yellow-300 shadow-xs"
                  : "border-blue-200 bg-blue-50/70 text-[#000080] hover:bg-blue-100"
              }`}
            >
              সকল বিষয় ({enrichedVideos.length})
            </button>

            {validSubjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubjectFilter(sub.id)}
                className={`rounded-none border-b-2 px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                  selectedSubjectFilter === sub.id
                    ? "border-yellow-400 bg-red-600 text-white shadow-xs"
                    : "border-slate-200 bg-slate-50 text-[#000080] hover:border-orange-300 hover:bg-orange-50"
                }`}
              >
                {sub.title}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="rounded-none border-2 border-blue-200 bg-white p-10 text-center">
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
