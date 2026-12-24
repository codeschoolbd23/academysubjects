export default function LibraryRoomScene({
  shelvesGrid,
  stackTitles = ["বাংলা", "English", "ICT", "গণিত", "বিজ্ঞান"],
}) {
  return (
    <div
      style={{
        background:
          "linear-gradient(180deg, #f3eadc 0%, #e6d7c1 68%, #cdb696 100%)",
      }}
      className="relative min-h-[calc(100vh-56px)] w-full overflow-hidden"
    >
      <style>{`
        @keyframes mpFloatBubble {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes mpReadNod {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(2.5deg); }
        }
        @keyframes mpLampPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.85; }
        }
        .mp-bubble-anim { animation: mpFloatBubble 3.4s ease-in-out infinite; }
        .mp-head-anim { animation: mpReadNod 3.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
        .mp-lamp-anim { animation: mpLampPulse 3.8s ease-in-out infinite; }
      `}</style>

      {/* Library Ceiling / Roof with Foreground Ceiling Fan & Hanging Lights */}
      <div className="relative z-30 w-full overflow-visible">
        <svg
          viewBox="0 0 1200 132"
          preserveAspectRatio="xMidYMin slice"
          className="block h-[92px] w-full sm:h-[112px] lg:h-[132px]"
        >
          <defs>
            <linearGradient id="roofCeilingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#241208" />
              <stop offset="55%" stopColor="#4a2711" />
              <stop offset="100%" stopColor="#6b3a1c" />
            </linearGradient>
            <linearGradient id="lightConeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Architectural Coffered Library Ceiling & Crown Molding */}
          <polygon
            points="0,0 1200,0 1155,44 45,44"
            fill="url(#roofCeilingGrad)"
            stroke="#1c0d05"
            strokeWidth="2"
          />
          <rect x="0" y="0" width="1200" height="10" fill="#1c0d05" />
          <rect
            x="45"
            y="42"
            width="1110"
            height="5"
            fill="#d97706"
            fillOpacity="0.7"
          />
          {[160, 380, 600, 820, 1040].map((bx, i) => (
            <line
              key={i}
              x1={bx}
              y1="6"
              x2={bx + (bx - 600) * 0.07}
              y2="42"
              stroke="#1c0d05"
              strokeWidth="5.5"
            />
          ))}

          {/* Foreground Hanging Brass Pendant Lights with Warm Downward Light Cones */}
          {[320, 880].map((lx, idx) => (
            <g key={idx} transform={`translate(${lx}, 44)`}>
              {/* Soft Downward Light Beam */}
              <polygon
                points="-14,44 14,44 68,118 -68,118"
                fill="url(#lightConeGrad)"
                className="mp-lamp-anim"
              />
              {/* Brass Chain & Canopy */}
              <circle
                cx="0"
                cy="2"
                r="7"
                fill="#92400e"
                stroke="#fbbf24"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="4"
                x2="0"
                y2="34"
                stroke="#b45309"
                strokeWidth="3"
              />
              {/* Ornate Brass Lamp Shade */}
              <path
                d="M-22,46 Q0,26 22,46 Z"
                fill="#78350f"
                stroke="#fbbf24"
                strokeWidth="1.8"
              />
              <ellipse cx="0" cy="47" rx="14" ry="4.5" fill="#fef08a" />
              <circle cx="0" cy="49" r="6" fill="#ffffff" />
            </g>
          ))}

          {/* Foreground Center Ceiling Fan with Warm LED Ring Light */}
          <g transform="translate(600, 44)">
            <polygon
              points="-24,48 24,48 110,124 -110,124"
              fill="url(#lightConeGrad)"
              className="mp-lamp-anim"
            />
            <path
              d="M-20,0 Q0,12 20,0 Z"
              fill="#92400e"
              stroke="#fbbf24"
              strokeWidth="1.2"
            />
            <rect x="-3" y="4" width="6" height="38" fill="#d97706" />
            {/* Spinning Dual-Tone Walnut & Gold Blades */}
            <g transform="translate(0, 44) scale(1, 0.36)">
              <g>
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 0 0"
                  to="360 0 0"
                  dur="1.25s"
                  repeatCount="indefinite"
                />
                <path
                  d="M0,-10 L136,-18 Q148,0 136,18 L0,10 Z"
                  fill="#3d200d"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                />
                <path
                  d="M0,-10 L136,-18 Q148,0 136,18 L0,10 Z"
                  transform="rotate(120)"
                  fill="#3d200d"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                />
                <path
                  d="M0,-10 L136,-18 Q148,0 136,18 L0,10 Z"
                  transform="rotate(240)"
                  fill="#3d200d"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                />
              </g>
            </g>
            {/* Motor Hub + Glowing LED Center Light */}
            <ellipse
              cx="0"
              cy="45"
              rx="22"
              ry="9"
              fill="#78350f"
              stroke="#fbbf24"
              strokeWidth="2"
            />
            <ellipse cx="0" cy="49" rx="13" ry="5" fill="#fef08a" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1560px] px-2 pt-2 sm:px-5 sm:pt-3">
        {/* Classic Library Upper Wall Decor: Gold-Crested Frames & Pendulum Gallery Clock */}
        <div className="pointer-events-none relative z-20 mx-auto -mt-3 mb-2 hidden max-w-4xl items-center justify-between px-12 lg:flex">
          <div className="rounded-sm border-2 border-amber-400 bg-gradient-to-r from-[#241208] via-[#3d200d] to-[#241208] px-4 py-1.5 text-[10.5px] font-black tracking-wider text-amber-200 shadow-lg ring-1 ring-amber-500/40">
            &#10022; জ্ঞানই শক্তি &#10022;
          </div>
          <div className="flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#3d200d] bg-[#fffef9] shadow-lg ring-2 ring-amber-400">
              <svg viewBox="0 0 40 40" className="h-9 w-9">
                <circle
                  cx="20"
                  cy="20"
                  r="17"
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="1.2"
                  strokeDasharray="2 3"
                />
                <line
                  x1="20"
                  y1="20"
                  x2="20"
                  y2="9"
                  stroke="#0f172a"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <line
                  x1="20"
                  y1="20"
                  x2="29"
                  y2="20"
                  stroke="#b45309"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="20" cy="20" r="2.2" fill="#dc2626" />
              </svg>
            </div>
            <div className="h-2.5 w-3 rounded-b border-x border-b border-amber-500/70 bg-[#3d200d]" />
          </div>
          <div className="rounded-sm border-2 border-amber-400 bg-gradient-to-r from-[#241208] via-[#3d200d] to-[#241208] px-4 py-1.5 font-mono text-[9.5px] font-black tracking-[0.2em] text-amber-200 shadow-lg ring-1 ring-amber-500/40">
            READ &bull; LEARN &bull; LEAD
          </div>
        </div>

        {/* 4 Bookshelves Across the Room: 2 Side-Wall (90 deg) + 2 Back-Wall Behind Student */}
        <div className="relative z-10">{shelvesGrid}</div>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 999,
          transform: "translate3d(0, 0, 140px)",
        }}
        className="pointer-events-none relative mx-auto -mt-12 w-full max-w-4xl px-2 sm:-mt-20 lg:-mt-24"
      >
        <svg
          viewBox="120 10 960 310"
          preserveAspectRatio="xMidYMax meet"
          className="mx-auto block h-[240px] w-full sm:h-[280px] lg:h-[315px]"
        >
          <defs>
            <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8c522b" />
              <stop offset="100%" stopColor="#5c3318" />
            </linearGradient>
            <linearGradient id="deskFrontGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a2711" />
              <stop offset="100%" stopColor="#2b1508" />
            </linearGradient>
            <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx="265"
            cy="115"
            r="105"
            fill="url(#lampGlow)"
            className="mp-lamp-anim"
          />
          <circle
            cx="935"
            cy="115"
            r="105"
            fill="url(#lampGlow)"
            className="mp-lamp-anim"
          />

          {/* Centered Student Reading */}
          <g transform="translate(600, 62)">
            <rect
              x="-46"
              y="42"
              width="92"
              height="78"
              rx="15"
              fill="#3d2212"
              stroke="#241208"
              strokeWidth="2.2"
            />
            <path d="M-46,120 C-46,80 46,80 46,120 Z" fill="#1e3a8a" />
            <path d="M-12,84 L0,108 L12,84 Z" fill="#f8fafc" />
            <rect
              x="-7.5"
              y="64"
              width="15"
              height="16"
              rx="6"
              fill="#eab676"
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="-3.5 0 62; 3.5 0 62; -3.5 0 62"
                dur="2.8s"
                repeatCount="indefinite"
              />
              <ellipse cx="0" cy="44" rx="21" ry="24" fill="#f1c27d" />
              <path
                d="M-22,40 C-24,12 24,12 22,40 C17,24 -12,21 -22,40 Z"
                fill="#0f172a"
              />
              <rect
                x="-15"
                y="45"
                width="12"
                height="7.5"
                rx="2"
                fill="none"
                stroke="#1e293b"
                strokeWidth="1.7"
              />
              <rect
                x="3"
                y="45"
                width="12"
                height="7.5"
                rx="2"
                fill="none"
                stroke="#1e293b"
                strokeWidth="1.7"
              />
              <line
                x1="-3"
                y1="48.5"
                x2="3"
                y2="48.5"
                stroke="#1e293b"
                strokeWidth="1.6"
              />
              <circle cx="-9" cy="50" r="2" fill="#0f172a" />
              <circle cx="9" cy="50" r="2" fill="#0f172a" />
              <path
                d="M-4,58 Q0,60.5 4,58"
                fill="none"
                stroke="#7c2d12"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M-38,104 Q-35,82 -10,66"
              fill="none"
              stroke="#1e3a8a"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="-8" cy="64" r="5.8" fill="#f1c27d" />
            <path
              d="M38,102 Q25,118 13,121"
              fill="none"
              stroke="#1e3a8a"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </g>

          {/* Visible Chair Legs & Student Legs/Shoes Underneath the Study Table */}
          <g transform="translate(600, 255)">
            {/* Wooden Chair Seat Rim & Back/Front Chair Legs */}
            <rect
              x="-44"
              y="0"
              width="88"
              height="8"
              rx="2"
              fill="#3d2212"
              stroke="#241208"
              strokeWidth="1.5"
            />
            <rect x="-38" y="8" width="9" height="48" fill="#2b1508" />
            <rect x="29" y="8" width="9" height="48" fill="#2b1508" />
            {/* Student Trousers / Legs */}
            <rect x="-24" y="6" width="18" height="42" rx="4" fill="#1e293b" />
            <rect x="6" y="6" width="18" height="42" rx="4" fill="#1e293b" />
            {/* Student Shoes */}
            <rect
              x="-27"
              y="45"
              width="23"
              height="9"
              rx="4"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="1"
            />
            <rect
              x="4"
              y="45"
              width="23"
              height="9"
              rx="4"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="1"
            />
          </g>

          {/* Compact Study Table with Wooden Legs */}
          <rect x="210" y="255" width="26" height="50" fill="#2b1508" />
          <rect x="964" y="255" width="26" height="50" fill="#2b1508" />
          <polygon
            points="180,180 1020,180 1055,232 145,232"
            fill="url(#deskTopGrad)"
            stroke="#3d200d"
            strokeWidth="2"
          />
          <rect
            x="145"
            y="232"
            width="910"
            height="26"
            fill="url(#deskFrontGrad)"
          />
          <line
            x1="145"
            y1="234"
            x2="1055"
            y2="234"
            stroke="#d97706"
            strokeOpacity="0.45"
            strokeWidth="2"
          />

          {/* Brass Study Lamp on Left End of Compact Table */}
          <g transform="translate(738, 114)">
            {/* Sleek Weighted Circular Base */}
            <ellipse
              cx="48"
              cy="82"
              rx="18"
              ry="4.5"
              fill="#0f172a"
              stroke="#475569"
              strokeWidth="1"
            />
            {/* Dual-Joint Articulating Matte-Black & Gold Arm */}
            <path
              d="M48,80 L56,48 L36,24"
              fill="none"
              stroke="#1e293b"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="56" cy="48" r="3.5" fill="#f59e0b" />
            <circle cx="36" cy="24" r="3" fill="#f59e0b" />
            {/* Slim LED Light Bar Facing Inward Left Toward Open Book */}
            <path
              d="M10,27 L38,21 L40,26 L12,32 Z"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            <line
              x1="13"
              y1="31"
              x2="38"
              y2="26"
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Modern Study Tablet / Digital Focus Clock on Left of Desk */}
          <g transform="translate(352, 152)">
            <polygon
              points="10,36 44,36 38,6 4,6"
              fill="#0f172a"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <polygon points="12,33 41,33 36,9 7,9" fill="#0284c7" />
            <text
              x="24"
              y="23"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="monospace"
              fontSize="6.5"
              fontWeight="bold"
            >
              STUDY
            </text>
            <path d="M22,36 L18,43 L34,43 L30,36" fill="#334155" />
          </g>

          {/* Designer 5-Book Stack Beside Student */}
          <g transform="translate(445, 172)">
            {/* Book 1 (Bottom - Exact Uniform Size: 92 x 11) */}
            <rect
              x="0"
              y="44"
              width="92"
              height="11"
              rx="2"
              fill="#1e3a8a"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
            <line
              x1="7"
              y1="44"
              x2="7"
              y2="55"
              stroke="#fbbf24"
              strokeWidth="2"
            />
            <text
              x="49"
              y="51.8"
              textAnchor="middle"
              fill="#fef08a"
              fontFamily="sans-serif"
              fontSize="7.3"
              fontWeight="900"
            >
              {stackTitles[0] || "বাংলা"}
            </text>

            {/* Book 2 (Exact Uniform Size: 92 x 11) */}
            <rect
              x="0"
              y="33"
              width="92"
              height="11"
              rx="2"
              fill="#b91c1c"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
            <line
              x1="7"
              y1="33"
              x2="7"
              y2="44"
              stroke="#fde047"
              strokeWidth="2"
            />
            <text
              x="49"
              y="40.8"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="sans-serif"
              fontSize="7.3"
              fontWeight="900"
            >
              {stackTitles[1] || "English"}
            </text>

            {/* Book 3 (Exact Uniform Size: 92 x 11) */}
            <rect
              x="0"
              y="22"
              width="92"
              height="11"
              rx="2"
              fill="#047857"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
            <line
              x1="7"
              y1="22"
              x2="7"
              y2="33"
              stroke="#fbbf24"
              strokeWidth="2"
            />
            <text
              x="49"
              y="29.8"
              textAnchor="middle"
              fill="#ecfdf5"
              fontFamily="sans-serif"
              fontSize="7.3"
              fontWeight="900"
            >
              {stackTitles[2] || "ICT"}
            </text>

            {/* Book 4 (Exact Uniform Size: 92 x 11) */}
            <rect
              x="0"
              y="11"
              width="92"
              height="11"
              rx="2"
              fill="#6b21a8"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
            <line
              x1="7"
              y1="11"
              x2="7"
              y2="22"
              stroke="#fde047"
              strokeWidth="2"
            />
            <text
              x="49"
              y="18.8"
              textAnchor="middle"
              fill="#fef08a"
              fontFamily="sans-serif"
              fontSize="7.3"
              fontWeight="900"
            >
              {stackTitles[3] || "গণিত"}
            </text>

            {/* Book 5 (Top - Exact Uniform Size: 92 x 11 + Bookmark on Far Right Edge) */}
            <rect
              x="0"
              y="0"
              width="92"
              height="11"
              rx="2"
              fill="#d97706"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
            <line
              x1="7"
              y1="0"
              x2="7"
              y2="11"
              stroke="#fef08a"
              strokeWidth="2"
            />
            <text
              x="47"
              y="7.8"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="sans-serif"
              fontSize="7.3"
              fontWeight="900"
            >
              {stackTitles[4] || "বিজ্ঞান"}
            </text>
            <polygon points="83,11 88,11 88,20 85.5,17 83,20" fill="#dc2626" />
          </g>

          <g transform="translate(600, 181)">
            <path
              d="M-60,8 Q-30,0 0,8 Q30,0 60,8 L63,36 Q31,28 0,36 Q-31,28 -63,36 Z"
              fill="#1e3a8a"
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            <path
              d="M-57,6 Q-28,-2 0,6 Q28,-2 57,6 L59,33 Q28,25 0,33 Q-28,25 -59,33 Z"
              fill="#cbd5e1"
            />
            <path
              d="M-55,4 Q-27,-4 0,4 Q27,-4 55,4 L56,30 Q27,22 0,30 Q-27,22 -56,30 Z"
              fill="#f1f5f9"
            />
            <path
              d="M-54,2 Q-27,-6 0,2 L0,27 Q-27,19 -54,27 Z"
              fill="#fffef9"
              stroke="#94a3b8"
              strokeWidth="1"
            />
            <path
              d="M0,2 Q27,-6 54,2 L54,27 Q27,19 0,27 Z"
              fill="#fffef9"
              stroke="#94a3b8"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="2"
              x2="0"
              y2="34"
              stroke="#64748b"
              strokeWidth="1.6"
            />
            <path d="M0,27 L-4,39 L0,36 L4,39 Z" fill="#dc2626" />
            <line
              x1="-45"
              y1="7"
              x2="-9"
              y2="6"
              stroke="#64748b"
              strokeWidth="1.3"
            />
            <line
              x1="-45"
              y1="12"
              x2="-9"
              y2="11"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="-45"
              y1="17"
              x2="-11"
              y2="16"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="9"
              y1="6"
              x2="45"
              y2="7"
              stroke="#64748b"
              strokeWidth="1.3"
            />
            <line
              x1="9"
              y1="11"
              x2="45"
              y2="12"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="11"
              y1="16"
              x2="45"
              y2="17"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
          </g>

          {/* Pen Jar Beside Student */}
          <g transform="translate(695, 154)">
            <line
              x1="10"
              y1="22"
              x2="2"
              y2="-4"
              stroke="#2563eb"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="18"
              y1="22"
              x2="18"
              y2="-8"
              stroke="#eab308"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="25"
              y1="22"
              x2="33"
              y2="-2"
              stroke="#dc2626"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect
              x="4"
              y="18"
              width="28"
              height="34"
              rx="4"
              fill="#1e3a8a"
              stroke="#93c5fd"
              strokeWidth="1.5"
            />
            <rect x="4" y="24" width="28" height="4" fill="#fbbf24" />
          </g>

          {/* Flower Vase on Right End of Compact Table */}
          <g transform="translate(822, 126)">
            <path
              d="M24,44 Q14,22 10,8"
              fill="none"
              stroke="#15803d"
              strokeWidth="2.5"
            />
            <path
              d="M26,44 Q26,18 28,2"
              fill="none"
              stroke="#16a34a"
              strokeWidth="2.5"
            />
            <path
              d="M28,44 Q38,22 44,10"
              fill="none"
              stroke="#15803d"
              strokeWidth="2.5"
            />
            <ellipse
              cx="14"
              cy="28"
              rx="7"
              ry="3.5"
              transform="rotate(-30 14 28)"
              fill="#22c55e"
            />
            <ellipse
              cx="38"
              cy="26"
              rx="7"
              ry="3.5"
              transform="rotate(30 38 26)"
              fill="#22c55e"
            />
            <circle cx="10" cy="8" r="7" fill="#f43f5e" />
            <circle cx="10" cy="8" r="2.8" fill="#fde047" />
            <circle cx="28" cy="2" r="8" fill="#f59e0b" />
            <circle cx="28" cy="2" r="3" fill="#fef08a" />
            <circle cx="44" cy="10" r="7" fill="#ec4899" />
            <circle cx="44" cy="10" r="2.8" fill="#fde047" />
            <path
              d="M14,42 L38,42 L43,66 Q26,76 9,66 Z"
              fill="#0d9488"
              stroke="#99f6e4"
              strokeWidth="1.5"
            />
            <rect x="12" y="39" width="28" height="5" rx="2" fill="#fbbf24" />
          </g>
        </svg>
      </div>
    </div>
  );
}
