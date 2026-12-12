export default function MedhaPulseLogo({ size = "md", darkText = false }) {
  const isSm = size === "sm";
  const isLg = size === "lg";
  const iconSize = isSm ? "h-9 w-9" : isLg ? "h-14 w-14" : "h-11 w-11";
  const titleSize = isSm ? "text-sm sm:text-base" : isLg ? "text-xl sm:text-2xl" : "text-base sm:text-lg";
  const subSize = isSm ? "text-[9px]" : isLg ? "text-xs" : "text-[10px]";

  return (
    <div className="medhapulse-brand-logo inline-flex items-center gap-1.5 bg-transparent border-0 shadow-none select-none">
      <div className={`flex ${iconSize} shrink-0 items-center justify-center bg-transparent border-0 shadow-none`}>
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          {/* ???? ???? */}
          <path d="M8 17H21L25 8L30 24L35 6L39 17H52" stroke="#FF4500" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 17H21L25 8L30 24L35 6L39 17H52" stroke="#FACC15" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />

          {/* ???? ????? ???? */}
          <path d="M6 27C14 24 24 25 32 30V55C24 50 14 49 6 52V27Z" fill="#000080" fillOpacity="0.96" />
          <path d="M58 27C50 24 40 25 32 30V55C40 50 50 49 58 52V27Z" fill="#1E3A8A" fillOpacity="0.96" />
          <path d="M32 30V55" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M5 53C14 50 24 51 32 56C40 51 50 50 59 53" stroke="#FF4500" strokeWidth="2.4" strokeLinecap="round" />

          {/* ????? ?????? ???????? */}
          <path d="M11 33C17 31.5 22 32 27 34" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <path d="M11 39C17 37.5 22 38 27 40" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <path d="M11 45C16 43.8 20 44.2 24 45.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <path d="M37 35C41 34 45 34.5 48 36" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <path d="M36 42C39 40.5 42 42.5 45 41" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />

          {/* ??????? ??? */}
          <g transform="translate(45, 41) rotate(36)">
            <polygon points="0,0 -3.2,-7 3.2,-7" fill="#FACC15" />
            <circle cx="0" cy="-3.5" r="0.9" fill="#000080" />
            <rect x="-3.2" y="-26" width="6.4" height="19" rx="1.5" fill="#FF4500" />
            <rect x="-3.2" y="-9.5" width="6.4" height="2" fill="#FACC15" />
            <rect x="-3.2" y="-23" width="6.4" height="2" fill="#FACC15" />
            <rect x="3.2" y="-22" width="1.5" height="9" rx="0.7" fill="#FACC15" />
          </g>
        </svg>
      </div>
      <div className="leading-none text-left bg-transparent border-0">
        <div className={`${titleSize} font-black tracking-wide uppercase`} style={{ color: "#000080" }}>
          MEDHAPULSE
        </div>
        <div className={`mt-0.5 ${subSize} font-bold`} style={{ color: "#FF4500" }}>
          স্মার্ট লার্নিং পোর্টাল
        </div>
      </div>
    </div>
  );
}