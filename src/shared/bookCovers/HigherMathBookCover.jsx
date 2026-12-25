import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function HigherMathBookCover({
  book,
  classLabel,
  readMode,
  onClick,
}) {
  const isMcq = book.qtype === "mcq";
  const bnClassOnly =
    String(classLabel || "")
      .replace(/\s*\([^)]*\)/g, "")
      .trim() || "একাদশ-দ্বাদশ শ্রেণি";

  return (
    <div
      onClick={onClick}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#7f1d1d] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Higher Math Geometric Coordinate Grid, Parabola & Calculus Cover Artwork */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="hmBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#450a0a" />
            <stop offset="55%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#ffffff" />
        {/* Upper Deep Crimson-Maroon Diagonal Panel */}
        <polygon points="0,0 300,0 300,235 0,282" fill="url(#hmBg)" />
        {/* Warm Gold Diagonal Ribbon */}
        <polygon points="0,282 300,235 300,247 0,294" fill="#f59e0b" />

        {/* Conic Sections: Parabola (????????) & Ellipse (???????) */}
        <g transform="translate(150, 200)">
          {/* 1. Parabola (????????: y^2 = 4ax) with Directrix & Focus */}
          <line
            x1="-22"
            y1="-34"
            x2="-22"
            y2="34"
            stroke="#fecaca"
            strokeOpacity="0.24"
            strokeDasharray="3 2"
            strokeWidth="1.4"
          />
          <line
            x1="-28"
            y1="0"
            x2="36"
            y2="0"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M24,-32 Q-28,0 24,32"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.3"
          />
          <circle cx="10" cy="0" r="3" fill="#fde047" />
          <text
            x="7"
            y="-6"
            fill="#fef08a"
            fontSize="8"
            fontWeight="bold"
            fontFamily="serif"
          >
            S
          </text>
        </g>

        <g transform="translate(238, 195)">
          {/* 2. Ellipse (???????: x^2/a^2 + y^2/b^2 = 1) with Axes & Two Foci S, S' */}
          <line
            x1="-46"
            y1="0"
            x2="46"
            y2="0"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <line
            x1="0"
            y1="-30"
            x2="0"
            y2="30"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="40"
            ry="23"
            fill="#fde047"
            fillOpacity="0.12"
            stroke="#fde047"
            strokeWidth="2.2"
          />
          <circle cx="-24" cy="0" r="2.8" fill="#38bdf8" />
          <circle cx="24" cy="0" r="2.8" fill="#38bdf8" />
          <text
            x="-28"
            y="-6"
            fill="#bae6fd"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="serif"
          >
            S&apos;
          </text>
          <text
            x="21"
            y="-6"
            fill="#bae6fd"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="serif"
          >
            S
          </text>
        </g>

        {/* Subtle Mathematical Symbols Watermark in White Lower Section */}
        <text
          x="215"
          y="345"
          fill="#991b1b"
          fillOpacity="0.12"
          fontFamily="serif"
          fontSize="54"
          fontWeight="bold"
        >
          &int;&pi;
        </text>
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #450a0a 0%, #dc2626 60%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      {/* TOP LOGO & HIGHER MATH BADGE */}
      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="MATH SERIES" />
          </div>
          <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#450a0a]">
            H. MATH
          </span>
        </div>

        {/* Class Badge + Subject Title + Srijonshil/Bohunirbachoni */}
        <div className="mt-0.5">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-300">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            উচ্চতর গণিত
          </h2>
          <div className="mt-0.5 inline-block rounded bg-amber-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#450a0a]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-rose-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      {/* BOTTOM CLEAN WHITE SECTION: Writer + Open Book Button */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#7f1d1d]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #450a0a 0%, #dc2626 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
