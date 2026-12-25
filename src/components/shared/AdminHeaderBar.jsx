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
    icon: u("\uD83D\uDDC2\uFE0F"),
    label: u("\u09B8\u0995\u09B2 \u09AC\u09BF\u09B7\u09DF"),
    path: "/admin/subjects",
  },
  {
    id: "quizzes",
    icon: u("\uD83D\uDCDA"),
    label: u(
      "\u09AA\u09CD\u09B0\u09B6\u09CD\u09A8 \u09AC\u09CD\u09AF\u09BE\u0982\u0995",
    ),
    path: "/admin/quizzes",
  },
  {
    id: "database",
    icon: u("\uD83D\uDDC4\uFE0F"),
    label: "Database Control",
    path: "/admin/database",
  },
  {
    id: "circulars",
    icon: u("\uD83D\uDCE2"),
    label: u(
      "\u09A8\u09BF\u09DF\u09CB\u0997 \u09AC\u09BF\u099C\u09CD\u099E\u09AA\u09CD\u09A4\u09BF",
    ),
    path: "/admin/circulars",
  },
  {
    id: "students",
    icon: u("\uD83D\uDC65"),
    label: u(
      "\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0 \u0993 \u0985\u09CD\u09AF\u09BE\u0995\u09CD\u09B8\u09C7\u09B8",
    ),
    path: "/admin/students",
  },
  {
    id: "pdfs",
    icon: u("\uD83D\uDCC4"),
    label: u("PDF \u09B2\u09C7\u0995\u099A\u09BE\u09B0"),
    path: "/admin/pdfs",
  },
  {
    id: "videos",
    icon: u("\uD83C\uDFAC"),
    label: u(
      "\u09AD\u09BF\u09A1\u09BF\u0993 \u09B2\u09C7\u0995\u099A\u09BE\u09B0",
    ),
    path: "/admin/videos",
  },
  {
    id: "books",
    icon: u("\uD83D\uDCD6"),
    label: u(
      "\u09AA\u09BE\u09A0\u09CD\u09AF\u09AC\u0987 \u0993 \u0997\u09BE\u0987\u09A1",
    ),
    path: "/admin/books",
  },
  {
    id: "animated",
    icon: u("\uD83C\uDFA5"),
    label: u(
      "\u0985\u09CD\u09AF\u09BE\u09A8\u09BF\u09AE\u09C7\u099F\u09C7\u09A1 \u09AD\u09BF\u09A1\u09BF\u0993",
    ),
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
      <div className="bg-base-200/95 border-base-300 fixed top-[52px] right-0 left-0 z-40 hidden w-full overflow-x-hidden border-b px-1.5 py-1 backdrop-blur-md lg:block">
        <div className="flex w-full items-center justify-between gap-1">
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
                className={`btn btn-xs h-7 shrink rounded-full px-1.5 text-[9.5px] font-black whitespace-nowrap ${isActive ? "btn-primary border-amber-400 text-white" : "btn-ghost border-base-300 bg-base-100 text-primary"}`}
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
            className={`btn btn-xs h-7 shrink-0 rounded-full border px-2 text-[9.5px] font-black whitespace-nowrap shadow-xs transition-all ${
              medhaVoiceOn
                ? "border-emerald-300 text-white"
                : "text-error border-rose-400/60 bg-rose-500/15 hover:bg-rose-500 hover:text-white"
            }`}
          >
            <span>
              {medhaVoiceOn ? u("\uD83C\uDF99\uFE0F") : u("\uD83D\uDD07")}
            </span>
            <span>
              {medhaVoiceOn
                ? u("\u09AE\u09C7\u09A7\u09BE AI: ON")
                : u("\u09AE\u09C7\u09A7\u09BE AI: OFF")}
            </span>
          </button>
        </div>
      </div>
      <div className="hidden h-[40px] w-full shrink-0 lg:block" />
    </>
  );
}
