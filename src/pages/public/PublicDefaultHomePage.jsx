import SceneryBannerSlider from "../../components/shared/SceneryBannerSlider.jsx";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import Footer from "../../components/shared/Footer";

const TRACK_DATA = {
  class: {
    label: "🎓 একাডেমিক (CLASS 6-12)",
    items: [
      {
        id: "c6",
        icon: "📘",
        name: "ষষ্ঠ শ্রেণি (CLASS 6)",
        match: "ষষ্ঠ",
        fee: "৳২৪৯",
      },
      {
        id: "c7",
        icon: "📗",
        name: "সপ্তম শ্রেণি (CLASS 7)",
        match: "সপ্তম",
        fee: "৳২৪৯",
      },
      {
        id: "c8",
        icon: "📙",
        name: "অষ্টম শ্রেণি (CLASS 8)",
        match: "অষ্টম",
        fee: "৳২৪৯",
      },
      {
        id: "c9",
        icon: "🔬",
        name: "নবম-দশম (বিজ্ঞান)",
        match: "নবম-দশম (বিজ্ঞান)",
        fee: "৳২৯৯",
      },
      {
        id: "c10",
        icon: "🏛️",
        name: "নবম-দশম (মানবিক)",
        match: "নবম-দশম (মানবিক)",
        fee: "৳২৯৯",
      },
      {
        id: "c11",
        icon: "📊",
        name: "নবম-দশম (ব্যবসায়)",
        match: "নবম-দশম (ব্যবসায়",
        fee: "৳২৯৯",
      },
      {
        id: "c12",
        icon: "⚛️",
        name: "একাদশ-দ্বাদশ (বিজ্ঞান)",
        match: "একাদশ-দ্বাদশ (বিজ্ঞান)",
        fee: "৳২৯৯",
      },
      {
        id: "c13",
        icon: "🎭",
        name: "একাদশ-দ্বাদশ (মানবিক)",
        match: "একাদশ-দ্বাদশ (মানবিক)",
        fee: "৳২৯৯",
      },
      {
        id: "c14",
        icon: "💼",
        name: "একাদশ-দ্বাদশ (ব্যবসায়)",
        match: "একাদশ-দ্বাদশ (ব্যবসায়",
        fee: "৳২৯৯",
      },
    ],
    features: [
      {
        icon: "📝",
        title: "অধ্যায়ভিত্তিক MCQ কুইজ",
        desc: "প্রতিটি বিষয়ের অধ্যায়ভিত্তিক মডেল টেস্ট ও ব্যাখ্যাসহ উত্তরপত্র।",
      },
      {
        icon: "📄",
        title: "স্মার্ট লেকচার শিট পিডিএফ",
        desc: "সহজ ভাষায় সাজানো পিডিএফ হ্যান্ডনোট ও সাজেশন।",
      },
      {
        icon: "▶️",
        title: "ভিডিও ও অ্যানিমেটেড ক্লাস",
        desc: "জটিল টপিক বোঝার জন্য রেকর্ডেড ও অ্যানিমেশন ক্লাস।",
      },
      {
        icon: "🏆",
        title: "লিডারবোর্ড ও সনদপত্র",
        desc: "নিজ শ্রেণির মেধাতালিকা ও তাৎক্ষণিক ডিজিটাল সার্টিফিকেট।",
      },
    ],
  },
  admission: {
    label: "🏛️ ভর্তি পরীক্ষা (ADMISSION)",
    items: [
      {
        id: "univ",
        icon: "🎓",
        name: "বিশ্ববিদ্যালয় (UNIVERSITY A/B/C/GST)",
        match: "university",
        fee: "৳৩৯৯",
      },
      {
        id: "med",
        icon: "🩺",
        name: "মেডিকেল ও ডেন্টাল (MEDICAL)",
        match: "medical",
        fee: "৳৩৯৯",
      },
      {
        id: "eng",
        icon: "⚙️",
        name: "ইঞ্জিনিয়ারিং (BUET/CKRUET)",
        match: "engineering",
        fee: "৳৩৯৯",
      },
    ],
    features: [
      {
        icon: "🎯",
        title: "ভর্তি মানবণ্টন মডেল টেস্ট",
        desc: "ঢাবি, GST, মেডিকেল ও ইঞ্জিনিয়ারিং নেগেটিভ মার্কিংসহ পরীক্ষা।",
      },
      {
        icon: "📖",
        title: "বিগত বছরের প্রশ্নব্যাংক",
        desc: "বিগত ১০ বছরের ভর্তি পরীক্ষার প্রশ্ন ও শর্টকাট সমাধান।",
      },
      {
        icon: "⚡",
        title: "স্পেশাল ক্র্যাশ লেকচার শিট",
        desc: "গুরুত্বপূর্ণ সূত্র, ট্রিকস ও অধ্যায়ভিত্তিক PDF সাজেশন।",
      },
      {
        icon: "📊",
        title: "জাতীয় মেরিট পজিশন",
        desc: "সকল পরীক্ষার্থীর মধ্যে নিজের মেধাস্থান যাচাই।",
      },
    ],
  },
  job: {
    label: "💼 চাকরি প্রস্তুতি (JOB)",
    items: [
      {
        id: "bcs",
        icon: "🏆",
        name: "বিসিএস প্রিলি (BCS)",
        match: "bcs",
        fee: "৳৩৯৯",
      },
      {
        id: "bank",
        icon: "🏦",
        name: "ব্যাংক জব (BANK)",
        match: "bank",
        fee: "৳৩৪৯",
      },
      {
        id: "primary",
        icon: "🏫",
        name: "প্রাইমারি শিক্ষক (PRIMARY)",
        match: "primary",
        fee: "৳২৯৯",
      },
      {
        id: "ntrca",
        icon: "📋",
        name: "শিক্ষক নিবন্ধন (NTRCA)",
        match: "ntrca",
        fee: "৳২৯৯",
      },
    ],
    features: [
      {
        icon: "📋",
        title: "২০০ নম্বরের পূর্ণাঙ্গ মডেল টেস্ট",
        desc: "বিসিএস, ব্যাংক, NTRCA ও প্রাইমারি সিলেবাস অনুযায়ী পরীক্ষা।",
      },
      {
        icon: "🌐",
        title: "সাম্প্রতিক জিকে ও ডাইজেস্ট",
        desc: "বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলির আপডেট লেকচার শিট।",
      },
      {
        icon: "📢",
        title: "চাকরির সার্কুলার ও আবেদন",
        desc: "সকল সরকারি ও বেসরকারি নিয়োগ বিজ্ঞপ্তির সরাসরি আপডেট।",
      },
      {
        icon: "🔍",
        title: "ভুল উত্তর বিশ্লেষণ ও পিডিএফ",
        desc: "প্রতিটি মডেল টেস্টের প্রশ্নপত্র ডাউনলোড ও ফলাফল চার্ট।",
      },
    ],
  },
};

function getFreeCardMotionImage(idx) {
  const makeSvg = (bg1, bg2, bg3, accent, inner) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 165">
        <defs>
          <linearGradient id="fBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="55%" stop-color="${bg2}"/>
            <stop offset="100%" stop-color="${bg3}"/>
          </linearGradient>
          <linearGradient id="fGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="50%" stop-color="#facc15"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <rect width="420" height="165" fill="url(#fBg)"/>
        <circle cx="368" cy="26" r="65" fill="${accent}" fill-opacity="0.16"/>
        ${inner}
      </svg>`,
    );

  if (idx === 0) {
    return makeSvg(
      "#09192f",
      "#1e3a8a",
      "#0284c7",
      "#38bdf8",
      `<g>
        <!-- ??????? ?????? ? ???????? ?????? ????????? ????? -->
        <g transform="translate(46, 18)">
          <rect x="0" y="0" width="170" height="128" rx="16" fill="#ffffff" stroke="#38bdf8" stroke-width="2.2"/>
          <rect x="14" y="13" width="98" height="14" rx="7" fill="#000080"/>
          <text x="63" y="23" font-family="sans-serif" font-size="8" font-weight="900" fill="#fde047" text-anchor="middle">JOB CIRCULAR</text>
          <rect x="120" y="13" width="36" height="14" rx="7" fill="#dc2626">
            <animate attributeName="opacity" values="1;0.45;1" dur="1.3s" repeatCount="indefinite"/>
          </rect>
          <text x="138" y="23" font-family="sans-serif" font-size="7.5" font-weight="900" fill="#ffffff" text-anchor="middle">NEW</text>

          <rect x="14" y="37" width="138" height="8" rx="4" fill="#334155"/>
          <rect x="14" y="52" width="118" height="7" rx="3.5" fill="#64748b"/>
          <rect x="14" y="66" width="128" height="7" rx="3.5" fill="#94a3b8"/>

          <rect x="14" y="88" width="142" height="24" rx="12" fill="#000080"/>
          <text x="85" y="103" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">GOVT &amp; BANK CIRCULAR</text>
        </g>

        <!-- ??????? ??????? ?????? ??????? ? ???? ????????? ????????? -->
        <g transform="translate(232, 20)">
          <rect x="0" y="0" width="142" height="124" rx="18" fill="#0f294a" stroke="#facc15" stroke-width="2"/>
          <g transform="translate(66, 52)">
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-10 0 0; 10 0 0; -10 0 0" dur="1.8s" repeatCount="indefinite"/>
              <polygon points="2,-8 8,-22 8,22 2,8" fill="url(#fGold)" stroke="#ffffff" stroke-width="1.2"/>
              <rect x="9" y="-6" width="8" height="14" rx="3" fill="#ffffff"/>
              <path d="M15 -11 Q25 0 15 11" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
              <path d="M22 -17 Q35 0 22 17" fill="none" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
            </g>
          </g>
          <rect x="18" y="92" width="106" height="20" rx="10" fill="#0284c7" fill-opacity="0.35" stroke="#38bdf8" stroke-width="1"/>
          <text x="71" y="105" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LIVE CIRCULAR</text>
        </g>
      </g>`,
    );
  }

  if (idx === 1) {
    return makeSvg(
      "#1e0936",
      "#4c1d95",
      "#86198f",
      "#f472b6",
      `<g>
        <g transform="translate(64, 18)">
          <rect x="0" y="0" width="142" height="126" rx="18" fill="#130426" stroke="#facc15" stroke-width="2.2"/>
          <circle cx="71" cy="54" r="30" fill="none" stroke="#facc15" stroke-width="3.5" stroke-dasharray="18 8">
            <animateTransform attributeName="transform" type="rotate" from="0 71 54" to="360 71 54" dur="7s" repeatCount="indefinite"/>
          </circle>
          <rect x="55" y="48" width="32" height="24" rx="6" fill="url(#fGold)"/>
          <path d="M62 48 V41 A9 9 0 0 1 80 41 V48" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
          <text x="71" y="108" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#fde047" text-anchor="middle">SECURE STUDY LOCKER</text>
        </g>
        <g transform="translate(226, 22)">
          <animateTransform attributeName="transform" type="translate" values="226,24; 226,18; 226,24" dur="2.6s" repeatCount="indefinite"/>
          <rect x="0" y="0" width="132" height="118" rx="16" fill="#ffffff"/>
          <rect x="16" y="16" width="76" height="9" rx="4.5" fill="#4c1d95"/>
          <rect x="16" y="34" width="98" height="7" rx="3.5" fill="#94a3b8"/>
          <rect x="16" y="49" width="86" height="7" rx="3.5" fill="#cbd5e1"/>
          <rect x="16" y="78" width="100" height="22" rx="11" fill="#d611d0"/>
          <text x="66" y="92" font-family="sans-serif" font-size="8" font-weight="900" fill="#ffffff" text-anchor="middle">PDF &amp; NOTES VAULT</text>
        </g>
      </g>`,
    );
  }

  return makeSvg(
    "#06283d",
    "#0c4a6e",
    "#0284c7",
    "#38bdf8",
    `<g>
      <g transform="translate(112, 16)">
      <!-- ????? ??? ????-??? ????????? -->
      <rect x="0" y="2" width="196" height="126" rx="14" fill="#091534" stroke="#38bdf8" stroke-width="2.2"/>
      <!-- ????? ????? ???? (Page Stack) -->
      <rect x="8" y="8" width="180" height="114" rx="9" fill="#cbd5e1"/>

      <!-- ??? ????? ???? -->
      <rect x="10" y="7" width="87" height="112" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
      <rect x="20" y="20" width="54" height="7" rx="3.5" fill="#0284c7"/>
      <rect x="20" y="34" width="66" height="5.5" rx="2.7" fill="#94a3b8"/>
      <rect x="20" y="46" width="60" height="5.5" rx="2.7" fill="#94a3b8"/>
      <rect x="20" y="58" width="64" height="5.5" rx="2.7" fill="#cbd5e1"/>
      <rect x="20" y="74" width="58" height="30" rx="6" fill="#e0f2fe"/>
      <text x="49" y="92" font-family="sans-serif" font-size="8.5" font-weight="900" fill="#0369a1" text-anchor="middle">CLASS 6-12</text>

      <!-- ??? ????? ???? -->
      <rect x="99" y="7" width="87" height="112" rx="7" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
      <rect x="109" y="20" width="54" height="7" rx="3.5" fill="#d97706"/>
      <rect x="109" y="34" width="66" height="5.5" rx="2.7" fill="#94a3b8"/>
      <rect x="109" y="46" width="58" height="5.5" rx="2.7" fill="#cbd5e1"/>
      <circle cx="142" cy="84" r="18" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
      <text x="142" y="88" font-family="sans-serif" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">পাঠ্যবই ও গাইড</text>

      <!-- ???? ?: ????? ?????? (x=98) ????? ???? ??? (scaleX=1) ???? ???? (scaleX=-1) ??????? -->
      <g transform="translate(98, 7)">
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1,1; 0.04,1; -1,1; -1,1"
            keyTimes="0; 0.25; 0.5; 1"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1; 0.92; 0.98; 0"
            keyTimes="0; 0.25; 0.54; 0.64"
            dur="3s"
            repeatCount="indefinite"
          />
          <path d="M0,0 Q43,-6 87,0 L87,112 Q43,106 0,112 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.3"/>
          <rect x="12" y="16" width="52" height="6.5" rx="3.2" fill="#2563eb"/>
          <rect x="12" y="30" width="62" height="5" rx="2.5" fill="#94a3b8"/>
          <rect x="12" y="42" width="56" height="5" rx="2.5" fill="#cbd5e1"/>
          <rect x="12" y="54" width="60" height="5" rx="2.5" fill="#cbd5e1"/>
        </g>
      </g>

      <!-- ???? ?: ??????? ?????? ???? ???? ??? (scaleX=1) ???? ???? (scaleX=-1) ??????? -->
      <g transform="translate(98, 7)">
        <g opacity="0">
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1,1; 1,1; 0.04,1; -1,1"
            keyTimes="0; 0.45; 0.72; 0.98"
            dur="3s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0; 1; 0.92; 0"
            keyTimes="0; 0.45; 0.72; 0.99"
            dur="3s"
            repeatCount="indefinite"
          />
          <path d="M0,0 Q43,-6 87,0 L87,112 Q43,106 0,112 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.3"/>
          <rect x="12" y="16" width="48" height="6.5" rx="3.2" fill="#d97706"/>
          <rect x="12" y="30" width="60" height="5" rx="2.5" fill="#94a3b8"/>
          <rect x="12" y="42" width="52" height="5" rx="2.5" fill="#cbd5e1"/>
        </g>
      </g>

      <!-- ????? ????? ?????? ???? (Center Spine) -->
      <line x1="98" y1="6" x2="98" y2="120" stroke="#475569" stroke-width="2.6"/>
    </g>
  </g>`,
  );
}

export default function PublicDefaultHomePage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [activeTrack, setActiveTrack] = useState("class");
  const [selectedItem, setSelectedItem] = useState(TRACK_DATA.class.items[8]);
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollTrack, setEnrollTrack] = useState("class");
  const [enrollTarget, setEnrollTarget] = useState(
    TRACK_DATA.class.items[8].name,
  );

  useEffect(() => {
    getDocs(collection(db, "subjects"))
      .then((snap) =>
        setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      )
      .catch(() => setSubjects([]));
  }, []);

  const handleTrackChange = (trackKey) => {
    setActiveTrack(trackKey);
    setSelectedItem(TRACK_DATA[trackKey].items[0]);
  };

  const openEnrollModal = (trackKey = activeTrack, itemObj = selectedItem) => {
    setEnrollTrack(trackKey);
    setEnrollTarget(itemObj?.name || TRACK_DATA[trackKey].items[0].name);
    setEnrollModalOpen(true);
  };

  const confirmEnrollRedirect = () => {
    try {
      localStorage.setItem(
        "medhapulse_pending_enroll",
        JSON.stringify({ track: enrollTrack, course: enrollTarget }),
      );
    } catch {}
    setEnrollModalOpen(false);
    navigate("/login");
  };

  const currentTrackObj = TRACK_DATA[activeTrack];
  const selLabelLower = String(selectedItem?.name || selectedItem?.match || "")
    .normalize("NFC")
    .toLowerCase();
  const isClass6To10 =
    activeTrack === "class" &&
    /(class\s*(6|7|8|9|10)\b|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম)/.test(selLabelLower) &&
    !/(11|12|একাদশ|দ্বাদশ)/.test(selLabelLower);
  const matchedSubjects = subjects.filter((s) => {
    const sc = (
      Array.isArray(s.targetClasses)
        ? s.targetClasses.join(" ")
        : String(s.targetClass || "")
    ).toLowerCase();
    return sc.includes(String(selectedItem?.match || "").toLowerCase());
  });

  const freeResources = [
    {
      icon: "📢",
      title: "নিয়োগ বিজ্ঞপ্তি",
      desc: "সরকারি ও বেসরকারি চাকরির সর্বশেষ সার্কুলার",
      path: "/job/circulars",
    },
    {
      icon: "🗄️",
      title: "স্টাডি লকার",
      desc: "নোটস, PDF ও শিট সংরক্ষণ করুন",
      path: "/locker",
    },
    {
      icon: "📚",
      title: "NCTB পাঠ্যবই",
      desc: "ষষ্ঠ থেকে দ্বাদশ শ্রেণির বোর্ড বই PDF",
      path: "/books",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-0 pb-20 text-left sm:px-6 lg:pb-14">
        <div className="relative right-1/2 left-1/2 -mx-[50vw] mt-0 w-screen max-w-none">
          <SceneryBannerSlider
            actionLabel="⚡ কোর্স দেখুন"
            actionPath="/profile/payment"
          />
        </div>
        <div className="card bg-base-100 bg-base-100/95 relative mt-7 overflow-hidden rounded-none border border-amber-400/60 p-4 shadow-none backdrop-blur-md sm:mt-10 sm:p-7">
          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #4c1d95 50%, #f59e0b 100%)",
            }}
            className="absolute top-0 right-0 left-0 h-1.5"
          />
          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-semibold">
                  COURSE & CLASS EXPLORER
                </span>
              </div>
              <h2 className="text-primary mt-1 text-base font-semibold uppercase sm:text-xl">
                📚 কোর্স ও শ্রেণি নির্বাচন করুন
              </h2>
              <p className="text-base-content/75 mt-0.5 text-xs font-semibold">
                যেকোনো ক্লাস বা কোর্সে ক্লিক করে সেই কোর্সের সব ফিচার ও বিষয়সমূহ দেখুন
                এবং এনরোল করুন।
              </p>
            </div>

            <div className="bg-base-200/80 border-primary/10 grid grid-cols-1 gap-2 rounded-2xl border p-1.5 shadow-inner sm:grid-cols-3">
              {Object.entries(TRACK_DATA).map(([key, val]) => {
                const isActive = activeTrack === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleTrackChange(key)}
                    style={
                      isActive
                        ? {
                            background:
                              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }
                        : undefined
                    }
                    className={`btn btn-sm h-10 min-h-10 rounded-2xl px-3.5 text-[11px] font-semibold whitespace-nowrap uppercase transition-all duration-200 sm:text-xs ${
                      isActive
                        ? "border-amber-400 text-white shadow-md"
                        : "btn-outline border-primary/25 text-primary hover:bg-primary hover:border-amber-400 hover:text-white"
                    }`}
                  >
                    {val.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5">
            {currentTrackObj.items.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const itemLower = String(item.name || "").toLowerCase();
              const isFreeTrackItem =
                activeTrack === "class" &&
                /(class\s*(6|7|8|9|10)\b|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম)/.test(
                  itemLower,
                ) &&
                !/(11|12|একাদশ|দ্বাদশ)/.test(itemLower);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  style={
                    isSelected
                      ? {
                          background:
                            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }
                      : undefined
                  }
                  className={`group flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 last:odd:col-span-2 sm:last:odd:col-span-1 ${
                    isSelected
                      ? "border-amber-400 text-white shadow-md"
                      : "border-primary/15 bg-base-200/55 text-primary hover:bg-base-200 hover:border-amber-400"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base shadow-xs transition-transform duration-200 group-hover:scale-110 ${
                        isSelected
                          ? "border border-amber-400/70 bg-white/15 text-amber-300"
                          : "border-primary/15 bg-base-100 text-primary border"
                      }`}
                    >
                      {item.icon || "📘"}
                    </span>
                    <span className="line-clamp-2 text-[11.5px] leading-snug font-semibold sm:text-[13px]">
                      {item.name}
                    </span>
                  </div>
                  <span
                    className={`badge badge-sm sm:badge-md shrink-0 rounded-full px-3 py-2.5 text-[11px] font-semibold tracking-wide shadow-xs ${
                      isSelected
                        ? "badge-warning text-neutral border-amber-200"
                        : isFreeTrackItem
                          ? "badge-success text-white"
                          : "badge-primary text-white"
                    }`}
                  >
                    {isFreeTrackItem ? "✓ FREE" : `👑 ${item.fee}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div className="from-base-200/70 to-base-100 mt-5 rounded-3xl border border-amber-400/35 bg-gradient-to-b p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-secondary flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase">
                  <span className="bg-secondary h-2 w-2 animate-ping rounded-full" />
                  <span>SELECTED COURSE / CLASS FEATURES</span>
                </div>
                <div className="text-primary mt-1 text-base font-semibold uppercase sm:text-xl">
                  {selectedItem?.name}
                </div>
              </div>
              {!isClass6To10 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-warning badge-md text-neutral font-semibold">
                    কোর্স ফি: {selectedItem?.fee}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEnrollModal(activeTrack, selectedItem)}
                    style={{
                      background:
                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    }}
                    className="btn btn-sm rounded-full border-amber-400/75 px-5 text-xs font-semibold text-white uppercase shadow-md transition-transform duration-200 hover:scale-105"
                  >
                    🎓 এই কোর্সে ENROLL করুন →
                  </button>
                </div>
              ) : (
                <span className="badge badge-success badge-md font-semibold text-white">
                  ✅ সকল বিষয় সম্পূর্ণ FREE
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {currentTrackObj.features.map((feat, fIdx) => (
                <div
                  key={fIdx}
                  className="card group border-primary/15 bg-base-100 relative overflow-hidden rounded-2xl border p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-lg"
                >
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 bg-gradient-to-r ${
                      fIdx === 0
                        ? "from-indigo-600 to-fuchsia-500"
                        : fIdx === 1
                          ? "from-amber-400 to-orange-500"
                          : fIdx === 2
                            ? "from-sky-500 to-blue-600"
                            : "from-emerald-500 to-teal-500"
                    }`}
                  />
                  <div className="bg-primary/10 flex h-9 w-9 items-center justify-center rounded-xl text-lg">
                    {feat.icon}
                  </div>
                  <div className="text-primary mt-2 text-xs font-semibold uppercase">
                    {feat.title}
                  </div>
                  <p className="text-base-content/75 mt-1 text-[11px] leading-relaxed font-semibold">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>

            {matchedSubjects.length > 0 && (
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-primary text-xs font-semibold uppercase">
                    {isClass6To10
                      ? "📖 অন্তর্ভুক্ত বিষয়সমূহ (সকল বিষয় সম্পূর্ণ FREE)"
                      : "📖 অন্তর্ভুক্ত বিষয়সমূহ (১ম বিষয় DEFAULT FREE, বাকি PREMIUM)"}
                  </span>
                  <span className="badge badge-primary badge-xs sm:badge-sm font-semibold text-white">
                    {matchedSubjects.length} টি বিষয়
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {matchedSubjects.map((sub, idx) => {
                    const isFree = isClass6To10 || idx === 0;
                    const themes = [
                      {
                        strip: "from-emerald-500 via-teal-400 to-cyan-500",
                        iconBg:
                          "bg-emerald-100 text-emerald-700 border-emerald-200",
                        d: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25",
                      },
                      {
                        strip: "from-indigo-600 via-purple-600 to-fuchsia-500",
                        iconBg:
                          "bg-indigo-100 text-indigo-800 border-indigo-200",
                        d: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342",
                      },
                      {
                        strip: "from-amber-400 via-orange-500 to-rose-500",
                        iconBg: "bg-amber-100 text-amber-800 border-amber-200",
                        d: "M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z",
                      },
                      {
                        strip: "from-sky-500 via-blue-600 to-indigo-700",
                        iconBg: "bg-sky-100 text-sky-800 border-sky-200",
                        d: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
                      },
                    ];
                    const th = themes[idx % themes.length];

                    return (
                      <div
                        key={sub.id}
                        className="card group border-primary/15 bg-base-100 relative flex flex-col justify-between overflow-hidden rounded-3xl border p-4 shadow-md transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-xl"
                      >
                        <div
                          className={`absolute top-0 right-0 left-0 h-1 bg-gradient-to-r ${th.strip}`}
                        />
                        <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-300/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-110 ${
                                isFree
                                  ? th.iconBg
                                  : "border-amber-300 bg-amber-100 text-amber-800"
                              }`}
                            >
                              {isFree ? (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="2.1"
                                  stroke="currentColor"
                                  className="h-4 w-4"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d={th.d}
                                  />
                                </svg>
                              ) : (
                                <span className="text-xs">🔒</span>
                              )}
                            </span>

                            <span
                              style={
                                !isFree
                                  ? {
                                      background:
                                        "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                    }
                                  : undefined
                              }
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase shadow-sm ${
                                isFree
                                  ? "badge badge-success badge-sm text-white"
                                  : "border border-amber-400/90 text-amber-300"
                              }`}
                            >
                              {isClass6To10
                                ? "FREE ACCESS"
                                : isFree
                                  ? "DEFAULT FREE"
                                  : "👑 PREMIUM"}
                            </span>
                          </div>

                          <h3 className="text-primary group-hover:text-secondary mt-3 line-clamp-2 text-xs leading-snug font-semibold uppercase transition-colors sm:text-[13px]">
                            {sub.title || sub.name}
                          </h3>

                          <p className="text-base-content/60 mt-1 text-[10.5px] font-bold">
                            অধ্যায়ভিত্তিক কুইজ ও মডেল টেস্ট
                          </p>
                        </div>

                        <div className="mt-3.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              isFree
                                ? navigate(`/quiz/subject/${sub.id}`)
                                : openEnrollModal(activeTrack, selectedItem)
                            }
                            style={
                              !isFree
                                ? {
                                    background:
                                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                                  }
                                : undefined
                            }
                            className={`btn btn-xs sm:btn-sm w-full rounded-full text-[11px] font-semibold shadow-xs transition-transform duration-200 group-hover:scale-[1.02] ${
                              isFree
                                ? "btn-success text-white"
                                : "border-amber-400/60 text-white"
                            }`}
                          >
                            {isFree ? "▶ ফ্রি শুরু করুন →" : "🔒 লক করা আছে"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-primary/15 bg-base-100 mt-8 mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-3 shadow-xs sm:rounded-3xl sm:px-5">
          <div className="text-sm font-semibold uppercase">
            ✨ ডিফল্ট ফ্রি সেবাসমূহ (FREE ACCESS)
          </div>
          <button
            type="button"
            onClick={() => openEnrollModal()}
            className="btn btn-sm btn-primary rounded-full px-5 text-xs font-semibold text-white uppercase shadow-sm"
          >
            🎓 COURSE ENROLL (এনরোল করুন)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {freeResources.map((item, idx) => (
            <div
              key={idx}
              className="card border-primary/15 bg-base-100 flex flex-col justify-between rounded-2xl border p-4 shadow-md"
            >
              <div>
                <div className="relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-indigo-900/15 shadow-xs sm:aspect-auto sm:h-36">
                  <img
                    src={getFreeCardMotionImage(idx)}
                    alt={item.title}
                    className="h-full w-full object-fill sm:object-cover"
                  />
                  <span
                    style={{
                      backgroundColor: "#059669",
                      color: "#ffffff",
                      WebkitTextFillColor: "#ffffff",
                    }}
                    className="absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase shadow-sm"
                  >
                    FREE
                  </span>
                </div>
                <div className="mt-2.5 text-base font-semibold uppercase">
                  {item.title}
                </div>
                <p className="mt-1 text-xs opacity-80">{item.desc}</p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => navigate(item.path)}
                  style={{
                    background:
                      "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-sm w-full rounded-full border-amber-400/60 px-4 text-xs font-semibold text-white uppercase shadow-xs transition-transform duration-200 hover:scale-[1.02]"
                >
                  ফ্রি প্রবেশ করুন →
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {enrollModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#06092b]/70 p-4 backdrop-blur-xs">
          <div className="card bg-base-100 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400/80 text-left shadow-2xl">
            <div
              style={{
                background:
                  "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="flex items-center justify-between border-b-2 border-amber-400 px-5 py-3.5 text-white"
            >
              <div className="text-sm font-semibold uppercase sm:text-base">
                🎓 COURSE ENROLLMENT
              </div>
              <button
                type="button"
                onClick={() => setEnrollModalOpen(false)}
                className="btn btn-xs btn-circle border-white/30 bg-white/15 font-semibold text-white hover:bg-white/25"
              >
                ✕
              </button>
            </div>

            <div className="p-5">
              <p className="text-base-content/75 text-xs font-semibold">
                আপনার কাঙ্খিত ক্যাটাগরি এবং কোর্স বা শ্রেণি নির্বাচন করে এনরোল সম্পন্ন
                করুন।
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-primary mb-1 block text-xs font-semibold uppercase">
                    ১. ক্যাটাগরি নির্বাচন করুন (CLASS / ADMISSION / JOB)
                  </label>
                  <select
                    value={enrollTrack}
                    onChange={(e) => {
                      const t = e.target.value;
                      setEnrollTrack(t);
                      setEnrollTarget(TRACK_DATA[t].items[0].name);
                    }}
                    className="select select-bordered select-sm border-primary/25 text-primary w-full rounded-xl font-semibold"
                  >
                    <option value="class">একাডেমিক (CLASS 6-12)</option>
                    <option value="admission">
                      ভর্তি পরীক্ষা (UNIVERSITY / MEDICAL / ENGINEERING)
                    </option>
                    <option value="job">
                      চাকরি প্রস্তুতি (BCS / BANK / PRIMARY / NTRCA)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="text-primary mb-1 block text-xs font-semibold uppercase">
                    ২. নির্দিষ্ট কোর্স বা শ্রেণি নির্বাচন করুন
                  </label>
                  <select
                    value={enrollTarget}
                    onChange={(e) => setEnrollTarget(e.target.value)}
                    className="select select-bordered select-sm border-primary/25 text-primary w-full rounded-xl font-semibold"
                  >
                    {TRACK_DATA[enrollTrack].items.map((it) => (
                      <option key={it.id} value={it.name}>
                        {it.name} ({it.fee})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEnrollModalOpen(false)}
                  className="btn btn-sm btn-outline btn-primary rounded-full px-4 text-xs font-semibold uppercase"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={confirmEnrollRedirect}
                  style={{
                    background:
                      "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-sm rounded-full border-amber-400/75 px-5 text-xs font-semibold text-white uppercase shadow-md"
                >
                  লগইন ও ENROLL সম্পন্ন করুন →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
