import smartStudentSvg from "../../assets/smart-student.svg";
import { useState, useEffect } from "react";

export default function LibraryRoomScene({
  shelvesGrid,
  stackTitles = ["Bangla", "English", "ICT", "Math", "Science"],
}) {
  const [now, setNow] = useState(() => new Date());
  const [flipping, setFlipping] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const flipInterval = setInterval(() => {
      setFlipping(true);
      setTimeout(() => setFlipping(false), 950);
    }, 3500);
    return () => clearInterval(flipInterval);
  }, []);
  const secDeg = now.getSeconds() * 6;
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hrDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const liveTimeStr = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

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
        
        @keyframes mpPageTurnLeft {
          0% { transform: scaleX(1) skewY(0deg); opacity: 1; }
          45% { transform: scaleX(0.15) skewY(-14deg); opacity: 0.92; fill: #f8fafc; }
          55% { transform: scaleX(-0.15) skewY(14deg); opacity: 0.92; fill: #f1f5f9; }
          100% { transform: scaleX(-1) skewY(0deg); opacity: 0; }
        }
        .mp-turning-sheet {
          transform-origin: 0px 14px;
          animation: mpPageTurnLeft 0.95s cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards;
        }
  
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
            <radialGradient id="ideaBulbRadiantGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#fef08a" stopOpacity="0.85" />
              <stop offset="62%" stopColor="#facc15" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <clipPath id="studentAboveDeskClip">
              <rect x="480" y="-12" width="225" height="192" />
            </clipPath>
            <radialGradient id="bookSpotGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="deskLampBeam" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.72" />
              <stop offset="65%" stopColor="#fef08a" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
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
          <div className="rounded-sm border-2 border-amber-400 bg-gradient-to-r from-[#241208] via-[#3d200d] to-[#241208] px-4 py-1.5 text-[10.5px] font-semibold tracking-wider text-amber-200 shadow-lg ring-1 ring-amber-500/40">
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
          <div className="rounded-sm border-2 border-amber-400 bg-gradient-to-r from-[#241208] via-[#3d200d] to-[#241208] px-4 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.2em] text-amber-200 shadow-lg ring-1 ring-amber-500/40">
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
          viewBox="120 -12 960 325"
          preserveAspectRatio="xMidYMax meet"
          className="mx-auto block h-[265px] w-full sm:h-[305px] lg:h-[340px]"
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
          {/* TRANSPARENT ILLUSTRATED STUDENT CHARACTER (No Background Shape, Sits Directly on Table) */}
          {/* EXACT UPLOADED SVG STUDENT ILLUSTRATION (Clipped Cleanly Above Partex Desk Surface) */}
          <g clipPath="url(#studentAboveDeskClip)">
            <image
              href={smartStudentSvg}
              x="488"
              y="22"
              width="210"
              height="204"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Vivid Light Rays & Radiant Glow Shooting Out ON TOP OF the Idea Lightbulb */}
          <g transform="translate(621, 68)" className="pointer-events-none">
            {/* Bright Pulsing Core & Outer Golden Halo */}
            <circle cx="0" cy="0" r="36" fill="url(#ideaBulbRadiantGlow)">
              <animate
                attributeName="r"
                values="26;42;26"
                dur="1.6s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.85;1;0.85"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </circle>
            {/* Expanding Light Ripple Ring */}
            <circle
              cx="0"
              cy="0"
              r="12"
              fill="none"
              stroke="#fffbeb"
              strokeWidth="2.2"
            >
              <animate
                attributeName="r"
                values="10;36"
                dur="1.6s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.95;0"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </circle>
            {/* 12 Crisp Bright Light Beams Shooting Outward */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
              (deg, idx) => (
                <line
                  key={idx}
                  x1="0"
                  y1="-13"
                  x2="0"
                  y2="-28"
                  stroke={idx % 2 === 0 ? "#fffbeb" : "#fde047"}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                >
                  <animate
                    attributeName="y2"
                    values="-22;-33;-22"
                    dur="1.3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.65;1;0.65"
                    dur="1.3s"
                    repeatCount="indefinite"
                  />
                </line>
              ),
            )}
          </g>

          {/* Modern Ergonomic Swivel Chair & Student Legs */}
          <g transform="translate(600, 244)">
            <rect
              x="-44"
              y="0"
              width="88"
              height="10"
              rx="5"
              fill="#0f172a"
              stroke="#94a3b8"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
            <rect x="-5" y="10" width="10" height="36" fill="#334155" />
            <path
              d="M-36,56 L0,45 L36,56"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="-37" cy="58" r="3.5" fill="#475569" />
            <circle cx="0" cy="58" r="3.5" fill="#475569" />
            <circle cx="37" cy="58" r="3.5" fill="#475569" />
            <rect x="-23" y="8" width="17" height="40" rx="4" fill="#1e293b" />
            <rect x="6" y="8" width="17" height="40" rx="4" fill="#1e293b" />
            <rect
              x="-26"
              y="46"
              width="22"
              height="8"
              rx="4"
              fill="#0f172a"
              stroke="#e2e8f0"
              strokeWidth="1.2"
            />
            <rect
              x="4"
              y="46"
              width="22"
              height="8"
              rx="4"
              fill="#0f172a"
              stroke="#e2e8f0"
              strokeWidth="1.2"
            />
          </g>

          {/* COMPACT BANGLADESHI PARTEX READING TABLE WITH FULL-HEIGHT SOLID SIDE WALLS */}
          {/* Full-Height Left & Right Solid Table Side Walls Extending Flush to Floor (y = 313) */}
          <rect
            x="334"
            y="224"
            width="14"
            height="89"
            fill="#3d1e0d"
            stroke="#241208"
            strokeWidth="1.5"
          />
          <rect
            x="852"
            y="224"
            width="14"
            height="89"
            fill="#3d1e0d"
            stroke="#241208"
            strokeWidth="1.5"
          />

          {/* Left Built-In Partex Open 2-Tier Book Cubby Extending Flush to Floor */}
          <rect
            x="348"
            y="224"
            width="92"
            height="89"
            fill="#5c3018"
            stroke="#2b1508"
            strokeWidth="1.5"
          />
          <rect x="351" y="228" width="86" height="32" fill="#3a1c0c" />
          <rect x="351" y="264" width="86" height="41" fill="#3a1c0c" />
          <rect x="348" y="260" width="92" height="4" fill="#d6b892" />
          <rect x="348" y="305" width="92" height="8" fill="#3d1e0d" />

          {/* Full-Height Solid Partex Center Front Panel (No Awkward Bottom Gap) */}
          <rect
            x="440"
            y="224"
            width="312"
            height="89"
            fill="#5c3018"
            stroke="#2b1508"
            strokeWidth="1.4"
          />
          <rect
            x="454"
            y="233"
            width="284"
            height="7"
            rx="1.5"
            fill="#f5ead8"
          />
          <line
            x1="454"
            y1="247"
            x2="738"
            y2="247"
            stroke="#cbd5e1"
            strokeWidth="1.6"
          />
          <line
            x1="454"
            y1="256"
            x2="738"
            y2="256"
            stroke="#cbd5e1"
            strokeWidth="1.6"
          />
          <rect
            x="454"
            y="265"
            width="284"
            height="7"
            rx="1.5"
            fill="#f5ead8"
          />
          <line
            x1="454"
            y1="279"
            x2="738"
            y2="279"
            stroke="#cbd5e1"
            strokeWidth="1.6"
          />
          <line
            x1="454"
            y1="288"
            x2="738"
            y2="288"
            stroke="#cbd5e1"
            strokeWidth="1.6"
          />
          <rect x="440" y="305" width="312" height="8" fill="#3d1e0d" />

          {/* Right Built-In Partex 3-Drawer Pedestal Cabinet Extending Flush to Floor */}
          <rect
            x="752"
            y="224"
            width="100"
            height="89"
            fill="#4a2511"
            stroke="#241208"
            strokeWidth="1.5"
          />
          {[228, 254, 280].map((dy, dIdx) => (
            <g key={dIdx}>
              <rect
                x="756"
                y={dy}
                width="92"
                height="23"
                rx="1.5"
                fill="#f5ead8"
                stroke="#8c522b"
                strokeWidth="1"
              />
              <rect
                x="789"
                y={dy + 9.5}
                width="26"
                height="3.5"
                rx="1.5"
                fill="#475569"
              />
              {dIdx === 0 && (
                <circle
                  cx="838"
                  cy={dy + 11.5}
                  r="2.2"
                  fill="#94a3b8"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
              )}
            </g>
          ))}
          <rect x="752" y="305" width="100" height="8" fill="#3d1e0d" />

          {/* Compact Partex Teak-Walnut Tabletop Surface */}
          <polygon
            points="342,180 858,180 878,216 322,216"
            fill="#7c4221"
            stroke="#2b1508"
            strokeWidth="1.6"
          />
          <rect
            x="322"
            y="216"
            width="556"
            height="9"
            rx="1.5"
            fill="#522912"
            stroke="#2b1508"
            strokeWidth="1.2"
          />
          <line
            x1="322"
            y1="216"
            x2="878"
            y2="216"
            stroke="#f5ead8"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />

          {/* Raised Wooden Side Bars (Left & Right Edge Guard Rails on Tabletop) */}
          <polygon
            points="338,168 348,168 332,216 322,216"
            fill="#4a2511"
            stroke="#fbbf24"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <polygon
            points="852,168 862,168 878,216 868,216"
            fill="#4a2511"
            stroke="#fbbf24"
            strokeOpacity="0.55"
            strokeWidth="1"
          />

          {/* Modern Digital Table Clock Showing Live Time */}
          <g transform="translate(358, 154)">
            <polygon points="10,33 58,33 53,38 15,38" fill="#1e293b" />
            <rect
              x="4"
              y="6"
              width="60"
              height="27"
              rx="5"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <rect
              x="8"
              y="10"
              width="52"
              height="19"
              rx="3"
              fill="#020617"
              stroke="#38bdf8"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <text
              x="34"
              y="22.5"
              textAnchor="middle"
              fill="#38bdf8"
              fontFamily="monospace"
              fontSize="8.8"
              fontWeight="900"
            >
              {liveTimeStr}
            </text>
          </g>

          <g transform="translate(445, 152)">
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

          <g transform="translate(600, 171)">
            <path
              d="M-62,6 Q-31,13 0,6 Q31,13 62,6 L58,34 Q29,40 0,34 Q-29,40 -58,34 Z"
              fill="#1e3a8a"
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            <path
              d="M-59,5 Q-29,11 0,5 Q29,11 59,5 L56,31 Q28,37 0,31 Q-28,37 -56,31 Z"
              fill="#cbd5e1"
            />
            <path
              d="M-57,4 Q-28,10 0,4 Q28,10 57,4 L54,28 Q27,34 0,28 Q-27,34 -54,28 Z"
              fill="#f1f5f9"
            />
            <path
              d="M-55,3 Q-27,9 0,3 L0,26 Q-27,32 -53,26 Z"
              fill="#fffef9"
              stroke="#94a3b8"
              strokeWidth="1"
            />
            <path
              d="M0,3 Q27,9 55,3 L53,26 Q27,32 0,26 Z"
              fill="#fffef9"
              stroke="#94a3b8"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="3"
              x2="0"
              y2="33"
              stroke="#64748b"
              strokeWidth="1.6"
            />
            <path d="M0,4 L-4,-5 L0,-2 L4,-5 Z" fill="#dc2626" />
            <line
              x1="-44"
              y1="9"
              x2="-9"
              y2="11"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="-44"
              y1="14"
              x2="-9"
              y2="16"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="-43"
              y1="19"
              x2="-11"
              y2="21"
              stroke="#64748b"
              strokeWidth="1.3"
            />
            <line
              x1="9"
              y1="11"
              x2="44"
              y2="9"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="9"
              y1="16"
              x2="44"
              y2="14"
              stroke="#94a3b8"
              strokeWidth="1.1"
            />
            <line
              x1="11"
              y1="21"
              x2="43"
              y2="19"
              stroke="#64748b"
              strokeWidth="1.3"
            />
            <ellipse
              cx="16"
              cy="5"
              rx="6"
              ry="3.8"
              fill="#f1c27d"
              stroke="#b45309"
              strokeWidth="0.8"
            />
          </g>

          <g transform="translate(676, 150)">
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
          {/* Modern Articulating Table Lamp Facing Inward Toward Open Book */}
          <g transform="translate(724, 114)">
            <ellipse
              cx="44"
              cy="82"
              rx="16"
              ry="4"
              fill="#0f172a"
              stroke="#475569"
              strokeWidth="1"
            />
            <path
              d="M44,80 L52,48 L33,24"
              fill="none"
              stroke="#1e293b"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="48" r="3.2" fill="#f59e0b" />
            <circle cx="33" cy="24" r="2.8" fill="#f59e0b" />
            <path
              d="M8,27 L35,21 L37,26 L10,32 Z"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            <line
              x1="11"
              y1="31"
              x2="35"
              y2="26"
              stroke="#fef08a"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <polygon
              points="10,32 36,26 24,68 -14,68"
              fill="#fef08a"
              fillOpacity="0.16"
              className="mp-lamp-anim"
            />
          </g>

          <g transform="translate(796, 124)">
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
