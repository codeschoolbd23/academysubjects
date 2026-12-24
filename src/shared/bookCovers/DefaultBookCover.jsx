export default function DefaultBookCover({
  book,
  classLabel,
  readMode,
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background:
          "linear-gradient(145deg, #fdf4ff 0%, #fae8ff 52%, #ffe4e6 100%)",
      }}
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-fuchsia-900 py-3.5 pr-3 pl-5 text-[#0f172a] sm:aspect-[3/4]"
    >
      <div
        style={{
          background:
            "linear-gradient(180deg, #86198f 0%, #c026d3 45%, #dc2626 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 w-3.5 border-r-2 border-rose-500"
      />
      <div
        style={{
          background:
            "linear-gradient(90deg, #d946ef 0%, #e11d48 55%, #dc2626 100%)",
        }}
        className="pointer-events-none absolute top-0 right-0 left-3.5 h-1.5"
      />
      <div>
        <div className="mt-0.5 flex items-center justify-between gap-1">
          <span className="rounded bg-fuchsia-900 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
            {book.code}
          </span>
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white">
            {book.badge || (readMode === "guide" ? "GUIDE" : "EXAM")}
          </span>
        </div>
        <div className="mt-2 inline-block rounded bg-amber-400/90 px-2 py-0.5 font-mono text-[10px] font-black tracking-wide text-[#0f172a] uppercase">
          {classLabel}
        </div>
        <h2 className="mt-0.5 font-serif text-sm leading-snug font-black text-[#0f172a] group-hover:text-red-600 sm:text-base">
          {book.title}
        </h2>
        <div className="my-1.5 h-[2px] w-8 rounded-full bg-gradient-to-r from-fuchsia-600 to-red-600" />
        <p className="text-[11px] leading-snug font-medium text-slate-700">
          {book.sub}
        </p>
      </div>
      <div className="space-y-1.5 border-t border-slate-300/80 pt-1.5">
        <div className="flex items-center justify-between text-[9px]">
          <span className="font-bold text-slate-500 uppercase">Medhapulse</span>
          <span className="font-serif font-black text-fuchsia-900 italic">
            By Medha Sir
          </span>
        </div>
        <div
          style={{
            background:
              "linear-gradient(90deg, #a21caf 0%, #e11d48 55%, #dc2626 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-black tracking-wide text-white shadow-xs"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
