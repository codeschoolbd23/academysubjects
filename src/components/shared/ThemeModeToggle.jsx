import { useState, useEffect } from "react";

export default function ThemeModeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const saved = localStorage.getItem("theme");
      const isDark = saved !== "light";
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.setAttribute(
        "data-theme",
        isDark ? "medhapulse-dark" : "medhapulse",
      );
      return isDark;
    } catch {}
    document.documentElement.classList.add("dark");
    return true;
  });

  useEffect(() => {
    const sync = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDark(isDark);
      document.documentElement.setAttribute(
        "data-theme",
        isDark ? "medhapulse-dark" : "medhapulse",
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
      next ? "medhapulse-dark" : "medhapulse",
    );
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={dark ? "Sun Mode (Day) চালু করুন" : "Night Mode চালু করুন"}
      aria-label="Toggle Sun and Night Mode"
      className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border text-sm transition-all duration-300 hover:scale-105 ${dark ? "border-sky-400/80 bg-slate-950/90 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.45)]" : "border-amber-300 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_12px_rgba(250,204,21,0.6)]"}`}
    >
      <span className="text-sm leading-none">{dark ? "🌙" : "☀️"}</span>
    </button>
  );
}
