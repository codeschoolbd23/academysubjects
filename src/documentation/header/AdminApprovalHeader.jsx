import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";

export default function AdminApprovalHeader() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] text-white shadow-lg">
      <div className="flex h-1 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* বামপাশে লোগো ও শিরোনাম */}
        <div
          onClick={() => navigate("/admin")}
          className="flex min-w-0 shrink cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex items-center gap-1.5">
            <MedhaPulseLogo
              subtitle="শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ"
              badgeText="ADMIN"
            />
          </div>
        </div>

        {/* ডানপাশে বাটনসমূহ: মোবাইলে ড্যাশবোর্ড + থ্রি-লাইন (☰), ডেস্কটপে সব বাটন */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="group inline-flex cursor-pointer items-center gap-1.5 border-b-2 border-red-600 bg-yellow-400 px-3 py-1.5 text-xs font-black whitespace-nowrap text-[#000080] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-yellow-300 hover:bg-red-600 hover:text-yellow-300 sm:px-4 sm:py-2 sm:text-sm"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="h-3.5 w-3.5 transition-transform group-hover:scale-110 sm:h-4 sm:w-4"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>ড্যাশবোর্ড</span>
          </button>

          {/* ডেস্কটপ বাটনসমূহ */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              title="প্রোফাইল"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/25 bg-white/10 text-yellow-300 shadow-sm transition-all duration-200 hover:scale-105 hover:border-white hover:bg-yellow-400 hover:text-[#000080]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => navigate("/home")}
              className="group inline-flex cursor-pointer items-center gap-1.5 !rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-sm font-extrabold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-500"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                className="h-4 w-4 text-amber-300 group-hover:text-white"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>স্টুডেন্ট ভিউ</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="লগআউট"
              className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/40 bg-gradient-to-br from-amber-400 to-orange-500 text-gray-950 shadow-md transition-all duration-200 hover:scale-105 hover:border-white hover:from-red-600 hover:to-rose-700 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5 transition-transform group-hover:rotate-12"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>
          </div>

          {/* মোবাইল থ্রি-লাইন (☰) বাটন */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="মেনু"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/25 bg-white/15 text-base font-black text-white transition hover:bg-yellow-400 hover:text-[#000080] md:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* মোবাইল থ্রি-লাইন ড্রপডাউন মেনু */}
      {mobileMenuOpen && (
        <div className="space-y-2 border-t border-white/15 bg-[#000055] px-3.5 py-3 text-left shadow-xl md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/profile");
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 border-l-4 border-yellow-400 bg-white/10 px-3.5 py-2.5 text-xs font-black text-yellow-300 transition-all hover:translate-x-1 hover:bg-yellow-400 hover:text-[#000080]"
          >
            <span>👤</span>
            <span>আমার প্রোফাইল</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/home");
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 border-l-4 border-emerald-400 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white transition-all hover:translate-x-1 hover:bg-emerald-500"
          >
            <span>👁</span>
            <span>স্টুডেন্ট ভিউ দেখুন</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 border-b-2 border-yellow-400 bg-red-600 px-3.5 py-2.5 text-xs font-black text-white transition hover:bg-red-700"
          >
            <span>⏻</span>
            <span>লগআউট করুন</span>
          </button>
        </div>
      )}
    </header>
  );
}
