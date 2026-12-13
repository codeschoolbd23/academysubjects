import ThemeModeToggle from "../../components/shared/ThemeModeToggle.jsx";
import { useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function IsolatedSectionShell({ title, subtitle, badge, permissions, isAdmin, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { key: "portal", label: "হোম ও প্রিফেস", path: "/portal", visible: true },
    { key: "student", label: "Student (1-12)", path: "/section/student", visible: isAdmin || Boolean(permissions?.student) },
    { key: "admission", label: "Admission", path: "/section/admission", visible: isAdmin || Boolean(permissions?.admission) },
    { key: "job", label: "Job Portal", path: "/section/job", visible: isAdmin || Boolean(permissions?.job) },
    { key: "admin", label: "Admin Panel", path: "/section/admin", visible: Boolean(isAdmin) }
  ].filter((item) => item.visible);

  return (
    <div className="min-h-screen w-full flex flex-col">
      <header className="sticky top-0 z-50 w-full px-2 sm:px-4 py-2 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div onClick={() => navigate("/portal")} className="flex cursor-pointer items-center gap-2">
            <MedhaPulseLogo size="sm" />
            <span className="rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{badge}</span>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold whitespace-nowrap transition ${active ? "ring-2 " : ""}`}
                >
                  {item.label}
                </button>
              );
            })}
            <button type="button" onClick={() => navigate("/profile")}>
              👤 ???????? ? ???????? ?????
            </button>
          </nav>
</div>
        <div className="flex shrink-0 items-center pr-1.5"><ThemeModeToggle /></div>
    </header>

      <div className="mx-auto w-full max-w-7xl px-2 sm:px-4 pt-3">
        <div className="rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-xl font-black">{title}</h1>
            <p className="text-xs sm:text-sm">{subtitle}</p>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-2 sm:px-4 py-3">{children}</main>
    </div>
  );
}