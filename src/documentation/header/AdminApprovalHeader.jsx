import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
export default function AdminApprovalHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  // শুধুমাত্র অ্যাডমিন প্রবেশ করতে পারবে
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user || user.email !== ADMIN_EMAIL) {
        navigate("/");
      }
    });
    return () => unsub();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full bg-linear-to-r from-[#000070] via-[#000080] to-[#0a1960] border-b border-amber-400/30 shadow-md backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        {/* ব্র্যান্ড নাম ও Admin ব্যাজ */}
        <div
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2.5 "
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-extrabold text-base sm:text-lg lg:text-xl tracking-wide leading-tight">
                একাডেমিক-সমাধান
              </span>
              <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                Admin
              </span>
            </div>
            <span className="hidden sm:block text-[10px] text-amber-300/90 font-medium tracking-wider">
              শিক্ষার্থী অনুমোদন ও এক্সেস নিয়ন্ত্রণ
            </span>
          </div>
        </div>

        {/* ডেস্কটপ ও ট্যাবলেট বাটনসমূহ */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="p-2 rounded-xl text-orange-200 hover:text-white text-xs sm:text-sm font-semibold hover:bg-blue-400 shadow-sm transition  flex items-center gap-1"
          >
            <span>←</span>
            <span>ড্যাশবোর্ড</span>
          </button>

          {/* প্রোফাইল আইকন বাটন */}
          <button
            type="button"
            onClick={() => navigate("/admin/profile")}
            title="প্রোফাইল"
            aria-label="প্রোফাইল"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-amber-400/20 border border-white/20 hover:border-amber-300/60 text-amber-300 flex items-center justify-center shadow-xs active:scale-95 transition-all  group"
          >
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 group-hover:scale-110 transition-transform"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => navigate("/quiz")}
            className="inline-flex items-center gap-1.5 text-sm bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 font-medium p-2 rounded-xl transition "
          >
            <span>👁️</span>
            <span>স্টুডেন্ট ভিউ</span>
          </button>

          {/* লগআউট আইকন বাটন */}
          <button
            type="button"
            onClick={handleLogout}
            title="লগআউট"
            aria-label="লগআউট"
            className="w-10 h-10 rounded-full bg-linear-to-r from-blue-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-gray-950 flex items-center justify-center shadow-md shadow-amber-500/20 active:scale-95 transition-all  group"
          >
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>

        {/* মোবাইল থ্রি-লাইন (Hamburger) বাটন */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="মেনু খুলুন"
          className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition "
        >
          {mobileMenuOpen ? (
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6 text-amber-300"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6 text-amber-300"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#000066] border-t border-white/15 p-2 space-y-2.5 shadow-xl">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/admin");
            }}
            className="w-full text-left p-2 rounded-xl text-sm font-semibold hover:bg-blue-400 text-white shadow-sm transition  flex items-center gap-2"
          >
            <span>←</span>
            <span>ড্যাশবোর্ড</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/admin/profile");
            }}
            className="w-full text-left flex items-center gap-2.5 p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm "
          >
            <span>👤</span>
            <span>অ্যাডমিন প্রোফাইল</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate("/quiz");
            }}
            className="w-full text-left flex items-center gap-2.5 p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white font-medium text-sm "
          >
            <span>👁️</span>
            <span>স্টুডেন্ট ভিউ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 text-gray-950 font-bold text-sm mt-2 "
          >
            <span>লগআউট</span>
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      )}
    </header>
  );
}
