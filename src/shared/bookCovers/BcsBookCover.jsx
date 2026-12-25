export const BCS_COVER_THEMES = {
  bcs_bangla: {
    accent: "#e11d48",
    ribbon: "#f43f5e",
    bottom1: "#9f1239",
    bottom2: "#881337",
    tint: "#fff1f2",
    shape: "M0,28 L100,12 L100,100 L0,100 Z",
  },
  bcs_english: {
    accent: "#2563eb",
    ribbon: "#d946ef",
    bottom1: "#0284c7",
    bottom2: "#1e3a8a",
    tint: "#eff6ff",
    shape: "M0,22 L62,14 L100,26 L100,100 L0,100 Z",
  },
  bcs_bd: {
    accent: "#059669",
    ribbon: "#dc2626",
    bottom1: "#047857",
    bottom2: "#064e3b",
    tint: "#ecfdf5",
    shape: "M0,16 L100,30 L100,100 L0,100 Z",
  },
  bcs_intl: {
    accent: "#4f46e5",
    ribbon: "#06b6d4",
    bottom1: "#3730a3",
    bottom2: "#1e1b4b",
    tint: "#eef2ff",
    shape: "M0,26 L45,14 L100,22 L100,100 L0,100 Z",
  },
  bcs_math: {
    accent: "#7c3aed",
    ribbon: "#ec4899",
    bottom1: "#6d28d9",
    bottom2: "#4c1d95",
    tint: "#f5f3ff",
    shape: "M0,18 L70,28 L100,12 L100,100 L0,100 Z",
  },
  bcs_mental: {
    accent: "#ea580c",
    ribbon: "#facc15",
    bottom1: "#c2410c",
    bottom2: "#7c2d12",
    tint: "#fff7ed",
    shape: "M0,28 L50,15 L100,28 L100,100 L0,100 Z",
  },
  bcs_science: {
    accent: "#0891b2",
    ribbon: "#3b82f6",
    bottom1: "#0e7490",
    bottom2: "#164e63",
    tint: "#ecfeff",
    shape: "M0,14 L100,26 L100,100 L0,100 Z",
  },
  bcs_ict: {
    accent: "#c026d3",
    ribbon: "#38bdf8",
    bottom1: "#86198f",
    bottom2: "#4a044e",
    tint: "#fdf4ff",
    shape: "M0,25 L35,14 L100,24 L100,100 L0,100 Z",
  },
  bcs_geo: {
    accent: "#0d9488",
    ribbon: "#84cc16",
    bottom1: "#0f766e",
    bottom2: "#134e4a",
    tint: "#f0fdfa",
    shape: "M0,20 L65,12 L100,26 L100,100 L0,100 Z",
  },
  bcs_ethics: {
    accent: "#b45309",
    ribbon: "#6366f1",
    bottom1: "#1e293b",
    bottom2: "#0f172a",
    tint: "#fffbeb",
    shape: "M0,26 L100,14 L100,100 L0,100 Z",
  },
};

export default function BcsBookCover({ book, classLabel, readMode, onClick }) {
  const t = BCS_COVER_THEMES[book.key] || BCS_COVER_THEMES.bcs_english;
  return (
    <div
      onClick={onClick}
      style={{
        background: `linear-gradient(180deg, #ffffff 0%, ${t.tint} 62%, #ffffff 62%)`,
        borderColor: t.bottom2,
      }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.3] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 text-slate-900 sm:aspect-[3/4]"
    >
      {/* Top crisp editorial header & geometric icon */}
      <div className="relative z-10 px-2 pt-2 text-center">
        <div className="flex items-center justify-between gap-1">
          <span
            style={{ backgroundColor: t.bottom2 }}
            className="rounded px-1 py-0.5 font-mono text-[6.5px] leading-none font-black text-white"
          >
            {book.code}
          </span>
          <span
            style={{ backgroundColor: t.accent }}
            className="truncate rounded-full px-1.5 py-0.5 text-[6.5px] leading-none font-black text-white"
          >
            {book.badge}
          </span>
        </div>
        <div className="mt-1.5 flex justify-center">
          <div
            style={{
              background:
                "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              border: "1px solid rgba(250,204,21,0.85)",
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg shadow-xs"
          >
            <svg viewBox="0 0 44 44" className="h-4 w-4" fill="none">
              <polyline
                points="4,11 13.5,11 16.5,5 19.5,16 22,3.5 24.5,14.5 27.5,11 40,11"
                stroke="#fde047"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5 20.5C11 18.5 17 20 22 23V36.5C17 33.5 11 32 5 34V20.5Z"
                fill="#1d4ed8"
                stroke="#7dd3fc"
                strokeWidth="1.8"
              />
              <path
                d="M39 20.5C33 18.5 27 20 22 23V36.5C27 33.5 33 32 39 34V20.5Z"
                fill="#1e1b4b"
                stroke="#7dd3fc"
                strokeWidth="1.8"
              />
            </svg>
          </div>
        </div>
        <h2 className="mt-1 font-sans text-[11px] leading-tight font-black tracking-tight text-slate-900 sm:text-[11.5px]">
          {book.title}
        </h2>
        <div
          style={{ color: t.accent }}
          className="mt-0.5 text-[7.5px] leading-none font-extrabold uppercase"
        >
          {classLabel}
        </div>
      </div>

      {/* Bottom angled geometric ribbon & deep colored wave (matching modern editorial template) */}
      <div className="relative z-10 mt-auto pt-4">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M0,14 L100,24 L100,100 L0,100 Z"
            fill={t.ribbon}
            opacity="0.85"
          />
          <path d={t.shape} fill={t.bottom1} />
          <path
            d="M0,36 L100,26 L100,100 L0,100 Z"
            fill={t.bottom2}
            opacity="0.92"
          />
        </svg>
        <div className="relative z-10 space-y-1 px-2 pt-3 pb-1.5 text-white">
          <p className="text-center text-[8.5px] leading-tight font-bold text-white antialiased">
            প্রিলি মেধা সিরিজ
          </p>
          <div className="flex items-center justify-between gap-1 border-t border-white/20 pt-1 text-[6px] leading-none whitespace-nowrap text-white/85">
            <span className="font-bold uppercase">Medhapulse</span>
            <span className="font-semibold italic">Medha Sir</span>
          </div>
          <div className="w-full rounded bg-white/95 py-[2.5px] text-center text-[7.5px] leading-none font-black text-slate-950 shadow-xs">
            {readMode === "guide" ? "Open Book →" : "Start Exam →"}
          </div>
        </div>
      </div>
    </div>
  );
}
