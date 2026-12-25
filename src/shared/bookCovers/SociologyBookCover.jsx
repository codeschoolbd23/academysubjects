import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function SociologyBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#701a75] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="socBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a044e" />
            <stop offset="55%" stopColor="#86198f" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path d="M0,0 L300,0 L300,248 Q150,288 0,248 Z" fill="url(#socBg)" />
        <path
          d="M0,248 Q150,288 300,248 L300,260 Q150,300 0,260 Z"
          fill="#fbbf24"
        />
        {/* Interconnected Community Nodes & Globe Motif */}
        <g transform="translate(222, 185)">
          <circle
            r="34"
            fill="none"
            stroke="#f5d0fe"
            strokeOpacity="0.4"
            strokeWidth="1.6"
          />
          <circle cx="-22" cy="-14" r="5" fill="#fde047" fillOpacity="0.16" />
          <circle cx="24" cy="-10" r="5" fill="#f9a8d4" fillOpacity="0.8" />
          <circle cx="0" cy="24" r="5" fill="#fde047" fillOpacity="0.16" />
          <line
            x1="-22"
            y1="-14"
            x2="24"
            y2="-10"
            stroke="#fae8ff"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <line
            x1="24"
            y1="-10"
            x2="0"
            y2="24"
            stroke="#fae8ff"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <line
            x1="0"
            y1="24"
            x2="-22"
            y2="-14"
            stroke="#fae8ff"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
        </g>
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #4a044e 0%, #be185d 65%, #fbbf24 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="HUMANITIES SERIES" />
          </div>
          <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#4a044e]">
            SOCIOLOGY
          </span>
        </div>

        <div className="mt-0.5">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            সমাজবিজ্ঞান
          </h2>
          <div className="mt-0.5 inline-block rounded bg-white px-1.5 py-[1px] text-[8px] font-semibold text-[#4a044e]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-fuchsia-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#4a044e]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #4a044e 0%, #be185d 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
