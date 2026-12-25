import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function ZoologyBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#312e81] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Zoology DNA Double Helix & Cellular Biology Cover Artwork */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="zooBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="55%" stopColor="#3730a3" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#ffffff" />
        {/* Upper Deep Indigo-Sapphire Wave Panel */}
        <path d="M0,0 L300,0 L300,252 Q145,212 0,262 Z" fill="url(#zooBg)" />
        {/* Warm Coral-Orange Wave Ribbon */}
        <path
          d="M0,262 Q145,212 300,252 L300,264 Q145,224 0,274 Z"
          fill="#f97316"
        />

        {/* Exact Mathematical DNA Double Helix */}
        <g transform="translate(232, 168) rotate(20)">
          {(() => {
            const ys = [-54, -42, -30, -18, -6, 6, 18, 30, 42, 54];
            const pts1 = ys
              .map(
                (y) =>
                  `${(Math.sin((y / 54) * Math.PI * 1.6) * 17).toFixed(1)},${y}`,
              )
              .join(" ");
            const pts2 = ys
              .map(
                (y) =>
                  `${(-Math.sin((y / 54) * Math.PI * 1.6) * 17).toFixed(1)},${y}`,
              )
              .join(" ");
            return (
              <>
                {ys.map((y, idx) => {
                  const x = Math.sin((y / 54) * Math.PI * 1.6) * 17;
                  return (
                    <g key={idx}>
                      <line
                        x1={-x}
                        y1={y}
                        x2={x}
                        y2={y}
                        stroke="#e0f2fe"
                        strokeOpacity="0.24"
                        strokeWidth="1.5"
                      />
                      <circle cx={x} cy={y} r="2.5" fill="#38bdf8" />
                      <circle cx={-x} cy={y} r="2.5" fill="#fb923c" />
                    </g>
                  );
                })}
                <polyline
                  points={pts1}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={pts2}
                  fill="none"
                  stroke="#fdba74"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            );
          })()}
        </g>

        {/* Subtle Cellular Nucleus Watermark in White Lower Section */}
        <circle
          cx="250"
          cy="340"
          r="24"
          fill="none"
          stroke="#3730a3"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <circle cx="250" cy="340" r="9" fill="#f97316" fillOpacity="0.18" />
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #1e1b4b 0%, #3730a3 60%, #f97316 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-orange-300/60"
      />

      {/* TOP LOGO & ZOOLOGY BADGE */}
      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="BIOLOGY SERIES" />
          </div>
          <span className="rounded bg-orange-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#1e1b4b]">
            ZOOLOGY
          </span>
        </div>

        {/* Class Badge + Subject Title + Srijonshil/Bohunirbachoni */}
        <div className="mt-0.5">
          <div className="inline-block rounded border border-orange-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-orange-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            প্রাণিবিজ্ঞান
          </h2>
          <div className="mt-0.5 inline-block rounded bg-sky-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#1e1b4b]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-indigo-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      {/* BOTTOM CLEAN WHITE SECTION: Writer + Open Book Button */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#1e1b4b]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #1e1b4b 0%, #3730a3 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
