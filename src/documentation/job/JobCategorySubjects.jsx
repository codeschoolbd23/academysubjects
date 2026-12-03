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
  return m ? parseInt(m, 10) : 999999;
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

  useEffect(() => {
    const unsubSub = onSnapshot(collection(db, "subjects"), (snap) => {
      setAdminSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubBanks = onSnapshot(collection(db, "quizBanks"), (snap) => {
      setAllQuizBanks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubQ = onSnapshot(collection(db, "quizzes"), (snap) => {
      setAllQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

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

  // অ্যাডমিনের দেওয়া allowedSubjects ও জব ক্যাটাগরি অনুযায়ী বিষয় ফিল্টার
  const jobSubjects = adminSubjects.filter((sub) => {
    if (!isAdmin) {
      const userAllowed = Array.isArray(allowedSubjects) ? allowedSubjects : [];
      if (userAllowed.length === 0 || !userAllowed.includes(sub.id)) {
        return false;
      }
    }

    const classList = Array.isArray(sub.targetClasses)
      ? sub.targetClasses
      : [sub.targetClass || ""];
    const joinedTarget = classList.join(" ").toLowerCase();

    const isJob =
      joinedTarget.includes("job") ||
      joinedTarget.includes("চাকরি") ||
      joinedTarget.includes("bcs");
    if (!isJob) return false;

    if (selectedCategory === "all") return true;

    const isUniversalJob = classList.some(
      (c) => c.trim() === "Job / চাকরির প্রস্তুতি",
    );
    if (isUniversalJob) return true;

    const meta = CATEGORY_META[selectedCategory];
    return meta ? meta.keywords.some((kw) => joinedTarget.includes(kw)) : true;
  });

  if (jobSubjects.length === 0) {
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
    <div className="space-y-4 pt-2 text-left">
      <div className="flex items-center justify-between border-b-2 border-[#000080]/15 pb-2.5">
        <h3 className="flex items-center gap-2 text-base font-black text-[#000080] sm:text-lg">
          <span className="text-xl">{currentMeta.icon}</span>
          <span>
            {currentMeta.heading} ({jobSubjects.length}টি বিষয়)
          </span>
        </h3>
        <span className="text-[11px] font-extrabold text-slate-500">
          অধ্যায় দেখতে বিষয়ে ক্লিক করুন
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {jobSubjects.map((sub) => {
          const isOpen = expandedSubjectId === sub.id;

          // ওই বিষয়ের অধ্যায়সমূহ সিরিয়াল অনুযায়ী সাজানো
          const subjectChapters = allQuizBanks
            .filter((qb) => qb.subjectId === sub.id)
            .sort((a, b) => extractOrderNumber(a) - extractOrderNumber(b));

          // ওই বিষয়ের মোট প্রশ্ন
          const subjectQuestions = allQuestions.filter(
            (q) => q.subjectId === sub.id,
          );

          return (
            <div
              key={sub.id}
              className={`overflow-hidden border-2 bg-white transition-all ${
                isOpen
                  ? "border-b-4 border-[#000080] border-b-red-600 shadow-xl md:col-span-2"
                  : "border-b-4 border-[#000080]/20 border-b-[#000080] shadow-sm hover:border-[#000080]"
              }`}
            >
              <div className="flex h-1.5 w-full">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              {/* বিষয় কার্ড হেডার */}
              <div
                onClick={() => setExpandedSubjectId(isOpen ? null : sub.id)}
                className="flex items-center justify-between gap-3 p-4 transition hover:bg-blue-50/50 sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border-b-2 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-800 text-base font-black text-yellow-300">
                    {sub.badge || (sub.title || "S").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h4 className="truncate text-base font-black text-[#000080] sm:text-lg">
                      {sub.title}
                    </h4>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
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
                  className={`shrink-0 border-b-2 px-3.5 py-2 text-xs font-black transition ${
                    isOpen
                      ? "border-yellow-400 bg-red-600 text-yellow-300"
                      : "border-red-600 bg-[#000080] text-yellow-300"
                  }`}
                >
                  {isOpen ? "▲ বন্ধ করুন" : "▼ অধ্যায় দেখুন"}
                </button>
              </div>

              {/* বিষয়ে ক্লিক করলে ভেতরের অধ্যায়ভিত্তিক পরীক্ষার তালিকা খুলবে */}
              {isOpen && (
                <div className="space-y-4 border-t-2 border-blue-100 bg-slate-50 p-4 sm:p-5">
                  {/* পুরো বিষয়ের কম্বাইন্ড পরীক্ষার বার */}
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
                      className="border-b-2 border-red-600 bg-yellow-400 px-4 py-2 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
                    >
                      ▶ পূর্ণ বিষয় পরীক্ষা দিন
                    </button>
                  </div>

                  {/* অধ্যায়ভিত্তিক তালিকা */}
                  {subjectChapters.length === 0 ? (
                    <p className="py-4 text-center text-xs font-bold text-slate-500">
                      এই বিষয়ে এখনো আলাদা কোনো অধ্যায় যুক্ত করা হয়নি।
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {subjectChapters.map((chap, cIdx) => {
                        const chapQuestions = subjectQuestions.filter(
                          (q) =>
                            q.quizId === chap.id ||
                            (chap.chapter && q.chapter === chap.chapter),
                        );
                        const chapTitle =
                          chap.chapter || chap.title || `অধ্যায় ${cIdx + 1}`;

                        return (
                          <div
                            key={chap.id}
                            className="flex flex-col justify-between gap-3 border border-blue-200 bg-white p-3.5 shadow-2xs transition hover:border-[#000080]"
                          >
                            <div>
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <span className="bg-blue-100 px-2 py-0.5 text-[10px] font-black text-[#000080]">
                                  অধ্যায় #{cIdx + 1}
                                </span>
                                <span className="text-[11px] font-extrabold text-emerald-700">
                                  {chapQuestions.length}টি প্রশ্ন
                                </span>
                              </div>
                              <h5 className="text-xs leading-snug font-black text-[#000080] sm:text-sm">
                                {chapTitle}
                              </h5>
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
                              className="w-full border-b-2 border-yellow-400 bg-[#000080] px-3 py-2 text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400"
                            >
                              {chapQuestions.length > 0
                                ? "▶ অধ্যায়ের পরীক্ষা শুরু করুন"
                                : "প্রশ্ন যুক্ত হয়নি"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
