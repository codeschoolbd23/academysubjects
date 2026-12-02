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
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  };
  const name = String(item.chapter || item.title || "").replace(
    /[০-৯]/g,
    (d) => bnToEn[d] || d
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
      <div className="bg-white border-2 border-dashed border-amber-400 p-6 text-center space-y-1.5">
        <p className="text-sm font-black text-[#000080]">
          {currentMeta.icon} {currentMeta.heading}-এ এখনো কোনো অনুমোদিত বিষয়
          নেই।
        </p>
        <p className="text-xs font-medium text-slate-500">
          অ্যাডমিন প্যানেল থেকে বিষয় অ্যাক্সেস দিলে এখানে বিষয় ও অধ্যায়সমূহ
          দেখাবে।
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4 text-left pt-2">
      <div className="flex items-center justify-between border-b-2 border-[#000080]/15 pb-2.5">
        <h3 className="text-base sm:text-lg font-black text-[#000080] flex items-center gap-2">
          <span className="text-xl">{currentMeta.icon}</span>
          <span>
            {currentMeta.heading} ({jobSubjects.length}টি বিষয়)
          </span>
        </h3>
        <span className="text-[11px] font-extrabold text-slate-500">
          অধ্যায় দেখতে বিষয়ে ক্লিক করুন
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              className={`bg-white border-2 transition-all overflow-hidden ${
                isOpen
                  ? "md:col-span-2 border-[#000080] border-b-4 border-b-red-600 shadow-xl"
                  : "border-[#000080]/20 hover:border-[#000080] border-b-4 border-b-[#000080] shadow-sm"
              }`}
            >
              <div className="w-full h-1.5 flex">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              {/* বিষয় কার্ড হেডার */}
              <div
                onClick={() => setExpandedSubjectId(isOpen ? null : sub.id)}
                className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer hover:bg-blue-50/50 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 bg-gradient-to-br from-[#000080] to-indigo-800 text-yellow-300 border-b-2 border-red-600 font-black text-base flex items-center justify-center shrink-0">
                    {sub.badge || (sub.title || "S").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-base sm:text-lg font-black text-[#000080] truncate">
                      {sub.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-bold text-slate-600">
                      <span className="bg-blue-50 text-[#000080] px-2 py-0.5 border border-blue-200">
                        📑 {subjectChapters.length}টি অধ্যায়
                      </span>
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 border border-emerald-200">
                        ❓ {subjectQuestions.length}টি MCQ
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`px-3.5 py-2 text-xs font-black border-b-2 shrink-0 transition cursor-pointer ${
                    isOpen
                      ? "bg-red-600 text-yellow-300 border-yellow-400"
                      : "bg-[#000080] text-yellow-300 border-red-600"
                  }`}
                >
                  {isOpen ? "▲ বন্ধ করুন" : "▼ অধ্যায় দেখুন"}
                </button>
              </div>

              {/* বিষয়ে ক্লিক করলে ভেতরের অধ্যায়ভিত্তিক পরীক্ষার তালিকা খুলবে */}
              {isOpen && (
                <div className="bg-slate-50 border-t-2 border-blue-100 p-4 sm:p-5 space-y-4">
                  {/* পুরো বিষয়ের কম্বাইন্ড পরীক্ষার বার */}
                  <div className="bg-linear-to-r from-[#000080] to-indigo-900 text-white p-3.5 flex flex-wrap items-center justify-between gap-3 border-b-3 border-yellow-400">
                    <div>
                      <span className="block text-xs sm:text-sm font-black text-yellow-300">
                        🎯 "{sub.title}" — সব অধ্যায় মিলিয়ে র‍্যান্ডম পরীক্ষা
                      </span>
                      <span className="block text-[11px] text-blue-100 mt-0.5">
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
                      className="bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-white text-xs font-black px-4 py-2 border-b-2 border-red-600 cursor-pointer transition"
                    >
                      ▶ পূর্ণ বিষয় পরীক্ষা দিন
                    </button>
                  </div>

                  {/* অধ্যায়ভিত্তিক তালিকা */}
                  {subjectChapters.length === 0 ? (
                    <p className="text-xs font-bold text-slate-500 text-center py-4">
                      এই বিষয়ে এখনো আলাদা কোনো অধ্যায় যুক্ত করা হয়নি।
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                            className="bg-white border border-blue-200 hover:border-[#000080] p-3.5 flex flex-col justify-between gap-3 shadow-2xs transition"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="bg-blue-100 text-[#000080] text-[10px] font-black px-2 py-0.5">
                                  অধ্যায় #{cIdx + 1}
                                </span>
                                <span className="text-[11px] font-extrabold text-emerald-700">
                                  {chapQuestions.length}টি প্রশ্ন
                                </span>
                              </div>
                              <h5 className="text-xs sm:text-sm font-black text-[#000080] leading-snug">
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
                              className="w-full py-2 px-3 bg-[#000080] hover:bg-red-600 disabled:bg-slate-200 text-yellow-300 hover:text-white disabled:text-slate-400 text-xs font-black border-b-2 border-yellow-400 disabled:border-slate-300 cursor-pointer transition"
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
