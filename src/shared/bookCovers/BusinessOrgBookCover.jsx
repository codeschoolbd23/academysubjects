import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function BusinessOrgBookCover({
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
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bizBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path d="M0,0 L300,0 L300,248 Q150,288 0,248 Z" fill="url(#bizBg)" />
        <path
          d="M0,248 Q150,288 300,248 L300,260 Q150,300 0,260 Z"
          fill="#f59e0b"
        />
        <g transform="translate(195, 165)">
          <rect
            x="0"
            y="36"
            width="12"
            height="32"
            fill="#93c5fd"
            fillOpacity="0.16"
          />
          <rect
            x="20"
            y="22"
            width="12"
            height="46"
            fill="#60a5fa"
            fillOpacity="0.16"
          />
          <rect
            x="40"
            y="6"
            width="12"
            height="62"
            fill="#fbbf24"
            fillOpacity="0.16"
          />
          <polyline
            points="-4,34 26,18 46,2"
            fill="none"
            stroke="#fde68a"
            strokeWidth="2"
          />
        </g>
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #0f172a 0%, #1e40af 65%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/50"
      />

      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="BUSINESS SERIES" />
          </div>
          <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#0f172a]">
            MANAGEMENT
          </span>
        </div>

        <div className="mt-0.5">
          <div className="inline-block rounded border border-white/45 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[10px] leading-snug">
            ব্যবসায় সংগঠন ও ব্যবস্থাপনা
          </h2>
          <div className="mt-0.5 inline-block rounded bg-white px-1.5 py-[1px] text-[8px] font-semibold text-[#0f172a]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-white/90">
            {book.sub}
          </p>
        </div>
      </div>

      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#0f172a]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #0f172a 0%, #1e40af 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
