import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import AdminNavbar from "./AdminNavbar";

export const ADMIN_TABS = [
  { id: "quizzes", icon: "📚", label: "প্রশ্ন ব্যাংক", path: "/admin/quizzes" },
  { id: "circulars", icon: "📢", label: "নিয়োগ বিজ্ঞপ্তি", path: "/admin/circulars" },
  { id: "students", icon: "👥", label: "শিক্ষার্থী", path: "/admin/students" },
  { id: "messages", icon: "✉️", label: "মেসেজ ইনবক্স", path: "/admin/messages" },
  { id: "payments", icon: "💳", label: "পেমেন্ট", path: "/admin/payments" },
  { id: "pdfs", icon: "📄", label: "PDF লেকচার", path: "/admin/pdfs" },
  { id: "videos", icon: "🎬", label: "ভিডিও লেকচার", path: "/admin/videos" },
  { id: "books", icon: "📖", label: "পাঠ্যবই ও গাইড", path: "/admin/books" },
  { id: "animated", icon: "🎥", label: "অ্যানিমেটেড ভিডিও", path: "/admin/animated-videos" },
];

export default function AdminHeaderBar({
  adminSector = "academic",
  setAdminSector,
  adminClassFilter = "all",
  setAdminClassFilter,
  CLASS_OPTIONS = ["ষষ্ঠ শ্রেণি", "সপ্তম শ্রেণি", "অষ্টম শ্রেণি", "নবম-দশম শ্রেণি", "একাদশ-দ্বাদশ"],
  pendingCount = 0,
  counts = {},
  onTabSelect,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const normalizedClasses = CLASS_OPTIONS.map((c) => (typeof c === "string" ? c : c.label));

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
        onLogout={handleLogout}
      />

      <div className="fixed top-[56px] right-0 left-0 z-40 p-0 pb-2 shadow-xs">
        <div className="right-0 left-0 mx-0 flex w-full max-w-none items-center justify-between gap-px">
          {ADMIN_TABS.map((t) => {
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
                className={`group flex flex-auto cursor-pointer items-center justify-center gap-0.5 rounded-md border-2 px-[3px] py-1 text-[9.5px] font-black tracking-tighter whitespace-nowrap transition lg:text-[10.5px] xl:text-[11px] ${
                  isActive ? "border" : " "
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {typeof badgeCount === "number" && (
                  <span
                    className={`ml-0.5 rounded px-0 py-0 text-[9px] font-black ${isActive ? " " : " "}`}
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
