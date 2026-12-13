import { useState, useEffect } from "react";

export default function ThemeModeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    const sync = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDark(isDark);
      document.documentElement.setAttribute(
        "data-theme",
        isDark ? "dark" : "medhapulse",
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const handleToggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.setAttribute(
      "data-theme",
      next ? "dark" : "medhapulse",
    );
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={dark ? "Light Mode" : "Dark Mode"}
      aria-label="Toggle Theme"
      className={`btn btn-xs btn-circle border text-xs font-black shadow-xs transition-transform hover:scale-110 ${
        dark
          ? "btn-warning text-neutral border-white"
          : "border-white/50 bg-white/15 text-white hover:bg-white/25"
      }`}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
