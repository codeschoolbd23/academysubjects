import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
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
  const [loading, setLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const [showDriveAdd, setShowDriveAdd] = useState(false);
  const [targetSubId, setTargetSubId] = useState("");
  const [driveVideoTitle, setDriveVideoTitle] = useState("");
  const [driveInputUrl, setDriveInputUrl] = useState("");
  const [importingDrive, setImportingDrive] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let unsubVideos = () => {};
    let unsubSubjects = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setLoading(false);
        navigate("/");
        return;
      }
      const adminFlag = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdminUser(adminFlag);

      if (adminFlag) {
        setUserClass("all");
        setPermittedSubjectIds([]);
      } else {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) {
            const d = snap.data();
            setUserClass(d.studentClass || "all");
            const rawAllowed =
              d.allowedSubjects ||
              d.permittedSubjects ||
              d.approvedSubjects ||
              [];
            setPermittedSubjectIds(
              Array.isArray(rawAllowed)
                ? rawAllowed.map((id) => String(id).trim())
                : [],
            );
          }
        } catch {}
      }

      unsubSubjects = onSnapshot(collection(db, "subjects"), (snap) => {
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });

      unsubVideos = onSnapshot(
        collection(db, "subjectVideos"),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort(
            (a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0),
          );
          setVideos(list);
          setLoading(false);
        },
        () => setLoading(false),
      );
    });

    return () => {
      unsubAuth();
      unsubVideos();
      unsubSubjects();
    };
  }, [navigate]);

  const lowerUserClass = String(userClass || "").toLowerCase();
  const validSubjects = subjects.filter((s) => {
    if (isAdminUser) return true;
    if (permittedSubjectIds.length > 0) {
      return permittedSubjectIds.includes(s.id);
    }
    const targets = Array.isArray(s.targetClasses)
      ? s.targetClasses.join(" ").toLowerCase()
      : String(s.targetClass || "all").toLowerCase();
    return (
      targets.includes("all") ||
      !lowerUserClass ||
      lowerUserClass === "all" ||
      targets.includes(lowerUserClass)
    );
  });

  const activeSubjectId =
    selectedSubjectFilter !== "all" &&
    validSubjects.some((s) => s.id === selectedSubjectFilter)
      ? selectedSubjectFilter
      : validSubjects[0]?.id || "all";

  const filteredVideos = videos.filter((v) => {
    if (activeSubjectId === "all") {
      if (isAdminUser) return true;
      return validSubjects.some((s) => s.id === v.subjectId);
    }
    return v.subjectId === activeSubjectId;
  });

  const handleAddDriveVideos = async (e) => {
    e.preventDefault();
    const chosenSubId = targetSubId || activeSubjectId;
    if (!driveInputUrl.trim() || !chosenSubId || chosenSubId === "all") return;
    const chosenSub = subjects.find((s) => s.id === chosenSubId);

    setImportingDrive(true);
    try {
      const folderId = extractDriveFolderId(driveInputUrl.trim());
      if (folderId) {
        const res = await fetch(`${DRIVE_SCRIPT_URL}?folderId=${folderId}`);
        const data = await res.json();
        const files = Array.isArray(data.files) ? data.files : [];
        for (const f of files) {
          await addDoc(collection(db, "subjectVideos"), {
            subjectId: chosenSubId,
            subjectName: chosenSub?.title || "",
            title: f.name?.replace(/\.[^/.]+$/, "") || "Video Lecture",
            url: f.url || `https://google.com{f.id}/view`,
            createdAt: serverTimestamp(),
          });
        }
        alert(`✅ ${files.length}টি ভিডিও ফোল্ডার থেকে যুক্ত হয়েছে!`);
      } else {
        await addDoc(collection(db, "subjectVideos"), {
          subjectId: chosenSubId,
          subjectName: chosenSub?.title || "",
          title: driveVideoTitle.trim() || "Class Video Lecture",
          url: driveInputUrl.trim(),
          createdAt: serverTimestamp(),
        });
        alert("✅ ভিডিও সফলভাবে যুক্ত হয়েছে!");
      }
      setDriveVideoTitle("");
      setDriveInputUrl("");
      setShowDriveAdd(false);
    } catch (err) {
      alert("ভিডিও যুক্ত করতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setImportingDrive(false);
    }
  };

  return (
    <div className="bg-base-200/50 flex min-h-[100dvh] w-full flex-col overflow-x-hidden font-sans">
      <div className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-0 pt-2.5 pb-12 sm:px-6 lg:px-10">
        {isAdminUser && (
          <div className="card border-primary/15 bg-base-100 mx-2 rounded-2xl border p-3.5 shadow-sm sm:mx-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-primary text-xs font-black">
                📂 Google Drive ভিডিও / ফোল্ডার ইম্পোর্ট (API ছাড়া)
              </span>
              <button
                type="button"
                onClick={() => setShowDriveAdd((s) => !s)}
                className="btn btn-xs sm:btn-sm btn-primary rounded-full font-black text-white"
              >
                {showDriveAdd ? "✖ বন্ধ করুন" : "+ Drive ভিডিও / ফোল্ডার যুক্ত করুন"}
              </button>
            </div>
            {showDriveAdd && (
              <form
                onSubmit={handleAddDriveVideos}
                className="border-base-200 mt-3 grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-4"
              >
                <select
                  value={targetSubId || activeSubjectId}
                  onChange={(e) => setTargetSubId(e.target.value)}
                  className="select select-bordered select-xs sm:select-sm border-primary/25 text-primary rounded-xl font-black"
                >
                  {validSubjects.map((s) => (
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
                  className="input input-bordered input-xs sm:input-sm border-primary/25 rounded-xl font-bold"
                />
                <input
                  type="url"
                  placeholder="Google Drive Folder or Video Link"
                  value={driveInputUrl}
                  onChange={(e) => setDriveInputUrl(e.target.value)}
                  required
                  className="input input-bordered input-xs sm:input-sm border-primary/25 rounded-xl font-bold"
                />
                <button
                  type="submit"
                  disabled={importingDrive}
                  className="btn btn-xs sm:btn-sm btn-success rounded-xl font-black text-white"
                >
                  {importingDrive ? "Importing..." : "✓ যুক্ত করুন"}
                </button>
              </form>
            )}
          </div>
        )}

        {validSubjects.length > 0 && (
          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="card overflow-hidden rounded-none border-b-2 border-amber-400/80 p-3.5 text-white shadow-lg sm:rounded-3xl sm:border"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-black tracking-wide text-amber-300 uppercase">
                🎬 রেকর্ডেড ভিডিও লেকচার • বিষয় নির্বাচন করুন
              </span>
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black">
                {filteredVideos.length}টি ভিডিও
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {validSubjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectFilter(sub.id)}
                  className={`btn btn-xs sm:btn-sm rounded-full font-black transition-all duration-200 ${
                    activeSubjectId === sub.id
                      ? "btn-warning text-neutral shadow-md"
                      : "border-white/30 bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {sub.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="card border-primary/15 bg-base-100 mx-2 rounded-3xl border p-8 text-center shadow-md sm:mx-0">
            <span className="loading loading-spinner loading-md text-primary mx-auto" />
            <p className="text-primary mt-2 text-sm font-black">
              ভিডিও লেকচার লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="px-2 sm:px-0">
            <YouTubeStylePlayer videos={filteredVideos} />
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
