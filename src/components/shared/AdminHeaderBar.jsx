import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
  collection,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import AdminNavbar from "./AdminNavbar";

const TABS = [
  {
    id: "subjects",
    icon: "🗂️",
    label: "সকল বিষয়",
    path: "/admin/subjects",
  },
  {
    id: "quizzes",
    icon: "📚",
    label: "প্রশ্ন ব্যাংক",
    path: "/admin/quizzes",
  },
  {
    id: "database",
    icon: "🗄️",
    label: "Database Control",
    path: "/admin/database",
  },
  {
    id: "circulars",
    icon: "📢",
    label: "সার্কুলার",
    path: "/admin/circulars",
  },
  {
    id: "students",
    icon: "👥",
    label: "শিক্ষার্থী ও অ্যাক্সেস",
    path: "/admin/students",
  },
  {
    id: "pdfs",
    icon: "📄",
    label: "PDF লেকচার শিট",
    path: "/admin/pdfs",
  },
  {
    id: "videos",
    icon: "🎬",
    label: "ম্মার্ট ক্লাসরুম",
    path: "/admin/videos",
  },
  {
    id: "books",
    icon: "📖",
    label: "পাঠ্যবই ও গাইড",
    path: "/admin/books",
  },
  {
    id: "animated",
    icon: "🎥",
    label: "অ্যানিমেটেড ভিডিও",
    path: "/admin/animated-videos",
  },
];

const DB_HOVER_ITEMS = [
  {
    id: "overview",
    icon: "📊",
    label: "Database Overview & Admin Info",
  },
  {
    id: "quiz_subject",
    icon: "📚",
    label: "Subject & Quiz Information",
  },
  {
    id: "media_info",
    icon: "🎬",
    label: "PDF, Lecture, Video, YT & Books",
  },
  {
    id: "students",
    icon: "👥",
    label: "Student List & Activity Progress",
  },
  {
    id: "safety",
    icon: "🛡️",
    label: "Adult / XXX Activity Monitor",
  },
  {
    id: "maintenance",
    icon: "🔗",
    label: "Orphan Return/Delete & Merge",
  },
  { id: "reset", icon: "⚠️", label: "Reset Quiz & Database Data" },
];
export default function AdminHeaderBar({
  adminSector = "academic",
  setAdminSector,
  adminClassFilter = "all",
  setAdminClassFilter,
  CLASS_OPTIONS = [],
  pendingCount = 0,
  counts = {},
  onTabSelect,
}) {
  useEffect(() => {
    Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "roll_lookup")),
    ])
      .then(([uSnap, rSnap]) => {
        if (!uSnap.size) return;
        const validUids = new Set(uSnap.docs.map((d) => d.id));
        const validEmails = new Set(
          uSnap.docs
            .map((d) =>
              String(d.data()?.email || d.data()?.authLoginEmail || "")
                .trim()
                .toLowerCase(),
            )
            .filter(Boolean),
        );
        rSnap.docs.forEach((d) => {
          const rd = d.data() || {};
          const rEm = String(rd.email || rd.authLoginEmail || "")
            .trim()
            .toLowerCase();
          if (
            (!rd.uid || !validUids.has(rd.uid)) &&
            (!rEm || !validEmails.has(rEm))
          ) {
            setDoc(d.ref, {
              deleted: true,
              roll: "",
              email: "",
              authLoginEmail: "",
              phone: "",
              mobile: "",
              name: "",
            })
              .then(() => deleteDoc(d.ref))
              .catch(() => {});
          }
        });
      })
      .catch(() => {});
  }, []);

  const navigate = useNavigate();
  const location = useLocation();
  const [medhaVoiceOn, setMedhaVoiceOn] = useState(false);
  const [togglingVoice, setTogglingVoice] = useState(false);
  const [dbHoverOpen, setDbHoverOpen] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "jobCirculars", "medha_voice_config"),
      (snap) => {
        setMedhaVoiceOn(snap.exists() ? Boolean(snap.data()?.enabled) : false);
      },
      () => {},
    );
    return () => unsub();
  }, []);

  const toggleMedhaVoice = async () => {
    if (togglingVoice) return;
    setTogglingVoice(true);
    const nextVal = !medhaVoiceOn;
    try {
      await setDoc(
        doc(db, "jobCirculars", "medha_voice_config"),
        {
          enabled: nextVal,
          isSystemConfig: true,
          title: "__MEDHA_VOICE_CONFIG__",
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setMedhaVoiceOn(nextVal);
    } catch (err) {
      alert("Switch update error: " + err.message);
    } finally {
      setTogglingVoice(false);
    }
  };

  const normalizedClasses = CLASS_OPTIONS.map((c) =>
    typeof c === "string" ? c : c.label,
  );

  return (
    <>
      <AdminNavbar
        adminSector={adminSector}
        setAdminSector={setAdminSector || (() => navigate("/admin/quizzes"))}
        adminClassFilter={adminClassFilter}
        setAdminClassFilter={
          setAdminClassFilter || (() => navigate("/admin/quizzes"))
        }
        CLASS_OPTIONS={normalizedClasses}
        pendingCount={pendingCount}
        tabs={TABS}
        counts={counts}
        onTabSelect={onTabSelect}
        onOpenProfile={() => navigate("/admin/profile")}
        onGoStudentView={() => navigate("/home")}
        onLogout={async () => {
          await signOut(auth);
          navigate("/");
        }}
      />
      <div className="bg-base-200/95 border-base-300 fixed top-[52px] right-0 left-0 z-40 hidden w-full overflow-visible border-b px-2 py-1.5 backdrop-blur-md lg:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-1">
          {TABS.map((t) => {
            const isActive =
              location.pathname === t.path ||
              (t.id === "quizzes" &&
                (location.pathname === "/admin" ||
                  location.pathname === "/admin/quizzes"));
            const badgeCount = counts[t.id];
            if (t.id === "database") {
              return (
                <div
                  key={t.id}
                  className="relative"
                  onMouseEnter={() => setDbHoverOpen(true)}
                  onMouseLeave={() => setDbHoverOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => navigate("/admin/database")}
                    className={`btn btn-xs h-7 rounded-full px-2.5 text-[10px] font-semibold whitespace-nowrap ${isActive ? "btn-primary border-amber-400 text-white shadow-sm" : "btn-ghost border-base-300 bg-base-100 text-primary hover:bg-indigo-50"}`}
                  >
                    <span>{t.icon}</span>
                    <span>{t.label}</span>
                    <span className="text-[9px] opacity-75">▾</span>
                  </button>
                  {dbHoverOpen && (
                    <div className="absolute top-full left-0 z-50 w-72 pt-1.5">
                      <div className="border-primary/20 bg-base-100 rounded-2xl border-2 p-2 shadow-2xl">
                        <div className="border-b px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-indigo-950 uppercase">
                          Database Control Menu
                        </div>
                        <div className="mt-1.5 flex flex-col gap-1">
                          {DB_HOVER_ITEMS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setDbHoverOpen(false);
                                navigate(`/admin/database?section=${item.id}`);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-extrabold text-slate-800 transition-all hover:bg-indigo-600 hover:text-white"
                            >
                              <span className="text-sm">{item.icon}</span>
                              <span className="truncate">{item.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (onTabSelect) onTabSelect(t.id);
                  navigate(t.path);
                }}
                className={`btn btn-xs h-7 shrink rounded-full px-2 text-[10px] font-semibold whitespace-nowrap ${isActive ? "btn-primary border-amber-400 text-white" : "btn-ghost border-base-300 bg-base-100 text-primary"}`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {typeof badgeCount === "number" && (
                  <span
                    className={`badge badge-xs font-semibold ${isActive ? "badge-warning text-neutral" : "badge-primary badge-outline"}`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            disabled={togglingVoice}
            onClick={toggleMedhaVoice}
            style={
              medhaVoiceOn
                ? {
                    background:
                      "linear-gradient(125deg, #065f46 0%, #059669 100%)",
                  }
                : {}
            }
            className={`btn btn-xs h-7 shrink-0 rounded-full border px-2 text-[10px] font-semibold whitespace-nowrap shadow-xs transition-all ${medhaVoiceOn ? "border-emerald-300 text-white" : "text-error border-rose-400/60 bg-rose-500/15 hover:bg-rose-500 hover:text-white"}`}
          >
            <span>{medhaVoiceOn ? "🎙️" : "🔇"}</span>
            <span>{medhaVoiceOn ? "মেধা AI: ON" : "মেধা AI: OFF"}</span>
          </button>
        </div>
      </div>
      <div className="hidden h-[40px] w-full shrink-0 lg:block" />
    </>
  );
}
