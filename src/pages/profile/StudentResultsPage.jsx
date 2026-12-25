import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import AnswerReviewModal from "../../features/modals/AnswerReviewModal";
import CertificateModal from "../../features/modals/CertificateModal";
import Footer from "../../components/shared/Footer";

function StudyAnalyticsCharts({ results = [], stats }) {
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [activeSlice, setActiveSlice] = useState(null);
  const [liveClock, setLiveClock] = useState(() =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveClock(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const chronological = useMemo(() => {
    const base = [...results]
      .slice(0, 7)
      .reverse()
      .map((r, idx) => {
        const sc = Number(r.score) || 0;
        const tot = Math.max(1, Number(r.total) || 1);
        const pct = Math.round((sc / tot) * 100);
        return {
          id: r.id || idx,
          shortLabel: `#${idx + 1}`,
          fullTitle: r.quizTitle || r.subjectTitle || `Exam #${idx + 1}`,
          subText: `${sc}/${tot}`,
          pct,
          isPassed: pct >= 40,
          isBenchmark: false,
        };
      });

    // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
    if (base.length <= 2) {
      return [
        ...base,
        {
          id: "bench-pass",
          shortLabel: "পাশ",
          fullTitle: "ন্যূনতম পাশ মার্ক",
          subText: "40% Min",
          pct: 40,
          isPassed: true,
          isBenchmark: true,
        },
        {
          id: "bench-goal",
          shortLabel: "A+ লক্ষ্য",
          fullTitle: "A+ Mastery Target",
          subText: "85% Goal",
          pct: 85,
          isPassed: true,
          isBenchmark: true,
        },
      ];
    }
    return base;
  }, [results]);

  const totalExams = Math.max(1, stats.totalExams);
  const failedCount = Math.max(0, stats.totalExams - stats.passedCount);
  const passPct =
    results.length > 0 ? Math.round((stats.passedCount / totalExams) * 100) : 0;
  const failPct = results.length > 0 ? Math.max(0, 100 - passPct) : 0;

  // Pie (Donut) Chart Geometry
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const passDash = (passPct / 100) * circumference;
  const failDash = (failPct / 100) * circumference;

  // Real-Life Smooth Line Chart Coordinates (0% Baseline -> Exams -> 85% Goal)
  const linePoints = useMemo(() => {
    const width = 320;
    const height = 115;
    const padX = 24;
    const padY = 18;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const rawExams = [...results]
      .slice(0, 7)
      .reverse()
      .map((r, idx) => {
        const sc = Number(r.score) || 0;
        const tot = Math.max(1, Number(r.total) || 1);
        const pct = Math.round((sc / tot) * 100);
        return {
          id: r.id || idx,
          label: `#${idx + 1}`,
          pct,
          scoreText: `${sc}/${tot}`,
          kind: "exam",
        };
      });

    const series = [
      { id: "start-0", label: "Start", pct: 0, scoreText: "0%", kind: "start" },
      ...rawExams,
      {
        id: "goal-85",
        label: "A+",
        pct: 85,
        scoreText: "85% Goal",
        kind: "goal",
      },
    ];

    return series.map((item, i) => {
      const x = padX + (i / (series.length - 1)) * usableW;
      const y = padY + usableH - (item.pct / 100) * usableH;
      return { ...item, x, y };
    });
  }, [results]);

  const polylineStr = linePoints.map((p) => `${p.x},${p.y}`).join(" ");
  const svgPathD =
    linePoints.length > 0
      ? "M " + linePoints.map((p) => `${p.x} ${p.y}`).join(" L ")
      : "";
  const areaStr =
    linePoints.length > 1
      ? `${linePoints[0].x},100 ${polylineStr} ${linePoints[linePoints.length - 1].x},100`
      : "";

  const targetGoal = 85;
  const gapToGoal = Math.max(0, targetGoal - stats.avgPct);
  const recommendedSets =
    stats.avgPct >= 85
      ? 2
      : Math.max(3, Math.ceil(gapToGoal / 8) + failedCount * 2);

  const inspirationMsg =
    stats.avgPct >= 80
      ? `অসাধারণ প্রস্তুতি! আপনি শীর্ষ মেধাতালিকায় আছেন। ধারাবাহিকতা ধরে রাখতে আরও ${recommendedSets}টি মডেল টেস্ট দিন।`
      : stats.avgPct >= 50
        ? `A+ (85%) লক্ষ্যে পৌঁছাতে আরও ${gapToGoal}% নম্বর বাড়াতে হবে। প্রতিদিন কমপক্ষে ${recommendedSets}টি অধ্যায়ভিত্তিক কুইজ অনুশীলন করুন।`
        : `হাল ছাড়বেন না! প্রতিটি ভুলই নতুন শেখার সুযোগ। পাশ ও সেরা ফলাফলের জন্য আরও ${gapToGoal}% উন্নতি ও ${recommendedSets}টি কুইজ সেট সমাধান করুন।`;

  return (
    <div className="space-y-4 px-2.5 sm:px-0">
      <style>{`
        @keyframes mpBarRise {
          0% { bottom: -10%; opacity: 0; }
          50% { opacity: 0.95; }
          100% { bottom: 105%; opacity: 0; }
        }
        @keyframes mpBarPulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.05); }
        }
      `}</style>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="border-primary/15 bg-base-100 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-primary text-xs font-semibold">
            REAL-TIME STUDY ANALYTICS TELEMETRY
          </span>
        </div>
        <span className="badge badge-primary badge-outline badge-xs sm:badge-sm font-mono font-semibold">
          🕒 LIVE SYNC: {liveClock}
        </span>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="card group border-primary/15 bg-base-100 overflow-hidden rounded-3xl border p-4 shadow-md transition-all duration-300 hover:border-amber-400 hover:shadow-xl lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="badge badge-primary badge-xs font-semibold text-white">
                  LIVE BAR CHART
                </span>
              </div>
              <h3 className="text-primary mt-1 text-sm font-semibold">
                📊 পরীক্ষাভিত্তিক নম্বর ও তুলনা
              </h3>
            </div>
            <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold">
              {hoveredBar
                ? `${hoveredBar.subText} (${hoveredBar.pct}%)`
                : "Interactive Bars"}
            </span>
          </div>

          <div className="border-base-200 to-base-200/70 relative flex h-40 items-end justify-between gap-2 rounded-2xl border bg-gradient-to-b from-slate-50 pt-6 pr-3 pb-2 pl-8">
            {/* সেকশন ও কম্পোনেন্ট অংশ */}
            {[100, 75, 50, 25].map((tick) => (
              <div
                key={tick}
                style={{ bottom: `${16 + (tick / 100) * 74}%` }}
                className="pointer-events-none absolute right-2 left-2 flex items-center border-t border-dashed border-slate-300/80"
              >
                <span className="-mt-3 text-[8px] font-semibold text-slate-400">
                  {tick}%
                </span>
              </div>
            ))}

            {chronological.map((item, idx) => (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredBar(item)}
                onMouseLeave={() => setHoveredBar(null)}
                onClick={() => setHoveredBar(item)}
                className="group/bar relative z-10 flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
              >
                <span
                  className={`mb-1 text-[10px] font-semibold transition-transform duration-300 group-hover/bar:scale-125 ${
                    item.isBenchmark ? "text-slate-500" : "text-primary"
                  }`}
                >
                  {item.pct}%
                </span>

                <div className="relative flex h-24 w-full max-w-[32px] items-end overflow-hidden rounded-t-xl border border-slate-300/70 bg-white/80 p-0.5 shadow-inner">
                  <div
                    style={{
                      height: `${Math.max(12, item.pct)}%`,
                      transformOrigin: "bottom",
                      animation: `mpBarPulse 2.6s infinite ease-in-out ${idx * 0.25}s`,
                    }}
                    className={`relative w-full overflow-hidden rounded-t-lg transition-all duration-300 group-hover/bar:brightness-110 ${
                      item.isBenchmark
                        ? "bg-gradient-to-t from-slate-400 to-slate-300 opacity-75"
                        : item.isPassed
                          ? "from-primary via-secondary bg-gradient-to-t to-emerald-400"
                          : "bg-gradient-to-t from-rose-600 via-pink-500 to-amber-400"
                    }`}
                  >
                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <span
                      style={{
                        animation: `mpBarRise 2s infinite ease-in-out ${idx * 0.35}s`,
                      }}
                      className="pointer-events-none absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white/80 blur-[1px]"
                    />
                  </div>
                </div>

                <span className="mt-1.5 w-full truncate text-center text-[9px] font-semibold text-slate-700">
                  {item.shortLabel}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div className="card group border-primary/15 bg-base-100 overflow-hidden rounded-3xl border p-4 shadow-md transition-all duration-300 hover:border-amber-400 hover:shadow-xl lg:col-span-3">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <span className="badge badge-secondary badge-xs font-semibold text-white">
                LIVE PIE CHART
              </span>
              <h3 className="text-primary mt-1 text-sm font-semibold">
                🥧 পাশ বনাম ফেল
              </h3>
            </div>
            <span className="text-secondary text-[10px] font-semibold">
              {activeSlice === "fail" ? `Fail ${failPct}%` : `Pass ${passPct}%`}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-1">
            <div className="relative h-32 w-32">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 110 110"
                className="h-full w-full"
              >
                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <circle
                  cx="55"
                  cy="55"
                  r="50"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 55 55"
                    to="360 55 55"
                    dur="16s"
                    repeatCount="indefinite"
                  />
                </circle>

                <g transform="rotate(-90 55 55)">
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="transparent"
                    stroke="#e2e8f0"
                    strokeWidth="12"
                  />
                  {passDash > 0 && (
                    <circle
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeDasharray={`${passDash} ${circumference}`}
                      onMouseEnter={() => setActiveSlice("pass")}
                      onMouseLeave={() => setActiveSlice(null)}
                      className="cursor-pointer transition-all duration-300"
                    />
                  )}
                  {failDash > 0 && (
                    <circle
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="transparent"
                      stroke="#f43f5e"
                      strokeWidth="12"
                      strokeDasharray={`${failDash} ${circumference}`}
                      strokeDashoffset={-passDash}
                      onMouseEnter={() => setActiveSlice("fail")}
                      onMouseLeave={() => setActiveSlice(null)}
                      className="cursor-pointer transition-all duration-300"
                    />
                  )}
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-primary text-base font-semibold">
                  {passPct}%
                </span>
                <span className="text-[9px] font-bold opacity-65">
                  PASS RATE
                </span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold">
              <span className="text-emerald-600">
                ● Pass: {stats.passedCount}
              </span>
              <span className="text-rose-600">● Fail: {failedCount}</span>
            </div>
          </div>
        </div>
        <div className="card group border-primary/15 bg-base-100 overflow-hidden rounded-3xl border p-4 shadow-md transition-all duration-300 hover:border-amber-400 hover:shadow-xl lg:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <span className="badge badge-warning badge-xs text-neutral font-semibold">
                LIVE LINE CHART
              </span>
              <h3 className="text-primary mt-1 text-sm font-semibold">
                📈 পড়াশোনার উন্নতি রেখা
              </h3>
            </div>
            <span className="badge badge-outline badge-primary badge-xs font-semibold">
              {hoveredPoint
                ? `${hoveredPoint.label}: ${hoveredPoint.scoreText}`
                : "0% → 85% Path"}
            </span>
          </div>

          <div className="border-base-200 to-base-200/70 rounded-2xl border bg-gradient-to-b from-slate-50 p-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 320 115"
              className="h-36 w-full overflow-visible"
            >
              <defs>
                <linearGradient id="mpLineArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#86198f" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="mpStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#090d3a" />
                  <stop offset="50%" stopColor="#d611d0" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>

              {[25, 55, 85].map((gy) => (
                <line
                  key={gy}
                  x1="15"
                  y1={gy}
                  x2="305"
                  y2={gy}
                  stroke="#cbd5e1"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              ))}

              {areaStr && <polygon points={areaStr} fill="url(#mpLineArea)" />}

              {svgPathD && (
                <path
                  d={svgPathD}
                  fill="none"
                  stroke="url(#mpStrokeGrad)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              {svgPathD && (
                <g>
                  <circle r="6" fill="#facc15" fillOpacity="0.45">
                    <animateMotion
                      dur="3.5s"
                      repeatCount="indefinite"
                      path={svgPathD}
                    />
                  </circle>
                  <circle
                    r="3.2"
                    fill="#ffffff"
                    stroke="#090d3a"
                    strokeWidth="1.5"
                  >
                    <animateMotion
                      dur="3.5s"
                      repeatCount="indefinite"
                      path={svgPathD}
                    />
                  </circle>
                </g>
              )}

              {linePoints.map((pt) => (
                <g
                  key={pt.id}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onClick={() => setHoveredPoint(pt)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    fill={
                      pt.kind === "goal"
                        ? "#10b981"
                        : pt.kind === "start"
                          ? "#64748b"
                          : "#090d3a"
                    }
                    stroke="#facc15"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 9}
                    textAnchor="middle"
                    fill={pt.kind === "goal" ? "#059669" : "#090d3a"}
                    fontSize="9"
                    fontWeight="900"
                  >
                    {pt.pct}%
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #311042 55%, #064e3b 100%)",
        }}
        className="card relative overflow-hidden rounded-3xl border-2 border-amber-400/75 p-4 text-white shadow-xl sm:p-5"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold">
                🚀 SMART STUDY INSPIRATION
              </span>
              <span className="text-xs font-semibold text-emerald-300">
                লক্ষ্য: {targetGoal}%+ (A+ Mastery)
              </span>
            </div>

            <h3 className="text-sm font-semibold text-white sm:text-lg">
              ✨ আপনার পড়াশোনার পরবর্তী ধাপ ও অনুপ্রেরণা
            </h3>

            <p className="text-xs leading-relaxed font-semibold text-amber-100/95 sm:text-sm">
              {inspirationMsg}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-amber-300/40 bg-white/10 p-3.5 backdrop-blur-xs lg:w-72">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-amber-200">
                বর্তমান অর্জন: {stats.avgPct}%
              </span>
              <span className="text-emerald-300">
                {gapToGoal > 0 ? `আরও ${gapToGoal}% বাকি` : "লক্ষ্য অর্জিত!"}
              </span>
            </div>

            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-black/30">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-1000"
                style={{
                  width: `${Math.min(100, Math.round((stats.avgPct / targetGoal) * 100))}%`,
                }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-200">
              <span>প্রস্তাবিত অনুশীলন:</span>
              <span className="badge badge-warning badge-xs text-neutral font-semibold">
                আরও {recommendedSets}টি কুইজ সেট
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResultForReview, setSelectedResultForReview] = useState(null);
  const [certResult, setCertResult] = useState(null);
  const [isJobTrack, setIsJobTrack] = useState(false);
  const [filterTab, setFilterTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        const cls = String(snap.data()?.studentClass || "").toLowerCase();
        setIsJobTrack(
          cls.includes("job") || cls.includes("চাকরি") || cls.includes("bcs"),
        );
      } catch {}
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let unsubResults = null;
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setResults([]);
        setLoading(false);
        return;
      }
      const uSnap = await getDoc(doc(db, "users", user.uid)).catch(() => null);
      const uData = uSnap && uSnap.exists() ? uSnap.data() : {};
      const validIds = new Set(
        [
          user.uid,
          uData.legacyUid,
          ...(Array.isArray(uData.legacyUids) ? uData.legacyUids : []),
        ].filter(Boolean),
      );
      const validEmails = new Set(
        [user.email, uData.email, uData.gmail]
          .filter(Boolean)
          .map((x) => String(x).trim().toLowerCase()),
      );
      const validRoll = String(uData.rollNumber || "")
        .trim()
        .toUpperCase();
      unsubResults = onSnapshot(collection(db, "results"), (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((r) => {
            if (r.userId && validIds.has(r.userId)) return true;
            const em = String(r.userEmail || r.studentEmail || r.email || "")
              .trim()
              .toLowerCase();
            if (em && validEmails.has(em)) return true;
            const rl = String(r.rollNumber || "")
              .trim()
              .toUpperCase();
            return Boolean(validRoll && rl && validRoll === rl);
          });
        list.sort(
          (a, b) =>
            (b.submittedAt?.toMillis ? b.submittedAt.toMillis() : 0) -
            (a.submittedAt?.toMillis ? a.submittedAt.toMillis() : 0),
        );
        setResults(list);
        setLoading(false);
      });
    });
    return () => {
      unsubAuth();
      if (unsubResults) unsubResults();
    };
  }, []);

  const stats = useMemo(() => {
    const totalExams = results.length;
    let passedCount = 0;
    let sumPct = 0;
    let bestPct = 0;

    results.forEach((r) => {
      const sc = Number(r.score) || 0;
      const tot = Math.max(1, Number(r.total) || 1);
      const pct = Math.round((sc / tot) * 100);
      if (pct >= 40) passedCount += 1;
      sumPct += pct;
      if (pct > bestPct) bestPct = pct;
    });

    const avgPct = totalExams > 0 ? Math.round(sumPct / totalExams) : 0;
    return { totalExams, passedCount, avgPct, bestPct };
  }, [results]);

  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      const sc = Number(r.score) || 0;
      const tot = Math.max(1, Number(r.total) || 1);
      const pct = Math.round((sc / tot) * 100);
      const isPassed = pct >= 40;
      const isBasic = Boolean(
        r.isBasicStudent || r.examMode === "Basic Student",
      );

      if (filterTab === "passed" && !isPassed) return false;
      if (filterTab === "failed" && isPassed) return false;
      if (filterTab === "basic" && !isBasic) return false;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return [r.subjectTitle, r.quizTitle, r.examMode].some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [results, filterTab, searchQuery]);

  return (
    <div className="bg-base-200/60 flex min-h-[100dvh] w-full flex-col overflow-x-hidden text-left font-sans">
      <style>{`
        @keyframes mpTrophyFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(3deg); }
        }
        @keyframes mpBarWave {
          0%, 100% { transform: scaleY(0.55); }
          50% { transform: scaleY(1); }
        }
        @keyframes mpGrowBar {
          from { transform: scaleY(0); transform-origin: bottom; }
          to { transform: scaleY(1); transform-origin: bottom; }
        }
      `}</style>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-0 pt-2 pb-16 sm:space-y-5 sm:px-6 lg:px-10">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
          }}
          className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 text-white shadow-xl sm:rounded-3xl sm:border"
        >
          <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="flex h-1.5 w-full">
            <div className="bg-primary flex-1" />
            <div className="bg-secondary flex-1" />
            <div className="flex-1 bg-amber-400" />
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/15 text-2xl shadow-md">
                🎓
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold tracking-wider uppercase">
                    EXAM PERFORMANCE & CERTIFICATES
                  </span>
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                </div>
                <h1 className="mt-1 text-base font-semibold text-white sm:text-2xl">
                  আপনার পরীক্ষার ফলাফল ও সনদপত্র
                </h1>
              </div>
            </div>

            <div
              onClick={() =>
                setFilterTab((prev) => (prev === "all" ? "passed" : "all"))
              }
              title="ক্লিক করে ফলাফল ফিল্টার পরিবর্তন করুন"
              className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-amber-300/60 bg-white/10 px-3.5 py-2 backdrop-blur-xs transition-all duration-300 hover:scale-105 hover:border-amber-300 hover:bg-white/15"
            >
              <div className="flex h-8 items-end gap-1 rounded-xl border border-amber-300/30 bg-[#070a2b]/60 px-2 py-1.5">
                {[0, 0.2, 0.4, 0.15].map((delay, idx) => (
                  <span
                    key={idx}
                    style={{
                      transformOrigin: "bottom",
                      animation: `mpBarWave 1.4s infinite ease-in-out ${delay}s`,
                    }}
                    className={`w-1.5 rounded-full ${
                      idx === 3
                        ? "h-5 bg-amber-300"
                        : idx === 2
                          ? "h-4 bg-emerald-400"
                          : "h-3.5 bg-sky-400"
                    }`}
                  />
                ))}
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-1 text-[10px] font-semibold tracking-wider text-amber-200 uppercase">
                  <span
                    style={{
                      animation: "mpTrophyFloat 2.4s infinite ease-in-out",
                    }}
                    className="inline-block text-sm"
                  >
                    🏆
                  </span>
                  <span>মোট পরীক্ষা</span>
                </div>
                <div className="text-base font-semibold text-white transition-colors group-hover:text-amber-300 sm:text-xl">
                  ⚡ {results.length}টি
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 px-2.5 sm:grid-cols-4 sm:gap-3.5 sm:px-0">
            <div className="card border-primary/15 bg-base-100 rounded-2xl border p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:rounded-3xl">
              <span className="text-base-content/65 text-[11px] font-semibold">
                📝 মোট অংশগ্রহণ
              </span>
              <div className="text-primary mt-1 text-xl font-semibold sm:text-2xl">
                {stats.totalExams}টি
              </div>
            </div>

            <div className="card bg-base-100 rounded-2xl border border-emerald-500/20 p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:rounded-3xl">
              <span className="text-[11px] font-semibold text-emerald-700">
                ✅ উত্তীর্ণ পরীক্ষা
              </span>
              <div className="mt-1 text-xl font-semibold text-emerald-600 sm:text-2xl">
                {stats.passedCount}টি
              </div>
            </div>

            <div className="card border-secondary/20 bg-base-100 rounded-2xl border p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:rounded-3xl">
              <span className="text-secondary text-[11px] font-semibold">
                🎯 গড় সঠিকতা
              </span>
              <div className="text-secondary mt-1 text-xl font-semibold sm:text-2xl">
                {stats.avgPct}%
              </div>
            </div>

            <div className="card bg-base-100 rounded-2xl border border-amber-400/40 p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:rounded-3xl">
              <span className="text-[11px] font-semibold text-amber-700">
                🏆 সর্বোচ্চ স্কোর
              </span>
              <div className="mt-1 text-xl font-semibold text-amber-600 sm:text-2xl">
                {stats.bestPct}%
              </div>
            </div>
          </div>
        )}

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        {!loading && results.length > 0 && (
          <StudyAnalyticsCharts results={results} stats={stats} />
        )}

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        {!loading && results.length > 0 && (
          <div className="card border-primary/15 bg-base-100 mx-2.5 flex-col justify-between gap-2.5 rounded-2xl border p-3 shadow-sm sm:mx-0 sm:flex-row sm:items-center sm:rounded-3xl">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "সব ফলাফল" },
                { id: "passed", label: "✅ উত্তীর্ণ" },
                { id: "failed", label: "✕ অনুত্তীর্ণ" },
                { id: "basic", label: "Basic Student" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterTab(t.id)}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold transition-all duration-200 ${
                    filterTab === t.id
                      ? "btn-primary text-white shadow-xs"
                      : "btn-ghost text-primary"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 বিষয় বা সেট খুঁজুন..."
              className="input input-bordered input-xs sm:input-sm border-primary/20 text-primary w-full rounded-full font-bold sm:w-64"
            />
          </div>
        )}

        {loading ? (
          <div className="space-y-3 px-2.5 sm:px-0">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="card border-primary/15 bg-base-100 flex-row items-center justify-between gap-4 rounded-3xl border p-4 shadow-sm"
              >
                <div className="skeleton bg-primary/15 h-14 w-14 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton bg-primary/15 h-4 w-1/3" />
                  <div className="skeleton bg-base-300 h-5 w-2/3" />
                  <div className="skeleton bg-base-200 h-3 w-1/2" />
                </div>
                <div className="skeleton bg-primary/20 h-9 w-28 rounded-full" />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 mx-2.5 space-y-3 rounded-3xl border p-8 text-center shadow-md sm:mx-0">
            <div className="bg-primary/10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
              📊
            </div>
            <p className="text-primary text-sm font-semibold">
              আপনি এখনো কোনো পরীক্ষায় অংশগ্রহণ করেননি।
            </p>
            <button
              type="button"
              onClick={() => navigate(isJobTrack ? "/job" : "/quiz")}
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="btn btn-sm mx-auto rounded-full border-amber-400/70 px-6 font-semibold text-white shadow-md"
            >
              এখনই পরীক্ষা দিন →
            </button>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 mx-2.5 rounded-3xl border p-6 text-center shadow-sm sm:mx-0">
            <p className="text-primary text-sm font-semibold">
              এই ফিল্টারে কোনো ফলাফল পাওয়া যায়নি।
            </p>
          </div>
        ) : (
          <div className="space-y-3 px-2.5 sm:px-0">
            {filteredResults.map((r) => {
              const score = Number(r.score) || 0;
              const total = Math.max(1, Number(r.total) || 1);
              const pct = Math.round((score / total) * 100);
              const isPassed = pct >= 40;
              const isBasic = Boolean(
                r.isBasicStudent || r.examMode === "Basic Student",
              );

              return (
                <div
                  key={r.id}
                  className="card group border-primary/15 bg-base-100 relative overflow-hidden rounded-3xl border p-4 shadow-md transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-xl sm:p-5"
                >
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 ${
                      isPassed
                        ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400"
                        : "bg-gradient-to-r from-rose-600 via-pink-500 to-amber-400"
                    }`}
                  />

                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-300/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                      <div
                        className={`radial-progress shrink-0 text-xs font-semibold shadow-inner transition-transform duration-300 group-hover:scale-110 ${
                          isPassed
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-rose-50 text-rose-600"
                        }`}
                        style={{
                          "--value": pct,
                          "--size": "3.6rem",
                          "--thickness": "5px",
                        }}
                        role="progressbar"
                      >
                        {pct}%
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {isBasic && (
                            <span className="badge badge-info badge-xs sm:badge-sm font-semibold text-white shadow-2xs">
                              Basic Student
                            </span>
                          )}
                          <span className="badge badge-primary badge-xs sm:badge-sm font-semibold text-white">
                            {r.subjectTitle || "সাধারণ বিষয়"}
                          </span>
                          {isPassed ? (
                            <span className="badge badge-success badge-xs sm:badge-sm font-semibold text-white">
                              ✓ উত্তীর্ণ
                            </span>
                          ) : (
                            <span className="badge badge-error badge-xs sm:badge-sm font-semibold text-white">
                              ✕ অনুত্তীর্ণ
                            </span>
                          )}
                        </div>

                        <h3 className="text-primary group-hover:text-secondary line-clamp-2 text-sm leading-snug font-semibold transition-colors sm:text-lg">
                          {r.quizTitle || "মডেল টেস্ট"}
                        </h3>

                        <div className="text-base-content/75 flex flex-wrap items-center gap-2 text-xs font-bold">
                          <span className="bg-base-200 text-primary rounded-lg px-2 py-0.5">
                            প্রাপ্ত নম্বর:{" "}
                            <strong className="text-secondary font-semibold">
                              {score} / {total}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>
                            🕒{" "}
                            {r.submittedAt?.toDate
                              ? r.submittedAt.toDate().toLocaleString("bn-BD")
                              : "সম্প্রতি"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="border-base-200 flex shrink-0 flex-wrap items-center justify-end gap-2 border-t pt-2.5 sm:border-t-0 sm:pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            r.examType === "englishPartA" ||
                            r.subjectId === "english_1st_partA"
                          ) {
                            navigate(`/english-reading?sheetId=${r.id}`);
                          } else {
                            navigate(`/results/answer-sheet/${r.id}`, {
                              state: { result: r },
                            });
                          }
                        }}
                        style={{
                          background:
                            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="btn btn-xs sm:btn-sm rounded-full border-amber-400/70 px-4 font-semibold text-white shadow-sm transition-transform duration-200 hover:scale-105"
                      >
                        📄 উত্তরপত্র দেখুন
                      </button>

                      {isPassed && (
                        <button
                          type="button"
                          onClick={() => setCertResult(r)}
                          className="btn btn-xs sm:btn-sm btn-warning text-neutral rounded-full px-4 font-semibold shadow-sm transition-transform duration-200 hover:scale-105"
                        >
                          🏅 সনদপত্র
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <AnswerReviewModal
        result={selectedResultForReview}
        onClose={() => setSelectedResultForReview(null)}
      />
      <CertificateModal
        result={certResult}
        onClose={() => setCertResult(null)}
      />
      <Footer />
    </div>
  );
}
