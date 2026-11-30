import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminNavbar({
  adminClassFilter,
  setAdminClassFilter,
  CLASS_OPTIONS = [],
  pendingCount = 0,
  onOpenProfile,
  onGoStudentView,
  onLogout,
}) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = (callback) => {
    setMobileMenuOpen(false);
    if (typeof callback === "function") callback();
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white !rounded-full flex items-center justify-center shrink-0 shadow-md">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4.5 h-4.5 sm:w-5 sm:h-5"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-sm sm:text-xl font-black tracking-tight text-white leading-none truncate">
                একাডেমিক-সমাধান
              </span>
              <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 !rounded-full text-[8px] sm:text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shrink-0">
                ADMIN
              </span>
            </div>
            <span className="block text-[10px] sm:text-xs font-semibold text-amber-200/90 mt-1 truncate">
              অ্যাডমিন কন্ট্রোল ড্যাশবোর্ড
            </span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/admin/approval")}
            className="group relative inline-flex items-center gap-1.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 hover:border-yellow-300 border-b-2 border-b-sky-400 text-sm font-extrabold px-3.5 py-2 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              className="w-4 h-4 text-sky-300 group-hover:text-[#000080]"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>অনুমোদন</span>
            {pendingCount > 0 && (
              <span className="bg-red-600 text-white !rounded-full text-[10px] font-black px-1.5 py-0.2 animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>

          {setAdminClassFilter && (
            <select
              value={adminClassFilter || "all"}
              onChange={(e) => setAdminClassFilter(e.target.value)}
              className="bg-[#000050] hover:bg-[#000040] text-yellow-300 border border-white/25 border-b-2 border-b-yellow-400 text-sm font-extrabold px-3 py-2 focus:outline-none cursor-pointer transition"
            >
              <option value="all" className="text-gray-900 bg-white">
                🎓 সকল শ্রেণি
              </option>
              {CLASS_OPTIONS.map((cls) => (
                <option
                  key={cls}
                  value={cls}
                  className="text-gray-900 bg-white"
                >
                  {cls}
                </option>
              ))}
            </select>
          )}

          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              title="অ্যাডমিন প্রোফাইল"
              className="w-10 h-10 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border border-white/25 !rounded-full flex items-center justify-center hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-4.5 h-4.5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          )}

          {onGoStudentView && (
            <button
              type="button"
              onClick={onGoStudentView}
              className="group inline-flex items-center gap-1.5 bg-white/10 hover:bg-emerald-500 text-white border border-white/25 hover:border-emerald-300 !rounded-xl text-sm font-extrabold px-3.5 py-2 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="w-4 h-4 text-amber-300 group-hover:text-white"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>স্টুডেন্ট ভিউ</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="লগআউট"
              aria-label="লগআউট"
              className="group w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-600 hover:to-rose-700 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4.5 h-4.5 group-hover:rotate-12 transition-transform"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="মেনু খুলুন"
            className="relative w-10 h-10 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border-2 border-yellow-400/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            {pendingCount > 0 && !mobileMenuOpen && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white !rounded-full text-[9px] font-black px-1.5 py-0.2 border border-white animate-pulse">
                {pendingCount}
              </span>
            )}

            {mobileMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="w-5 h-5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="w-5 h-5"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#000055] border-t-2 border-yellow-400 px-4 py-4 space-y-3 shadow-2xl text-left">
          {setAdminClassFilter && (
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mb-1">
                শ্রেণি নির্বাচন করুন
              </label>
              <select
                value={adminClassFilter || "all"}
                onChange={(e) => {
                  setAdminClassFilter(e.target.value);
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-[#000038] text-yellow-300 border-2 border-yellow-400/50 text-xs font-extrabold px-3 py-2.5 focus:outline-none"
              >
                <option value="all" className="text-gray-900 bg-white">
                  🎓 সকল শ্রেণি
                </option>
                {CLASS_OPTIONS.map((cls) => (
                  <option
                    key={cls}
                    value={cls}
                    className="text-gray-900 bg-white"
                  >
                    {cls}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              handleMobileAction(() => navigate("/admin/approval"))
            }
            className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border-l-4 border-l-sky-400 text-xs font-black transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>🛡️</span>
              <span>শিক্ষার্থী অনুমোদন</span>
            </span>
            {pendingCount > 0 && (
              <span className="bg-red-600 text-white !rounded-full text-[10px] font-black px-2 py-0.5">
                {pendingCount} জন অপেক্ষমাণ
              </span>
            )}
          </button>

          {onOpenProfile && (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenProfile)}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border-l-4 border-l-yellow-400 text-xs font-black transition-colors cursor-pointer"
            >
              <span>👤</span>
              <span>অ্যাডমিন প্রোফাইল</span>
            </button>
          )}

          {onGoStudentView && (
            <button
              type="button"
              onClick={() => handleMobileAction(onGoStudentView)}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 bg-white/10 hover:bg-emerald-500 text-white border-l-4 border-l-emerald-400 text-xs font-black transition-colors cursor-pointer"
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={() => handleMobileAction(onLogout)}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 text-white border-b-2 border-yellow-300 text-xs font-black shadow-md cursor-pointer"
            >
              <span>⏻</span>
              <span>লগআউট</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
