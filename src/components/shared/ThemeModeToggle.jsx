import { useState, useEffect } from "react";

export default function ThemeModeToggle() {
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem("mp_theme_mode") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      try { localStorage.setItem("mp_theme_mode", "dark"); } catch {}
    } else {
      root.classList.remove("dark");
      try { localStorage.setItem("mp_theme_mode", "default"); } catch {}
    }
  }, [isDark]);

  return (
    <button
      type="button"
      onClick={() => setIsDark((prev) => !prev)}
      aria-label="Toggle Dark or Default Mode"
      style={{
        position: "fixed",
        bottom: "14px",
        right: "14px",
        zIndex: 980,
        background: isDark ? "#facc15" : "#000080",
        color: isDark ? "#000080" : "#ffffff",
        WebkitTextFillColor: isDark ? "#000080" : "#ffffff",
        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.28)",
      }}
      className="!rounded-full inline-flex h-8 items-center gap-1.5 px-3.5 text-[11px] font-black tracking-wide uppercase transition-transform duration-200 hover:scale-105"
    >
      <span>{isDark ? "☀️" : "🌙"}</span>
      <span>{isDark ? "Default" : "Dark"}</span>
    </button>
  );
}