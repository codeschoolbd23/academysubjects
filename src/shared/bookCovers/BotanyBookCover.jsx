import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function BotanyBookCover({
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
      className="mp-shelf-book group relative mx-auto flex aspect-[3/4.4] w-full max-w-[116px] cursor-pointer flex-col justify-between overflow-hidden rounded-none border-2 border-[#14532d] bg-white text-[#0f172a] sm:aspect-[3/4]"
    >
      {/* Botany Botanical Leaf Venation & Chlorophyll Cover Artwork */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="botBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#052e16" />
            <stop offset="55%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#65a30d" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#ffffff" />
        {/* Upper Deep Botanical Forest-Green Curve */}
        <path d="M0,0 L300,0 L300,238 Q195,295 0,252 Z" fill="url(#botBg)" />
        {/* Lime-Gold Organic Leaf Ribbon */}
        <path
          d="M0,252 Q195,295 300,238 L300,250 Q195,307 0,264 Z"
          fill="#a3e635"
        />

        {/* Detailed Textbook Plant Cell: Cell Wall, Vacuole, Nucleus, Mitochondria, Plastid & Golgi Body */}
        <g transform="translate(222, 186)">
          {/* 1. Outer Hexagonal Rigid Cell Wall & Inner Plasma Membrane */}
          <polygon
            points="0,-58 50,-29 50,29 0,58 -50,29 -50,-29"
            fill="#86efac"
            fillOpacity="0.14"
            stroke="#dcfce7"
            strokeWidth="2.5"
          />
          <polygon
            points="0,-50 43,-25 43,25 0,50 -43,25 -43,-25"
            fill="none"
            stroke="#fde047"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />

          {/* 2. Large Central Vacuole (??? ?????) */}
          <path
            d="M-12,-22 Q18,-26 28,-6 Q30,22 4,28 Q-18,24 -18,2 Z"
            fill="#ecfccb"
            fillOpacity="0.24"
            stroke="#bef264"
            strokeWidth="1.5"
          />

          {/* 3. Nucleus (??????????) with Envelope, Nucleolus & ER */}
          <circle
            cx="-24"
            cy="-16"
            r="11"
            fill="#fde047"
            fillOpacity="0.32"
            stroke="#fef08a"
            strokeDasharray="4 1.5"
            strokeWidth="1.5"
          />
          <circle cx="-24" cy="-16" r="4" fill="#f59e0b" />
          <path
            d="M-36,-10 Q-34,-28 -16,-30"
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="1.2"
          />

          {/* 4. Mitochondria (??????????????) with Internal Cristae Folds */}
          <g transform="translate(22, -26) rotate(32)">
            <ellipse
              rx="10"
              ry="5"
              fill="#fb923c"
              fillOpacity="0.16"
              stroke="#fed7aa"
              strokeWidth="1.2"
            />
            <path
              d="M-7,0 L-4,-2.5 L-1,2.5 L2,-2.5 L5,2.5 L7,0"
              fill="none"
              stroke="#fff7ed"
              strokeWidth="1"
            />
          </g>

          {/* 5. Plastid / Chloroplast (?????????) with Grana Stacks */}
          <g transform="translate(24, 24) rotate(-28)">
            <ellipse
              rx="10.5"
              ry="5.5"
              fill="#22c55e"
              fillOpacity="0.16"
              stroke="#dcfce7"
              strokeWidth="1.2"
            />
            <line
              x1="-5"
              y1="-3"
              x2="-5"
              y2="3"
              stroke="#fef08a"
              strokeWidth="1.6"
            />
            <line
              x1="0"
              y1="-3.5"
              x2="0"
              y2="3.5"
              stroke="#fef08a"
              strokeWidth="1.6"
            />
            <line
              x1="5"
              y1="-3"
              x2="5"
              y2="3"
              stroke="#fef08a"
              strokeWidth="1.6"
            />
          </g>

          {/* 6. Golgi Body (???? ???) Stacked Cisternae & Vesicles */}
          <g transform="translate(-24, 20) rotate(-35)">
            <path
              d="M-9,-4 Q0,-1 9,-4"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M-11,0 Q0,3 11,0"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M-8,4 Q0,7 8,4"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="-12" cy="1" r="1.4" fill="#bae6fd" />
            <circle cx="12" cy="-1" r="1.4" fill="#bae6fd" />
          </g>
        </g>

        {/* Subtle Plant Cell Watermark in White Lower Section */}
        <circle
          cx="255"
          cy="340"
          r="26"
          fill="none"
          stroke="#15803d"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <circle
          cx="255"
          cy="340"
          r="14"
          fill="none"
          stroke="#65a30d"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />
      </svg>

      {/* Left Hardcover Spine */}
      <div
        style={{
          background:
            "linear-gradient(180deg, #052e16 0%, #16a34a 60%, #a3e635 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 border-r border-lime-300/60"
      />

      {/* TOP LOGO & BOTANY BADGE */}
      <div className="relative z-10 pt-2.5 pr-2.5 pl-4 text-white">
        <div className="flex items-start justify-between gap-1">
          <div className="h-5 origin-top-left scale-[0.42]">
            <MedhaPulseLogo size="sm" subtitle="BIOLOGY SERIES" />
          </div>
          <span className="rounded bg-lime-300 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#052e16]">
            BOTANY
          </span>
        </div>

        {/* Class Badge + Subject Title + Srijonshil/Bohunirbachoni */}
        <div className="mt-0.5">
          <div className="inline-block rounded border border-lime-300/70 bg-white/15 px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-lime-200">
            {bnClassOnly}
          </div>
          <h2 className="mt-0.5 font-serif text-[11px] leading-snug">
            উদ্ভিদবিজ্ঞান
          </h2>
          <div className="mt-0.5 inline-block rounded bg-amber-300 px-1.5 py-[1px] text-[8px] font-semibold text-[#052e16]">
            {isMcq ? "বহুনির্বাচনি" : "সৃজনশীল"}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[7.5px] font-medium text-lime-100/95">
            {book.sub}
          </p>
        </div>
      </div>

      {/* BOTTOM CLEAN WHITE SECTION: Writer + Open Book Button */}
      <div className="relative z-10 pr-2.5 pb-2.5 pl-4">
        <div className="mb-1 px-0.5 text-[8px] font-extrabold text-[#14532d]">
          রচনায়: মেধা স্যার
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #052e16 0%, #15803d 100%)",
          }}
          className="w-full rounded-md py-[3.5px] text-center text-[8px] font-semibold tracking-wide text-white shadow-xs transition-transform group-hover:scale-[1.02]"
        >
          {readMode === "guide" ? "Open Book →" : "Start Exam →"}
        </div>
      </div>
    </div>
  );
}
