import { useState, useEffect } from "react";

export default function ThemeModeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    const sync = () => {
      setDark(document.documentElement.classList.contains("dark"));
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const handleToggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch (_) {}
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={dark ? "Light Mode" : "Dark Mode"}
      aria-label="Toggle Theme"
      style={{
        backgroundColor: dark ? "#facc15" : "rgba(255, 255, 255, 0.22)",
        color: dark ? "#000080" : "#ffffff",
        WebkitTextFillColor: dark ? "#000080" : "#ffffff",
        border: "1.5px solid rgba(255, 255, 255, 0.65)",
        borderRadius: "9999px",
      }}
      className="mp-theme-toggle-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-black shadow-sm transition-transform duration-200 hover:scale-110"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
