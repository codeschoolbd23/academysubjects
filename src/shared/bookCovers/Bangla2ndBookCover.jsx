import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function Bangla2ndBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#3b0764] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bn2SmartBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2e1065" />
            <stop offset="55%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path
          d="M0,0 L300,0 L300,242 Q150,276 0,242 Z"
          fill="url(#bn2SmartBg)"
        />
        <path
          d="M0,242 Q150,276 300,242 L300,253 Q150,287 0,253 Z"
          fill="#f59e0b"
        />
        {/* Subtle Gold Geometric Grammar Motif */}
        <circle
          cx="240"
          cy="162"
          r="32"
          fill="none"
          stroke="#fde047"
          strokeOpacity="0.22"
          strokeWidth="2"
        />
        <polygon
          points="240,140 258,172 222,172"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.8"
        />
      </svg>

      {/* Luxury Dual-Tone Book Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #2e1065 0%, #6b21a8 65%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2.5 border-r border-amber-300/60"
      />

      {/* Top Logo, Subject Tag, Class Badge, Title & CQ/MCQ Badge */}
      <div className="relative z-10 pt-1.5 pr-1.5 pl-3 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-4 origin-top-left scale-[0.40]">
            <MedhaPulseLogo size="sm" subtitle="MEDHAPULSE PRESS" />
          </div>
          <span className="rounded bg-amber-300 px-1 py-[1px] font-mono text-[7px] font-semibold text-[#2e1065]">
            BANGLA 2ND
          </span>
        </div>

        <div className="mt-1">
          <div className="inline-block rounded border border-amber-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11.5px] leading-tight font-semibold text-white">
            বাংলা ২য় পত্র
          </h2>
          <div className="mt-0.5 inline-block rounded bg-amber-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#2e1065]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
        </div>
      </div>

      {/* Crisp High-Contrast Author & Open Book CTA */}
      <div className="relative z-10 pr-1.5 pb-1 pl-3">
        <div className="mb-0.5 px-0.5 text-[8px] font-extrabold text-[#2e1065]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #2e1065 0%, #6b21a8 100%)",
          }}
          className="w-full rounded-md py-[3px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
