import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import YouTubeStylePlayer from "../../features/misc/YouTubeStylePlayer";
import Footer from "../../components/shared/Footer";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

const DRIVE_SCRIPT_URL = atob(
  "aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J5MmJPV2xrdHdsQVA1bjZ3Q0JROGN6Z0dnOG0tTlZwY3Y3R2NxOVdXM2xjMElhcEhESWhXUTFBeXB4WDdabHNkdksveGVj",
);

function extractDriveFolderId(url) {
  const m =
    url.match(/folders\/([a-zA-Z0-9_-]+)/) ||
    url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

export default function StudentVideosPage() {
  const [videos, setVideos] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [permittedSubjectIds, setPermittedSubjectIds] = useState([]);
  const [userClass, setUserClass] = useState("all");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  // VIDEO_LOAD_SAFETY_TIMEOUT
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t); }, []);
  const [isJobTrack, setIsJobTrack] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [showDriveAdd, setShowDriveAdd] = useState(false);
  const [driveInputUrl, setDriveInputUrl] = useState("");
  const [driveVideoTitle, setDriveVideoTitle] = useState("");
  const [targetSubId, setTargetSubId] = useState("");
  const [importingDrive, setImportingDrive] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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

      if (user.email === ADMIN_EMAIL) {
        setIsAdminUser(true);
      } else {
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (uSnap.exists()) {
          setUserClass(uSnap.data().studentClass || "all");
        }
      }

      if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setPermittedSubjectIds(null);
    } else {
      const uSnap = await getDoc(doc(db, "users", user.uid)).catch(() => null);
      const uData = uSnap?.exists() ? uSnap.data() : {};
      setPermittedSubjectIds(Array.isArray(uData.allowedSubjects) ? uData.allowedSubjects : []);
    }

    // STRICT_VIDEO_PERM_SYNC
    if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setPermittedSubjectIds(null);
    } else {
      const uSnap = await getDoc(doc(db, "users", user.uid)).catch(() => null);
      const uData = uSnap?.exists() ? uSnap.data() : {};
      setPermittedSubjectIds(Array.isArray(uData.allowedSubjects) ? uData.allowedSubjects : []);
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

  const handleAddDriveVideos = async (e) => {
    e.preventDefault();
    const subId = targetSubId || activeSubjectId;
    if (!driveInputUrl.trim() || !subId || subId === "all") {
      alert(
        "\u09AA\u09CD\u09B0\u09A5\u09AE\u09C7 \u098F\u0995\u099F\u09BF \u09AC\u09BF\u09B7\u09DF (Subject) \u09B8\u09BF\u09B2\u09C7\u0995\u09CD\u099F \u0995\u09B0\u09C1\u09A8!",
      );
      return;
    }
    setImportingDrive(true);
    try {
      const folderId = extractDriveFolderId(driveInputUrl.trim());
      if (folderId) {
        const res = await fetch(
          `${DRIVE_SCRIPT_URL}?folderId=${encodeURIComponent(folderId)}&type=video`,
        );
        const data = await res.json();
        const files = Array.isArray(data) ? data : data.files || [];
        const vids = files.filter(
          (f) =>
            !f.mimeType ||
            f.mimeType.includes("video") ||
            /\.(mp4|mkv|webm|mov|avi)$/i.test(f.name || ""),
        );
        if (vids.length === 0) {
          alert("No videos found in folder!");
          setImportingDrive(false);
          return;
        }
        const viewBase = atob("aHR0cHM6Ly9kcml2ZS5nb29nbGUuY29tL2ZpbGUvZC8=");
        for (const f of vids) {
          await addDoc(collection(db, "subjectVideos"), {
            title: f.name.replace(/\.[^/.]+$/, ""),
            subjectId: subId,
            url: `${viewBase}${f.id}/view`,
            createdAt: serverTimestamp(),
          });
        }
        alert(`Imported ${vids.length} videos!`);
      } else {
        await addDoc(collection(db, "subjectVideos"), {
          title: driveVideoTitle.trim() || "Class Lecture Video",
          subjectId: subId,
          url: driveInputUrl.trim(),
          createdAt: serverTimestamp(),
        });
      }
      setDriveInputUrl("");
      setDriveVideoTitle("");
      setShowDriveAdd(false);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setImportingDrive(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const validSubjects = subjects.filter((s) => {
  if (permittedSubjectIds !== null && !permittedSubjectIds.includes(s.id)) {
    return false;
  }
  return (
    userClass === "all" ||
    !s.targetClass ||
    s.targetClass === "all" ||
    String(s.targetClass).toLowerCase() === String(userClass).toLowerCase() ||
    (Array.isArray(s.targetClasses) && s.targetClasses.includes(userClass))
  );
});

  const validSubjectIds = new Set(validSubjects.map((s, idx) => s.id));
  const subjectTitleMap = Object.fromEntries(
    validSubjects.map((s, idx) => [s.id, s.title]),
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
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden font-sans rounded-none shadow-none border-0 bg-transparent">
      <div
        style={{ marginTop: "0px", paddingTop: "6px" }}
        className="mx-auto w-full max-w-full flex-1 space-y-0.5 px-3 pb-8 sm:px-2.5 rounded-none shadow-none border-0 bg-transparent"
      >
        {isAdminUser && (
          <div className="-[1.5px] -200 -orange-500 p-2.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <div className="flex flex-wrap items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
              <span className="text-xs font-semibold ">
                {
                  "\uD83D\uDCC2 Google Drive \u09AD\u09BF\u09A1\u09BF\u0993 / \u09AB\u09CB\u09B2\u09CD\u09A1\u09BE\u09B0 \u0987\u09AE\u09CD\u09AA\u09CB\u09B0\u09CD\u099F (API \u099B\u09BE\u09DC\u09BE)"
                }
              </span>
              <button
                type="button"
                onClick={() => setShowDriveAdd((s) => !s)}
                className="cursor-pointer rounded-none  px-3 py-1 text-xs font-semibold  "
              >
                {showDriveAdd
                  ? "\u2716 \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8"
                  : "+ Drive \u09AD\u09BF\u09A1\u09BF\u0993 / \u09AB\u09CB\u09B2\u09CD\u09A1\u09BE\u09B0 \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09C1\u09A8"}
              </button>
            </div>
            {showDriveAdd && (
              <form
                onSubmit={handleAddDriveVideos}
                className="pt-0 mt-0.5 grid grid-cols-1 gap-0.5 sm:grid-cols-4"
              >
                <select
                  value={targetSubId || activeSubjectId}
                  onChange={(e) => setTargetSubId(e.target.value)}
                  className="rounded-none -300 px-2.5 py-1.5 text-xs font-semibold "
                >
                  {validSubjects.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Title (Optional for Folder)"
                  value={driveVideoTitle}
                  onChange={(e) => setDriveVideoTitle(e.target.value)}
                  className="rounded-none -300 px-2.5 py-1.5 text-xs font-bold"
                />
                <input
                  type="url"
                  placeholder="Google Drive Folder or Video Link"
                  value={driveInputUrl}
                  onChange={(e) => setDriveInputUrl(e.target.value)}
                  required
                  className="rounded-none -300 px-2.5 py-1.5 text-xs font-bold"
                />
                <button
                  type="submit"
                  disabled={importingDrive}
                  className="cursor-pointer px-3 py-1.5 font-semibold transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
                >
                  {importingDrive
                    ? "Importing..."
                    : "\u2713 \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09C1\u09A8"}
                </button>
              </form>
            )}
          </div>
        )}

        {validSubjects.length > 0 && (
          <div
            style={{ padding: "5px 6px" }}
            className="-200 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent"
          >
            <div className="flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
              {validSubjects.map((sub, idx) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectFilter(sub.id)}
                  style={{
                    padding: "3px 8px",
                    minHeight: "unset",
                    lineHeight: "1.2",
                  }}
                  className={`cursor-pointer rounded-md  text-[11px] font-semibold transition ${
                    activeSubjectId === sub.id
                      ? "-600    -200  "
                      : "-200   -[#000080]/40 "
                  }`}
                >
                  {sub.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="-200 p-2.5 text-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <p className="text-sm font-medium ">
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
