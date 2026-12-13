export default function MedhaPulseLogo({ size = "md" }) {
  const isSm = size === "sm";
  return (
    <div className="mp-brand-logo group inline-flex shrink-0 items-center gap-2.5 select-none">
      {/* ?????????? ?????? ????-??????-?????????? ? ????? ????? ??? ??????? */}
      <div
        style={{
          background: "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          border: "1.5px solid rgba(250, 204, 21, 0.85)",
          borderRadius: "14px",
          boxShadow:
            "0 6px 18px -4px rgba(214, 17, 208, 0.5), 0 0 12px rgba(250, 204, 21, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.45)",
        }}
        className={`relative flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
          isSm ? "h-9 w-9 sm:h-10 sm:w-10" : "h-10 w-10 sm:h-11 sm:w-11"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 44 44"
          className={isSm ? "h-6 w-6 sm:h-7 sm:w-7" : "h-7 w-7 sm:h-8 sm:w-8"}
          fill="none"
        >
          <defs>
            <linearGradient id="mpPulseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <linearGradient id="mpBookLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="mpBookRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>

          {/* ????? ??? ??????? (x = 22) ????????????? ???? ???????? ????? ????????? ???? ???? */}
          <polyline
            points="4,11 13.5,11 16.5,5 19.5,16 22,3.5 24.5,14.5 27.5,11 40,11"
            stroke="url(#mpPulseGrad)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ???? ????? ??? ? ??? ?????? ??? ???? */}
          <path
            d="M5 20.5C11 18.5 17 20 22 23V36.5C17 33.5 11 32 5 34V20.5Z"
            fill="url(#mpBookLeft)"
            stroke="#7dd3fc"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M39 20.5C33 18.5 27 20 22 23V36.5C27 33.5 33 32 39 34V20.5Z"
            fill="url(#mpBookRight)"
            stroke="#7dd3fc"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* ????? ????? ??????-???? ???? */}
          <path
            d="M3.5 35.8C10 33.8 16.5 35.3 22 38.2C27.5 35.3 34 33.8 40.5 35.8"
            stroke="#facc15"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* ??? ????? ????? ???? */}
          <line x1="8.5" y1="24.5" x2="17.5" y2="25.3" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="8.5" y1="28" x2="17.5" y2="28.8" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="8.5" y1="31.3" x2="15" y2="31.9" stroke="#bae6fd" strokeWidth="1.7" strokeLinecap="round" />

          {/* ??? ????? ????? ??????? ?????? ??????? ??? */}
          <path
            d="M25.5 30.8C27 29.8 28.5 31.8 30.5 30.5C32 29.5 33 30.8 34.5 30.1"
            stroke="#fde047"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* ??? ????? ????????? ??????-???? ??? */}
          <g transform="translate(36.2, 23.8) rotate(36)">
            <rect x="-2.1" y="-7.5" width="4.2" height="10.2" rx="1.3" fill="#f97316" stroke="#fde047" strokeWidth="1" />
            <rect x="-2.1" y="-4" width="4.2" height="1.7" fill="#ffffff" />
            <polygon points="-2.1,2.7 2.1,2.7 0,7" fill="#fde047" />
            <circle cx="0" cy="7.4" r="0.9" fill="#ffffff" />
          </g>
        </svg>
      </div>

      {/* ???????? ????????? ????????? ??????????? */}
      <div className="flex flex-col leading-none text-left">
        <div className="flex items-center gap-0.5">
          <span
            style={{
              color: "#ffffff",
              WebkitTextFillColor: "#ffffff",
              fontWeight: 900,
              letterSpacing: "0.04em",
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.45)",
            }}
            className={isSm ? "text-sm sm:text-base uppercase" : "text-base sm:text-lg uppercase"}
          >
            MEDHA
          </span>
          <span
            style={{
              color: "#fde047",
              WebkitTextFillColor: "#fde047",
              fontWeight: 900,
              letterSpacing: "0.04em",
              textShadow: "0 2px 12px rgba(250, 204, 21, 0.45)",
            }}
            className={isSm ? "text-sm sm:text-base uppercase" : "text-base sm:text-lg uppercase"}
          >
            PULSE
          </span>
        </div>
        <span
          style={{
            color: "#7dd3fc",
            WebkitTextFillColor: "#7dd3fc",
            fontWeight: 800,
          }}
          className="mt-1 text-[9.5px] tracking-wider sm:text-[10.5px]"
        >
          স্মার্ট লার্নিং পোর্টাল
        </span>
      </div>
    </div>
  );
}
