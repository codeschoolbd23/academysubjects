import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function ChemistryBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#064e3b] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Chemistry Hexagonal Benzene Ring & Molecular Cover Artwork */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="chemBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#022c22" />
            <stop offset="55%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#ffffff" />
        {/* Upper Deep Emerald-Teal Panel */}
        <path d="M0,0 L300,0 L300,248 L155,288 L0,248 Z" fill="url(#chemBg)" />
        {/* Amber-Gold Chevron Accent */}
        <path
          d="M0,248 L155,288 L300,248 L300,260 L155,300 L0,260 Z"
          fill="#f59e0b"
        />

        {/* Toluene (????? - C6H5CH3) & Gammaxene (??????????? - C6H6Cl6) Structural Diagrams */}
        <g transform="translate(155, 200)">
          {/* 1. Toluene (?????): Benzene Ring with Inner Circle + Top -CH3 */}
          <polygon
            points="0,-32 28,-16 28,16 0,32 -28,16 -28,-16"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="2"
          />
          <circle
            cx="0"
            cy="0"
            r="16"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.6"
          />
          <line
            x1="0"
            y1="-32"
            x2="0"
            y2="-48"
            stroke="#fde047"
            strokeWidth="2"
          />
          <text
            x="-11"
            y="-51"
            fill="#fde047"
            fontSize="9.5"
            fontWeight="bold"
            fontFamily="monospace"
          >
            CH3
          </text>
        </g>

        <g transform="translate(242, 196)">
          {/* 2. Gammaxene (??????????? - C6H6Cl6): Cyclohexane Ring with 6 Cl Atoms */}
          <polygon
            points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14"
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="2"
          />
          {[
            [0, -28, 0, -42, -5, -45],
            [24, -14, 37, -21, 39, -20],
            ,
            [0, 28, 0, 42, -5, 49],
            [-24, 14, -37, 21, -48, 25],
            [-24, -14, -37, -21, -48, -20],
          ].map(([x1, y1, x2, y2, tx, ty], i) => (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#fbbf24"
                strokeWidth="1.5"
              />
              <text
                x={tx}
                y={ty}
                fill="#fef08a"
                fontSize="8"
                fontWeight="bold"
                fontFamily="monospace"
              >
                Cl
              </text>
            </g>
          ))}
        </g>

        {/* Subtle Hexagonal Watermark in White Lower Section */}
        <polygon
          points="245,310 272,325 272,355 245,370 218,355 218,325"
          fill="none"
          stroke="#065f46"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #022c22 0%, #059669 60%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      {/* TOP LOGO & CHEMISTRY BADGE */}
      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="SCIENCE SERIES" />
          </div>
          <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#022c22]">
            CHEMISTRY
          </span>
        </div>

        {/* Class Badge + Subject Title + Srijonshil/Bohunirbachoni */}
        <div className="mt-0.5">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-300">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">রসায়ন</h2>
          <div className="mt-0.5 inline-block rounded bg-emerald-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#022c22]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-emerald-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      {/* BOTTOM CLEAN WHITE SECTION: Writer + Open Book Button */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#022c22]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #022c22 0%, #059669 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
