import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminNavbar({
  adminSector = "academic",
  setAdminSector,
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
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const moreMenuRef = useRef(null);

  // বাইরে ক্লিক করলে ডেস্কটপ থ্রি-ডট মেনু বন্ধ হবে
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setDesktopMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMobileAction = (callback) => {
    setMobileMenuOpen(false);
    if (typeof callback === "function") callback();
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
      {/* ওপরে ৩ রঙের স্মার্ট স্ট্রিপ */}
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* ১. বামপাশে লোগো ও টাইটেল */}
        <div
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
        >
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

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm sm:text-lg font-black tracking-tight text-white leading-none whitespace-nowrap">
                একাডেমিক-সমাধান
              </span>
              <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 !rounded-full text-[8px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shrink-0">
                ADMIN
              </span>
            </div>
            <span className="block text-[10px] font-semibold text-amber-200/90 mt-1 whitespace-nowrap">
              অ্যাডমিন কন্ট্রোল ড্যাশবোর্ড
            </span>
          </div>
        </div>
        {/* ২. ডেস্কটপ ভিউ কন্ট্রোল বার: প্রথমে অনুমোদন, এরপর সেক্টর বাটন ও ড্রপডাউন */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {/* ১ম: অনুমোদন বাটন */}
          <button
            type="button"
            onClick={() => navigate("/admin/approval")}
            className="group relative inline-flex items-center gap-1.5 bg-white/10 hover:bg-yellow-400 text-white hover:text-[#000080] border border-white/25 hover:border-yellow-300 border-b-2 border-b-sky-400 text-xs font-extrabold px-3 py-2 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              className="w-3.5 h-3.5 text-sky-300 group-hover:text-[#000080]"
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

          {/* ২য়: ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="flex items-center bg-[#000045] p-1 border border-white/25">
              {[
                { id: "academic", label: "🎓 একাডেমিক" },
                { id: "admission", label: "🎯 অ্যাডমিশন" },
                { id: "job", label: "💼 জব" },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setAdminSector(sec.id);
                    if (setAdminClassFilter) setAdminClassFilter("all");
                  }}
                  className={`px-2.5 py-1.5 text-xs font-black transition whitespace-nowrap cursor-pointer ${
                    adminSector === sec.id
                      ? "bg-yellow-400 text-[#000080] border-b-2 border-red-600 shadow-xs"
                      : "text-white/80 hover:text-yellow-300"
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {/* ৩য়: শ্রেণি / ক্যাটাগরি ফিল্টার ড্রপডাউন */}
          {setAdminClassFilter && (
            <select
              value={adminClassFilter || "all"}
              onChange={(e) => setAdminClassFilter(e.target.value)}
              className="max-w-[160px] bg-[#000050] hover:bg-[#000040] text-yellow-300 border border-white/25 border-b-2 border-b-yellow-400 text-xs font-extrabold px-2.5 py-2 focus:outline-none cursor-pointer transition truncate"
            >
              <option value="all" className="text-gray-900 bg-white">
                {adminSector === "job"
                  ? "💼 সকল জব ক্যাটাগরি"
                  : adminSector === "admission"
                    ? "🎯 সকল ভর্তি পরীক্ষা"
                    : "🎓 সকল শ্রেণি"}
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

          {/* ৪র্থ: ডেস্কটপ থ্রি-ডট (⋮) মেনু */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setDesktopMoreOpen((prev) => !prev)}
              title="আরও অপশন (প্রোফাইল, স্টুডেন্ট ভিউ, লগআউট)"
              aria-label="আরও অপশন"
              className="w-9 h-9 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 border-2 border-white/80 !rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <circle cx="12" cy="5" r="2.2" />
                <circle cx="12" cy="12" r="2.2" />
                <circle cx="12" cy="19" r="2.2" />
              </svg>
            </button>

            {desktopMoreOpen && (
              <div className="absolute right-0 mt-2.5 w-52 bg-white border-2 border-[#000080] border-b-4 border-b-red-600 shadow-2xl z-50 overflow-hidden text-left">
                <div className="w-full h-1 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="p-1.5 space-y-1">
                  {onOpenProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 transition-colors cursor-pointer"
                    >
                      <span>👤</span>
                      <span>অ্যাডমিন প্রোফাইল</span>
                    </button>
                  )}

                  {onGoStudentView && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onGoStudentView();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-black text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <span>👁️</span>
                      <span>স্টুডেন্ট ভিউ</span>
                    </button>
                  )}

                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-black text-red-600 hover:bg-red-600 hover:text-yellow-300 border-t border-slate-100 transition-colors cursor-pointer"
                    >
                      <span>⏻</span>
                      <span>লগআউট</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ৩. মোবাইল ও ট্যাবলেট থ্রি-লাইন মেনু বাটন */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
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

      {/* ৪. মোবাইল ও ট্যাবলেট ড্রপডাউন মেনু */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#000055] border-t-2 border-yellow-400 px-4 py-4 space-y-3 shadow-2xl text-left">
          {/* ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="grid grid-cols-3 gap-1.5 bg-[#000038] p-1 border border-white/20">
              {[
                { id: "academic", label: "🎓 একাডেমিক" },
                { id: "admission", label: "🎯 অ্যাডমিশন" },
                { id: "job", label: "💼 জব" },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setAdminSector(sec.id);
                    if (setAdminClassFilter) setAdminClassFilter("all");
                  }}
                  className={`py-2 text-xs font-black transition cursor-pointer ${
                    adminSector === sec.id
                      ? "bg-yellow-400 text-[#000080] border-b-2 border-red-600"
                      : "text-white/80 hover:text-yellow-300"
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {/* শ্রেণি বা ক্যাটাগরি ফিল্টার */}
          {setAdminClassFilter && (
            <select
              value={adminClassFilter || "all"}
              onChange={(e) => {
                setAdminClassFilter(e.target.value);
                setMobileMenuOpen(false);
              }}
              className="w-full bg-[#000038] text-yellow-300 border-2 border-yellow-400/50 text-xs font-extrabold px-3 py-2.5 focus:outline-none"
            >
              <option value="all" className="text-gray-900 bg-white">
                {adminSector === "job"
                  ? "💼 সকল জব ক্যাটাগরি"
                  : adminSector === "admission"
                    ? "🎯 সকল ভর্তি পরীক্ষা"
                    : "🎓 সকল শ্রেণি"}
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
