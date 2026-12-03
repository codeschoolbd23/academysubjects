import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";

export default function AdminReturnSwitch() {
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      const check = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(Boolean(check));
    });
    return () => unsub();
  }, []);

  // অ্যাডমিন না হলে অথবা ইতিমধ্যে /admin পেজে থাকলে বাটনটি দেখাবে না
  if (!isAdmin || location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-5 left-4 z-50">
      <button
        type="button"
        onClick={() => navigate("/admin")}
        className="group flex items-center gap-2.5 border-2 border-b-4 border-yellow-400 border-b-red-600 bg-linear-to-r from-[#000080] via-blue-900 to-indigo-900 px-4 py-2.5 text-yellow-300 shadow-[0_12px_30px_-5px_rgba(0,0,128,0.6)] transition-all duration-200 hover:-translate-y-1 hover:from-red-600 hover:to-orange-600 hover:text-white"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-yellow-400 text-xs font-black text-[#000080] transition-transform group-hover:rotate-12">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="h-4 w-4"
          >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
        </span>

        <div className="text-left">
          <span className="block text-[9px] leading-none font-extrabold tracking-widest text-amber-200 uppercase">
            ADMIN MODE
          </span>
          <span className="mt-0.5 block text-xs leading-tight font-black sm:text-sm">
            অ্যাডমিন প্যানেলে ফিরুন
          </span>
        </div>
      </button>
    </div>
  );
}
