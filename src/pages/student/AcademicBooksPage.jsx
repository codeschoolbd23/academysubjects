import PermissionGuard from "../../components/shared/PermissionGuard";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobNavbar from "../../features/job/JobNavbar";
import Footer from "../../components/shared/Footer";

function getBoardSubjectRank(book) {
  const raw = `${book?.title || ""} ${book?.subjectName || ""}`.toLowerCase();

  if (
    /(bangla|bengali|amarbangla|charupath|charupat|sahitya|sahitto|konika|kanika|sahittokonika|sahityakonika|anandopath|anondopath|anandopat|anondopat|sohopath|sohopat|lalsalu|lalshalu|lal salu|lal shalu|siraj|sirajuddaula|sirajdulla|bekoron|byakoron|bakoron|nirmiti|আমার বাংলা|বাংলা|সাহিত্য|কণিকা|কনিকা|চারুপাঠ|আনন্দপাঠ|সহপাঠ|লালসালু|সিরাজউদ্দৌলা|ব্যাকরণ|নির্মিতি)/.test(
      raw,
    ) &&
    !/(?:বিশ্ব|bangladesh)/.test(raw)
  ) {
    if (
      /(?:ব্যাকরণ|নির্মিতি|bekoron|byakoron|bakoron|nirmiti|grammar|2nd)/.test(
        raw,
      )
    )
      return 1.3;
    if (
      /(?:আনন্দপাঠ|সহপাঠ|লালসালু|সিরাজউদ্দৌলা|anandopath|anondopath|anandopat|anondopat|sohopath|sohopat|lalsalu|lalshalu|lal salu|lal shalu|siraj|sirajuddaula|sirajdulla)/.test(
        raw,
      )
    )
      return 1.2;
    return 1.1;
  }

  if (/(?:math|gonit|গণিত)/.test(raw)) {
    if (/(?:higher|উচ্চতর)/.test(raw)) return 2.2;
    return 2.1;
  }

  if (/(?:english|ingreji|ইংরেজি)/.test(raw)) {
    if (/(?:grammar|composition|2nd)/.test(raw)) return 3.2;
    return 3.1;
  }

  if (/(?:ict|তথ্য|যোগাযোগ|আইসিটি)/.test(raw)) {
    return 4.0;
  }

  if (
    /(?:bgs|bangladesh|বিশ্বপরিচয়|ইতিহাস|ভূগোল|পৌরনীতি|অর্থনীতি|history|geography|civics|economics)/.test(
      raw,
    )
  ) {
    return 5.0;
  }

  if (
    /(?:science|biggan|বিজ্ঞান|physics|পদার্থ|chemistry|রসায়ন|biology|জীব)/.test(
      raw,
    ) &&
    !/(?:home|garhostho|গার্হস্থ্য)/.test(raw)
  ) {
    if (/(?:physics|পদার্থ)/.test(raw)) return 6.2;
    if (/(?:chemistry|রসায়ন)/.test(raw)) return 6.3;
    if (/(?:biology|জীব)/.test(raw)) return 6.4;
    return 6.1;
  }

  if (
    /(?:religion|dhormo|islam|hindu|buddhist|christian|ধর্ম|ইসলাম|হিন্দু|বৌদ্ধ|খ্রিষ্ট)/.test(
      raw,
    )
  ) {
    if (/(?:islam|ইসলাম)/.test(raw)) return 7.1;
    if (/(?:hindu|হিন্দু)/.test(raw)) return 7.2;
    if (/(?:buddhist|বৌদ্ধ)/.test(raw)) return 7.3;
    if (/(?:christian|খ্রিষ্ট)/.test(raw)) return 7.4;
    return 7.5;
  }

  return 8.0;
}

function getBookCoverAssets(book) {
  const rawUrl = String(book?.pdfUrl || book?.url || "");
  const m1 = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const m2 = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  const fileId = book?.driveFileId || (m1 && m1[1]) || (m2 && m2[1]) || "";
  const driveHost = ["drive", "google", "com"].join(".");
  const driveThumb = fileId
    ? `https://${driveHost}/thumbnail?id=${fileId}&sz=w600`
    : "";

  const title = String(book?.title || "NCTB Textbook");
  const cls = String(book?.targetClass || "NCTB");
  const isGuide =
    book?.category === "guide" ||
    String(book?.bookType || "")
      .toLowerCase()
      .includes("guide");

  const palettes = [
    ["#090d3a", "#3b0764", "#facc15"],
    ["#064e3b", "#0f766e", "#34d399"],
    ["#1e1b4b", "#4338ca", "#38bdf8"],
    ["#7c2d12", "#be185d", "#fde047"],
    ["#1e3a8a", "#6d28d9", "#f472b6"],
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++)
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  const [c1, c2, accent] = isGuide
    ? ["#7f1d1d", "#be123c", "#fde047"]
    : palettes[hash % palettes.length];

  const svgNs = ["http://www", "w3", "org/2000/svg"].join(".");
  const fallbackSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="${svgNs}" viewBox="0 0 320 420">
        <defs>
          <linearGradient id="bkBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="60%" stop-color="${c2}"/>
            <stop offset="100%" stop-color="#090d16"/>
          </linearGradient>
        </defs>
        <rect width="320" height="420" rx="16" fill="url(#bkBg)"/>
        <rect x="0" y="0" width="22" height="420" fill="#000000" fill-opacity="0.35"/>
        <line x1="22" y1="0" x2="22" y2="420" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
        <circle cx="265" cy="65" r="78" fill="${accent}" fill-opacity="0.18"/>
        <circle cx="70" cy="360" r="65" fill="#ffffff" fill-opacity="0.08"/>
        <rect x="44" y="56" width="128" height="24" rx="12" fill="${accent}"/>
        <text x="108" y="72" font-family="sans-serif" font-size="11" font-weight="900" fill="#090d16" text-anchor="middle">${isGuide ? "MEDHA SERIES" : "NCTB TEXTBOOK"}</text>
        <rect x="44" y="102" width="232" height="190" rx="18" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
        <circle cx="160" cy="166" r="36" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2"/>
        <path d="M144 156 L160 149 L176 156 L176 178 L160 185 L144 178 Z" fill="none" stroke="#ffffff" stroke-width="2.2"/>
        <text x="160" y="232" font-family="sans-serif" font-size="17" font-weight="900" fill="#ffffff" text-anchor="middle">${title.slice(0, 22)}</text>
        <text x="160" y="258" font-family="sans-serif" font-size="12" font-weight="700" fill="${accent}" text-anchor="middle">${cls.slice(0, 28)}</text>
        <rect x="44" y="346" width="232" height="34" rx="10" fill="#000000" fill-opacity="0.38"/>
        <text x="160" y="367" font-family="sans-serif" font-size="11" font-weight="900" fill="#fde047" text-anchor="middle">MEDHAPULSE DIGITAL LIBRARY</text>
      </svg>`,
    );

  return { primary: driveThumb || fallbackSvg, fallback: fallbackSvg };
}

function ContinuousOpenBookWidget() {
  return (
    <div className="flex w-full items-center justify-between gap-2.5 rounded-2xl border border-amber-300/40 bg-white/10 px-3 py-2 backdrop-blur-xs sm:w-auto sm:justify-start sm:px-3.5">
      <div
        className="relative h-11 w-20 shrink-0 select-none sm:h-14 sm:w-24"
        style={{ perspective: "750px" }}
      >
        <div className="absolute inset-0 rounded-lg border-2 border-amber-400 bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#1e1b4b] shadow-lg" />

        <div className="absolute top-1 bottom-1 left-1 w-[46%] rounded-l-md border-r border-slate-300 bg-gradient-to-l from-slate-100 to-white p-1 shadow-inner sm:p-1.5">
          <div className="space-y-1">
            <div className="bg-primary/40 h-1 w-4/5 rounded-full" />
            <div className="h-1 w-full rounded-full bg-slate-300" />
            <div className="h-1 w-3/4 rounded-full bg-slate-300" />
            <div className="bg-secondary/40 h-1 w-5/6 rounded-full" />
          </div>
        </div>

        <div className="absolute top-1 right-1 bottom-1 w-[46%] rounded-r-md border-l border-slate-300 bg-gradient-to-r from-slate-100 to-white p-1 shadow-inner sm:p-1.5">
          <div className="space-y-1">
            <div className="bg-secondary/45 h-1 w-3/4 rounded-full" />
            <div className="h-1 w-full rounded-full bg-slate-300" />
            <div className="h-1 w-4/5 rounded-full bg-slate-300" />
            <div className="bg-primary/35 h-1 w-full rounded-full" />
          </div>
        </div>

        {[0, 1.1, 2.2].map((delay, i) => (
          <div
            key={i}
            style={{
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              animation: `mpContinuousFlip 3.3s infinite ease-in-out ${delay}s`,
            }}
            className="absolute top-1 right-1 bottom-1 w-[46%] rounded-r-md border border-slate-300/90 bg-gradient-to-r from-amber-50 via-white to-slate-100 p-1 shadow-md sm:p-1.5"
          >
            <div className="space-y-1">
              <div className="bg-primary/50 h-1 w-4/5 rounded-full" />
              <div className="h-1 w-full rounded-full bg-slate-300" />
              <div className="bg-secondary/50 h-1 w-2/3 rounded-full" />
            </div>
          </div>
        ))}

        <div className="pointer-events-none absolute top-0.5 bottom-0.5 left-1/2 z-40 w-0.5 -translate-x-1/2 bg-amber-400/90 shadow-xs" />
      </div>

      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5">
          <span className="badge badge-warning badge-xs text-neutral font-semibold">
            LIVE READER
          </span>
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
        </div>
        <p className="mt-0.5 truncate text-xs font-semibold text-white sm:text-sm">
          ডিজিটাল লাইব্রেরি
        </p>
        <p className="truncate text-[10px] font-semibold text-amber-200">
          সব বই ও গাইড উন্মুক্ত
        </p>
      </div>
    </div>
  );
}

export default function AcademicBooksPage() {
  return (
    <PermissionGuard>
      <AcademicBooksPageInner />
    </PermissionGuard>
  );
}

function AcademicBooksPageInner() {
  const initialParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const initialSubjectParam =
    initialParams?.get("subject") || initialParams?.get("q") || "";
  const initialTabParam = initialParams?.get("tab") || "all";
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isNctbOpenMode = searchParams.get("mode") === "nctb";

  const [books, setBooks] = useState([]);
  const [userClass, setUserClass] = useState("");
  const [selectedNctbClass, setSelectedNctbClass] = useState(initialTabParam);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoryTab, setCategoryTab] = useState("all");
  const [trackFilter, setTrackFilter] = useState("all");
  const [search, setSearch] = useState(initialSubjectParam);
  const [sortBy] = useState("board-order");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let unsubBooks = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUserClass("all");
        unsubBooks = onSnapshot(
          collection(db, "academicBooks"),
          (snap) => {
            setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoading(false);
          },
          () => setLoading(false),
        );
        return;
      }
      const adminFlag = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(adminFlag);
      if (adminFlag) {
        setUserClass("all");
      } else {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) setUserClass(snap.data().studentClass || "all");
        } catch {}
      }
      unsubBooks = onSnapshot(
        collection(db, "academicBooks"),
        (snap) => {
          setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        () => setLoading(false),
      );
    });
    return () => {
      unsubAuth();
      unsubBooks();
    };
  }, [navigate, location.pathname]);

  const lowerUserClass = String(userClass || "").toLowerCase();
  const isJobTrack = ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some(
    (k) => lowerUserClass.includes(k),
  );
  const isJobBook = (b) =>
    ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some((k) =>
      `${b.targetClass || ""} ${b.bookType || ""} ${b.category || ""}`
        .toLowerCase()
        .includes(k),
    );

  const getClassRank = (clsName) => {
    const s = String(clsName || "").toLowerCase();
    if (
      (s.includes("1") &&
        !s.includes("10") &&
        !s.includes("11") &&
        !s.includes("12")) ||
      s.includes("প্রথম") ||
      s.includes("১ম")
    )
      return 1;
    if (
      (s.includes("2") && !s.includes("12")) ||
      s.includes("দ্বিতীয়") ||
      s.includes("২য়")
    )
      return 2;
    if (s.includes("3") || s.includes("তৃতীয়") || s.includes("৩য়")) return 3;
    if (s.includes("4") || s.includes("চতুর্থ") || s.includes("৪র্থ")) return 4;
    if (s.includes("5") || s.includes("পঞ্চম") || s.includes("৫ম")) return 5;
    if (s.includes("6") || s.includes("ষষ্ঠ") || s.includes("৬ষ্ঠ")) return 6;
    if (s.includes("7") || s.includes("সপ্তম") || s.includes("৭ম")) return 7;
    if (s.includes("8") || s.includes("অষ্টম") || s.includes("৮ম")) return 8;
    if (
      s.includes("9") ||
      s.includes("10") ||
      s.includes("নবম") ||
      s.includes("দশম") ||
      s.includes("ssc")
    )
      return 9;
    if (
      s.includes("11") ||
      s.includes("12") ||
      s.includes("একাদশ") ||
      s.includes("দ্বাদশ") ||
      s.includes("hsc")
    )
      return 11;
    return 99;
  };

  const availableNctbClasses = Array.from(
    new Set(
      books
        .filter(
          (b) => !isJobBook(b) && b.targetClass && b.targetClass !== "all",
        )
        .map((b) => String(b.targetClass).trim()),
    ),
  ).sort((a, b) => getClassRank(a) - getClassRank(b) || a.localeCompare(b));

  const dedupedBooks = (() => {
    const seen = new Set();
    return books.filter((b) => {
      const m = String(b.pdfUrl || b.url || "").match(/\/d\/([a-zA-Z0-9_-]+)/);
      const did = b.driveFileId || (m ? m[1] : "");
      const normTitle = String(b.title || "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      const baseClass = String(b.targetClass || "")
        .split("(")[0]
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      const tKey = `${baseClass}::${normTitle}`;
      if ((did && seen.has("d:" + did)) || (normTitle && seen.has("t:" + tKey)))
        return false;
      if (did) seen.add("d:" + did);
      if (normTitle) seen.add("t:" + tKey);
      return true;
    });
  })();
  let activeCourseScope = "";
  try {
    const raw = localStorage.getItem("mp_active_course_layout");
    activeCourseScope =
      (raw ? JSON.parse(raw)?.title : "") ||
      localStorage.getItem("medhapulse_student_class") ||
      "";
  } catch {}
  const scopeLow = String(activeCourseScope || "")
    .trim()
    .toLowerCase();

  const filteredBooks = dedupedBooks
    .filter((b) => {
      const metaAll =
        `${b.targetClass || ""} ${b.category || ""} ${b.bookType || ""} ${b.subjectName || ""} ${b.title || ""}`.toLowerCase();
      if (scopeLow) {
        const tCls = String(b.targetClass || "").toLowerCase();
        const isJuniorSchool =
          /ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|class 6|class 7|class 8|class 9|class 10/.test(
            tCls,
          );
        const isHscOrAdm =
          /একাদশ|দ্বাদশ|hsc|class 11|class 12|admission|medical|engineering|varsity|ভর্তি|মেডিকেল|ইঞ্জিনিয়ারিং|বিশ্ববিদ্যালয়/.test(
            tCls,
          );

        if (/medical|মেডিকেল/.test(scopeLow)) {
          if (isJuniorSchool || !isHscOrAdm) return false;
          return /medical|মেডিকেল|biology|জীববিজ্ঞান|উদ্ভিদ|প্রাণি|chemistry|রসায়ন|physics|পদার্থ|english|ইংরেজি|gk|সাধারণ জ্ঞান/.test(
            metaAll,
          );
        }
        if (/engineering|ইঞ্জিনিয়ারিং/.test(scopeLow)) {
          if (isJuniorSchool || !isHscOrAdm) return false;
          return /engineering|ইঞ্জিনিয়ারিং|math|গণিত|chemistry|রসায়ন|physics|পদার্থ|english|ইংরেজি/.test(
            metaAll,
          );
        }
        if (/varsity|university|বিশ্ববিদ্যালয়|admission|ভর্তি/.test(scopeLow)) {
          if (isJuniorSchool || !isHscOrAdm) return false;
          return true;
        }
        if (
          /job|bcs|bank|ntrca|primary|চাকরি|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি/.test(
            scopeLow,
          )
        ) {
          return /job|bcs|bank|ntrca|primary|চাকরি|বিসিএস|ব্যাংক|নিবন্ধন|প্রাইমারি|সাধারণ জ্ঞান|gk/.test(
            metaAll,
          );
        }
        const baseCls = scopeLow.split("(")[0].trim();
        if (baseCls && (!tCls || !tCls.includes(baseCls))) return false;
        const isSci = /বিজ্ঞান|science/.test(scopeLow);
        const isArt = /মানবিক|arts|humanities/.test(scopeLow);
        const isCom = /ব্যবসায়|commerce|business/.test(scopeLow);
        if (isSci) {
          if (
            /মানবিক|ব্যবসায়|arts|commerce|হিসাব|ফিন্যান্স|ইতিহাস|পৌরনীতি|ভূগোল|অর্থনীতি/.test(
              metaAll,
            )
          )
            return false;
        } else if (isArt) {
          if (
            /বিজ্ঞান|ব্যবসায়|science|commerce|পদার্থ|রসায়ন|জীববিজ্ঞান|উচ্চতর গণিত|হিসাব|ফিন্যান্স/.test(
              metaAll,
            )
          )
            return false;
        } else if (isCom) {
          if (
            /বিজ্ঞান|মানবিক|science|arts|পদার্থ|রসায়ন|জীববিজ্ঞান|উচ্চতর গণিত|ইতিহাস|পৌরনীতি|ভূগোল/.test(
              metaAll,
            )
          )
            return false;
        }
      }
      const typeStr = String(b.bookType || b.category || "").toLowerCase();
      const isGuide = ["guide", "গাইড", "suggestion", "সাজেশন"].some((k) =>
        typeStr.includes(k),
      );
      if (isNctbOpenMode) {
        if (isJobBook(b) || isGuide) return false;
        if (
          selectedNctbClass !== "all" &&
          String(b.targetClass || "").trim() !== selectedNctbClass
        )
          return false;
      } else {
        if (selectedNctbClass !== "all") {
          if (String(b.targetClass || "").trim() !== selectedNctbClass)
            return false;
        } else if (
          !activeCourseScope &&
          !isAdmin &&
          userClass &&
          userClass !== "all"
        ) {
          const target = String(b.targetClass || "all").toLowerCase();
          if (target !== "all" && target !== lowerUserClass) return false;
        }
        if (categoryTab === "textbook" && isGuide) return false;
        if (categoryTab === "guide" && !isGuide) return false;
      }
      if (trackFilter !== "all") {
        const meta =
          `${b.targetClass || ""} ${b.category || ""} ${b.title || ""}`.toLowerCase();
        if (!meta.includes(trackFilter.toLowerCase())) return false;
      }
      const q = search.toLowerCase().trim();
      if (!q) return true;
      return [b.title, b.subjectName, b.author, b.targetClass].some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      );
    })
    .sort((a, b) => {
      const titleA = String(a.title || "").trim();
      const titleB = String(b.title || "").trim();
      if (sortBy === "title-asc") {
        return titleA.localeCompare(titleB, undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }
      if (sortBy === "title-desc") {
        return titleB.localeCompare(titleA, undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }
      if (sortBy === "newest") {
        const tA = a.createdAt?.seconds || a.createdAt || 0;
        const tB = b.createdAt?.seconds || b.createdAt || 0;
        return tB - tA;
      }
      return (
        getClassRank(a.targetClass) - getClassRank(b.targetClass) ||
        getBoardSubjectRank(a) - getBoardSubjectRank(b) ||
        titleA.localeCompare(titleB, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      );
    });

  const openBook = (book) => {
    const url = book.pdfUrl || book.url || "";
    if (!url) return;
    navigate(
      `/external?doc=medhapulse-${encodeURIComponent(
        String(book.title || "book")
          .trim()
          .replace(/\s+/g, "-"),
      )}`,
      { state: { url, title: book.title } },
    );
  };

  return (
    <div className="bg-base-200/50 flex min-h-[100dvh] w-full flex-col overflow-x-hidden text-left font-sans">
      <style>{`
        @keyframes mpContinuousFlip {
          0% {
            transform: rotateY(0deg);
            opacity: 1;
            z-index: 30;
          }
          65% {
            transform: rotateY(-168deg);
            opacity: 1;
            z-index: 30;
          }
          85% {
            transform: rotateY(-176deg);
            opacity: 0;
            z-index: 10;
          }
          100% {
            transform: rotateY(0deg);
            opacity: 0;
            z-index: 10;
          }
        }
        @keyframes mpCoverLeafPulse {
          0%, 100% {
            transform: perspective(450px) rotateY(0deg);
            width: 5px;
            opacity: 0.75;
          }
          50% {
            transform: perspective(450px) rotateY(-32deg);
            width: 11px;
            opacity: 0.95;
          }
        }
      `}</style>

      {isJobTrack && <JobNavbar />}

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-3.5 px-0 pt-0 pb-24 sm:space-y-4 sm:px-6 sm:pt-3 lg:px-10">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="card overflow-hidden rounded-none border-b-2 border-amber-400/80 p-3 text-white shadow-lg sm:rounded-3xl sm:border sm:p-4"
        >
          <div className="flex flex-col justify-between gap-2.5 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <ContinuousOpenBookWidget />

              <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCategoryTab(
                      categoryTab === "textbook" ? "all" : "textbook",
                    )
                  }
                  className={`btn btn-xs sm:btn-sm rounded-full px-2.5 text-[11px] font-semibold transition-all duration-200 sm:px-4 sm:text-xs ${
                    categoryTab === "textbook"
                      ? "btn-warning text-neutral shadow-md"
                      : "border-white/30 bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  <span className="truncate">
                    {isJobTrack ? "📘 মেধা সিরিজ বই" : "📘 পাঠ্যবই"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCategoryTab(categoryTab === "guide" ? "all" : "guide")
                  }
                  className={`btn btn-xs sm:btn-sm rounded-full px-2.5 text-[11px] font-semibold transition-all duration-200 sm:px-4 sm:text-xs ${
                    categoryTab === "guide"
                      ? "btn-warning text-neutral shadow-md"
                      : "border-white/30 bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  <span className="truncate">
                    {isJobTrack ? "📙 প্রশ্নব্যাংক" : "📙 সহায়ক বই"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeCourseScope ? (
                <span className="badge badge-lg border-2 border-amber-400 bg-white/15 px-4 py-3 text-xs font-semibold text-amber-200 shadow-sm">
                  {"🎓"} {activeCourseScope}
                </span>
              ) : (
                <select
                  value={selectedNctbClass}
                  onChange={(e) => setSelectedNctbClass(e.target.value)}
                  aria-label="NCTB Class Filter"
                  className="select select-bordered select-xs sm:select-sm bg-base-100 text-primary min-w-0 flex-1 rounded-full border-2 border-amber-400/80 font-semibold shadow-sm focus:border-amber-300 focus:outline-none sm:w-64"
                >
                  <option value="all">📚 সকল শ্রেণি (NCTB PDF)</option>
                  {availableNctbClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      🎓 {cls}
                    </option>
                  ))}
                </select>
              )}

              <span className="badge badge-warning badge-sm sm:badge-md text-neutral shrink-0 font-semibold shadow-xs">
                📚 {filteredBooks.length}টি
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-2.5 px-2.5 sm:grid-cols-3 sm:gap-4 sm:px-0 md:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="card border-primary/10 bg-base-100 h-64 animate-pulse rounded-2xl border p-2.5 shadow-sm sm:h-72 sm:rounded-3xl"
              >
                <div className="bg-base-300/70 h-44 w-full rounded-xl sm:h-52 sm:rounded-2xl" />
                <div className="bg-base-300/70 mt-2.5 h-7 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 mx-2.5 rounded-3xl border p-8 text-center shadow-md sm:mx-0">
            <p className="text-primary text-sm font-semibold">
              এই ক্যাটাগরিতে কোনো বই পাওয়া যায়নি।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 px-2.5 sm:grid-cols-3 sm:gap-4 sm:px-0 md:grid-cols-4">
            {filteredBooks.map((book, bIdx) => {
              const { primary, fallback } = getBookCoverAssets(book);
              const isGuide = ["guide", "গাইড", "suggestion", "সাজেশন"].some(
                (k) =>
                  String(book.bookType || book.category || "")
                    .toLowerCase()
                    .includes(k),
              );

              return (
                <div
                  key={book.id}
                  onClick={() => openBook(book)}
                  className="card group border-primary/15 bg-base-100 relative cursor-pointer overflow-hidden rounded-2xl border p-2 shadow-md transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-2xl active:scale-[0.98] sm:rounded-3xl sm:p-2.5"
                >
                  <div className="bg-base-200 relative aspect-[3/4] w-full overflow-hidden rounded-xl shadow-inner sm:rounded-2xl">
                    <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2.5 bg-gradient-to-r from-black/45 via-white/20 to-transparent sm:w-3" />

                    <div
                      style={{
                        transformOrigin: "right center",
                        animation: `mpCoverLeafPulse 2.8s infinite ease-in-out ${(bIdx % 4) * 0.35}s`,
                      }}
                      className="pointer-events-none absolute inset-y-1.5 right-0 z-20 rounded-r-xl border-l border-slate-300 bg-gradient-to-l from-amber-50 via-white to-slate-200 shadow-md"
                    />

                    <div className="pointer-events-none absolute inset-0 z-20 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

                    <div className="absolute top-1.5 right-1.5 left-2.5 z-20 flex items-center justify-between gap-1">
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] leading-none font-semibold shadow-xs sm:text-[10px] ${
                          isGuide
                            ? "bg-secondary text-white"
                            : "text-neutral bg-amber-400"
                        }`}
                      >
                        {isGuide ? "মেধা সিরিজ" : "NCTB"}
                      </span>
                      {book.targetClass && book.targetClass !== "all" && (
                        <span className="bg-primary/90 max-w-[58%] truncate rounded-full border border-white/25 px-1.5 py-0.5 text-[9px] leading-none font-semibold text-white shadow-xs sm:text-[10px]">
                          {book.targetClass}
                        </span>
                      )}
                    </div>

                    <img
                      src={primary}
                      alt={book.title || "Book Cover"}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallback;
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-1"
                    />
                  </div>

                  <div className="mt-2 flex flex-1 flex-col justify-between space-y-2 px-0.5 sm:mt-2.5">
                    <h3 className="text-primary group-hover:text-secondary line-clamp-2 text-xs leading-snug font-semibold transition-colors duration-200 sm:text-sm">
                      {book.title}
                    </h3>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openBook(book);
                      }}
                      style={{
                        background:
                          "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      }}
                      className="btn btn-xs sm:btn-sm w-full rounded-full border-amber-400/75 text-[11px] font-semibold text-white shadow-sm transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-md sm:text-xs"
                    >
                      <span>📖 বই পড়ুন</span>
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
