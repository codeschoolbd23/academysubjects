export default function MedhaPulseLogo({
  subtitle = "স্মার্ট লার্নিং পোর্টাল",
  badgeText = "",
  userClass = "",
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`inline-flex min-w-0 shrink items-center gap-2.5 select-none ${
        onClick ? "group cursor-pointer" : ""
      }`}
    >
      {/* খোলা বই + ওপরে পালস ওয়েভ + বইয়ের ওপর তির্যকভাবে বিঁধে থাকা কলম */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-yellow-400 bg-[#000080] p-0.5 shadow-md transition-all group-hover:border-yellow-300 sm:h-11 sm:w-11">
        <svg viewBox="0 0 36 36" fill="none" className="h-full w-full">
          {/* ১. ওপরের উজ্জ্বল পালস ওয়েভ (Red + Yellow Pulse Wave) */}
          <path
            d="M3 10.5H10.5L13 5L16 14.5L18.8 6.5L20.8 10.5H33"
            stroke="#dc2626"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 10.5H10.5L13 5L16 14.5L18.8 6.5L20.8 10.5H33"
            stroke="#facc15"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ২. নিচের বড় ও চওড়া খোলা বই (Large Open Book) */}
          <path
            d="M18 18C14.4 15.5 8.8 14.9 3 15.9V31.8C8.8 30.8 14.4 31.4 18 33.8C21.6 31.4 27.2 30.8 33 31.8V15.9C27.2 14.9 21.6 15.5 18 18Z"
            fill="#ffffff"
            stroke="#facc15"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* বইয়ের মাঝের লাল স্পাইন */}
          <line
            x1="18"
            y1="18"
            x2="18"
            y2="33.8"
            stroke="#dc2626"
            strokeWidth="1.8"
          />
          {/* বইয়ের পাতার নীল লেখার দাগ */}
          <line
            x1="6"
            y1="21"
            x2="14.5"
            y2="22"
            stroke="#000080"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="6"
            y1="25.5"
            x2="14.5"
            y2="26.5"
            stroke="#000080"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="21.5"
            y1="22"
            x2="30"
            y2="21"
            stroke="#000080"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="21.5"
            y1="26.5"
            x2="30"
            y2="25.5"
            stroke="#000080"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* ৩. তির্যকভাবে (Diagonal) বইয়ের পাতার ওপর বিঁধে থাকা কলম */}
          <g transform="translate(29.5, 4.5) rotate(38)">
            {/* কলমের ওপরের লাল ক্যাপ */}
            <rect
              x="-2"
              y="0"
              width="4"
              height="4.2"
              rx="1"
              fill="#dc2626"
              stroke="#000080"
              strokeWidth="0.6"
            />
            {/* কলমের সোনালি বডি */}
            <rect
              x="-2"
              y="4"
              width="4"
              height="14.5"
              rx="0.6"
              fill="#facc15"
              stroke="#000080"
              strokeWidth="0.7"
            />
            {/* কলমের তীক্ষ্ণ লাল নিব যা বইয়ের পাতায় বিঁধে আছে */}
            <polygon
              points="-2,18.5 2,18.5 0,23.5"
              fill="#dc2626"
              stroke="#000080"
              strokeWidth="0.5"
            />
          </g>
        </svg>
      </div>

      {/* ব্র্যান্ড টাইটেল ও সাবটাইটেল */}
      <div className="min-w-0 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base leading-none font-black tracking-tight whitespace-nowrap text-white uppercase sm:text-lg lg:text-xl">
            MedhaPulse
          </span>
          {badgeText && (
            <span className="shrink-0 rounded-full border border-yellow-400/80 bg-red-600 px-2 py-0.5 text-[9px] leading-none font-black tracking-widest text-white uppercase">
              {badgeText}
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-medium tracking-wide whitespace-nowrap text-slate-200 sm:text-xs">
            {subtitle}
          </span>

          {userClass && (
            <span className="inline-block bg-yellow-400 px-2 py-0.5 text-[10px] leading-none font-black whitespace-nowrap text-[#000080]">
              {userClass}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
