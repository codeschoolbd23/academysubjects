import { subjectMatchesSection } from "../../constants/portalSections";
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
import {
  fetchLatestMedhaPulseChannelVideos,
  detectCategoryFromPlaylistName,
  detectClassLevelFromPlaylistName,
  detectSubjectKey,
  extractVideoOrderIndex,
} from "../../utils/youtubeChannelSync";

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
  const [autoSyncedVideos, setAutoSyncedVideos] = useState([]);

  useEffect(() => {
    let active = true;
    fetchLatestMedhaPulseChannelVideos().then((items) => {
      if (active && Array.isArray(items)) setAutoSyncedVideos(items);
    });
    return () => {
      active = false;
    };
  }, []);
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
        setUserClass("all");
        setPermittedSubjectIds([]);
      } else {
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

  const urlClassParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("class") || ""
      : "";
  const lowerUserClass = String(urlClassParam || userClass || "").toLowerCase();

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  let activeLayoutStr = lowerUserClass;
  try {
    const rawCache = localStorage.getItem("mp_active_course_layout");
    if (rawCache) {
      const parsed = JSON.parse(rawCache);
      activeLayoutStr =
        `${parsed?.title || ""} ${parsed?.track || ""} ${parsed?.category || ""} ${lowerUserClass}`.toLowerCase();
    } else {
      const savedCls = localStorage.getItem("medhapulse_student_class") || "";
      if (savedCls)
        activeLayoutStr = `${savedCls} ${lowerUserClass}`.toLowerCase();
    }
  } catch {}

  const matchesActiveCourse = (s) => {
    const title = String(s.title || s.name || "").toLowerCase();
    const targets = Array.isArray(s.targetClasses)
      ? s.targetClasses.join(" ").toLowerCase()
      : String(s.targetClass || "").toLowerCase();

    if (/medical|মেডিকেল/.test(activeLayoutStr)) {
      return /জীববিজ্ঞান|উদ্ভিদ|প্রাণি|রসায়ন|পদার্থ|ইংরেজি|সাধারণ জ্ঞান|biology|chemistry|physics|english|gk/.test(
        title,
      );
    }
    if (/engineering|ইঞ্জিনিয়ারিং|buet|ckruet/.test(activeLayoutStr)) {
      return /গণিত|রসায়ন|পদার্থ|ইংরেজি|math|chemistry|physics|english/.test(
        title,
      );
    }
    if (/university|বিশ্ববিদ্যালয়|gst|admission|ভর্তি/.test(activeLayoutStr)) {
      return (
        /university|বিশ্ববিদ্যালয়|admission|ভর্তি/.test(targets) ||
        /বাংলা|ইংরেজি|সাধারণ জ্ঞান|পদার্থ|রসায়ন|জীববিজ্ঞান/.test(title)
      );
    }
    if (/bcs|বিসিএস/.test(activeLayoutStr)) {
      return /bcs|বিসিএস/.test(targets) || /bcs|বিসিএস/.test(title);
    }
    if (/bank|ব্যাংক/.test(activeLayoutStr)) {
      return /bank|ব্যাংক/.test(targets) || /bank|ব্যাংক/.test(title);
    }
    if (/ntrca|নিবন্ধন/.test(activeLayoutStr)) {
      return /ntrca|নিবন্ধন/.test(targets) || /ntrca|নিবন্ধন/.test(title);
    }
    if (/primary|প্রাইমারি/.test(activeLayoutStr)) {
      return /primary|প্রাইমারি/.test(targets) || /primary|প্রাইমারি/.test(title);
    }
    const isArtSel = /মানবিক|arts/.test(activeLayoutStr);
    const isComSel = /ব্যবসায়|commerce/.test(activeLayoutStr);
    const isSciSel = /বিজ্ঞান|science/.test(activeLayoutStr);
    const metaSub = `${title} ${targets}`;
    const isSciSub =
      /বিজ্ঞান|science|পদার্থ|রসায়ন|জীববিজ্ঞান|উদ্ভিদ|প্রাণি|উচ্চতর গণিত/.test(
        metaSub,
      );
    const isArtSub =
      /মানবিক|arts|ইতিহাস|পৌরনীতি|ভূগোল|অর্থনীতি|সমাজবিজ্ঞান|যুক্তিবিদ্যা/.test(
        metaSub,
      );
    const isComSub = /ব্যবসায়|commerce|হিসাব|ফিন্যান্স/.test(metaSub);
    if (isArtSel && (isSciSub || isComSub)) return false;
    if (isComSel && (isSciSub || isArtSub)) return false;
    if (isSciSel && (isArtSub || isComSub)) return false;

    if (/একাদশ|দ্বাদশ|hsc/.test(activeLayoutStr)) {
      return /একাদশ|দ্বাদশ|hsc/.test(targets) && !/admission|job/.test(targets);
    }
    if (/নবম|দশম|ssc/.test(activeLayoutStr)) {
      return /নবম|দশম|ssc/.test(targets);
    }
    if (/নবম|দশম|ssc/.test(activeLayoutStr)) {
      return /নবম|দশম|ssc/.test(targets);
    }
    if (/অষ্টম|8/.test(activeLayoutStr)) return /অষ্টম|8/.test(targets);
    if (/সপ্তম|7/.test(activeLayoutStr)) return /সপ্তম|7/.test(targets);
    if (/ষষ্ঠ|6/.test(activeLayoutStr)) return /ষষ্ঠ|6/.test(targets);

    if (!isAdminUser && permittedSubjectIds.length > 0) {
      return permittedSubjectIds.includes(s.id);
    }
    return true;
  };

  const rawCourseSubjects = subjects.filter(matchesActiveCourse);
  const poolForDedupe = rawCourseSubjects;

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const seenSubNames = new Set();
  const getSubjectCurriculumOrder = (subObj) => {
    if (typeof subObj?.order === "number" && !Number.isNaN(subObj.order))
      return subObj.order;
    const t = String(subObj?.title || subObj?.name || "")
      .trim()
      .toLowerCase();
    const orderRules = [
      [/বাংলা|bangla/, 10],
      [/ইংরেজি|english/, 20],
      [/তথ্য ও যোগাযোগ|\bict\b/, 30],
      [/সাধারণ গণিত|গণিত|math/, 40],
      [/উচ্চতর গণিত|higher math/, 45],
      [/পদার্থ|physics/, 50],
      [/রসায়ন|chemistry/, 60],
      [/জীববিজ্ঞান|biology/, 70],
      [/উদ্ভিদ|botany/, 72],
      [/প্রাণি|zoology/, 74],
      [/পরিসংখ্যান|statistics/, 80],
      [/বাংলাদেশ ও বিশ্বপরিচয়|সাধারণ জ্ঞান|general knowledge|\bgk\b/, 90],
      [/ইতিহাস|history/, 100],
      [/পৌরনীতি|civics/, 110],
      [/অর্থনীতি|economics/, 120],
      [/যুক্তিবিদ্যা|logic/, 130],
      [/সমাজবিজ্ঞান|সমাজকর্ম|sociology/, 140],
      [/ভূগোল|geography/, 150],
      [/হিসাববিজ্ঞান|accounting/, 160],
      [/ব্যবসায় সংগঠন|management/, 170],
      [/ফিন্যান্স|finance/, 180],
      [/উৎপাদন ব্যবস্থাপনা|marketing/, 190],
      [/ইসলাম|ধর্ম|religion/, 200],
      [/কৃষি|গার্হস্থ্য|agriculture/, 210],
    ];
    for (const [rx, rank] of orderRules) {
      if (rx.test(t)) {
        const isSecondPaper = /২য়|দ্বিতীয়|2nd/.test(t);
        return rank + (isSecondPaper ? 1 : 0);
      }
    }
    return 500;
  };

  const activeSectionTitle = (() => {
    try {
      const cObj = JSON.parse(
        localStorage.getItem("mp_active_course_layout") || "{}",
      );
      return String(
        cObj?.title || localStorage.getItem("medhapulse_student_class") || "",
      ).trim();
    } catch {
      return "";
    }
  })();
  const activeAdmTrack = (() => {
    try {
      return String(
        localStorage.getItem("mp_admission_active_track") || "",
      ).toLowerCase();
    } catch {
      return "";
    }
  })();

  const validSubjects = poolForDedupe
    .filter((s) => {
      if (activeSectionTitle && !subjectMatchesSection(s, activeSectionTitle))
        return false;
      const tLow = String(s.title || s.name || "").toLowerCase();
      if (/admission|university|ভর্তি|বিশ্ববিদ্যালয়/i.test(activeSectionTitle)) {
        if (activeAdmTrack === "unit_a") {
          return (
            /পদার্থ|রসায়ন|জীববিজ্ঞান|উচ্চতর গণিত|তথ্য ও যোগাযোগ|বাংলা|ইংরেজি|physics|chemistry|biology|math|ict|bangla|english/.test(
              tLow,
            ) &&
            !/হিসাব|ফিন্যান্স|ব্যবসায়|ইতিহাস|পৌরনীতি|অর্থনীতি|ভূগোল|সমাজ|সাধারণ জ্ঞান/.test(
              tLow,
            )
          );
        }
        if (activeAdmTrack === "unit_b") {
          return /বাংলা|ইংরেজি|সাধারণ জ্ঞান|ইতিহাস|পৌরনীতি|অর্থনীতি|ভূগোল|সমাজ|bangla|english|gk|history|civics|economics|geography|sociology/.test(
            tLow,
          );
        }
        if (activeAdmTrack === "unit_c") {
          return /বাংলা|ইংরেজি|হিসাব|ফিন্যান্স|ব্যবসায়|উৎপাদন|অর্থনীতি|bangla|english|accounting|finance|business|marketing|economics/.test(
            tLow,
          );
        }
      }
      const key = String(s.title || s.name || "")
        .trim()
        .toLowerCase();
      if (!key || seenSubNames.has(key)) return false;
      seenSubNames.add(key);
      return true;
    })
    .sort((a, b) => {
      const diff = getSubjectCurriculumOrder(a) - getSubjectCurriculumOrder(b);
      if (diff !== 0) return diff;
      return String(a.title || a.name || "").localeCompare(
        String(b.title || b.name || ""),
        "bn",
      );
    });

  const activeSubjectId =
    selectedSubjectFilter !== "all" &&
    validSubjects.some((s) => s.id === selectedSubjectFilter)
      ? selectedSubjectFilter
      : validSubjects[0]?.id || "all";

  const activeSubObj = validSubjects.find((s) => s.id === activeSubjectId);
  const activeSubNameLow = String(
    activeSubObj?.title || activeSubObj?.name || "",
  )
    .trim()
    .toLowerCase();

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const activeModeCategory = (() => {
    try {
      const raw = localStorage.getItem("mp_active_course_layout");
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed?.mode === "job" || parsed?.mode === "admission")
        return parsed.mode;
    } catch {}
    const clsLow = String(userClass || "").toLowerCase();
    if (/job|bcs|bank|ntrca|primary/.test(clsLow)) return "job";
    if (/admission|medical|engineering|varsity/.test(clsLow))
      return "admission";
    return "class";
  })();

  const allCombinedVideos = (() => {
    const seenVidIds = new Set();
    const merged = [];
    for (const v of [...videos, ...autoSyncedVideos]) {
      const vidKey = String(v.videoId || v.id || "").trim();
      if (vidKey && seenVidIds.has(vidKey)) continue;
      if (vidKey) seenVidIds.add(vidKey);
      merged.push(v);
    }
    return merged;
  })();

  const activeSubjectKey = detectSubjectKey(activeSubNameLow);

  const filteredVideos = allCombinedVideos
    .filter((v) => {
      // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
      const plName = String(
        v.playlistName || v.playlistTitle || v.title || "",
      ).trim();
      const vidCat = v.categoryMode || detectCategoryFromPlaylistName(plName);
      if (vidCat !== activeModeCategory) return false;

      if (activeModeCategory === "class") {
        const vidClass =
          v.classLevel || detectClassLevelFromPlaylistName(plName);
        const activeClassLevel = detectClassLevelFromPlaylistName(
          `${userClass || ""} ${activeSubObj?.targetClass || ""} ${activeSubNameLow}`,
        );
        if (
          vidClass !== "all" &&
          activeClassLevel !== "all" &&
          vidClass !== activeClassLevel
        ) {
          return false;
        }
      }

      // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
      if (activeSubjectId === "all") return true;
      if (v.subjectId === activeSubjectId) return true;

      const vSubName = String(v.subjectName || "")
        .trim()
        .toLowerCase();
      if (activeSubNameLow && vSubName && vSubName === activeSubNameLow)
        return true;

      const vidSubKey =
        v.detectedSubjectKey ||
        detectSubjectKey(`${plName} ${v.subjectName || ""} ${v.title || ""}`);
      return Boolean(
        activeSubjectKey && vidSubKey && activeSubjectKey === vidSubKey,
      );
    })
    .sort((a, b) => extractVideoOrderIndex(a) - extractVideoOrderIndex(b));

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
              <span className="text-primary text-xs font-semibold">
                📂 Google Drive ভিডিও / ফোল্ডার ইম্পোর্ট (API ছাড়া)
              </span>
              <button
                type="button"
                onClick={() => setShowDriveAdd((s) => !s)}
                className="btn btn-xs sm:btn-sm btn-primary rounded-full font-semibold text-white"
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
                  className="select select-bordered select-xs sm:select-sm border-primary/25 text-primary rounded-xl font-semibold"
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
                  className="btn btn-xs sm:btn-sm btn-success rounded-xl font-semibold text-white"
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
              <span className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
                🎬 রেকর্ডেড স্মার্ট ক্লাসরুম • বিষয় নির্বাচন করুন
              </span>
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold">
                {filteredVideos.length}টি ভিডিও
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {validSubjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectFilter(sub.id)}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold transition-all duration-200 ${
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
            <p className="text-primary mt-2 text-sm font-semibold">
              স্মার্ট ক্লাসরুম লোড হচ্ছে...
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
