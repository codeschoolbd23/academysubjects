import ThemeModeToggle from "../../components/shared/ThemeModeToggle.jsx";
import { useNavigate, useLocation } from "react-router-dom";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function IsolatedSectionShell({
  title,
  subtitle,
  badge,
  permissions,
  isAdmin,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { key: "portal", label: "হোম ও প্রিফেস", path: "/portal", visible: true },
    {
      key: "student",
      label: "Student (1-12)",
      path: "/section/student",
      visible: isAdmin || Boolean(permissions?.student),
    },
    {
      key: "admission",
      label: "Admission",
      path: "/section/admission",
      visible: isAdmin || Boolean(permissions?.admission),
    },
    {
      key: "job",
      label: "Job Portal",
      path: "/section/job",
      visible: isAdmin || Boolean(permissions?.job),
    },
    {
      key: "admin",
      label: "Admin Panel",
      path: "/section/admin",
      visible: Boolean(isAdmin),
    },
  ].filter((item) => item.visible);

  return (
    <div className="bg-base-200/50 flex min-h-screen w-full flex-col font-sans">
      <header
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="navbar sticky top-0 z-50 min-h-[54px] w-full border-b-2 border-amber-400/70 px-2.5 py-1.5 text-white shadow-md sm:px-5"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2">
          <div
            onClick={() => navigate("/portal")}
            className="flex cursor-pointer items-center gap-2"
          >
            <MedhaPulseLogo size="sm" />
            {badge && (
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold tracking-wider uppercase">
                {badge}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {navItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`btn btn-xs sm:btn-sm rounded-full font-semibold whitespace-nowrap transition ${
                      active
                        ? "btn-warning text-neutral shadow-xs"
                        : "border-white/25 bg-white/15 text-white hover:border-amber-400 hover:bg-white/25"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="btn btn-xs sm:btn-sm btn-outline hover:text-neutral rounded-full border-amber-300/80 font-semibold whitespace-nowrap text-amber-200 hover:border-amber-300 hover:bg-amber-300"
              >
                👤 প্রোফাইল ও পারমিশন স্ট্যাটাস
              </button>
            </nav>

            <div className="flex shrink-0 items-center pl-1">
              <ThemeModeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-2 pt-3 text-left sm:px-4">
        <div className="card border-primary/15 bg-base-100 flex flex-col gap-1.5 rounded-2xl border p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div>
            <h1 className="text-primary text-base font-semibold sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="text-base-content/75 mt-0.5 text-xs font-semibold sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-2 py-3 sm:px-4">
        {children}
      </main>
    </div>
  );
}
