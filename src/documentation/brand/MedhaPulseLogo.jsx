export default function MedhaPulseLogo({
  subtitle = "স্মার্ট লার্নিং পোর্টাল",
  badgeText = "",
  userClass = "",
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2.5 min-w-0 shrink select-none ${
        onClick ? "cursor-pointer group" : ""
      }`}
    >
      {/* কাস্টম MedhaPulse SVG লোগো আইকন (মস্তিষ্কের স্ফুলিঙ্গ + পালস ওয়েভ) */}
      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 p-0.5 shadow-md shrink-0 group-hover:scale-105 transition-transform">
        <div className="w-full h-full rounded-full bg-[#000080] flex items-center justify-center relative overflow-hidden">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            className="w-6 h-6 sm:w-6.5 sm:h-6.5"
          >
            {/* বাইরের হালকা পালস রিং */}
            <circle
              cx="18"
              cy="18"
              r="14"
              stroke="#facc15"
              strokeWidth="1.5"
              strokeDasharray="3 2"
              opacity="0.7"
            />
            {/* পালস ওয়েভ (Heartbeat / Brainwave Line) */}
            <path
              d="M5 19H10.5L13.5 11L17.5 25L21.5 14L24 19H31"
              stroke="#fde047"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* উপরের জ্ঞানের স্ফুলিঙ্গ (Spark Dot) */}
            <circle cx="24" cy="9.5" r="2.2" fill="#ef4444" />
          </svg>
        </div>
      </div>

      {/* ব্র্যান্ড টাইটেল ও সাবটাইটেল */}
      <div className="text-left min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-white font-black text-base sm:text-lg lg:text-xl tracking-tight leading-none whitespace-nowrap">
            মেধাপালস
          </span>
          <span className="text-[10px] sm:text-xs font-extrabold text-amber-300 tracking-wider uppercase leading-none whitespace-nowrap">
            MedhaPulse
          </span>

          {badgeText && (
            <span className="bg-red-600 text-yellow-300 border border-yellow-300/70 rounded-full text-[8px] sm:text-[9px] font-black px-2 py-0.5 tracking-widest uppercase leading-none shrink-0">
              {badgeText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span className="text-[10px] sm:text-xs text-amber-200/95 font-semibold tracking-wide whitespace-nowrap">
            {subtitle}
          </span>

          {userClass && (
            <span className="hidden sm:inline-block bg-amber-400 text-gray-950 text-[10px] font-extrabold px-0 sm:px-2 py-0.5 rounded-full whitespace-nowrap shadow-2xs">
              {userClass}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
