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
  const isKaUnit = /KA UNIT|ক ইউনিট|\(\u0995\)/i.test(
    String(book.badge || "") + " " + String(book.title || ""),
  );
  const seriesText =
    book.code === "PRIMARY"
      ? "প্রাইমারি মেধা সিরিজ"
      : book.code === "NTRCA"
        ? "নিবন্ধন মেধা সিরিজ"
        : book.code === "BANK JOB"
          ? "ব্যাংক মেধা সিরিজ"
          : book.code === "UNIVERSITY"
            ? "ভার্সিটি মেধা সিরিজ"
            : book.code === "ENGINEERING"
              ? "ইঞ্জিঃ মেধা সিরিজ"
              : book.code === "MEDICAL"
                ? "মেডি মেধা সিরিজ"
                : "প্রিলি মেধা সিরিজ";

  return (
    <div
      onClick={onClick}
      style={{
        background:
          "linear-gradient(180deg, #ffffff 0%, " +
          t.tint +
          " 62%, #ffffff 62%)",
        borderColor: t.bottom2,
      }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 text-slate-900 sm:aspect-[3/4]"
    >
      {isKaUnit && (
        <svg
          viewBox="0 0 300 420"
          preserveAspectRatio="none"
          className="ka-unit-organic-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
          fill="none"
        >
          <rect width="300" height="420" fill="#FAF6EE" />
          <path
            d="M0 0 H95 C80 70, 35 125, 0 165 Z"
            fill="#F3B749"
            opacity="0.9"
          />
          <path d="M0 220 C85 180, 195 190, 300 130 V420 H0 Z" fill="#E5D8C5" />
          <path d="M0 365 C95 315, 195 325, 300 280 V420 H0 Z" fill="#DCD7CE" />
          <path d="M215 420 C220 330, 250 265, 300 215 V420 Z" fill="#35424A" />
          <path
            d="M78 0 C68 95, 25 175, 42 265 C55 335, 92 380, 125 420"
            stroke="#A8AEB2"
            strokeWidth="11"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M0 378 C65 340, 115 342, 165 375 C215 408, 255 395, 300 365"
            stroke="#D4A44C"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      )}
      {book.code === "UNIVERSITY" && !isKaUnit && (
        <svg
          viewBox="0 0 300 420"
          preserveAspectRatio="none"
          className="uni-smart-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
          fill="none"
        >
          <rect width="300" height="420" fill="#F8FAFC" />
          <path d="M0 0 H300 V46 Q150 62 0 46 Z" fill="#0F172A" />
          <path d="M0 46 Q150 62 300 46" stroke="#F59E0B" strokeWidth="3" />
          <polygon
            points="185,0 300,0 300,260 120,160"
            fill="#3B82F6"
            opacity="0.07"
          />
        </svg>
      )}
      <div className="relative z-10 px-1.5 pt-1.5">
        <div className="flex items-center justify-between gap-0.5">
          <span
            style={{ backgroundColor: t.bottom1 }}
            className="rounded px-1 py-0.5 font-mono text-[6.5px] leading-none font-black text-white"
          >
            {book.code || classLabel || "BCS"}
          </span>
          <span
            style={{ backgroundColor: t.accent }}
            className="truncate rounded-full px-1.5 py-0.5 text-[6.5px] leading-none font-bold text-white"
          >
            {book.badge || "GUIDE"}
          </span>
        </div>
        <h2 className="mt-1.5 text-center font-serif text-[10.5px] leading-tight font-black text-slate-950 group-hover:text-red-600 sm:text-[11.5px]">
          {book.title}
        </h2>
        <p className="mt-0.5 text-center text-[7.5px] leading-tight font-semibold text-slate-700">
          {book.sub}
        </p>
        {book.code === "ENGINEERING" && (
          <div className="mt-1 flex items-center justify-center gap-1 rounded border border-sky-400/50 bg-slate-950/90 px-1.5 py-0.5 text-[7px] font-black tracking-wider text-sky-300 shadow-2xs">
            <span>&#9881;&#65039;</span>
            <span>BUET &#8226; CKRUET &#8226; IUT</span>
          </div>
        )}
      </div>

      <div
        style={{
          background:
            "linear-gradient(155deg, " +
            t.bottom1 +
            " 0%, " +
            t.bottom2 +
            " 100%)",
        }}
        className="relative z-10 space-y-1 px-1.5 pt-1.5 pb-1.5 text-white"
      >
        <div
          style={{ backgroundColor: t.accent }}
          className="mx-auto h-[2.5px] w-full rounded-full"
        />
        <p className="text-center font-serif text-[8.5px] leading-tight font-extrabold tracking-wide text-white">
          {seriesText}
        </p>
        <div className="flex items-center justify-between gap-1 border-t border-white/20 pt-1 text-[6px] leading-none whitespace-nowrap text-white/85">
          <span className="font-bold uppercase">Medhapulse</span>
          <span className="font-semibold italic">Medha Sir</span>
        </div>
        <div className="w-full rounded bg-white/95 py-[2.5px] text-center text-[7.5px] leading-none font-black text-slate-950 shadow-xs">
          {readMode === "guide" ? "Open Book \u2192" : "Start Exam \u2192"}
        </div>
      </div>
    </div>
  );
}
