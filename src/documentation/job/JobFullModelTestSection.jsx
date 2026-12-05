import { useState } from "react";

// বিসিএস ২০০ নম্বরের আসল মানবণ্টন (মোট = ২০০)
export const BCS_200_QUOTA = [
  { subject: "বাংলা", base200: 35, keywords: ["বাংলা", "bangla"] },
  { subject: "English", base200: 35, keywords: ["english", "ইংরেজি"] },
  {
    subject: "বাংলাদেশ বিষয়াবলি",
    base200: 30,
    keywords: ["বাংলাদেশ", "bd", "মুক্তিযুদ্ধ", "সংবিধান"],
  },
  {
    subject: "আন্তর্জাতিক বিষয়াবলি",
    base200: 200,
    keywords: ["আন্তর্জাতিক", "intl"],
  },
  {
    subject: "গাণিতিক যুক্তি",
    base200: 15,
    keywords: ["গাণিতিক", "গণিত", "math"],
  },
  {
    subject: "মানসিক দক্ষতা",
    base200: 15,
    keywords: ["মানসিক", "mental", "reasoning"],
  },
  {
    subject: "সাধারণ বিজ্ঞান",
    base200: 15,
    keywords: ["বিজ্ঞান", "biggan", "science"],
  },
  {
    subject: "ICT (তথ্যপ্রযুক্তি)",
    base200: 15,
    keywords: ["ict", "কম্পিউটার", "তথ্যপ্রযুক্তি", "computer"],
  },
  {
    subject: "ভূগোল ও পরিবেশ",
    base200: 10,
    keywords: ["ভূগোল", "পরিবেশ", "geo"],
  },
  {
    subject: "নৈতিকতা ও সুশাসন (Civics)",
    base200: 10,
    keywords: ["civics", "নৈতিকতা", "মূল্যবোধ", "সুশাসন", "পৌরনীতি"],
  },
];

const FULL_MODEL_PATTERNS = [
  {
    id: "bcs",
    badge: "BCS RATIO & FIXED",
    title: "বিসিএস (BCS) পূর্ণাঙ্গ মডেল টেস্ট",
    subtitle:
      "বাংলা, English, বিজ্ঞান, ICT, Civics সহ ১০টি বিষয়ের আসল অনুপাতে পরীক্ষা",
    negativeMark: 0.5,
    distribution: BCS_200_QUOTA,
  },
  {
    id: "ntrca",
    badge: "NTRCA FULL MODEL TEST",
    title: "NTRCA শিক্ষক নিবন্ধন পূর্ণাঙ্গ মডেল টেস্ট",
    subtitle: "বাংলা, English, গণিত ও সাধারণ জ্ঞান—সমান অনুপাতে সমন্বিত পরীক্ষা",
    negativeMark: 0.25,
    distribution: [
      { subject: "বাংলা", base200: 50, keywords: ["বাংলা", "bangla"] },
      { subject: "English", base200: 50, keywords: ["english", "ইংরেজি"] },
      { subject: "গণিত", base200: 50, keywords: ["গণিত", "math"] },
      {
        subject: "সাধারণ জ্ঞান ও বিজ্ঞান",
        base200: 50,
        keywords: ["সাধারণ জ্ঞান", "gk", "বিজ্ঞান", "biggan"],
      },
    ],
  },
  {
    id: "primary",
    badge: "PRIMARY FULL MODEL TEST",
    title: "প্রাইমারি সহকারী শিক্ষক পূর্ণাঙ্গ মডেল টেস্ট",
    subtitle: "বাংলা, English, গণিত ও সাধারণ জ্ঞান—সমান অনুপাতে সমন্বিত পরীক্ষা",
    negativeMark: 0.25,
    distribution: [
      { subject: "বাংলা", base200: 50, keywords: ["বাংলা", "bangla"] },
      { subject: "English", base200: 50, keywords: ["english", "ইংরেজি"] },
      { subject: "গণিত", base200: 50, keywords: ["গণিত", "math"] },
      {
        subject: "সাধারণ জ্ঞান ও বিজ্ঞান",
        base200: 50,
        keywords: ["সাধারণ জ্ঞান", "gk", "বিজ্ঞান", "biggan"],
      },
    ],
  },
  {
    id: "bank",
    badge: "BANK FULL MODEL TEST",
    title: "সমন্বিত ব্যাংক নিয়োগ পূর্ণাঙ্গ মডেল টেস্ট",
    subtitle: "English, Math, General Banking, ICT ও বাংলা সমন্বিত পরীক্ষা",
    negativeMark: 0.25,
    distribution: [
      {
        subject: "Bank English",
        base200: 50,
        keywords: ["english", "ইংরেজি", "bank"],
      },
      { subject: "Analytical Math", base200: 50, keywords: ["math", "গণিত"] },
      {
        subject: "General Banking",
        base200: 40,
        keywords: ["banking", "সাধারণ জ্ঞান", "gk"],
      },
      {
        subject: "ICT (কম্পিউটার)",
        base200: 30,
        keywords: ["ict", "computer", "কম্পিউটার"],
      },
      { subject: "বাংলা", base200: 30, keywords: ["বাংলা", "bangla"] },
    ],
  },
];
function getDynamicDistribution(pattern, questionsPool) {
  const uniqueSubsMap = new Map();
  (questionsPool || []).forEach((q) => {
    const subKey = q.subjectId || q.subjectTitle;
    const subName = String(q.subjectTitle || "").trim();
    if (subKey && subName && !uniqueSubsMap.has(subKey)) {
      uniqueSubsMap.set(subKey, {
        subjectId: q.subjectId || "",
        subject: subName,
        base200: 200,
        keywords: [subName.toLowerCase()],
      });
    }
  });
  return Array.from(uniqueSubsMap.values());
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// যেকোনো নম্বরের জন্য ২০০-এর রেশিও অনুযায়ী প্রতিটি বিষয়ের সঠিক কোটা নির্ণয়
export function calculateRatioCounts(distribution, totalMarks) {
  const raw = distribution.map((item) => {
    const exact = (item.base200 / 200) * totalMarks;
    return {
      ...item,
      floorCount: Math.floor(exact),
      remainder: exact - Math.floor(exact),
    };
  });

  const currentSum = raw.reduce((acc, r) => acc + r.floorCount, 0);
  const diff = totalMarks - currentSum;

  const sortedByRem = [...raw].sort((a, b) => b.remainder - a.remainder);
  const bonusSet = new Set(sortedByRem.slice(0, diff).map((x) => x.subject));

  return raw.map((item) => ({
    ...item,
    targetCount: item.floorCount + (bonusSet.has(item.subject) ? 1 : 0),
  }));
}

// একটি বিষয়ের সবগুলো টপিক/অধ্যায় থেকে ঘুরে ঘুরে (Round-Robin) নির্দিষ্ট সংখ্যক প্রশ্ন বাছাই
export function pickBalancedFromTopics(matchingQuestions, exactCount) {
  if (matchingQuestions.length === 0 || exactCount <= 0) return [];

  const topicMap = {};
  matchingQuestions.forEach((q) => {
    const tKey = String(q.quizId || q.chapter || q.topic || "default_topic")
      .trim()
      .toLowerCase();
    if (!topicMap[tKey]) topicMap[tKey] = [];
    topicMap[tKey].push(q);
  });

  const buckets = shuffleList(Object.values(topicMap)).map((b) =>
    shuffleList(b),
  );
  const picked = [];
  let round = 0;

  while (picked.length < exactCount) {
    let added = false;
    for (let i = 0; i < buckets.length; i++) {
      if (picked.length >= exactCount) break;
      if (round < buckets[i].length) {
        picked.push(buckets[i][round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }

  return picked;
}

export default function JobFullModelTestSection({
  allQuestions = [],
  selectedCategory = "all",
  onStartFullModelTest,
}) {
  const [selectedMarks, setSelectedMarks] = useState(100);
  // ১০০ নম্বরের জন্য ৫০ মিনিট, ২০০ নম্বরের জন্য ১০০ মিনিট
  const durationMinutes = selectedMarks === 200 ? 100 : 50;

  // ড্রপডাউন থেকে সিলেক্ট করা নির্দিষ্ট ক্যাটাগরি ফিল্টার
  const visiblePatterns =
    selectedCategory && selectedCategory !== "all"
      ? FULL_MODEL_PATTERNS.filter(
          (p) => p.id === selectedCategory.toLowerCase(),
        )
      : FULL_MODEL_PATTERNS;

  const activePattern = visiblePatterns[0] || FULL_MODEL_PATTERNS[0];

  const handleLaunchFullTest = (patternObj) => {
    const ratioList = calculateRatioCounts(
      getDynamicDistribution(patternObj, allQuestions),
      selectedMarks,
    );
    let selectedPool = [];
    const usedIds = new Set();

    ratioList.forEach((slot) => {
      const matchingQs = allQuestions.filter((q) => {
        if (usedIds.has(q.id)) return false;
        if (slot.subjectId && q.subjectId === slot.subjectId) return true;
        const meta =
          `${q.subjectTitle || ""} ${q.chapter || ""} ${q.topic || ""} ${q.category || ""}`.toLowerCase();
        return slot.keywords.some((kw) => meta.includes(kw.toLowerCase()));
      });

      const balanced = pickBalancedFromTopics(matchingQs, slot.targetCount);
      balanced.forEach((p) => {
        usedIds.add(p.id);
        selectedPool.push({
          ...p,
          assignedSubjectLabel: slot.subject,
        });
      });
    });

    if (selectedPool.length === 0) {
      alert(
        "এই মডেল টেস্টের জন্য ডাটাবেসে এখনো পর্যাপ্ত বিষয়ভিত্তিক প্রশ্ন যুক্ত করা হয়নি।",
      );
      return;
    }

    const finalQuestions = shuffleList(selectedPool).map((q) => {
      if (!Array.isArray(q.options)) return q;
      const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const correctText = q.options[origIdx];
      const shuffledOpts = shuffleList(q.options);
      const newIdx = shuffledOpts.indexOf(correctText);
      return {
        ...q,
        options: shuffledOpts,
        answer: newIdx,
        correctAnswer: newIdx,
      };
    });

    onStartFullModelTest({
      id: `${patternObj.id}_full_${selectedMarks}`,
      category: patternObj.id,
      badge: `${patternObj.id.toUpperCase()} ${selectedMarks} MARKS`,
      title: `${patternObj.title} (${selectedMarks} নম্বর • ${durationMinutes} মিনিট)`,
      subtitle: patternObj.subtitle,
      totalMarks: selectedMarks,
      questionCount: finalQuestions.length,
      durationMinutes,
      negativeMark: patternObj.negativeMark ?? 0.5,
      totalTimeSeconds: durationMinutes * 60,
      questions: finalQuestions,
    });
  };

  return (
    <div className="space-y-5 border-2 border-t-4 border-b-4 border-[#000080]/25 border-t-[#000080] border-b-red-600 bg-white p-4 text-left shadow-md sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-blue-100 pb-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center border-b-3 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-900 text-xl font-black text-yellow-300 shadow-sm">
            🏆
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-red-600 px-2 py-0.5 text-[10px] font-black tracking-wider text-yellow-300 uppercase">
                {activePattern.badge}
              </span>
              <span className="text-[11px] font-extrabold text-red-600">
                ভুল উত্তরে নেগেটিভ মার্কিং (-{activePattern.negativeMark})
              </span>
            </div>
            <h2 className="mt-0.5 text-lg font-black text-[#000080] sm:text-xl">
              পূর্ণাঙ্গ মডেল টেস্ট (১০০ নম্বর: ৫০ মিনিট | ২০০ নম্বর: ১০০ মিনিট)
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {activePattern.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start border-2 border-[#000080]/20 bg-slate-100 p-1.5 md:self-center">
          <button
            type="button"
            onClick={() => setSelectedMarks(100)}
            className={`border-b-2 px-3.5 py-2 text-xs font-black transition-all sm:px-4 sm:text-sm ${
              selectedMarks === 100
                ? "border-red-600 bg-[#000080] text-yellow-300 shadow-sm"
                : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
            }`}
          >
            ১০০ নম্বর • ৫০ মিনিট
          </button>

          <button
            type="button"
            onClick={() => setSelectedMarks(200)}
            className={`border-b-2 px-3.5 py-2 text-xs font-black transition-all sm:px-4 sm:text-sm ${
              selectedMarks === 200
                ? "border-yellow-400 bg-red-600 text-yellow-300 shadow-sm"
                : "border-slate-300 bg-white text-[#000080] hover:bg-blue-50"
            }`}
          >
            ২০০ নম্বর • ১০০ মিনিট
          </button>
        </div>
      </div>

      <div
        className={`grid gap-5 ${
          visiblePatterns.length === 1
            ? "mx-auto max-w-3xl grid-cols-1"
            : "grid-cols-1 md:grid-cols-2"
        }`}
      >
        {visiblePatterns.map((pattern) => {
          const ratioItems = calculateRatioCounts(
            getDynamicDistribution(pattern, allQuestions),
            selectedMarks,
          );
          return (
            <div
              key={pattern.id}
              onClick={() => handleLaunchFullTest(pattern)}
              className="group relative flex flex-col justify-between overflow-hidden border-2 border-b-4 border-blue-200 border-b-[#000080] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-red-600 hover:border-b-yellow-400 hover:bg-gradient-to-br hover:from-[#000080] hover:via-blue-950 hover:to-indigo-950 hover:shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)]"
            >
              <div className="flex h-1.5 w-full">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              <div className="space-y-3.5 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="border-b-2 border-red-600 bg-[#000080] px-2.5 py-1 text-[10px] font-black text-yellow-300 transition-colors group-hover:bg-yellow-400 group-hover:text-[#000080]">
                    {pattern.badge}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-black text-red-700 transition-colors group-hover:bg-red-600 group-hover:text-yellow-300">
                      -{pattern.negativeMark} নেগেটিভ
                    </span>
                    <span className="border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-black text-emerald-800 transition-colors group-hover:border-white/20 group-hover:bg-white/15 group-hover:text-amber-300">
                      ⏱ {durationMinutes} মিনিট
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base leading-snug font-black text-[#000080] transition-colors group-hover:text-white sm:text-lg">
                    {pattern.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 transition-colors group-hover:text-blue-200">
                    {`${getDynamicDistribution(pattern, allQuestions).length}টি যুক্ত বিষয় থেকে সমন্বিত পূর্ণাঙ্গ মডেল পরীক্ষা`}
                  </p>
                </div>

                <div className="space-y-1.5 border border-slate-200 bg-slate-50 p-3 transition-colors group-hover:border-white/15 group-hover:bg-white/10">
                  <span className="block text-[10px] font-black tracking-wider text-orange-600 uppercase group-hover:text-yellow-300">
                    রেশিও মানবণ্টন ({selectedMarks} নম্বর):
                  </span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {ratioItems.map((d) => (
                      <span
                        key={d.subject}
                        className="border border-blue-100 bg-white px-2 py-0.5 text-[10px] font-bold text-[#000080] transition-colors group-hover:border-white/20 group-hover:bg-[#000055] group-hover:text-amber-200"
                      >
                        {d.subject}: {d.targetCount}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t-2 border-yellow-400 bg-yellow-50 px-4 py-3 transition-colors group-hover:bg-red-600">
                <span className="text-xs font-black text-[#000080] group-hover:text-yellow-300 sm:text-sm">
                  {selectedMarks} নম্বরের পরীক্ষা শুরু করুন ({durationMinutes} মিনিট)
                </span>
                <span className="flex h-7 w-7 items-center justify-center bg-red-600 text-white transition-transform group-hover:scale-110 group-hover:bg-yellow-400 group-hover:text-[#000080]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
