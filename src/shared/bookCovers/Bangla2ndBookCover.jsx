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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#2e1065] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Clean Executive Royal Purple & Gold Editorial SVG Cover */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bn2Royal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="55%" stopColor="#3b0764" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
        </defs>

        {!isMcq ? (
          <>
            {/* CQ: Crisp Ivory-White Upper Editorial Canvas + Deep Royal Purple Lower Plinth */}
            <rect width="300" height="400" fill="#ffffff" />
            <polygon points="0,0 300,0 300,56 0,56" fill="#2e1065" />
            <rect x="0" y="56" width="300" height="3.5" fill="#f59e0b" />
            {/* Subtle Gold-Framed Literary Nib Watermark */}
            <circle
              cx="242"
              cy="195"
              r="42"
              fill="none"
              stroke="#6b21a8"
              strokeOpacity="0.08"
              strokeWidth="2"
            />
            <circle
              cx="242"
              cy="195"
              r="30"
              fill="none"
              stroke="#d97706"
              strokeOpacity="0.12"
              strokeWidth="1.2"
            />
            {/* Clean Deep Purple Lower Plinth */}
            <path
              d="M0,292 Q150,274 300,292 L300,400 L0,400 Z"
              fill="url(#bn2Royal)"
            />
            <path
              d="M0,292 Q150,274 300,292 L300,298 Q150,280 0,298 Z"
              fill="#f59e0b"
            />
          </>
        ) : (
          <>
            {/* MCQ: Deep Royal Purple Upper Canvas + Crisp White Lower Plinth */}
            <rect width="300" height="400" fill="#ffffff" />
            <path
              d="M0,0 L300,0 L300,276 Q150,296 0,276 Z"
              fill="url(#bn2Royal)"
            />
            <path
              d="M0,276 Q150,296 300,276 L300,283 Q150,303 0,283 Z"
              fill="#fbbf24"
            />
            {/* Subtle Literary Rings Watermark */}
            <circle
              cx="242"
              cy="195"
              r="42"
              fill="none"
              stroke="#e9d5ff"
              strokeOpacity="0.12"
              strokeWidth="2"
            />
            <circle
              cx="242"
              cy="195"
              r="30"
              fill="none"
              stroke="#fde047"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </>
        )}
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #1e1b4b 0%, #6b21a8 65%, #f59e0b 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-amber-300/60"
      />

      {/* TOP BAR: Logo + Subject Tag */}
      <div className="relative z-10 flex items-center justify-between pt-2 pr-2.5 pl-4">
        <div className="h-5 origin-top-left scale-[0.42]">
          <MedhaPulseLogo size="sm" subtitle="MEDHAPULSE PRESS" />
        </div>
        <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[8.5px] font-black tracking-wider text-[#1e1b4b] uppercase">
          BANGLA 2ND
        </span>
      </div>

      {/* CENTER EDITORIAL TITLE BLOCK (100% Clear Contrast, Zero Overlap) */}
      <div className="relative z-10 my-auto pr-3 pl-4 text-left">
        <div
          className={`inline-block rounded px-1.5 py-[1px] text-[8.5px] font-black tracking-wide ${
            isMcq
              ? "border border-amber-300/60 bg-white/10 text-amber-200"
              : "border border-purple-900/20 bg-purple-50 text-[#3b0764]"
          }`}
        >
          {bnClassOnly}
        </div>
        <h2
          className={`mt-0.5 font-serif text-[11.5px] leading-snug ${
            isMcq ? "text-white" : "text-[#1e1b4b]"
          }`}
        >
          বাংলা ২য় পত্র
        </h2>
        <div
          className={`mt-0.5 inline-block rounded px-1.5 py-[1px] text-[8px] font-black ${
            isMcq ? "bg-amber-400 text-[#1e1b4b]" : "bg-[#3b0764] text-white"
          }`}
        >
          {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
        </div>
        <p
          className={`mt-1.5 line-clamp-1 text-[7.5px] font-semibold ${
            isMcq ? "text-purple-100/95" : "text-slate-600"
          }`}
        >
          {book.sub}
        </p>
      </div>

      {/* BOTTOM CLEAN AUTHOR & ACTION BUTTON */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div
          className={`mb-1 px-0.5 text-[8px] font-extrabold ${
            isMcq ? "text-[#2e1065]" : "text-amber-200"
          }`}
        >
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: isMcq
              ? "linear-gradient(90deg, #1e1b4b 0%, #581c87 100%)"
              : "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
          }}
          className={`w-full rounded-md py-[3.5px] text-center text-[8px] font-black tracking-wide shadow-xs transition-transform group-hover:scale-[1.02] ${
            isMcq ? "text-white" : "text-[#1e1b4b]"
          }`}
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
