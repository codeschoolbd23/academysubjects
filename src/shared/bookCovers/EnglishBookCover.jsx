import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function EnglishBookCover({
  book,
  classLabel,
  readMode,
  onClick,
}) {
  const isSecond = book.key === "eng2";
  const toEnglishClass = (raw) => {
    const s = String(raw || "").toLowerCase();
    if (
      s.includes("11") ||
      s.includes("12") ||
      s.includes("hsc") ||
      s.includes("একাদশ")
    )
      return "CLASS 11-12";
    if (
      s.includes("9") ||
      s.includes("10") ||
      s.includes("ssc") ||
      s.includes("নবম")
    )
      return "CLASS 9-10";
    if (s.includes("8") || s.includes("অষ্টম")) return "CLASS 8";
    if (s.includes("7") || s.includes("সপ্তম")) return "CLASS 7";
    if (s.includes("6") || s.includes("ষষ্ঠ")) return "CLASS 6";
    return "HSC / SSC";
  };
  const shortClass = toEnglishClass(classLabel);

  return (
    <div
      onClick={onClick}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#064e3b] bg-white text-slate-900 sm:aspect-[3/4]"
    >
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="engProWave" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="60%" stopColor="#047857" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#ffffff" />
        <path d="M0,0 L300,0 L300,74 Q150,94 0,74 Z" fill="url(#engProWave)" />
        <path d="M0,74 Q150,94 300,74 L300,82 Q150,102 0,82 Z" fill="#fbbf24" />
      </svg>

      <div
        style={{
          background:
            "linear-gradient(180deg, #064e3b 0%, #059669 65%, #fbbf24 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2.5 border-r border-amber-300/60"
      />

      <div className="relative z-10 flex items-start justify-between pt-1.5 pr-1.5 pl-3">
        <div className="h-4 origin-top-left scale-[0.40]">
          <MedhaPulseLogo size="sm" subtitle="MEDHAPULSE PRESS" />
        </div>
        <span className="rounded bg-amber-300 px-1 py-[1px] font-mono text-[7.5px] font-semibold text-[#064e3b]">
          {isSecond ? "CODE 108" : "CODE 107"}
        </span>
      </div>

      <div className="relative z-10 pr-1.5 pl-3 text-left">
        <div className="inline-block rounded bg-emerald-900 px-1.5 py-[1px] text-[8px] font-semibold tracking-wide text-amber-200 uppercase">
          {shortClass}
        </div>
        <h2 className="mt-0.5 text-[10.5px] leading-tight font-semibold text-slate-950 uppercase">
          {isSecond ? "ENGLISH 2ND PAPER" : "ENGLISH 1ST PAPER"}
        </h2>
        <p className="mt-0.5 line-clamp-1 text-[7.5px] font-bold text-emerald-800">
          {isSecond ? "Grammar & Composition" : "Reading & Guided Writing"}
        </p>
      </div>

      <div className="relative z-10 pr-1.5 pb-1 pl-3 text-left">
        <div className="mb-0.5 flex items-center justify-between border-t border-slate-200 pt-0.5">
          <span className="text-[8px] font-semibold text-slate-900">
            By Medha Sir
          </span>
          <span className="rounded bg-emerald-100 px-1 py-[0.5px] text-[6.5px] font-semibold text-emerald-900">
            100M
          </span>
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #064e3b 0%, #059669 100%)",
          }}
          className="w-full rounded-md py-[3px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
