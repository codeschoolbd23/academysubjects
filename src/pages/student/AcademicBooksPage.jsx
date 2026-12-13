import PermissionGuard from "../../components/shared/PermissionGuard";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import JobNavbar from "../../features/job/JobNavbar";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import Footer from "../../components/shared/Footer";

function getBoardSubjectRank(book) {
  const raw = `${book?.title || ""} ${book?.subjectName || ""}`.toLowerCase();

  // ?. ????? (???? ?????/???????/??????? ?????/??????? ??? -> ????????/?????/???????/???????????? -> ??????? ? ????????)
  if (/(bangla|bengali|amarbangla|charupath|charupat|sahitya|sahitto|konika|kanika|sahittokonika|sahityakonika|anandopath|anondopath|anandopat|anondopat|sohopath|sohopat|lalsalu|lalshalu|lal salu|lal shalu|siraj|sirajuddaula|sirajdulla|bekoron|byakoron|bakoron|nirmiti|আমার বাংলা|বাংলা|সাহিত্য|কণিকা|কনিকা|চারুপাঠ|আনন্দপাঠ|সহপাঠ|লালসালু|সিরাজউদ্দৌলা|ব্যাকরণ|নির্মিতি)/.test(raw) && !/(বিশ্ব|bangladesh)/.test(raw)) {
    if (/(ব্যাকরণ|নির্মিতি|bekoron|byakoron|bakoron|nirmiti|grammar|2nd)/.test(raw)) return 1.3;
    if (/(আনন্দপাঠ|সহপাঠ|লালসালু|সিরাজউদ্দৌলা|anandopath|anondopath|anandopat|anondopat|sohopath|sohopat|lalsalu|lalshalu|lal salu|lal shalu|siraj|sirajuddaula|sirajdulla)/.test(raw)) return 1.2;
    return 1.1;
  }

  // ?. ???? (?????? ???? -> ?????? ????)
  if (/(math|gonit|গণিত)/.test(raw)) {
    if (/(higher|উচ্চতর)/.test(raw)) return 2.2;
    return 2.1;
  }

  // ?. ?????? (English 1st -> English Grammar & Composition)
  if (/(english|ingreji|ইংরেজি)/.test(raw)) {
    if (/(grammar|composition|2nd)/.test(raw)) return 3.2;
    return 3.1;
  }

  // ?. ???? ? ??????? ????????? (ICT)
  if (/(ict|তথ্য|যোগাযোগ|আইসিটি)/.test(raw)) {
    return 4.0;
  }

  // ?. ???????? ? ?????????? (BGS ? ??????? ???????)
  if (/(bgs|bangladesh|বিশ্বপরিচয়|ইতিহাস|ভূগোল|পৌরনীতি|অর্থনীতি|history|geography|civics|economics)/.test(raw)) {
    return 5.0;
  }

  // ?. ??????? (?????? ??????? -> ?????? -> ????? -> ??????????)
  if (/(science|biggan|বিজ্ঞান|physics|পদার্থ|chemistry|রসায়ন|biology|জীব)/.test(raw) && !/(home|garhostho|গার্হস্থ্য)/.test(raw)) {
    if (/(physics|পদার্থ)/.test(raw)) return 6.2;
    if (/(chemistry|রসায়ন)/.test(raw)) return 6.3;
    if (/(biology|জীব)/.test(raw)) return 6.4;
    return 6.1;
  }

  // ?. ???? ? ????? ?????? (????? -> ?????? -> ????? -> ???????)
  if (/(religion|dhormo|islam|hindu|buddhist|christian|ধর্ম|ইসলাম|হিন্দু|বৌদ্ধ|খ্রিষ্ট)/.test(raw)) {
    if (/(islam|ইসলাম)/.test(raw)) return 7.1;
    if (/(hindu|হিন্দু)/.test(raw)) return 7.2;
    if (/(buddhist|বৌদ্ধ)/.test(raw)) return 7.3;
    if (/(christian|খ্রিষ্ট)/.test(raw)) return 7.4;
    return 7.5;
  }

  // ?. ???????? ?????? ???? (????, ??????????, ???? ? ??????? ???????)
  return 8.0;
}

function getBookCoverAssets(book) {
  const rawUrl = String(book?.pdfUrl || book?.url || "");
  const m1 = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const m2 = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  const fileId = book?.driveFileId || (m1 && m1[1]) || (m2 && m2[1]) || "";
  const driveThumb = fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w600` : "";

  const title = String(book?.title || "NCTB Textbook");
  const cls = String(book?.targetClass || "NCTB");
  const isGuide = book?.category === "guide";

  const palettes = [
    ["#000080", "#1d4ed8", "#38bdf8"],
    ["#064e3b", "#0f766e", "#34d399"],
    ["#4c1d95", "#7e22ce", "#f472b6"],
    ["#7c2d12", "#c2410c", "#facc15"],
    ["#1e1b4b", "#4338ca", "#818cf8"],
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  const [c1, c2, accent] = isGuide ? ["#7f1d1d", "#dc2626", "#fde047"] : palettes[hash % palettes.length];

  const fallbackSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420">
        <defs>
          <linearGradient id="bkBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="60%" stop-color="${c2}"/>
            <stop offset="100%" stop-color="#090d16"/>
          </linearGradient>
        </defs>
        <rect width="320" height="420" rx="16" fill="url(#bkBg)"/>
        <rect x="0" y="0" width="22" height="420" fill="#000000" fill-opacity="0.32"/>
        <line x1="22" y1="0" x2="22" y2="420" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5"/>
        <circle cx="265" cy="65" r="78" fill="${accent}" fill-opacity="0.18"/>
        <circle cx="70" cy="360" r="65" fill="#ffffff" fill-opacity="0.07"/>
        <rect x="44" y="34" width="120" height="24" rx="12" fill="${accent}"/>
        <text x="104" y="50" font-family="sans-serif" font-size="11" font-weight="900" fill="#090d16" text-anchor="middle">${isGuide ? "MEDHA SERIES" : "NCTB TEXTBOOK"}</text>
        <rect x="44" y="88" width="232" height="175" rx="16" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5"/>
        <circle cx="160" cy="152" r="36" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2"/>
        <path d="M144 142 L160 135 L176 142 L176 164 L160 171 L144 164 Z" fill="none" stroke="#ffffff" stroke-width="2.2"/>
        <text x="160" y="216" font-family="sans-serif" font-size="18" font-weight="900" fill="#ffffff" text-anchor="middle">${title.slice(0, 22)}</text>
        <text x="160" y="240" font-family="sans-serif" font-size="11.5" font-weight="700" fill="${accent}" text-anchor="middle">${cls.slice(0, 28)}</text>
        <rect x="44" y="352" width="232" height="32" rx="10" fill="#000000" fill-opacity="0.35"/>
        <text x="160" y="372" font-family="sans-serif" font-size="11" font-weight="900" fill="#fde047" text-anchor="middle">MEDHAPULSE DIGITAL LIBRARY</text>
      </svg>`
    );

  return { primary: driveThumb || fallbackSvg, fallback: fallbackSvg };
}

export default function AcademicBooksPage() {
  return (
    <PermissionGuard>
      <AcademicBooksPageInner />
    </PermissionGuard>
  );
}

function AcademicBooksPageInner() {
  const initialParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialSubjectParam = initialParams?.get("subject") || initialParams?.get("q") || "";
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
  // BOOK_LOAD_SAFETY_TIMEOUT
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t); }, []);
  const [categoryTab, setCategoryTab] = useState("all");
const [search, setSearch] = useState(initialSubjectParam);
  const [sortBy, setSortBy] = useState("board-order");

  useEffect(() => {
    let unsubBooks = () => {};
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) { setLoading(false); }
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
        (snap) => { setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))); setLoading(false); },
        () => setLoading(false),
      );
    });
    return () => { unsubAuth(); unsubBooks(); };
  }, [navigate]);

  const lowerUserClass = String(userClass || "").toLowerCase();
  const isJobTrack = ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some((k) => lowerUserClass.includes(k));
  const isJobBook = (b) => ["job", "চাকরি", "bcs", "bank", "ntrca", "primary"].some((k) => `${b.targetClass || ""} ${b.bookType || ""} ${b.category || ""}`.toLowerCase().includes(k));

  
  const getClassRank = (clsName) => {
    const s = String(clsName || "").toLowerCase();
    if (s.includes("1") && !s.includes("10") && !s.includes("11") && !s.includes("12") || s.includes("প্রথম") || s.includes("১ম")) return 1;
    if (s.includes("2") && !s.includes("12") || s.includes("দ্বিতীয়") || s.includes("২য়")) return 2;
    if (s.includes("3") || s.includes("তৃতীয়") || s.includes("৩য়")) return 3;
    if (s.includes("4") || s.includes("চতুর্থ") || s.includes("৪র্থ")) return 4;
    if (s.includes("5") || s.includes("পঞ্চম") || s.includes("৫ম")) return 5;
    if (s.includes("6") || s.includes("ষষ্ঠ") || s.includes("৬ষ্ঠ")) return 6;
    if (s.includes("7") || s.includes("সপ্তম") || s.includes("৭ম")) return 7;
    if (s.includes("8") || s.includes("অষ্টম") || s.includes("৮ম")) return 8;
    if (s.includes("9") || s.includes("10") || s.includes("নবম") || s.includes("দশম") || s.includes("ssc")) return 9;
    if (s.includes("11") || s.includes("12") || s.includes("একাদশ") || s.includes("দ্বাদশ") || s.includes("hsc")) return 11;
    return 99;
  };

  const availableNctbClasses = Array.from(
    new Set(books.filter((b) => !isJobBook(b) && b.targetClass && b.targetClass !== "all").map((b) => String(b.targetClass).trim()))
  ).sort((a, b) => getClassRank(a) - getClassRank(b) || a.localeCompare(b));

  const filteredBooks = books.filter((b) => {
    const typeStr = String(b.bookType || b.category || "").toLowerCase();
    const isGuide = ["guide", "গাইড", "suggestion", "সাজেশন"].some((k) => typeStr.includes(k));
    if (isNctbOpenMode) {
      if (isJobBook(b) || isGuide) return false;
      if (selectedNctbClass !== "all" && String(b.targetClass || "").trim() !== selectedNctbClass) return false;
    } else {
      if (!isAdmin && userClass && userClass !== "all") {
        const target = String(b.targetClass || "all").toLowerCase();
        if (target !== "all" && target !== lowerUserClass) return false;
      }
      if (categoryTab === "textbook" && isGuide) return false;
      if (categoryTab === "guide" && !isGuide) return false;
    }
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [b.title, b.subjectName, b.author, b.targetClass].some((v) => String(v || "").toLowerCase().includes(q));
  }).sort((a, b) => {
    const titleA = String(a.title || "").trim();
    const titleB = String(b.title || "").trim();
    if (sortBy === "title-asc") {
      return titleA.localeCompare(titleB, undefined, { numeric: true, sensitivity: "base" });
    }
    if (sortBy === "title-desc") {
      return titleB.localeCompare(titleA, undefined, { numeric: true, sensitivity: "base" });
    }
    if (sortBy === "newest") {
      const tA = a.createdAt?.seconds || a.createdAt || 0;
      const tB = b.createdAt?.seconds || b.createdAt || 0;
      return tB - tA;
    }
    return (
      getClassRank(a.targetClass) - getClassRank(b.targetClass) ||
      getBoardSubjectRank(a) - getBoardSubjectRank(b) ||
      titleA.localeCompare(titleB, undefined, { numeric: true, sensitivity: "base" })
    );
  });

  const openBook = (book) => {
    const url = book.pdfUrl || book.url || "";
    if (!url) return;
    navigate(`/external?doc=medhapulse-${encodeURIComponent(String(book.title || "book").trim().replace(/\s+/g, "-"))}`, { state: { url, title: book.title } });
  };

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      

      <main className={`mx-auto w-full max-w-full w-full flex-1 space-y-0.5 px-3.5 pb-8 sm:px-2.5 ${isJobTrack || isNctbOpenMode ? "pt-0 mt-0" : "pt-0 mt-0 sm:pt-0 mt-0 mt-0"}`}>
        <div className="flex flex-col justify-between gap-0.5.5 -200/15 p-3.5 sm:flex-row sm:items-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all hover: bg-transparent rounded-2xl  backdrop-blur-md p-3 shadow-sm hover:-translate-y-0.5  hover:shadow-md">
          <div style={{ display: "flex", flexDirection: "row", flexWrap: "nowrap", alignItems: "center", gap: "8px" }} className="mb-2 flex w-full flex-nowrap items-center justify-start gap-2 sm:mb-0 sm:w-auto rounded-none shadow-none border-0 bg-transparent">
            <button type="button" onClick={() => setCategoryTab(categoryTab === "textbook" ? "all" : "textbook")} style={{ flex: "0.85 1 auto", minWidth: 0, justifyContent: "center", paddingLeft: "6px", paddingRight: "6px" }} className={`justify-center whitespace-nowrap cursor-pointer px-1.5 py-2 text-[9.5px] font-semibold transition sm:flex-initial sm:px-3.5 sm:text-sm ${categoryTab === "textbook" ? "-400  " : "-200   "}`}>
              {isJobTrack ? "📘 মেধা সিরিজ বই" : "📘 পাঠ্যবই (Academic)"}
            </button>
            <button type="button" onClick={() => setCategoryTab(categoryTab === "guide" ? "all" : "guide")} style={{ flex: "1.25 1 auto", minWidth: 0, justifyContent: "center", paddingLeft: "6px", paddingRight: "6px" }} className={`justify-center whitespace-nowrap cursor-pointer px-1.5 py-2 text-[9.5px] font-semibold transition sm:flex-initial sm:px-3.5 sm:text-sm ${categoryTab === "guide" ? "-400  " : "-200   "}`}>
              {isJobTrack ? "📙 মেধা সিরিজ প্রশ্নব্যাংক সাজেশন" : "📙 সহায়ক বই (মেধা সিরিজ)"}
            </button>
          </div>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="বই বা শ্রেণির নাম লিখে খুঁজুন..." className="w-full -200  px-2 py-2 text-xs font-bold  -[#000080] focus:outline-none sm:w-64 sm:text-sm" />
        </div>

        {loading ? (
          <div className="-200/15 p-2.5 text-center text-sm font-semibold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">বই লোড হচ্ছে...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="-300 p-2.5 text-center text-xs font-bold  sm:text-sm -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">এই ক্যাটাগরিতে এখনো কোনো বই যুক্ত করা হয়নি।</div>
        ) : (
          <div className="grid gap-3 sm:gap-4.5 rounded-none shadow-none border-0 bg-transparent grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
            {filteredBooks.map((book) => {
              const rawDocUrl = String(book.pdfUrl || book.url || "");
            const dMatch =
            rawDocUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
            rawDocUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
          const driveFileId = book.driveFileId || (dMatch && dMatch[1]) || "";
          const driveThumb = driveFileId ? `https://drive.google.com/thumbnail?id=${driveFileId}&sz=w800` : "";
          const driveAltThumb = driveFileId ? `https://lh3.googleusercontent.com/d/${driveFileId}=w800` : "";
          const coverAssets = getBookCoverAssets({ ...book, driveFileId });
          const coverImg = book.coverUrl || book.coverImage || book.imageUrl || book.thumbnail || book.photoUrl || driveThumb || coverAssets.primary;
          const isHelperGuide =
            categoryTab === "guide" ||
            ["guide", "গাইড", "suggestion", "সাজেশন"].some((k) =>
              `${book.bookType || ""} ${book.category || ""} ${book.type || ""}`.toLowerCase().includes(k)
            );
          const topBadgeLabel = isJobBook(book)
              ? "মেধা বুক"
              : isHelperGuide
                ? "মেধা সিরিজ"
                : "NCTB বই";

            return (
              <div key={book.id} className="group flex flex-col justify-between gap-2 rounded-2xl border border-indigo-900/15 bg-white/90 p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="space-y-1.5">
                  <div
                    onClick={() => openBook(book)}
                    style={{ aspectRatio: "3 / 4", background: isHelperGuide ? "linear-gradient(135deg, #4c1d95 0%, #9d174d 55%, #ea580c 100%)" : "linear-gradient(135deg, #000080 0%, #1d4ed8 58%, #0284c7 100%)" }} className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-xl shadow-inner"
                  >
                    <img
                    src={coverImg}
                    alt={book.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    data-step="0"
                    onError={(e) => {
                      const step = e.currentTarget.getAttribute("data-step");
                      if (step === "0" && driveAltThumb && e.currentTarget.src !== driveAltThumb) {
                        e.currentTarget.setAttribute("data-step", "1");
                        e.currentTarget.src = driveAltThumb;
                      } else if (e.currentTarget.src !== coverAssets.fallback) {
                        e.currentTarget.setAttribute("data-step", "2");
                        e.currentTarget.src = coverAssets.fallback;
                      }
                    }}
                    className="relative z-10 h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                  />

                    <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
                      <div className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xl text-white">
                        📖
                      </div>
                      <span
                        style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
                        className="line-clamp-3 text-xs font-black leading-snug sm:text-sm"
                      >
                        {book.title}
                      </span>
                    </div>

                    <span
                      style={{ backgroundColor: "#facc15", color: "#000080", WebkitTextFillColor: "#000080" }}
                      className="pointer-events-none absolute top-2 left-2 z-20 rounded-full px-2 py-0.5 text-[9px] font-black shadow-xs"
                    >
                      {topBadgeLabel}
                    </span>

                    {book.targetClass && book.targetClass !== "all" && (
                      <span
                        style={{ backgroundColor: "rgba(0, 0, 80, 0.85)", color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
                        className="pointer-events-none absolute top-2 right-2 z-20 rounded-full px-2 py-0.5 text-[9px] font-black"
                      >
                        {book.targetClass}
                      </span>
                    )}
                  </div>

                  {book.subjectName && (
                      <p className="text-[11px] font-bold ">📘 বিষয়: {book.subjectName}</p>
                    )}
                  </div>

                  <button type="button" onClick={() => openBook(book)} className="w-full cursor-pointer bg-linear-to-r   py-1.5 text-center text-xs font-semibold  transition hover: hover: ">
                    📖 বই পড়ুন →
                  </button>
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
