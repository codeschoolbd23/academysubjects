import MedhaPulseLogo from "./MedhaPulseLogo";
import ThemeModeToggle from "./ThemeModeToggle.jsx";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";

export default function PublicFreeHeader() {
  const [isLoggedOut, setIsLoggedOut] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setIsLoggedOut(!u));
    return () => unsub();
  }, []);

  if (!isLoggedOut) return null;
  if (location.pathname.startsWith("/admin") || location.pathname.startsWith("/login")) return null;

  const go = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-[950] w-full px-3 py-2 sm:px-4">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2">
        <div onClick={() => go("/")} className="mr-auto flex shrink-0 cursor-pointer items-center">
          <MedhaPulseLogo size="sm" />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <button type="button" onClick={() => go("/")} className="!rounded-full h-9 !px-3.5 text-xs font-black uppercase">
              🏠 হোম
            </button>
            <button type="button" onClick={() => go("/job/circulars")} className="!rounded-full h-9 !px-3.5 text-xs font-black uppercase">
              📢 নিয়োগ
            </button>
            <button type="button" onClick={() => go("/locker")} className="!rounded-full h-9 !px-3.5 text-xs font-black uppercase">
              🗄️ লকার
            </button>
            <button type="button" onClick={() => go("/books")} className="!rounded-full h-9 !px-3.5 text-xs font-black uppercase">
              📚 NCTB
            </button>
          </div>

          <ThemeModeToggle />

          <button
            type="button"
            onClick={() => go("/login")}
            title="লগইন করুন"
            aria-label="লগইন করুন"
            className="!rounded-full h-8 w-8 shrink-0 inline-flex items-center justify-center !p-0 sm:h-9 sm:w-9"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
          </button>

          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu"
              className="!rounded-full h-8 w-8 shrink-0 inline-flex items-center justify-center !p-0 text-sm font-black"
            >
              {menuOpen ? "✕" : "☰"}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl p-2 z-[995] space-y-1.5" style={{ background: "color-mix(in srgb, Canvas 95%, transparent)", backdropFilter: "blur(48px)" }}>
                <button type="button" onClick={() => go("/")} className="!rounded-full flex w-full items-center gap-2 h-8 !px-3 text-left text-xs font-black uppercase">
                  <span>🏠</span><span>হোম</span>
                </button>
                <button type="button" onClick={() => go("/job/circulars")} className="!rounded-full flex w-full items-center gap-2 h-8 !px-3 text-left text-xs font-black uppercase">
                  <span>📢</span><span>নিয়োগ</span>
                </button>
                <button type="button" onClick={() => go("/locker")} className="!rounded-full flex w-full items-center gap-2 h-8 !px-3 text-left text-xs font-black uppercase">
                  <span>🗄️</span><span>লকার</span>
                </button>
                <button type="button" onClick={() => go("/books")} className="!rounded-full flex w-full items-center gap-2 h-8 !px-3 text-left text-xs font-black uppercase">
                  <span>📚</span><span>NCTB</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
