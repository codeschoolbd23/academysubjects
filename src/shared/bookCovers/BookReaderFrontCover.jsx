import { BCS_COVER_THEMES } from "./BcsBookCover";

export default function BookReaderFrontCover({
  displayBookTitle,
  activeClassHeading,
}) {
  const t = String(displayBookTitle || "").toLowerCase();
  let theme = null;
  let badge = "BCS GUIDE";
  if (t.includes("বাংলা ভাষা") || t.includes("bangla")) {
    theme = BCS_COVER_THEMES.bcs_bangla;
    badge = "BANGLA";
  } else if (t.includes("english")) {
    theme = BCS_COVER_THEMES.bcs_english;
    badge = "ENGLISH";
  } else if (t.includes("বাংলাদেশ") || t.includes("bd")) {
    theme = BCS_COVER_THEMES.bcs_bd;
    badge = "BD AFFAIRS";
  } else if (t.includes("আন্তর্জাতিক") || t.includes("intl")) {
    theme = BCS_COVER_THEMES.bcs_intl;
    badge = "INTL AFFAIRS";
  } else if (t.includes("গাণিতিক") || t.includes("math")) {
    theme = BCS_COVER_THEMES.bcs_math;
    badge = "MATH";
  } else if (t.includes("মানসিক") || t.includes("mental")) {
    theme = BCS_COVER_THEMES.bcs_mental;
    badge = "MENTAL";
  } else if (t.includes("বিজ্ঞান") || t.includes("science")) {
    theme = BCS_COVER_THEMES.bcs_science;
    badge = "SCIENCE";
  } else if (t.includes("ict") || t.includes("কম্পিউটার")) {
    theme = BCS_COVER_THEMES.bcs_ict;
    badge = "ICT";
  } else if (t.includes("ভূগোল") || t.includes("geo")) {
    theme = BCS_COVER_THEMES.bcs_geo;
    badge = "GEOGRAPHY";
  } else if (t.includes("নৈতিকতা") || t.includes("ethics")) {
    theme = BCS_COVER_THEMES.bcs_ethics;
    badge = "ETHICS";
  } else if (
    String(activeClassHeading || "")
      .toLowerCase()
      .includes("bcs")
  ) {
    theme = BCS_COVER_THEMES.bcs_english;
    badge = "BCS";
  }

  const activeTheme = theme || {
    accent: "#dc2626",
    ribbon: "#f59e0b",
    bottom1: "#1d4ed8",
    bottom2: "#1e1b4b",
    tint: "#fefce8",
    shape: "M0,20 L100,14 L100,100 L0,100 Z",
  };

  const handleFlipToPages = (e) => {
    const firstPage = e.currentTarget
      .closest(".space-y-6")
      ?.querySelector("article");
    if (firstPage)
      firstPage.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto my-2 flex w-full max-w-[7.25in] justify-center py-2">
      <div
        onClick={handleFlipToPages}
        style={{
          background: `linear-gradient(180deg, #ffffff 0%, ${activeTheme.tint} 62%, #ffffff 62%)`,
          borderColor: activeTheme.bottom2,
          boxShadow:
            "8px 8px 0px #f8fafc, 9px 9px 0px #94a3b8, 14px 14px 0px #e2e8f0, 15px 15px 0px " +
            activeTheme.bottom2 +
            ", 20px 26px 40px rgba(15, 23, 42, 0.30)",
        }}
        className="mp-shelf-book group relative flex aspect-[7.25/9.5] min-h-[9.5in] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-l-md rounded-r-none border-[3px] pl-4 font-sans text-slate-900"
      >
        {/* Left Bound Spine & Hinge Crease (Clearly shows Left = Spine) */}
        <div
          style={{
            background: `linear-gradient(180deg, ${activeTheme.bottom2} 0%, ${activeTheme.bottom1} 50%, ${activeTheme.bottom2} 100%)`,
          }}
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-4 border-r-2 border-black/30 shadow-inner"
        />
        <div className="pointer-events-none absolute inset-y-0 left-4 z-20 w-3 bg-gradient-to-r from-black/20 via-white/30 to-transparent" />

        {/* Right Side Open-Page Flip Cue & Curled Page Corner (Clearly shows Right = Opens Here) */}
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-2 bg-gradient-to-l from-slate-900/15 to-transparent" />
        <div
          style={{
            background:
              "linear-gradient(225deg, #e2e8f0 45%, #cbd5e1 50%, #ffffff 56%)",
          }}
          className="pointer-events-none absolute top-0 right-0 z-30 h-9 w-9 shadow-[-2px_2px_6px_rgba(0,0,0,0.22)] transition-all duration-300 group-hover:h-12 group-hover:w-12"
        />

        <div className="relative z-10 px-5 pt-6 text-center sm:px-7 sm:pt-7">
          <div className="flex items-center justify-between gap-2 pr-5">
            <span
              style={{ backgroundColor: activeTheme.bottom2 }}
              className="rounded-lg px-3 py-1 font-mono text-xs font-black text-white"
            >
              {theme ? "BCS" : "GUIDE"}
            </span>
            <span
              style={{ backgroundColor: activeTheme.accent }}
              className="rounded-full px-3.5 py-1 text-xs font-black text-white"
            >
              {badge}
            </span>
          </div>

          <div className="mt-5 flex justify-center">
            <div
              style={{
                background:
                  "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                border: "2px solid rgba(250,204,21,0.9)",
              }}
              className="inline-flex h-16 w-16 items-center justify-center rounded-2xl shadow-md"
            >
              <svg viewBox="0 0 44 44" className="h-10 w-10" fill="none">
                <polyline
                  points="4,11 13.5,11 16.5,5 19.5,16 22,3.5 24.5,14.5 27.5,11 40,11"
                  stroke="#fde047"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 20.5C11 18.5 17 20 22 23V36.5C17 33.5 11 32 5 34V20.5Z"
                  fill="#1d4ed8"
                  stroke="#7dd3fc"
                  strokeWidth="1.8"
                />
                <path
                  d="M39 20.5C33 18.5 27 20 22 23V36.5C27 33.5 33 32 39 34V20.5Z"
                  fill="#1e1b4b"
                  stroke="#7dd3fc"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
          </div>

          <h1 className="mt-4 text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-4xl">
            {displayBookTitle}
          </h1>
          <div
            style={{ color: activeTheme.accent }}
            className="mt-1.5 text-base font-black sm:text-lg"
          >
            {activeClassHeading}
          </div>
          <div className="mt-8 flex flex-col items-center">
            <div
              style={{ backgroundColor: activeTheme.accent }}
              className="mb-3.5 h-1 w-20 rounded-full opacity-75"
            />
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-slate-300/90 bg-white px-6 py-2 text-lg font-black tracking-wide text-slate-900 shadow-sm sm:text-xl">
              <span>&#9997;&#65039;</span>
              <span>রচনায়: মেধা স্যার</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-auto pt-12">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M0,14 L100,24 L100,100 L0,100 Z"
              fill={activeTheme.ribbon}
              opacity="0.88"
            />
            <path d={activeTheme.shape} fill={activeTheme.bottom1} />
            <path
              d="M0,36 L100,26 L100,100 L0,100 Z"
              fill={activeTheme.bottom2}
              opacity="0.94"
            />
          </svg>
          <div className="relative z-10 space-y-2.5 px-5 pt-9 pb-5 text-white sm:px-7">
            <div className="text-center text-xl font-black tracking-wide text-white antialiased sm:text-2xl">
              প্রিলি মেধা সিরিজ
            </div>
            <div className="flex items-center justify-between border-t border-white/25 pt-2.5 text-xs text-white/95">
              <span className="font-black tracking-wider uppercase">
                MEDHAPULSE
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-slate-950 shadow-sm transition-transform group-hover:translate-x-1">
                পাতা উল্টান →
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
