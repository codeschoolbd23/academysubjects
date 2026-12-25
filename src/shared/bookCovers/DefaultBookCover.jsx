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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-fuchsia-900 py-1.5 pr-1.5 pl-4 text-[#0f172a] sm:aspect-[3/4]"
    >
      <div
        style={{
          background:
            "linear-gradient(180deg, #86198f 0%, #c026d3 45%, #dc2626 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 w-3 border-r-2 border-rose-500"
      />
      <div
        style={{
          background:
            "linear-gradient(90deg, #d946ef 0%, #e11d48 55%, #dc2626 100%)",
        }}
        className="pointer-events-none absolute top-0 right-0 left-3 h-1"
      />
      <div className="min-w-0">
        <div className="mt-0.5 flex items-center justify-between gap-0.5">
          <span className="rounded bg-fuchsia-900 px-1 py-0.5 font-mono text-[7px] leading-none font-bold text-white">
            {book.code}
          </span>
          <span className="truncate rounded-full bg-red-600 px-1.5 py-0.5 text-[7px] leading-none font-bold text-white">
            {book.badge || (readMode === "guide" ? "GUIDE" : "EXAM")}
          </span>
        </div>
        <div className="mt-1 inline-block max-w-full rounded bg-amber-400/90 px-1.5 py-0.5 font-mono text-[7.5px] leading-tight font-bold text-[#0f172a]">
          {classLabel}
        </div>
        <h2 className="mt-1 font-serif text-[11px] leading-tight font-extrabold text-[#0f172a] group-hover:text-red-600 sm:text-[12px]">
          {book.title}
        </h2>
        <div className="my-1 h-[1.5px] w-7 rounded-full bg-gradient-to-r from-fuchsia-600 to-red-600" />
        <p className="text-[8.5px] leading-tight font-medium text-slate-700">
          {book.sub}
        </p>
      </div>
      <div className="space-y-1 border-t border-slate-300/80 pt-1">
        <div className="flex items-center justify-between gap-1 text-[6px] leading-none whitespace-nowrap">
          <span className="font-bold text-slate-500 uppercase">Medhapulse</span>
          <span className="font-serif font-semibold text-fuchsia-900 italic">
            Medha Sir
          </span>
        </div>
        <div
          style={{
            background:
              "linear-gradient(90deg, #a21caf 0%, #e11d48 55%, #dc2626 100%)",
          }}
          className="w-full rounded py-[2.5px] text-center text-[7.5px] leading-none font-bold tracking-wide text-white shadow-xs"
        >
          {readMode === "guide" ? "Open Book ?" : "Start Exam ?"}
        </div>
      </div>
    </div>
  );
}
