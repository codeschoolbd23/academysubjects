import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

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
    <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] text-white shadow-lg">
      {/* ওপরে ৩ রঙের স্মার্ট স্ট্রিপ */}
      <div className="flex h-1 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6">
        {/* ১. বামপাশে লোগো ও টাইটেল */}
        <div
          onClick={() => navigate("/admin")}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <div>
            <div className="flex items-center gap-1.5">
              <MedhaPulseLogo subtitle="অ্যাডমিন কন্ট্রোল ড্যাশবোর্ড" />
              <span className="shrink-0 rounded-full border border-yellow-300/70 bg-red-600 px-2 py-0.5 text-[8px] leading-none font-black tracking-widest text-yellow-300 uppercase">
                ADMIN
              </span>
            </div>
          </div>
        </div>
        {/* ২. ডেস্কটপ ভিউ কন্ট্রোল বার: প্রথমে অনুমোদন, এরপর সেক্টর বাটন ও ড্রপডাউন */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {/* ১ম: অনুমোদন বাটন */}
          <button
            type="button"
            onClick={() => navigate("/admin/approval")}
            className="group relative inline-flex items-center gap-1.5 border border-b-2 border-white/25 border-b-sky-400 bg-white/10 px-3 py-2 text-xs font-extrabold whitespace-nowrap text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-yellow-300 hover:bg-yellow-400 hover:text-[#000080]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              className="h-3.5 w-3.5 text-sky-300 group-hover:text-[#000080]"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>অনুমোদন</span>
            {pendingCount > 0 && (
              <span className="py-0.2 animate-pulse rounded-full bg-red-600 px-1.5 text-[10px] font-black text-white">
                {pendingCount}
              </span>
            )}
          </button>

          {/* ২য়: ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="flex items-center border border-white/25 bg-[#000045] p-1">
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
                  className={`px-2.5 py-1.5 text-xs font-black whitespace-nowrap transition ${
                    adminSector === sec.id
                      ? "border-b-2 border-red-600 bg-yellow-400 text-[#000080] shadow-xs"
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
              className="max-w-[160px] truncate border border-b-2 border-white/25 border-b-yellow-400 bg-[#000050] px-2.5 py-2 text-xs font-extrabold text-yellow-300 transition hover:bg-[#000040] focus:outline-none"
            >
              <option value="all" className="bg-white text-gray-900">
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
                  className="bg-white text-gray-900"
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
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/80 bg-yellow-400 text-[#000080] shadow-md transition-all duration-200 hover:scale-105 hover:bg-red-600 hover:text-yellow-300"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <circle cx="12" cy="5" r="2.2" />
                <circle cx="12" cy="12" r="2.2" />
                <circle cx="12" cy="19" r="2.2" />
              </svg>
            </button>

            {desktopMoreOpen && (
              <div className="absolute right-0 z-50 mt-2.5 w-52 overflow-hidden border-2 border-b-4 border-[#000080] border-b-red-600 bg-white text-left shadow-2xl">
                <div className="flex h-1 w-full">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="space-y-1 p-1.5">
                  {onOpenProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onOpenProfile();
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2.5 text-xs font-black text-[#000080] transition-colors hover:bg-[#000080] hover:text-yellow-300"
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
                      className="flex w-full items-center gap-2.5 px-3 py-2.5 text-xs font-black text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white"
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
                      className="flex w-full items-center gap-2.5 border-t border-slate-100 px-3 py-2.5 text-xs font-black text-red-600 transition-colors hover:bg-red-600 hover:text-yellow-300"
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
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="মেনু খুলুন"
            className="relative flex h-10 w-10 items-center justify-center border-2 border-yellow-400/60 bg-white/10 text-yellow-300 transition-colors hover:bg-yellow-400 hover:text-[#000080]"
          >
            {pendingCount > 0 && !mobileMenuOpen && (
              <span className="py-0.2 absolute -top-1.5 -right-1.5 animate-pulse rounded-full border border-white bg-red-600 px-1.5 text-[9px] font-black text-white">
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
                className="h-5 w-5"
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
                className="h-5 w-5"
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
        <div className="space-y-3 border-t-2 border-yellow-400 bg-[#000055] px-4 py-4 text-left shadow-2xl lg:hidden">
          {/* ৩টি সেক্টর বাটন */}
          {setAdminSector && (
            <div className="grid grid-cols-3 gap-1.5 border border-white/20 bg-[#000038] p-1">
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
                  className={`py-2 text-xs font-black transition ${
                    adminSector === sec.id
                      ? "border-b-2 border-red-600 bg-yellow-400 text-[#000080]"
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
              className="w-full border-2 border-yellow-400/50 bg-[#000038] px-3 py-2.5 text-xs font-extrabold text-yellow-300 focus:outline-none"
            >
              <option value="all" className="bg-white text-gray-900">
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
                  className="bg-white text-gray-900"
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
            className="flex w-full items-center justify-between border-l-4 border-l-sky-400 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white transition-colors hover:bg-yellow-400 hover:text-[#000080]"
          >
            <span className="flex items-center gap-2">
              <span>🛡️</span>
              <span>শিক্ষার্থী অনুমোদন</span>
            </span>
            {pendingCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                {pendingCount} জন অপেক্ষমাণ
              </span>
            )}
          </button>

          {onOpenProfile && (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenProfile)}
              className="flex w-full items-center gap-2 border-l-4 border-l-yellow-400 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white transition-colors hover:bg-yellow-400 hover:text-[#000080]"
            >
              <span>👤</span>
              <span>অ্যাডমিন প্রোফাইল</span>
            </button>
          )}

          {onGoStudentView && (
            <button
              type="button"
              onClick={() => handleMobileAction(onGoStudentView)}
              className="flex w-full items-center gap-2 border-l-4 border-l-emerald-400 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white transition-colors hover:bg-emerald-500"
            >
              <span>👁️</span>
              <span>স্টুডেন্ট ভিউ</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={() => handleMobileAction(onLogout)}
              className="flex w-full items-center justify-center gap-2 border-b-2 border-yellow-300 bg-linear-to-r from-red-600 to-rose-700 px-3.5 py-2.5 text-xs font-black text-white shadow-md"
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
