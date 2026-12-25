export default function DefaultBookCover({
  book,
  classLabel,
  readMode,
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "linear-gradient(180deg, #FACC15 0%, #EAB308 100%)",
      }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-amber-900 py-1.5 pr-1.5 pl-3.5 text-slate-950 shadow-sm sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 420"
        preserveAspectRatio="none"
        className="default-layered-wave-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="defGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EAB308" />
          </linearGradient>
          <linearGradient id="defOrange" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <linearGradient id="defPurple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A21CAF" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="defRed" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
          <linearGradient id="defOlive" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#65A30D" />
            <stop offset="100%" stopColor="#84CC16" />
          </linearGradient>
        </defs>
        <rect width="300" height="420" fill="url(#defGold)" />
        <path
          d="M0 0 H300 V46 C220 26, 120 62, 0 88 Z"
          fill="url(#defOrange)"
        />
        <path
          d="M0 84 C95 62, 185 24, 300 44 V82 C210 105, 115 138, 0 128 Z"
          fill="url(#defPurple)"
        />
        <path
          d="M0 84 C95 62, 185 24, 300 44"
          stroke="#F5D0FE"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <path
          d="M0 124 C105 134, 195 42, 300 56 V88 C215 110, 120 154, 0 146 Z"
          fill="url(#defRed)"
        />
        <path
          d="M0 124 C105 134, 195 42, 300 56"
          stroke="#FECACA"
          strokeWidth="1.5"
          opacity="0.75"
        />
        <path
          d="M0 146 C95 116, 205 116, 300 148 V76 C215 62, 130 132, 0 136 Z"
          fill="url(#defOlive)"
          opacity="0.92"
        />
        <path
          d="M0 146 C95 116, 205 116, 300 148"
          stroke="#FEF08A"
          strokeWidth="2"
          opacity="0.85"
        />
      </svg>
      <div
        style={{
          background:
            "linear-gradient(180deg, #EA580C 0%, #86198F 45%, #B91C1C 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2.5 border-r border-amber-950/40"
      />
      <div className="relative z-10 min-w-0">
        <div className="mt-0.5 flex items-center justify-between gap-0.5">
          <span className="rounded bg-slate-950/90 px-1 py-0.5 font-mono text-[7px] leading-none font-bold text-amber-300">
            {book.code}
          </span>
          <span className="truncate rounded-full bg-red-700 px-1.5 py-0.5 text-[7px] leading-none font-bold text-white shadow-2xs">
            {book.badge || (readMode === "guide" ? "GUIDE" : "EXAM")}
          </span>
        </div>
        <div className="mt-1 inline-block max-w-full rounded bg-white/90 px-1.5 py-0.5 font-mono text-[7.5px] leading-tight font-extrabold text-slate-950 shadow-2xs">
          {classLabel}
        </div>
        <h2 className="mt-4 font-serif text-[11px] leading-tight font-black text-slate-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)] group-hover:text-red-800 sm:text-[12px]">
          {book.title}
        </h2>
        <div className="my-1 h-[2px] w-7 rounded-full bg-slate-950/80" />
        <p className="text-[8.5px] leading-tight font-bold text-slate-900/90">
          {book.sub}
        </p>
      </div>
      <div className="relative z-10 space-y-1 border-t border-slate-950/20 pt-1">
        <div className="flex items-center justify-between gap-1 text-[6px] leading-none whitespace-nowrap">
          <span className="font-black text-slate-900 uppercase">
            Medhapulse
          </span>
          <span className="font-serif font-bold text-red-900 italic">
            Medha Sir
          </span>
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #1e1b4b 0%, #7f1d1d 100%)",
          }}
          className="w-full rounded py-[2.5px] text-center text-[7.5px] leading-none font-bold tracking-wide text-amber-300 shadow-xs"
        >
          {readMode === "guide" ? "Open Book \u2192" : "Start Exam \u2192"}
        </div>
      </div>
    </div>
  );
}
