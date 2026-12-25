import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function FinanceBankingBookCover({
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
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="finBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#022c22" />
            <stop offset="55%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path d="M0,0 L300,0 L300,248 Q150,288 0,248 Z" fill="url(#finBg)" />
        <path
          d="M0,248 Q150,288 300,248 L300,260 Q150,300 0,260 Z"
          fill="#fbbf24"
        />
        {/* Classical Banking Columns & Financial Coin Motif */}
        <g transform="translate(195, 160)">
          <polygon points="32,0 64,16 0,16" fill="#fde68a" fillOpacity="0.16" />
          <rect
            x="8"
            y="20"
            width="7"
            height="36"
            fill="#a7f3d0"
            fillOpacity="0.16"
          />
          <rect
            x="28"
            y="20"
            width="7"
            height="36"
            fill="#a7f3d0"
            fillOpacity="0.16"
          />
          <rect
            x="48"
            y="20"
            width="7"
            height="36"
            fill="#a7f3d0"
            fillOpacity="0.16"
          />
          <rect
            x="2"
            y="58"
            width="60"
            height="6"
            fill="#fbbf24"
            fillOpacity="0.16"
          />
        </g>
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #022c22 0%, #0d9488 65%, #fbbf24 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="FINANCE SERIES" />
          </div>
          <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#022c22]">
            FINANCE
          </span>
        </div>

        <div className="mt-0.5">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[8px] leading-snug">
            ফিন্যান্স ও ব্যাংকিং
          </h2>
          <div className="mt-0.5 inline-block rounded bg-white px-1.5 py-[1px] text-[8px] font-semibold text-[#022c22]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-emerald-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#022c22]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #022c22 0%, #0d9488 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
