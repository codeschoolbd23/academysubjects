import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";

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
  const cls = Array.isArray(sub?.targetClasses)
    ? sub.targetClasses.join(" ")
    : String(sub?.targetClass || "");
  const txt = `${cls} ${sub?.title || ""}`.toLowerCase();
  return (
    txt.includes("gk") ||
    txt.includes("সাধারণ জ্ঞান") ||
    txt.includes("সাম্প্রতিক")
  );
};

function extractOrderNumber(item) {
  if (typeof item.order === "number") return item.order;
  const bnToEn = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  const name = String(item.chapter || item.title || "").replace(
    /[০-৯]/g,
    (d) => bnToEn[d] || d,
  );
  const m = name.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 999999;
}

export default function JobCategorySubjects({
  selectedCategory,
  questionCount,
  onSelectSubjectExam,
  allowedSubjects = [],
  isAdmin = false,
}) {
  const [adminSubjects, setAdminSubjects] = useState([]);
  const [allQuizBanks, setAllQuizBanks] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [expandedSubjectId, setExpandedSubjectId] = useState(null);
  const [subPage, setSubPage] = useState(1);
  const [chapPage, setChapPage] = useState(1);

  useEffect(() => {
    setSubPage(1);
    setExpandedSubjectId(null);
  }, [selectedCategory]);

  useEffect(() => {
    const unsubSub = onSnapshot(
      collection(db, "subjects"),
      (snap) =>
        setAdminSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setAdminSubjects([]),
    );

    const unsubBanks = onSnapshot(
      collection(db, "quizBanks"),
      (snap) =>
        setAllQuizBanks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setAllQuizBanks([]),
    );

    const unsubQ = onSnapshot(
      collection(db, "quizzes"),
      (snap) =>
        setAllQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setAllQuestions([]),
    );

    return () => {
      unsubSub();
      unsubBanks();
      unsubQ();
    };
  }, []);

  const currentMeta = CATEGORY_META[selectedCategory] || {
    heading: "সকল জব বিষয় ও অধ্যায়সমূহ",
    icon: "📚",
    keywords: [],
  };

  const categorySubjects = adminSubjects.filter((sub) => {
    const classList = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || ""];
    const joinedTarget = classList.join(" ").toLowerCase();
    const isJob =
      joinedTarget.includes("job") ||
      joinedTarget.includes("চাকরি") ||
      joinedTarget.includes("bcs") ||
      joinedTarget.includes("bank") ||
      joinedTarget.includes("primary") ||
      joinedTarget.includes("ntrca");
    if (!isJob) return false;
    if (selectedCategory === "all") return true;

    const meta = CATEGORY_META[selectedCategory];
    return meta ? meta.keywords.some((kw) => joinedTarget.includes(kw)) : true;
  });

  const approvedSubjects = categorySubjects.filter(
    (s) => isAdmin || allowedSubjects.includes(s.id) || isBonusGkSub(s),
  );

  const itemsPerPage = 3;
  const totalPages = Math.max(
    1,
    Math.ceil(approvedSubjects.length / itemsPerPage),
  );
  const safePage = Math.min(subPage, totalPages);
  const paginatedSubjects = approvedSubjects.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  if (approvedSubjects.length === 0) {
    return (
      <div className="space-y-1.5 border-2 border-dashed border-amber-400 bg-white p-6 text-center">
        <p className="text-sm font-black text-[#000080]">
          {currentMeta.icon} {currentMeta.heading}-এ এখনো কোনো অনুমোদিত বিষয় নেই।
        </p>
        <p className="text-xs font-medium text-slate-500">
          অ্যাডমিন প্যানেল থেকে বিষয় অ্যাক্সেস দিলে এখানে বিষয় ও অধ্যায়সমূহ দেখাবে।
        </p>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col justify-between space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#000080]/15 pb-2.5">
        <div className="flex items-center gap-2 text-sm font-black text-[#000080] sm:text-lg">
          <span className="text-lg sm:text-xl">{currentMeta.icon}</span>
          <span>
            {currentMeta.heading} ({approvedSubjects.length}টি বিষয়)
          </span>
        </div>
        <span className="text-[11px] font-extrabold text-slate-500">
          📚 বিষয় / অধ্যায় ভিত্তিক পরীক্ষা
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {paginatedSubjects.map((sub) => {
          const isOpen = expandedSubjectId === sub.id;

          const subjectChapters = allQuizBanks
            .filter((qb) => qb.subjectId === sub.id)
            .sort((a, b) => extractOrderNumber(a) - extractOrderNumber(b));

          const chapIds = new Set(subjectChapters.map((c) => c.id));
          const subjectQuestions = allQuestions.filter(
            (q) => q.subjectId === sub.id || chapIds.has(q.quizId),
          );

          return (
            <div
              key={sub.id}
              className={`overflow-hidden border-2 bg-white transition-all ${
                isOpen
                  ? "border-b-4 border-[#000080] border-b-red-600 shadow-xl"
                  : "border-b-4 border-[#000080]/20 border-b-[#000080] shadow-sm hover:border-[#000080]"
              }`}
            >
              <div className="flex h-1 w-full">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              <div
                onClick={() => {
                  setChapPage(1);
                  setExpandedSubjectId(isOpen ? null : sub.id);
                }}
                className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition hover:bg-blue-50/50 sm:px-4 sm:py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border-b-2 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-800 text-xs font-black text-yellow-300 sm:h-9 sm:w-9 sm:text-sm">
                    {sub.badge || (sub.title || "S").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-black text-[#000080] sm:text-sm">
                      {sub.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-600 sm:text-[11px]">
                      <span className="border border-blue-200 bg-blue-50 px-2 py-0.5 text-[#000080]">
                        📑 {subjectChapters.length}টি অধ্যায়
                      </span>
                      <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800">
                        ❓ {subjectQuestions.length}টি MCQ
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`shrink-0 rounded-lg border-b-2 px-2.5 py-1 text-[10px] font-black transition sm:px-3 sm:py-1.5 sm:text-[11px] ${
                    isOpen
                      ? "border-yellow-400 bg-red-600 text-yellow-300"
                      : "border-red-600 bg-[#000080] text-yellow-300"
                  }`}
                >
                  {isOpen ? "▲ বন্ধ" : "▼ অধ্যায় দেখুন"}
                </button>
              </div>
              {isOpen && (
                <div className="space-y-4 border-t-2 border-blue-100 bg-slate-50 p-3.5 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-3 border-yellow-400 bg-linear-to-r from-[#000080] to-indigo-900 p-3.5 text-white">
                    <div>
                      <span className="block text-xs font-black text-yellow-300 sm:text-sm">
                        🎯 "{sub.title}" — সব অধ্যায় মিলিয়ে র‍্যান্ডম পরীক্ষা
                      </span>
                      <span className="mt-0.5 block text-[11px] text-blue-100">
                        এই বিষয়ের সব অধ্যায় থেকে {questionCount}টি র‍্যান্ডম MCQ
                        আসবে
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectSubjectExam({
                          id: `sub_all_${sub.id}`,
                          subjectId: sub.id,
                          subjectTitle: sub.title,
                          category: selectedCategory,
                          isSubjectOnly: true,
                          title: `${sub.title} (সকল অধ্যায় র‍্যান্ডম)`,
                          timePerQ: 30,
                        })
                      }
                      className="rounded-lg border-b-2 border-red-600 bg-yellow-400 px-3.5 py-2 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
                    >
                      ▶ পূর্ণ বিষয় পরীক্ষা দিন
                    </button>
                  </div>

                  {subjectChapters.length === 0 ? (
                    <p className="py-4 text-center text-xs font-bold text-slate-500">
                      এই বিষয়ে এখনো আলাদা কোনো অধ্যায় যুক্ত করা হয়নি।
                    </p>
                  ) : (
                    (() => {
                      const chapsPerPage = 3;
                      const totalChapPages = Math.max(
                        1,
                        Math.ceil(subjectChapters.length / chapsPerPage),
                      );
                      const safeChapPage = Math.min(chapPage, totalChapPages);
                      const startChapIdx = (safeChapPage - 1) * chapsPerPage;
                      const paginatedChaps = subjectChapters.slice(
                        startChapIdx,
                        startChapIdx + chapsPerPage,
                      );

                      return (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            {paginatedChaps.map((chap, idxInPage) => {
                              const realIdx = startChapIdx + idxInPage;
                              const chapQuestions = subjectQuestions.filter(
                                (q) =>
                                  q.quizId === chap.id ||
                                  (chap.chapter && q.chapter === chap.chapter),
                              );
                              const chapTitle =
                                chap.chapter ||
                                chap.title ||
                                `অধ্যায় ${realIdx + 1}`;

                              return (
                                <div
                                  key={chap.id}
                                  className="flex flex-col justify-between gap-2 rounded-lg border border-blue-200 bg-white p-2.5 shadow-2xs transition hover:border-[#000080]"
                                >
                                  <div>
                                    <div className="mb-1 flex items-center justify-between gap-1.5">
                                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-[#000080]">
                                        অধ্যায় #{realIdx + 1}
                                      </span>
                                      <span className="text-[10px] font-extrabold text-emerald-700">
                                        {chapQuestions.length}টি প্রশ্ন
                                      </span>
                                    </div>
                                    <div className="line-clamp-2 text-xs leading-snug font-black text-[#000080]">
                                      {chapTitle}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={chapQuestions.length === 0}
                                    onClick={() =>
                                      onSelectSubjectExam({
                                        id: `chap_${chap.id}`,
                                        subjectId: sub.id,
                                        subjectTitle: sub.title,
                                        quizId: chap.id,
                                        chapterTitle: chapTitle,
                                        category: selectedCategory,
                                        isChapterOnly: true,
                                        title: `${sub.title} — ${chapTitle}`,
                                        timePerQ: chap.timeLimit || 30,
                                      })
                                    }
                                    className="w-full cursor-pointer rounded-md border-b-2 border-yellow-400 bg-[#000080] px-2.5 py-1.5 text-[11px] font-black text-yellow-300 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400"
                                  >
                                    {chapQuestions.length > 0
                                      ? "▶ পরীক্ষা দিন"
                                      : "প্রশ্ন নেই"}
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          {totalChapPages > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5">
                              <span className="text-[11px] font-black text-[#000080]">
                                অধ্যায় পেজ {safeChapPage} / {totalChapPages} (মোট{" "}
                                {subjectChapters.length}টি)
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={safeChapPage === 1}
                                  onClick={() =>
                                    setChapPage((p) => Math.max(1, p - 1))
                                  }
                                  className="cursor-pointer rounded bg-slate-100 px-2 py-0.5 text-[11px] font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                                >
                                  ◀
                                </button>
                                {Array.from(
                                  { length: totalChapPages },
                                  (_, idx) => idx + 1,
                                ).map((pg) => (
                                  <button
                                    key={pg}
                                    type="button"
                                    onClick={() => setChapPage(pg)}
                                    className={
                                      "h-6 w-6 cursor-pointer rounded text-[11px] font-black transition " +
                                      (safeChapPage === pg
                                        ? "bg-red-600 text-yellow-300"
                                        : "bg-blue-50 text-[#000080] hover:bg-blue-100")
                                    }
                                  >
                                    {pg}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  disabled={safeChapPage === totalChapPages}
                                  onClick={() =>
                                    setChapPage((p) =>
                                      Math.min(totalChapPages, p + 1),
                                    )
                                  }
                                  className="cursor-pointer rounded bg-slate-100 px-2 py-0.5 text-[11px] font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                                >
                                  ▶
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-[#000080]/20 bg-white px-3.5 py-2.5 shadow-2xs">
          <span className="text-xs font-black text-[#000080]">
            পেজ {safePage} / {totalPages} (মোট {approvedSubjects.length}টি বিষয়)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setSubPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-[#000080]/30 bg-slate-100 px-3 py-1 text-xs font-black text-[#000080] transition hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
            >
              ◀ পূর্ববর্তী
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
              (pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setSubPage(pg)}
                  className={
                    "h-7 w-7 cursor-pointer rounded-lg text-xs font-black transition " +
                    (safePage === pg
                      ? "bg-red-600 text-yellow-300 shadow-xs"
                      : "bg-blue-50 text-[#000080] hover:bg-blue-100")
                  }
                >
                  {pg}
                </button>
              ),
            )}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setSubPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-[#000080]/30 bg-slate-100 px-3 py-1 text-xs font-black text-[#000080] transition hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
            >
              পরবর্তী ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
