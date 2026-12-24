import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import AdminNavbar from "./AdminNavbar";

const u = (s) =>
  s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );

const TABS = [
  {
    id: "subjects",
    icon: u("🗂️"),
    label: u("সকল বিষয়"),
    path: "/admin/subjects",
  },
  {
    id: "quizzes",
    icon: u("📚"),
    label: u("প্রশ্ন ব্যাংক"),
    path: "/admin/quizzes",
  },
  {
    id: "database",
    icon: u("🗄️"),
    label: u("ডাটাবেজ"),
    path: "/admin/database",
  },
  {
    id: "circulars",
    icon: u("📢"),
    label: u("নিয়োগ বিজ্ঞপ্তি"),
    path: "/admin/circulars",
  },
  {
    id: "students",
    icon: u("👥"),
    label: u("শিক্ষার্থী ও অ্যাক্সেস"),
    path: "/admin/students",
  },
  {
    id: "pdfs",
    icon: u("📄"),
    label: u("PDF লেকচার"),
    path: "/admin/pdfs",
  },
  {
    id: "videos",
    icon: u("🎬"),
    label: u("ভিডিও লেকচার"),
    path: "/admin/videos",
  },
  {
    id: "books",
    icon: u("📖"),
    label: u("পাঠ্যবই ও গাইড"),
    path: "/admin/books",
  },
  {
    id: "animated",
    icon: u("🎥"),
    label: u("অ্যানিমেটেড ভিডিও"),
    path: "/admin/animated-videos",
  },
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
  const navigate = useNavigate();
  const location = useLocation();
  const [medhaVoiceOn, setMedhaVoiceOn] = useState(false);
  const [togglingVoice, setTogglingVoice] = useState(false);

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
      <div className="bg-base-200/95 border-base-300 fixed top-[52px] right-0 left-0 z-40 hidden w-full overflow-x-auto border-b px-2 py-1.5 backdrop-blur-md lg:block">
        <div className="flex w-full min-w-max items-center justify-between gap-1.5">
          {TABS.map((t) => {
            const isActive =
              location.pathname === t.path ||
              (t.id === "quizzes" &&
                (location.pathname === "/admin" ||
                  location.pathname === "/admin/quizzes"));
            const badgeCount = counts[t.id];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (onTabSelect) onTabSelect(t.id);
                  navigate(t.path);
                }}
                className={`btn btn-xs h-7 rounded-full px-2.5 text-[10.5px] font-black whitespace-nowrap ${isActive ? "btn-primary border-amber-400 text-white" : "btn-ghost border-base-300 bg-base-100 text-primary"}`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {typeof badgeCount === "number" && (
                  <span
                    className={`badge badge-xs font-black ${isActive ? "badge-warning text-neutral" : "badge-primary badge-outline"}`}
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
            className={`btn btn-xs h-7 shrink-0 rounded-full border px-3 text-[10.5px] font-black whitespace-nowrap shadow-xs transition-all ${
              medhaVoiceOn
                ? "border-emerald-300 text-white"
                : "text-error border-rose-400/60 bg-rose-500/15 hover:bg-rose-500 hover:text-white"
            }`}
            title={u("ইউজারদের জন্য মেধা ভয়েস AI চালু বা বন্ধ করুন")}
          >
            <span>{medhaVoiceOn ? u("🎙️") : u("🔇")}</span>
            <span>{medhaVoiceOn ? u("মেধা AI: ON") : u("মেধা AI: OFF")}</span>
          </button>
        </div>
      </div>
      <div className="hidden h-[40px] w-full shrink-0 lg:block" />
    </>
  );
}
