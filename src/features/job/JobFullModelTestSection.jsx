import { useState as useSecState, useEffect as useSecEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
// STRICT_JOB_MODEL_SECTOR_FILTER
import { useState, useEffect } from "react";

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
    base200: 20,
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
  allowedCategories = null,
  defaultMarks = 100,
  onStartFullModelTest,
}) {
  const [allowedTracks, setAllowedTracks] = useSecState(null);

  useSecEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setAllowedTracks([]);
        return;
      }
      
      try {
        const snap = await getDoc(doc(db, "users", u.uid));
        const data = snap.exists() ? snap.data() : {};
        const set = new Set();
        const rawSectors = Array.isArray(data?.sectionPermissions?.allowedJobSectors)
          ? data.sectionPermissions.allowedJobSectors
          : [];
        rawSectors.forEach((s) => set.add(String(s).toLowerCase().trim()));

        const cls = String(data?.studentClass || "").toLowerCase();
        if (cls.includes("bcs") || cls.includes("বিসিএস")) set.add("bcs");
        if (cls.includes("bank") || cls.includes("ব্যাংক")) set.add("bank");
        if (cls.includes("ntrca") || cls.includes("নিবন্ধন")) set.add("ntrca");
        if (cls.includes("primary") || cls.includes("প্রাইমারি")) set.add("primary");

        const arr = Array.from(set);
        if (arr.length === 0 && u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          setAllowedTracks(null);
        } else {
          setAllowedTracks(arr);
        }
      } catch {
        setAllowedTracks([]);
      }
    });
    return () => unsub();
  }, []);
  const [selectedMarks, setSelectedMarks] = useState(defaultMarks);
  useEffect(() => {
    setSelectedMarks(defaultMarks);
  }, [defaultMarks]);
  // ১০০ নম্বরের জন্য ৫০ মিনিট, ২০০ নম্বরের জন্য ১০০ মিনিট
  const durationMinutes = selectedMarks === 200 ? 100 : 50;

  // ড্রপডাউন থেকে সিলেক্ট করা নির্দিষ্ট ক্যাটাগরি ফিল্টার
  const normalizedCat = String(selectedCategory || "all").toLowerCase();
  const visiblePatterns = FULL_MODEL_PATTERNS.filter((pat) => {
    if (normalizedCat === "all") return true;
    const patKey = `${pat.id || ""} ${pat.category || ""} ${pat.title || ""}`.toLowerCase();
    // ALLOWED_TRACK_FILTER
    if (Array.isArray(allowedCategories)) {
      if (allowedCategories.length === 0) return false;
      const isPermittedTrack = allowedCategories.some((ac) => {
        if (ac === "bcs") return patKey.includes("bcs") || patKey.includes("বিসিএস");
        if (ac === "bank") return patKey.includes("bank") || patKey.includes("ব্যাংক");
        if (ac === "ntrca") return patKey.includes("ntrca") || patKey.includes("নিবন্ধন");
        if (ac === "primary") return patKey.includes("primary") || patKey.includes("প্রাইমারি");
        if (ac === "govt") return patKey.includes("govt") || patKey.includes("other") || patKey.includes("সরকারি");
        return patKey.includes(ac);
      });
      if (!isPermittedTrack) return false;
    }
    if (normalizedCat === "bcs") return patKey.includes("bcs") || patKey.includes("বিসিএস");
    if (normalizedCat === "bank") return patKey.includes("bank") || patKey.includes("ব্যাংক");
    if (normalizedCat === "primary") return patKey.includes("primary") || patKey.includes("প্রাইমারি");
    if (normalizedCat === "ntrca") return patKey.includes("ntrca") || patKey.includes("নিবন্ধন");
    if (normalizedCat === "govt") return patKey.includes("govt") || patKey.includes("other") || patKey.includes("সরকারি");
    return patKey.includes(normalizedCat);
  });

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
    <div className="w-full space-y-3 text-left rounded-none shadow-none border-0 bg-transparent">
      <div className="grid grid-cols-1 gap-3 rounded-none shadow-none border-0 bg-transparent">
        {visiblePatterns.filter((pat) => allowedTracks === null || allowedTracks.includes(String(pat.id).toLowerCase())).map((pat) => {
          const dynamicDist = getDynamicDistribution(pat, allQuestions);
          const ratioSlots = calculateRatioCounts(dynamicDist, selectedMarks);
          const linkedSubjectsCount = ratioSlots.filter((s) => s.targetCount > 0).length;

          return (
            <div
              key={pat.id}
              className="overflow-hidden -4 -[#000080]/20 -red-600 -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent"
            >
              <div className="flex h-1.5 w-full rounded-none shadow-none border-0 bg-transparent">
                <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
              </div>

              <div className="space-y-3 p-2 sm:p-2 rounded-none shadow-none border-0 bg-transparent">
                <div className="flex flex-wrap items-start justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                  <div>
                    <h3
                      style={{ fontSize: "19px", lineHeight: "1.3", margin: 0 }}
                      className="font-semibold "
                    >
                      {pat.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold ">
                      {linkedSubjectsCount}টি যুক্ত বিষয় থেকে সমন্বিত পূর্ণাঙ্গ মডেল পরীক্ষা
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5 text-xs font-semibold shrink-0 rounded-none shadow-none border-0 bg-transparent">
                    <span className="-200  px-2.5 py-1 ">
                      -{pat.negativeMark} নেগেটিভ
                    </span>
                    <span className="-200  px-2.5 py-1 ">
                      ⏱ {durationMinutes} মিনিট
                    </span>
                  </div>
                </div>

                {/* ??????????? ???????? */}
                <div className="-200 p-3 rounded-none shadow-none border-0 bg-transparent">
                  <span className="mb-2 block text-[11px] font-semibold ">
                    রেশিও মানবণ্টন ({selectedMarks} নম্বর):
                  </span>
                  <div className="flex flex-wrap gap-3 rounded-none shadow-none border-0 bg-transparent">
                    {ratioSlots.map((slot) => (
                      <span
                        key={slot.subject}
                        className="-200  px-2.5 py-1 text-[11px] font-semibold "
                      >
                        {slot.subject}: <strong className="">{slot.targetCount}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* ??????? ???? ???? */}
                <button
                  type="button"
                  onClick={() => handleLaunchFullTest(pat)}
                  className="flex w-full cursor-pointer items-center justify-between -[#000080] -4 -red-600   px-2 py-1.5 text-xs sm:text-sm font-semibold  shadow-none transition  "
                >
                  <span>
                    {selectedMarks} নম্বরের পরীক্ষা শুরু করুন ({durationMinutes} মিনিট)
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center  text-xs ">
                    ▶
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
