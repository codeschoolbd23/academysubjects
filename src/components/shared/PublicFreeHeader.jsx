import HeaderHomeButton from "./HeaderHomeButton";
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

  useEffect(
    () => onAuthStateChanged(auth, (uState) => setIsLoggedOut(!uState)),
    [],
  );
  if (
    !isLoggedOut ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/login")
  )
    return null;

  const go = (p) => {
    setMenuOpen(false);
    navigate(p);
  };
  const navItems = [
    { path: "/", icon: "🏠", label: "হোম" },
    { path: "/job/circulars", icon: "📢", label: "নিয়োগ" },
    { path: "/locker", icon: "🗄️", label: "লকার" },
    { path: "/books", icon: "📚", label: "NCTB" },
  ];

  return (
    <>
      <header
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="navbar fixed top-0 right-0 left-0 z-[10030] h-[52px] min-h-[52px] w-full justify-between border-b border-amber-400/50 px-3 py-1.5 text-white shadow-md sm:px-4"
      >
        <div onClick={() => go("/")} className="mr-auto cursor-pointer">
          <MedhaPulseLogo size="sm" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-1.5 md:flex">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className="btn btn-xs sm:btn-sm rounded-full border-white/25 bg-white/15 font-black text-white hover:border-amber-400 hover:bg-white/25"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <ThemeModeToggle />
          <button
            type="button"
            onClick={() => go("/login")}
            title="লগইন"
            className="btn btn-circle btn-xs sm:btn-sm border-amber-400 bg-white/15 text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
          </button>
          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              className="btn btn-circle btn-xs border-amber-400 bg-white/15 font-black text-white"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
            {menuOpen && (
              <ul className="menu rounded-box border-base-300 bg-base-100 text-primary absolute right-0 z-[995] mt-2 w-44 border p-1.5 shadow-2xl">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => go(item.path)}
                      className="text-xs font-black"
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </header>
      <div
        style={{ height: "calc(52px + env(safe-area-inset-top, 0px))" }}
        className="w-full shrink-0"
      />
    </>
  );
}
