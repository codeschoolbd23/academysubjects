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
  const [isJobTrack, setIsJobTrack] = useState(false);
  const navigate = useNavigate();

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

  const activeSubjectId =
    selectedSubjectFilter === "all" && validSubjects.length > 0
      ? validSubjects[0].id
      : selectedSubjectFilter;

  const filteredVideos =
    activeSubjectId === "all"
      ? enrichedVideos
      : enrichedVideos.filter((v) => v.subjectId === activeSubjectId);

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden bg-slate-50 font-sans">
      <div
        style={{ marginTop: "0px", paddingTop: "6px" }}
        className="mx-auto w-full max-w-7xl flex-1 space-y-2 px-3 pb-8 sm:px-6"
      >
        {validSubjects.length > 0 && (
          <div
            style={{ padding: "5px 6px" }}
            className="border border-[#000080]/20 bg-white shadow-none"
          >
            <div className="flex flex-wrap items-center gap-1">
              {validSubjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectFilter(sub.id)}
                  style={{
                    padding: "3px 8px",
                    minHeight: "unset",
                    lineHeight: "1.2",
                  }}
                  className={`cursor-pointer rounded-md border text-[11px] font-black transition ${
                    activeSubjectId === sub.id
                      ? "border-red-600 bg-red-600 text-white"
                      : "border-slate-200 bg-slate-50 text-[#000080] hover:border-[#000080]/40 hover:bg-blue-50"
                  }`}
                >
                  {sub.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="rounded-none border-2 border-blue-200 bg-white p-10 text-center">
            <p className="text-sm font-extrabold text-[#000080]">
              ভিডিও লেকচার লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <YouTubeStylePlayer videos={filteredVideos} />
        )}
      </div>

      <Footer />
    </div>
  );
}
