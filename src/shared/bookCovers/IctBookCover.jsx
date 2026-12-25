import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function IctBookCover({ book, classLabel, readMode, onClick }) {
  const isMcq = book.qtype === "mcq";
  const bnClassOnly =
    String(classLabel || "")
      .replace(/\s*\([^)]*\)/g, "")
      .trim() || "একাদশ-দ্বাদশ শ্রেণি";

  return (
    <div
      onClick={onClick}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#020617] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="aiCyberBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="55%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path
          d="M0,0 L300,0 L300,256 Q150,286 0,256 Z"
          fill="url(#aiCyberBg)"
        />
        <path
          d="M0,256 Q150,286 300,256 L300,267 Q150,297 0,267 Z"
          fill="#38bdf8"
        />
        <g transform="translate(232, 160)" opacity="0.35">
          <rect
            x="-18"
            y="-18"
            width="36"
            height="36"
            rx="6"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#fde047"
            fontFamily="monospace"
            fontSize="12"
            fontWeight="bold"
          >
            AI
          </text>
        </g>
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #020617 0%, #0284c7 60%, #818cf8 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2.5 border-r border-cyan-300/60"
      />

      <div className="relative z-10 pt-1.5 pr-1.5 pl-3 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-4 origin-top-left scale-[0.40]">
            <MedhaPulseLogo size="sm" subtitle="AI & ICT SERIES" />
          </div>
          <span className="rounded bg-cyan-400 px-1 py-[1px] font-mono text-[7.5px] font-semibold text-[#020617]">
            ICT
          </span>
        </div>

        <div className="mt-1">
          <div className="inline-block rounded border border-cyan-300/70 bg-white/10 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-cyan-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[10px] leading-snug font-semibold text-white">
            তথ্য ও যোগাযোগ প্রযুক্তি
          </h2>
          <div className="mt-0.5 inline-block rounded bg-amber-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#020617]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
        </div>
      </div>

      <div className="relative z-10 pr-1.5 pb-1 pl-3">
        <div className="mb-0.5 px-0.5 text-[8px] font-extrabold text-[#0f172a]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #020617 0%, #0284c7 100%)",
          }}
          className="w-full rounded-md py-[3px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
