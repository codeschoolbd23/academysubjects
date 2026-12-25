import { useState as useSecState, useEffect as useSecEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { ADMIN_EMAIL } from "../../config";
import { useState, useEffect } from "react";

const BCS_200_QUOTA = [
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
  return uniqueSubsMap.size > 0
    ? Array.from(uniqueSubsMap.values())
    : pattern.distribution;
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function calculateRatioCounts(distribution, totalMarks) {
  const totalBase =
    distribution.reduce((acc, item) => acc + (item.base200 || 0), 0) || 200;
  const raw = distribution.map((item) => {
    const exact = ((item.base200 || 0) / totalBase) * totalMarks;
    return {
      ...item,
      floorCount: Math.floor(exact),
      remainder: exact - Math.floor(exact),
    };
  });

  const currentSum = raw.reduce((acc, r) => acc + r.floorCount, 0);
  const diff = Math.max(0, totalMarks - currentSum);

  const sortedByRem = [...raw].sort((a, b) => b.remainder - a.remainder);
  const bonusSet = new Set(sortedByRem.slice(0, diff).map((x) => x.subject));

  return raw.map((item) => ({
    ...item,
    targetCount: item.floorCount + (bonusSet.has(item.subject) ? 1 : 0),
  }));
}

function pickBalancedFromTopics(matchingQuestions, exactCount) {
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
  const [selectedMarks, setSelectedMarks] = useState(defaultMarks || 100);

  useEffect(() => {
    if (defaultMarks) setSelectedMarks(defaultMarks);
  }, [defaultMarks]);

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
        const rawSectors = Array.isArray(
          data?.sectionPermissions?.allowedJobSectors,
        )
          ? data.sectionPermissions.allowedJobSectors
          : [];
        rawSectors.forEach((s) => set.add(String(s).toLowerCase().trim()));

        const cls = String(data?.studentClass || "").toLowerCase();
        if (cls.includes("bcs") || cls.includes("বিসিএস")) set.add("bcs");
        if (cls.includes("bank") || cls.includes("ব্যাংক")) set.add("bank");
        if (cls.includes("ntrca") || cls.includes("নিবন্ধন")) set.add("ntrca");
        if (cls.includes("primary") || cls.includes("প্রাইমারি"))
          set.add("primary");

        const arr = Array.from(set);
        if (
          arr.length === 0 &&
          u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
        ) {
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

  const durationMinutes = Math.max(10, Math.round(selectedMarks * 0.5));

  const visiblePatterns = FULL_MODEL_PATTERNS.filter((pat) => {
    if (Array.isArray(allowedCategories) && allowedCategories.length > 0) {
      if (
        !allowedCategories.map((x) => String(x).toLowerCase()).includes(pat.id)
      )
        return false;
    }
    if (selectedCategory && selectedCategory !== "all") {
      return String(selectedCategory).toLowerCase() === pat.id;
    }
    return true;
  });

  const handleLaunchFullTest = (pat) => {
    const dynamicDist = getDynamicDistribution(pat, allQuestions);
    const ratioSlots = calculateRatioCounts(dynamicDist, selectedMarks);
    let assembled = [];
    const usedIds = new Set();

    ratioSlots.forEach((slot) => {
      if (slot.targetCount <= 0) return;
      const matching = allQuestions.filter((q) => {
        if (usedIds.has(q.id)) return false;
        if (slot.subjectId && q.subjectId === slot.subjectId) return true;
        const subTitle = String(q.subjectTitle || "").toLowerCase();
        return (slot.keywords || []).some((kw) => subTitle.includes(kw));
      });
      const picked = pickBalancedFromTopics(matching, slot.targetCount);
      picked.forEach((p) => {
        usedIds.add(p.id);
        assembled.push(p);
      });
    });

    if (assembled.length < selectedMarks) {
      const remainingPool = shuffleList(
        allQuestions.filter((q) => !usedIds.has(q.id)),
      );
      const needed = selectedMarks - assembled.length;
      assembled = [...assembled, ...remainingPool.slice(0, needed)];
    }

    if (assembled.length === 0) {
      alert("প্রশ্ন ব্যাংকে এই বিষয়ের পর্যাপ্ত প্রশ্ন পাওয়া যায়নি।");
      return;
    }

    if (typeof onStartFullModelTest === "function") {
      onStartFullModelTest({
        pattern: pat,
        questions: shuffleList(assembled),
        totalMarks: assembled.length,
        durationMinutes: Math.max(10, Math.round(assembled.length * 0.5)),
        negativeMark: pat.negativeMark,
      });
    }
  };

  return (
    <div className="w-full space-y-4 text-left">
      <div className="grid grid-cols-1 gap-4">
        {visiblePatterns
          .filter(
            (pat) =>
              allowedTracks === null ||
              allowedTracks.includes(String(pat.id).toLowerCase()),
          )
          .map((pat) => {
            const dynamicDist = getDynamicDistribution(pat, allQuestions);
            const ratioSlots = calculateRatioCounts(dynamicDist, selectedMarks);
            const linkedSubjectsCount = ratioSlots.filter(
              (s) => s.targetCount > 0,
            ).length;

            return (
              <div
                key={pat.id}
                className="card border-primary/15 bg-base-100 overflow-hidden rounded-3xl border shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div className="flex h-1.5 w-full">
                  <div className="bg-primary flex-1" />
                  <div className="bg-secondary flex-1" />
                  <div className="bg-accent flex-1" />
                </div>

                <div className="space-y-4 p-4 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="badge badge-secondary badge-outline badge-xs sm:badge-sm font-semibold tracking-wider uppercase">
                        {pat.badge}
                      </span>
                      <h3 className="text-primary text-lg leading-snug font-semibold sm:text-xl">
                        {pat.title}
                      </h3>
                      <p className="text-base-content/75 text-xs font-semibold">
                        {linkedSubjectsCount > 0
                          ? `${linkedSubjectsCount}টি যুক্ত বিষয় থেকে সমন্বিত পূর্ণাঙ্গ মডেল পরীক্ষা`
                          : pat.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-error badge-outline badge-md gap-1 rounded-full px-3 py-3 text-xs font-semibold">
                        -{pat.negativeMark} নেগেটিভ
                      </span>
                      <span className="badge badge-primary badge-md gap-1 rounded-full px-3 py-3 text-xs font-semibold text-white">
                        ⏱ {durationMinutes} মিনিট
                      </span>
                    </div>
                  </div>

                  <div className="border-primary/10 bg-base-200/75 rounded-2xl border p-3.5 sm:p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-primary text-xs font-semibold tracking-wide">
                        📊 রেশিও মানবণ্টন ({selectedMarks} নম্বর):
                      </span>
                      <span className="badge badge-warning badge-xs text-neutral font-semibold">
                        {selectedMarks} MCQ
                      </span>
                    </div>

                    {ratioSlots.length === 0 ? (
                      <p className="text-base-content/60 text-xs font-semibold">
                        প্রশ্ন ব্যাংক থেকে স্বয়ংক্রিয়ভাবে মানবণ্টন নির্ধারিত হবে
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {ratioSlots.map((slot) => (
                          <span
                            key={slot.subject}
                            className="badge badge-ghost border-primary/20 bg-base-100 text-primary px-3 py-3 text-xs font-bold shadow-2xs"
                          >
                            {slot.subject}:{" "}
                            <strong className="text-secondary ml-1 font-semibold">
                              {slot.targetCount}
                            </strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchFullTest(pat)}
                    style={{
                      background:
                        "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #be185d 100%)",
                    }}
                    className="btn btn-md h-12 w-full justify-between rounded-2xl border-2 border-amber-400/80 px-4 text-xs font-semibold text-white shadow-md transition-all hover:brightness-110 sm:text-sm"
                  >
                    <span>
                      {selectedMarks} নম্বরের পরীক্ষা শুরু করুন ({durationMinutes}{" "}
                      মিনিট)
                    </span>
                    <span className="badge badge-warning badge-circle text-neutral h-7 w-7 font-semibold shadow-xs">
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
