import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function BiologyBookCover({
  book,
  classLabel,
  readMode,
  onClick,
}) {
  const isMcq = book.qtype === "mcq";
  const bnClassOnly =
    String(classLabel || "")
      .replace(/\s*\([^)]*\)/g, "")
      .trim() || "নবম-দশম শ্রেণি";

  return (
    <div
      onClick={onClick}
      style={{ borderColor: "#064e3b" }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="BiologyBookCoverBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path
          d="M0,0 L300,0 L300,245 Q150,285 0,245 Z"
          fill="url(#BiologyBookCoverBg)"
        />
        <path
          d="M0,245 Q150,285 300,245 L300,257 Q150,297 0,257 Z"
          fill="#a3e635"
        />
        <path
          d="M210,135 Q245,165 210,195 T210,245"
          fill="none"
          stroke="#d9f99d"
          strokeOpacity="0.24"
          strokeWidth="2.2"
        />
        <path
          d="M245,135 Q210,165 245,195 T245,245"
          fill="none"
          stroke="#99f6e4"
          strokeOpacity="0.24"
          strokeWidth="2.2"
        />
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #064e3b 0%, #0d9488 65%, #a3e635 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-white/40"
      />

      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="MEDHAPULSE PRESS" />
          </div>
          <span
            style={{ backgroundColor: "#a3e635", color: "#064e3b" }}
            className="rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold"
          >
            BIOLOGY
          </span>
        </div>

        <div className="mt-0.5">
          <div className="inline-block rounded border border-white/45 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            জীববিজ্ঞান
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
        <div
          style={{ color: "#064e3b" }}
          className="mb-1 px-0.5 text-[8px] font-extrabold"
        >
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #064e3b 0%, #0d9488 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
