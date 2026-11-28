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

  // শিক্ষার্থীর শ্রেণি অনুযায়ী বৈধ বিষয়সমূহ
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

  // ভিডিওর সাথে বিষয়ের নাম যুক্ত করা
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
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div
            onClick={() => navigate("/quiz")}
            className="flex items-center gap-2.5 "
          >
            <div className="w-1.5 h-8 rounded-full bg-linear-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" />
            <div>
              <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide block leading-tight">
                একাডেমিক-সমাধান
              </span>
              <span className="hidden sm:block text-[10px] text-amber-300/90 font-semibold uppercase tracking-[0.18em]">
                ভিডিও লেকচার থিয়েটার
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium px-3.5 py-2 rounded-xl transition "
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>

            <button
              onClick={() => navigate("/student/profile")}
              title="প্রোফাইল"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-400/20 border border-white/20 text-amber-300 flex items-center justify-center transition "
            >
              <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <button
              onClick={handleLogout}
              title="লগআউট"
              className="w-10 h-10 rounded-full bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md transition "
            >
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-24 sm:pt-28 max-w-7xl w-full mx-auto px-4 sm:px-6 pb-12 space-y-5">
        {/* বিষয় ফিল্টার বাটন বার */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedSubjectFilter("all")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 transition  ${
              selectedSubjectFilter === "all"
                ? "bg-[#000080] text-white shadow-sm"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-slate-100"
            }`}
          >
            সকল বিষয় ({enrichedVideos.length})
          </button>

          {validSubjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubjectFilter(sub.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 transition  ${
                selectedSubjectFilter === sub.id
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-slate-100"
              }`}
            >
              {sub.title}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
            <p className="text-sm font-semibold text-gray-600">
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
