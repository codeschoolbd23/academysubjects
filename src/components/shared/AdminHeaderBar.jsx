import HeaderHomeButton from "./HeaderHomeButton";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import AdminNavbar from "./AdminNavbar";

const TABS = [
  { id: "quizzes", icon: "📚", label: "প্রশ্ন ব্যাংক", path: "/admin/quizzes" },
  {
    id: "circulars",
    icon: "📢",
    label: "নিয়োগ বিজ্ঞপ্তি",
    path: "/admin/circulars",
  },
  { id: "students", icon: "👥", label: "শিক্ষার্থী", path: "/admin/students" },
  { id: "messages", icon: "✉️", label: "মেসেজ ইনবক্স", path: "/admin/messages" },
  { id: "payments", icon: "💳", label: "পেমেন্ট", path: "/admin/payments" },
  { id: "pdfs", icon: "📄", label: "PDF লেকচার", path: "/admin/pdfs" },
  { id: "videos", icon: "🎬", label: "ভিডিও লেকচার", path: "/admin/videos" },
  { id: "books", icon: "📖", label: "পাঠ্যবই ও গাইড", path: "/admin/books" },
  {
    id: "animated",
    icon: "🎥",
    label: "অ্যানিমেটেড ভিডিও",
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
        onOpenProfile={() => navigate("/admin/profile")}
        onGoStudentView={() => navigate("/home")}
        onLogout={async () => {
          await signOut(auth);
          navigate("/");
        }}
      />
      <div className="bg-base-200/95 border-base-300 fixed top-[52px] right-0 left-0 z-40 w-full overflow-x-auto border-b px-2 py-1.5 backdrop-blur-md">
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
        </div>
      </div>
    </>
  );
}
