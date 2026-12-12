import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";

const SMART_ICON_GRADIENTS = [
  "  ",
  "  ",
  "  ",
  "  ",
  "  ",
  "  "
];

const CATEGORY_META = {
  bcs: {
    heading: "বিসিএস (BCS) বিষয়সমূহ",
    icon: "🏛️",
    keywords: ["bcs", "বিসিএস"],
  },
  bank: {
    heading: "ব্যাংক জব (Bank) বিষয়সমূহ",
    icon: "🏦",
    keywords: ["bank", "ব্যাংক"],
  },
  primary: {
    heading: "প্রাইমারি শিক্ষক বিষয়সমূহ",
    icon: "🏫",
    keywords: ["primary", "প্রাইমারি"],
  },
  ntrca: {
    heading: "NTRCA নিবন্ধন বিষয়সমূহ",
    icon: "🎓",
    keywords: ["ntrca", "নিবন্ধন"],
  },
  gk: {
    heading: "সাম্প্রতিক ও সাধারণ জ্ঞান বিষয়সমূহ",
    icon: "📰",
    keywords: ["gk", "সাধারণ জ্ঞান", "সাম্প্রতিক"],
  },
};

const isBonusGkSub = (sub) => {
  const cls = Array.isArray(sub?.targetClasses) ? sub.targetClasses.join(" ") : String(sub?.targetClass || "");
  const txt = `${cls} ${sub?.title || ""}`.toLowerCase();
  return txt.includes("gk") || txt.includes("সাধারণ জ্ঞান") || txt.includes("সাম্প্রতিক");
};

function extractOrderNumber(item) {
  if (typeof item.order === "number") return item.order;
  const bnToEn = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
  const name = String(item.chapter || item.title || "").replace(/[০-৯]/g, (d) => bnToEn[d] || d);
  const m = name.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 999999;
}

export default function JobCategorySubjects({ selectedCategory, questionCount, onSelectSubjectExam, allowedSubjects = [], isAdmin = false }) {
  const [adminSubjects, setAdminSubjects] = useState([]);
  const [allQuizBanks, setAllQuizBanks] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [expandedSubjectId, setExpandedSubjectId] = useState(null);
  const [subPage, setSubPage] = useState(1);
  const [chapPage, setChapPage] = useState(1);
  const [isMobileView, setIsMobileView] = useState(() => typeof window !== "undefined" ? window.innerWidth < 768 : true);

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => { setSubPage(1); setExpandedSubjectId(null); }, [selectedCategory]);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "subjects"), (s) => setAdminSubjects(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setAdminSubjects([]));
    const u2 = onSnapshot(collection(db, "quizBanks"), (s) => setAllQuizBanks(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setAllQuizBanks([]));
    const u3 = onSnapshot(collection(db, "quizzes"), (s) => setAllQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setAllQuestions([]));
    return () => { u1(); u2(); u3(); };
  }, []);

  const categorySubjects = adminSubjects.filter((sub) => {
    const classList = Array.isArray(sub.targetClasses) ? sub.targetClasses : [sub.targetClass || ""];
    const joinedTarget = classList.join(" ").toLowerCase();
    const isJob = joinedTarget.includes("job") || joinedTarget.includes("চাকরি") || joinedTarget.includes("bcs") || joinedTarget.includes("bank") || joinedTarget.includes("primary") || joinedTarget.includes("ntrca");
    if (!isJob) return false;
    if (selectedCategory === "all") return true;
    const meta = CATEGORY_META[selectedCategory];
    return meta ? meta.keywords.some((kw) => joinedTarget.includes(kw)) : true;
  });

  const approvedSubjects = categorySubjects.filter((s) => isAdmin || allowedSubjects.includes(s.id) || isBonusGkSub(s));
  const itemsPerPage = isMobileView ? 3 : Math.max(1, approvedSubjects.length);
  const totalPages = Math.max(1, Math.ceil(approvedSubjects.length / itemsPerPage));
  const safePage = Math.min(subPage, totalPages);
  const paginatedSubjects = approvedSubjects.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  if (approvedSubjects.length === 0) {
    return (
      <div className="p-2.5 text-center border-0 shadow-none bg-transparent">
        <p className="text-xs font-semibold  sm:text-sm">এই ক্যাটাগরিতে এখনো কোনো অনুমোদিত বিষয় যুক্ত করা হয়নি।</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-0.5 text-left border-0 shadow-none bg-transparent">
      <div className="grid grid-cols-1 gap-2 bg-transparent">
        {paginatedSubjects.map((sub, subIdx) => {
          const isOpen = expandedSubjectId === sub.id;
          const iconGrad = SMART_ICON_GRADIENTS[subIdx % SMART_ICON_GRADIENTS.length];
          const subjectChapters = allQuizBanks
            .filter((qb) => {
              if (qb.subjectId !== sub.id) return false;
              const qCnt = allQuestions.filter((q) => q.quizId === qb.id || (qb.chapter && q.chapter === qb.chapter)).length;
              const mCnt = Number(qb.questionsCount ?? qb.questionCount ?? (Array.isArray(qb.questions) ? qb.questions.length : 0));
              return qCnt > 0 || mCnt > 0;
            })
            .sort((a, b) => extractOrderNumber(a) - extractOrderNumber(b));
          const chapIds = new Set(subjectChapters.map((c) => c.id));
          const subjectQuestions = allQuestions.filter((q) => q.subjectId === sub.id || chapIds.has(q.quizId));

          return (
            <div key={sub.id} className="overflow-hidden rounded-2xl /90 backdrop-blur-md shadow-xs transition-all duration-200 hover:shadow-md bg-transparent">
              <div
                onClick={() => { setChapPage(1); setExpandedSubjectId(isOpen ? null : sub.id); }}
                className="group flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 transition-all duration-200 "
              >
                <div className="flex min-w-0 items-center gap-2 bg-transparent">
                  <span style={{ backgroundColor: subIdx % 3 === 0 ? "#dc2626" : subIdx % 3 === 1 ? "#16a34a" : "#2563eb", color: "#fef08a", WebkitTextFillColor: "#fef08a" }} className="subject-rgb-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10 sm:text-sm">
                    {sub.badge || (sub.title || "S").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 bg-transparent">
                    <div className="truncate text-xs font-semibold   sm:text-sm bg-transparent">{sub.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] font-medium  sm:text-[11px] bg-transparent">
                      <span className="bg-transparent ">📑 {subjectChapters.length}টি অধ্যায়</span>
                      <span className="bg-transparent ">{subjectQuestions.length}টি MCQ</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold border-0 shadow-none transition-all duration-200 hover:-translate-y-0.5 ${
                    isOpen
                      ? "   "
                      : "   "
                  }`}
                >
                  {isOpen ? "▲ বন্ধ" : "▼ অধ্যায় দেখুন"}
                </button>
              </div>

              {isOpen && (
                <div className="space-y-1 p-2 border-0 shadow-none bg-transparent">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gradient- ] p-3  border-0 shadow-none bg-transparent">
                    <div>
                      <span className="block text-xs font-semibold  sm:text-sm">🎯 "{sub.title}" — সব অধ্যায় মিলিয়ে র‍্যান্ডম পরীক্ষা</span>
                      <span className="mt-0.5 block text-[11px] font-normal ">এই বিষয়ের সব অধ্যায় থেকে {questionCount}টি র‍্যান্ডম MCQ আসবে</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSubjectExam({ id: `sub_all_${sub.id}`, subjectId: sub.id, subjectTitle: sub.title, category: selectedCategory, isSubjectOnly: true, title: `${sub.title} (সকল অধ্যায় র‍্যান্ডম)`, timePerQ: 30 })}
                      className="cursor-pointer rounded-full  px-4 py-1.5 text-xs font-semibold  border-0 shadow-none transition-all duration-200 hover:-translate-y-0.5  "
                    >
                      ▶ পূর্ণ বিষয় পরীক্ষা দিন
                    </button>
                  </div>

                  {subjectChapters.length === 0 ? (
                    <p className="py-2 text-center text-xs font-medium ">এই বিষয়ে এখনো কোনো অধ্যায় যুক্ত করা হয়নি।</p>
                  ) : (() => {
                    const chapsPerPage = 3;
                    const totalChapPages = Math.max(1, Math.ceil(subjectChapters.length / chapsPerPage));
                    const safeChapPage = Math.min(chapPage, totalChapPages);
                    const startChapIdx = (safeChapPage - 1) * chapsPerPage;
                    const paginatedChaps = subjectChapters.slice(startChapIdx, startChapIdx + chapsPerPage);

                    return (
                      <div className="space-y-1 border-0 shadow-none bg-transparent">
                        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2 lg:grid-cols-3 border-0 shadow-none bg-transparent">
                          {paginatedChaps.map((chap, idxInPage) => {
                            const realIdx = startChapIdx + idxInPage;
                            const chapQuestions = subjectQuestions.filter((q) => q.quizId === chap.id || (chap.chapter && q.chapter === chap.chapter));
                            const chapTitle = chap.chapter || chap.title || `অধ্যায় ${realIdx + 1}`;
                            return (
                              <div key={chap.id} className="flex flex-col justify-between gap-1.5 p-2.5 border-0 shadow-none transition-all duration-200 hover: bg-transparent">
                                <div>
                                  <span className="text-[10px] font-medium ">{chapQuestions.length}টি প্রশ্ন</span>
                                  <h4 className="mt-0.5 line-clamp-1 text-xs font-semibold ">{chapTitle}</h4>
                                </div>
                                <button
                                  type="button"
                                  disabled={chapQuestions.length === 0}
                                  onClick={() => onSelectSubjectExam({ id: `chap_${chap.id}`, subjectId: sub.id, subjectTitle: sub.title, quizId: chap.id, chapterTitle: chapTitle, category: selectedCategory, isChapterOnly: true, title: `${sub.title} — ${chapTitle}`, timePerQ: chap.timeLimit || 30 })}
                                  className="w-full cursor-pointer rounded-full  px-3 py-1.5 text-[11px] font-semibold  border-0 shadow-none transition-all duration-200   disabled:cursor-not-allowed disabled: disabled:"
                                >
                                  {chapQuestions.length > 0 ? "▶ পরীক্ষা দিন" : "প্রশ্ন নেই"}
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {totalChapPages > 1 && (
                          <div className="flex flex-wrap items-center justify-between gap-1 px-2 py-1 text-xs border-0 shadow-none bg-transparent">
                            <span className="text-[11px] font-medium ">অধ্যায় {safeChapPage} / {totalChapPages} (মোট {subjectChapters.length}টি)</span>
                            <div className="flex items-center gap-1 border-0 shadow-none bg-transparent">
                              <button type="button" disabled={safeChapPage === 1} onClick={() => setChapPage((p) => Math.max(1, p - 1))} className="cursor-pointer rounded-full  px-2.5 py-0.5 text-[11px] font-semibold  border-0 transition   disabled:opacity-40">◀</button>
                              {Array.from({ length: totalChapPages }, (_, idx) => idx + 1).map((pg) => (
                                <button key={pg} type="button" onClick={() => setChapPage(pg)} className={`h-6 w-6 cursor-pointer rounded-full text-[11px] font-semibold border-0 transition ${safeChapPage === pg ? " " : "   "}`}>{pg}</button>
                              ))}
                              <button type="button" disabled={safeChapPage === totalChapPages} onClick={() => setChapPage((p) => Math.min(totalChapPages, p + 1))} className="cursor-pointer rounded-full  px-2.5 py-0.5 text-[11px] font-semibold  border-0 transition   disabled:opacity-40">▶</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isMobileView && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-1 px-2 py-1.5 border-0 shadow-none bg-transparent">
          <span className="text-xs font-medium ">{safePage} / {totalPages} (মোট {approvedSubjects.length}টি বিষয়)</span>
          <div className="flex items-center gap-1 border-0 shadow-none bg-transparent">
            <button type="button" disabled={safePage === 1} onClick={() => setSubPage((p) => Math.max(1, p - 1))} className="cursor-pointer rounded-full  px-3 py-1 text-xs font-semibold  border-0 transition   disabled:opacity-40">◀ পূর্ববর্তী</button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pg) => (
              <button key={pg} type="button" onClick={() => setSubPage(pg)} className={`h-7 w-7 cursor-pointer rounded-full text-xs font-semibold border-0 transition ${safePage === pg ? " " : "   "}`}>{pg}</button>
            ))}
            <button type="button" disabled={safePage === totalPages} onClick={() => setSubPage((p) => Math.min(totalPages, p + 1))} className="cursor-pointer rounded-full  px-3 py-1 text-xs font-semibold  border-0 transition   disabled:opacity-40">পরবর্তী ▶</button>
          </div>
        </div>
      )}
    </div>
  );
}