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

export default function JobCategorySubjects({
  selectedCategory,
  questionCount = 20,
  onSelectSubjectExam,
}) {
  const [adminSubjects, setAdminSubjects] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);

  useEffect(() => {
    const unsubSub = onSnapshot(collection(db, "subjects"), (snap) => {
      setAdminSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubQ = onSnapshot(collection(db, "quizzes"), (snap) => {
      setAllQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubSub();
      unsubQ();
    };
  }, []);

  const jobSubjects = adminSubjects.filter((sub) => {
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


  const activeMeta = CATEGORY_META[selectedCategory] || {
    heading: "সকল চাকরির বিষয়সমূহ (Admin Added)",
    icon: "💼",
  };

  return (
    <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-red-600 p-4 sm:p-6 shadow-md space-y-4 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-blue-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 bg-[#000080] text-yellow-300 border-b-2 border-red-600 flex items-center justify-center text-base font-black shrink-0">
            {activeMeta.icon}
          </span>
          <div>
            <h3 className="text-base sm:text-xl font-black text-[#000080]">
              {activeMeta.heading}
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              যেকোনো বিষয়ে ক্লিক করলে শুধু ওই বিষয়ের {questionCount}টি প্রশ্ন
              নিয়ে পরীক্ষা হবে
            </p>
          </div>
        </div>

        <span className="bg-red-600 text-yellow-300 text-xs font-black px-3 py-1 border-b-2 border-yellow-400 self-start sm:self-center shrink-0">
          মোট {jobSubjects.length}টি বিষয়
        </span>
      </div>

      {jobSubjects.length === 0 ? (
        <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-8 text-center text-xs sm:text-sm font-bold text-slate-500">
          এই ক্যাটাগরিতে অ্যাডমিন প্যানেল থেকে এখনো কোনো বিষয় যুক্ত করা হয়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {jobSubjects.map((sub, idx) => {
            const subQs = allQuestions.filter((q) => q.subjectId === sub.id);
            return (
              <div
                key={sub.id}
                onClick={() =>
                  onSelectSubjectExam({
                    id: sub.id,
                    subjectId: sub.id,
                    isSubjectOnly: true,
                    category: selectedCategory,
                    badge: sub.badge || "SUBJECT",
                    title: sub.title,
                    subtitle: sub.subtitle || "বিষয়ভিত্তিক মডেল টেস্ট",
                    totalMcq: subQs.length,
                    timePerQ: 30,
                  })
                }
                className="group relative bg-white hover:bg-gradient-to-br hover:from-[#000080] hover:via-blue-950 hover:to-indigo-950 border-2 border-blue-200 hover:border-red-600 border-b-4 border-b-[#000080] hover:border-b-yellow-400 shadow-sm hover:shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
              >
                <div className="w-full h-1.5 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-[#000080] group-hover:bg-yellow-400 text-yellow-300 group-hover:text-[#000080] text-xs font-black px-2.5 py-1 border-b-2 border-red-600 transition-colors">
                      #{idx + 1} • {sub.badge || "SUB"}
                    </span>

                    <span className="bg-emerald-50 group-hover:bg-white/15 text-emerald-800 group-hover:text-amber-300 border border-emerald-200 group-hover:border-white/20 text-[11px] font-extrabold px-2.5 py-0.5 transition-colors">
                      {sub.targetClass}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base sm:text-lg font-black text-[#000080] group-hover:text-white transition-colors leading-snug">
                      {sub.title}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 group-hover:text-blue-200 mt-1 transition-colors">
                      {sub.subtitle || "বিষয়ভিত্তিক র‍্যান্ডম MCQ পরীক্ষা"}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 group-hover:bg-red-600 border-t border-slate-200 group-hover:border-yellow-400 px-4 py-2.5 flex items-center justify-between transition-colors">
                  <span className="text-xs font-extrabold text-[#000080] group-hover:text-yellow-300">
                    ❓ {subQs.length}টি MCQ • বিষয়ভিত্তিক পরীক্ষা
                  </span>
                  <span className="w-6 h-6 bg-[#000080] group-hover:bg-yellow-400 text-yellow-300 group-hover:text-[#000080] flex items-center justify-center transition-transform group-hover:scale-110">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-3 h-3"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
