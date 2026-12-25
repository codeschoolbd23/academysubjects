import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function HinduismBookCover({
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
      style={{ borderColor: "#7c2d12" }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="HinduismBookCoverBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path
          d="M0,0 L300,0 L300,248 Q150,288 0,248 Z"
          fill="url(#HinduismBookCoverBg)"
        />
        <path
          d="M0,248 Q150,288 300,248 L300,260 Q150,300 0,260 Z"
          fill="#fef08a"
        />
        <g transform="translate(225, 192)">
          <circle
            r="28"
            fill="none"
            stroke="#fef08a"
            strokeOpacity="0.24"
            strokeWidth="1.6"
          />
          <ellipse
            rx="10"
            ry="26"
            fill="none"
            stroke="#fed7aa"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <ellipse
            rx="26"
            ry="10"
            fill="none"
            stroke="#fed7aa"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <circle r="6" fill="#fef08a" fillOpacity="0.16" />
        </g>
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #7c2d12 0%, #d97706 65%, #fef08a 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-white/40"
      />

      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="MORAL EDUCATION" />
          </div>
          <span
            style={{ backgroundColor: "#fef08a", color: "#7c2d12" }}
            className="rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold"
          >
            HINDUISM
          </span>
        </div>

        <div className="mt-0.5">
          <div className="inline-block rounded border border-white/45 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-amber-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[10px] leading-snug">
            হিন্দুধর্ম ও নৈতিক শিক্ষা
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
          style={{ color: "#7c2d12" }}
          className="mb-1 px-0.5 text-[8px] font-extrabold"
        >
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #7c2d12 0%, #d97706 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
