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

  const isKaUnit = /ka unit|ক ইউনিট|\(\u0995\)/i.test(
    String(displayBookTitle || "") + " " + String(activeClassHeading || ""),
  );
  const isPrimary = /primary|প্রাইমারি|প্রাথমিক/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );
  const isNtrca = /ntrca|নিবন্ধন/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );
  const isBankJob = /bank|ব্যাংক/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );

  const isUniversity = /varsity|university|বিশ্ববিদ্যালয়/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );
  const isEngineering = /engineer|ইঞ্জিনিয়ারিং/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );
  if (isPrimary && badge === "BCS GUIDE") {
    badge = "PRIMARY EDITION";
  }
  if (isNtrca && badge === "BCS GUIDE") {
    badge = "NTRCA EDITION";
  }
  if (isBankJob && badge === "BCS GUIDE") {
    badge = "BANK EDITION";
  }
  if (isPrimary && badge === "BCS GUIDE") {
    badge = "PRIMARY EDITION";
  }
  if (isNtrca && badge === "BCS GUIDE") {
    badge = "NTRCA EDITION";
  }
  if (isBankJob && badge === "BCS GUIDE") {
    badge = "BANK EDITION";
  }
  if (isUniversity && badge === "BCS GUIDE") {
    badge = isKaUnit ? "KA UNIT • SCIENCE" : "VARSITY EDITION";
  }
  const isMedical = /medical|মেডিকেল/i.test(
    String(activeClassHeading || "") + " " + String(displayBookTitle || ""),
  );
  if (isMedical) {
    if (t.includes("জীববিজ্ঞান ১ম")) {
      theme = BCS_COVER_THEMES.bcs_science;
      badge = "BIOLOGY 1ST";
    } else if (t.includes("জীববিজ্ঞান ২য়")) {
      theme = BCS_COVER_THEMES.bcs_geo;
      badge = "BIOLOGY 2ND";
    } else if (t.includes("রসায়ন ১ম")) {
      theme = BCS_COVER_THEMES.bcs_math;
      badge = "CHEMISTRY 1ST";
    } else if (t.includes("রসায়ন ২য়")) {
      theme = BCS_COVER_THEMES.bcs_mental;
      badge = "CHEMISTRY 2ND";
    } else if (t.includes("পদার্থবিজ্ঞান ১ম")) {
      theme = BCS_COVER_THEMES.bcs_ict;
      badge = "PHYSICS 1ST";
    } else if (t.includes("পদার্থবিজ্ঞান ২য়")) {
      theme = BCS_COVER_THEMES.bcs_ethics;
      badge = "PHYSICS 2ND";
    } else if (t.includes("english")) {
      theme = BCS_COVER_THEMES.bcs_english;
      badge = "ENGLISH";
    } else if (t.includes("সাধারণ জ্ঞান")) {
      theme = BCS_COVER_THEMES.bcs_bd;
      badge = "GK";
    } else if (t.includes("প্রশ্নব্যাংক")) {
      theme = BCS_COVER_THEMES.bcs_bangla;
      badge = "QUESTION BANK";
    } else if (t.includes("মডেল টেস্ট")) {
      theme = BCS_COVER_THEMES.bcs_intl;
      badge = "MODEL TEST";
    } else {
      theme = BCS_COVER_THEMES.bcs_science;
      badge = "MEDICAL";
    }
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

        {isKaUnit && (
          <svg
            viewBox="0 0 300 420"
            preserveAspectRatio="none"
            className="ka-unit-organic-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
            fill="none"
          >
            <rect width="300" height="420" fill="#FAF6EE" />
            <path
              d="M0 0 H95 C80 70, 35 125, 0 165 Z"
              fill="#F3B749"
              opacity="0.9"
            />
            <path
              d="M0 220 C85 180, 195 190, 300 130 V420 H0 Z"
              fill="#E5D8C5"
            />
            <path
              d="M0 365 C95 315, 195 325, 300 280 V420 H0 Z"
              fill="#DCD7CE"
            />
            <path
              d="M215 420 C220 330, 250 265, 300 215 V420 Z"
              fill="#35424A"
            />
            <path
              d="M78 0 C68 95, 25 175, 42 265 C55 335, 92 380, 125 420"
              stroke="#A8AEB2"
              strokeWidth="11"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M0 378 C65 340, 115 342, 165 375 C215 408, 255 395, 300 365"
              stroke="#D4A44C"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <g fill="#4A5D68">
              <circle cx="235" cy="18" r="2.2" />
              <circle cx="252" cy="14" r="2.5" />
              <circle cx="270" cy="22" r="2" />
              <circle cx="285" cy="16" r="2.4" />
              <circle cx="228" cy="34" r="2.3" />
              <circle cx="246" cy="30" r="2" />
              <circle cx="264" cy="36" r="2.5" />
              <circle cx="282" cy="32" r="2.1" />
              <circle cx="240" cy="48" r="2.2" />
              <circle cx="258" cy="46" r="2" />
              <circle cx="276" cy="52" r="2.4" />
              <circle cx="290" cy="48" r="2" />
              <circle cx="254" cy="64" r="2.1" />
              <circle cx="272" cy="68" r="2.3" />
              <circle cx="288" cy="74" r="2" />
              <circle cx="284" cy="92" r="2.2" />
            </g>
            <g fill="#FAF6EE">
              <circle cx="262" cy="348" r="2.2" />
              <circle cx="278" cy="342" r="2" />
              <circle cx="290" cy="352" r="2.3" />
              <circle cx="256" cy="366" r="2" />
              <circle cx="272" cy="362" r="2.4" />
              <circle cx="286" cy="372" r="2.1" />
              <circle cx="248" cy="384" r="2.2" />
              <circle cx="266" cy="382" r="2" />
              <circle cx="282" cy="390" r="2.3" />
              <circle cx="258" cy="402" r="2" />
              <circle cx="274" cy="404" r="2.2" />
              <circle cx="290" cy="408" r="2" />
            </g>
          </svg>
        )}
        {isUniversity && !isKaUnit && (
          <svg
            viewBox="0 0 300 420"
            preserveAspectRatio="none"
            className="uni-smart-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient id="uniGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="60%" stopColor="#EFF6FF" />
                <stop offset="100%" stopColor="#E0E7FF" />
              </linearGradient>
              <pattern
                id="uniDots"
                width="18"
                height="18"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1" fill="#6366F1" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="300" height="420" fill="url(#uniGrad)" />
            <rect width="300" height="420" fill="url(#uniDots)" />
            <path d="M0 0 H300 V46 Q150 62 0 46 Z" fill="#0F172A" />
            <path d="M0 46 Q150 62 300 46" stroke="#F59E0B" strokeWidth="3" />
            <polygon
              points="185,0 300,0 300,260 120,160"
              fill="#3B82F6"
              opacity="0.07"
            />
            <circle
              cx="255"
              cy="135"
              r="52"
              stroke="#1E3A8A"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.22"
            />
            <circle
              cx="45"
              cy="280"
              r="38"
              stroke="#D97706"
              strokeWidth="1.5"
              opacity="0.22"
            />
            <path d="M0 330 Q150 305 300 330 V420 H0 Z" fill="#0F172A" />
            <path
              d="M0 330 Q150 305 300 330"
              stroke="#38BDF8"
              strokeWidth="2.5"
            />
          </svg>
        )}
        {!theme &&
          !isNtrca &&
          !isBankJob &&
          !isUniversity &&
          !isEngineering &&
          !isMedical && (
            <svg
              viewBox="0 0 300 420"
              preserveAspectRatio="none"
              className="default-layered-wave-bg pointer-events-none absolute inset-0 z-0 h-full w-full"
              fill="none"
            >
              <defs>
                <linearGradient id="defGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#EAB308" />
                </linearGradient>
                <linearGradient id="defOrange" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#EA580C" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>
                <linearGradient id="defPurple" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#A21CAF" />
                  <stop offset="100%" stopColor="#4C1D95" />
                </linearGradient>
                <linearGradient id="defRed" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#B91C1C" />
                  <stop offset="100%" stopColor="#EF4444" />
                </linearGradient>
                <linearGradient id="defOlive" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#65A30D" />
                  <stop offset="100%" stopColor="#84CC16" />
                </linearGradient>
              </defs>
              <rect width="300" height="420" fill="url(#defGold)" />
              <path
                d="M0 0 H300 V46 C220 26, 120 62, 0 88 Z"
                fill="url(#defOrange)"
              />
              <path
                d="M0 84 C95 62, 185 24, 300 44 V82 C210 105, 115 138, 0 128 Z"
                fill="url(#defPurple)"
              />
              <path
                d="M0 84 C95 62, 185 24, 300 44"
                stroke="#F5D0FE"
                strokeWidth="1.5"
                opacity="0.7"
              />
              <path
                d="M0 124 C105 134, 195 42, 300 56 V88 C215 110, 120 154, 0 146 Z"
                fill="url(#defRed)"
              />
              <path
                d="M0 124 C105 134, 195 42, 300 56"
                stroke="#FECACA"
                strokeWidth="1.5"
                opacity="0.75"
              />
              <path
                d="M0 146 C95 116, 205 116, 300 148 V76 C215 62, 130 132, 0 136 Z"
                fill="url(#defOlive)"
                opacity="0.92"
              />
              <path
                d="M0 146 C95 116, 205 116, 300 148"
                stroke="#FEF08A"
                strokeWidth="2"
                opacity="0.85"
              />
            </svg>
          )}
        <div className="relative z-10 px-5 pt-6 text-center sm:px-7 sm:pt-7">
          <div className="flex items-center justify-between gap-2 pr-5">
            <span
              style={{ backgroundColor: activeTheme.bottom2 }}
              className="rounded-lg px-3 py-1 font-mono text-xs font-black text-white"
            >
              {isNtrca
                ? "NTRCA"
                : isBankJob
                  ? "BANK JOB"
                  : isUniversity
                    ? "UNIVERSITY"
                    : isEngineering
                      ? "ENGINEERING"
                      : isMedical
                        ? "MEDICAL"
                        : theme
                          ? "BCS"
                          : "GUIDE"}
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
          {isMedical && (
            <div className="bp-sphygmo-art pointer-events-none mx-auto mt-3 flex justify-center">
              <svg
                viewBox="0 0 180 96"
                className="h-20 w-40 drop-shadow-sm sm:h-24 sm:w-48"
                fill="none"
              >
                <rect
                  x="14"
                  y="24"
                  width="66"
                  height="44"
                  rx="8"
                  fill="#1e293b"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
                <rect x="24" y="24" width="14" height="44" fill="#334155" />
                <line
                  x1="46"
                  y1="34"
                  x2="72"
                  y2="34"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="46"
                  y1="44"
                  x2="72"
                  y2="44"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="46"
                  y1="54"
                  x2="66"
                  y2="54"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M52 68 C52 84, 96 86, 98 68"
                  stroke="#334155"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M74 68 C78 88, 134 88, 138 66"
                  stroke="#334155"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="98"
                  cy="44"
                  r="24"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="3"
                />
                <circle
                  cx="98"
                  cy="44"
                  r="19"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                />
                <path
                  d="M84 44 A14 14 0 0 1 112 44"
                  stroke="#dc2626"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1="98"
                  y1="44"
                  x2="108"
                  y2="33"
                  stroke="#dc2626"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="98" cy="44" r="3" fill="#0f172a" />
                <text
                  x="98"
                  y="56"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="6.5"
                  fontWeight="900"
                >
                  120/80 mmHg
                </text>
                <ellipse
                  cx="144"
                  cy="48"
                  rx="13"
                  ry="18"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <rect
                  x="140"
                  y="25"
                  width="8"
                  height="6"
                  rx="2"
                  fill="#94a3b8"
                />
                <circle
                  cx="155"
                  cy="31"
                  r="3.5"
                  fill="#cbd5e1"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          )}
          {isEngineering && (
            <div className="eng-blueprint-art pointer-events-none mx-auto mt-3 flex flex-col items-center">
              <svg
                viewBox="0 0 200 96"
                className="h-20 w-44 drop-shadow-sm sm:h-24 sm:w-52"
                fill="none"
              >
                <rect
                  x="12"
                  y="10"
                  width="176"
                  height="76"
                  rx="8"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
                <circle
                  cx="62"
                  cy="48"
                  r="18"
                  stroke="#38bdf8"
                  strokeWidth="3"
                />
                <circle
                  cx="62"
                  cy="48"
                  r="7"
                  fill="#0284c7"
                  stroke="#e0f2fe"
                  strokeWidth="2"
                />
                <path
                  d="M62 24v6M62 66v6M38 48h6M80 48h6M45 31l4 4M75 61l4 4M79 31l-4 4M49 61l-4 4"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="102" cy="48" r="2.5" fill="#facc15" />
                <path
                  d="M102 22v6M102 28l-14 44M102 28l14 44M92 54h20"
                  stroke="#facc15"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M128 34h16l6 14-6 14h-16l-6-14 6-14z"
                  stroke="#34d399"
                  strokeWidth="2.4"
                  fill="#064e3b"
                />
                <text
                  x="136"
                  y="51"
                  textAnchor="middle"
                  fill="#ecfdf5"
                  fontSize="8"
                  fontWeight="900"
                >
                  &#8747;dx
                </text>
                <text
                  x="100"
                  y="81"
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize="6.5"
                  fontWeight="800"
                  letterSpacing="1.2"
                >
                  BUET &#8226; CKRUET &#8226; IUT
                </text>
              </svg>
            </div>
          )}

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
              {isNtrca
                ? "নিবন্ধন মেধা সিরিজ"
                : isBankJob
                  ? "ব্যাংক মেধা সিরিজ"
                  : isUniversity
                    ? "ভার্সিটি মেধা সিরিজ"
                    : isEngineering
                      ? "ইঞ্জিঃ মেধা সিরিজ"
                      : isMedical
                        ? "মেডি মেধা সিরিজ"
                        : "প্রিলি মেধা সিরিজ"}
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
