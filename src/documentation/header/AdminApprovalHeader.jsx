import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

export default function AdminApprovalHeader() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-lg text-white">
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-red-600" />
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#000080] border-2 border-white !rounded-full flex items-center justify-center shrink-0 shadow-md">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-xl font-black tracking-tight text-white leading-none">
                একাডেমিক-সমাধান
              </span>
              <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 !rounded-full text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shadow-xs">
                ADMIN
              </span>
            </div>
            <span className="block text-[10px] sm:text-xs font-semibold text-amber-200/90 mt-1">
              শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
            </span>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="group inline-flex items-center gap-2 bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 border-b-2 border-red-600 hover:border-yellow-300 text-xs sm:text-sm font-black px-4 py-2 shadow-sm hover:shadow-[0_8px_20px_-4px_rgba(250,204,21,0.5)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="w-4 h-4 group-hover:scale-110 transition-transform"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>ড্যাশবোর্ড</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/student/profile")}
            title="প্রোফাইল"
            className="group w-9 h-9 sm:w-10 sm:h-10 bg-white/10 hover:bg-yellow-400 text-yellow-300 hover:text-[#000080] border-2 border-white/25 hover:border-white !rounded-full flex items-center justify-center shadow-sm hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path
                fillRule="evenodd"
                d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => navigate("/quiz")}
            className="group inline-flex items-center gap-1.5 bg-white/10 hover:bg-emerald-500 text-white border border-white/25 hover:border-emerald-300 !rounded-xl text-xs sm:text-sm font-extrabold px-3.5 py-2 shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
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

          <button
            type="button"
            onClick={handleLogout}
            title="লগআউট"
            className="group w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-amber-400 to-orange-500 hover:from-red-600 hover:to-rose-700 text-gray-950 hover:text-white border-2 border-white/40 hover:border-white !rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-all duration-200 cursor-pointer"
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
        </div>
      </div>
    </header>
  );
}
