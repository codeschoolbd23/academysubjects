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
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-gradient-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div
            onClick={() => navigate("/quiz")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-1.5 h-8 bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shrink-0" />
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
              type="button"
              onClick={() => navigate("/quiz")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/20 font-bold px-3.5 py-2 rounded-none transition cursor-pointer"
            >
              <span>📚</span>
              <span>কুইজ পাতা</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/student/profile")}
              title="প্রোফাইল"
              className="w-10 h-10 bg-white/10 hover:bg-amber-400/20 border border-white/25 text-amber-300 flex items-center justify-center transition cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="w-5 h-5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              className="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md transition cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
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

      <main className="flex-1 pt-22 sm:pt-26 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pb-10 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedSubjectFilter("all")}
            className={`px-4 py-2 rounded-none border-b-2 text-xs sm:text-sm font-extrabold shrink-0 transition cursor-pointer ${
              selectedSubjectFilter === "all"
                ? "bg-[#000080] text-yellow-300 border-red-600 shadow-sm"
                : "bg-white text-[#000080] border-blue-200 hover:bg-blue-50"
            }`}
          >
            সকল বিষয় ({enrichedVideos.length})
          </button>

          {validSubjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubjectFilter(sub.id)}
              className={`px-4 py-2 rounded-none border-b-2 text-xs sm:text-sm font-extrabold shrink-0 transition cursor-pointer ${
                selectedSubjectFilter === sub.id
                  ? "bg-red-600 text-white border-yellow-400 shadow-sm"
                  : "bg-white text-[#000080] border-blue-200 hover:bg-orange-50"
              }`}
            >
              {sub.title}
            </button>
          ))}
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
