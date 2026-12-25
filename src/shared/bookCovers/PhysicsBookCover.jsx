import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function PhysicsBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#0f172a] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Physics Atomic Orbital & Wave Geometric Cover Artwork */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="phyBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#090d3a" />
            <stop offset="55%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#ffffff" />
        {/* Upper Deep Cosmic Indigo-Blue Panel */}
        <path d="M0,0 L300,0 L300,255 Q150,295 0,245 Z" fill="url(#phyBg)" />
        {/* Golden Energy Arc */}
        <path
          d="M0,245 Q150,295 300,255 L300,267 Q150,307 0,257 Z"
          fill="#f59e0b"
        />

        {/* Optical Prism Light Dispersion & Electromagnetic Wave */}
        <g transform="translate(175, 195)">
          <line
            x1="-85"
            y1="18"
            x2="-18"
            y2="-4"
            stroke="#ffffff"
            strokeOpacity="0.24"
            strokeWidth="2.4"
          />
          <polygon
            points="0,-42 38,26 -38,26"
            fill="#38bdf8"
            fillOpacity="0.18"
            stroke="#7dd3fc"
            strokeWidth="2"
          />
          <line
            x1="16"
            y1="-8"
            x2="92"
            y2="-22"
            stroke="#ef4444"
            strokeOpacity="0.24"
            strokeWidth="2.2"
          />
          <line
            x1="19"
            y1="-2"
            x2="92"
            y2="-8"
            stroke="#f59e0b"
            strokeOpacity="0.24"
            strokeWidth="2.2"
          />
          <line
            x1="22"
            y1="4"
            x2="92"
            y2="6"
            stroke="#fde047"
            strokeOpacity="0.24"
            strokeWidth="2.2"
          />
          <line
            x1="25"
            y1="10"
            x2="92"
            y2="20"
            stroke="#22c55e"
            strokeOpacity="0.24"
            strokeWidth="2.2"
          />
          <line
            x1="28"
            y1="16"
            x2="92"
            y2="34"
            stroke="#38bdf8"
            strokeOpacity="0.24"
            strokeWidth="2.2"
          />
        </g>

        {/* Subtle Physics Sine Wave in White Lower Section */}
        <path
          d="M0,310 Q75,288 150,310 T300,310"
          fill="none"
          stroke="#1e3a8a"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #090d3a 0%, #1d4ed8 60%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      {/* TOP LOGO & PHYSICS BADGE */}
      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="SCIENCE SERIES" />
          </div>
          <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#090d3a]">
            PHYSICS
          </span>
        </div>

        {/* Class Badge + Subject Title + Srijonshil/Bohunirbachoni */}
        <div className="mt-0.5">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-300">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            পদার্থবিজ্ঞান
          </h2>
          <div className="mt-0.5 inline-block rounded bg-sky-400 px-1.5 py-[1px] text-[8px] font-semibold text-[#090d3a]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-sky-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      {/* BOTTOM CLEAN WHITE SECTION: Writer + Open Book Button */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#090d3a]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #090d3a 0%, #1d4ed8 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
