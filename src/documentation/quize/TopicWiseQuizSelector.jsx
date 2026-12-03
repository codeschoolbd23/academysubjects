import { useState } from "react";
import { shuffleArray } from "../utils/topicQuizGenerator";

function normalizeChapterName(rawTitle, subjectTitle = "") {
  const clean = (rawTitle || "").trim();
  if (!clean) return "";

  const subLower = subjectTitle.toLowerCase();
  const titleLower = clean.toLowerCase();

  // রসায়ন বিষয়ের S-Block / P-Block / D-Block / F-Block মৌল সেটগুলোকে ৩য় অধ্যায়ে একত্রিত করা
  if (
    (subLower.includes("রসায়ন") || subLower.includes("chemistry")) &&
    (titleLower.includes("block") || titleLower.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }

  return clean
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

export default function TopicWiseQuizSelector({
  subjectTitle,
  questionsPool = [],
  quizBanks = [],
  onStartGeneratedQuiz,
}) {
  const [questionLimit, setQuestionLimit] = useState(20);
  const [activeChapterFilter, setActiveChapterFilter] = useState("all");

  // ১. অধ্যায় অনুযায়ী ৩০০+ প্রশ্ন একত্রিত করা
  const chapterMap = new Map();

  questionsPool.forEach((q) => {
    const rawChap = (q.chapter || q.topic || "").trim();
    const chapTitle = normalizeChapterName(rawChap, subjectTitle);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        chapterTitle: chapTitle,
        timeLimit: 30,
        questions: [],
      });
    }
    chapterMap.get(chapTitle).questions.push(q);
  });

  quizBanks.forEach((qb) => {
    const qbQuestions = questionsPool.filter((q) => q.quizId === qb.id);
    if (qbQuestions.length === 0) return;

    const rawChap = (qb.chapter || qb.title || "").trim();
    const chapTitle = normalizeChapterName(rawChap, subjectTitle);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        chapterTitle: chapTitle,
        timeLimit: qb.timeLimit || 30,
        questions: [],
      });
    }

    const existingIds = new Set(
      chapterMap.get(chapTitle).questions.map((item) => item.id),
    );
    qbQuestions.forEach((q) => {
      if (!existingIds.has(q.id)) {
        chapterMap.get(chapTitle).questions.push(q);
      }
    });
  });

  const allChaptersList = Array.from(chapterMap.values());

  const displayedChapters =
    activeChapterFilter === "all"
      ? allChaptersList
      : allChaptersList.filter((c) => c.key === activeChapterFilter);

  // ২. নন-রিপিটিং র‍্যান্ডম কুইজ তৈরি (প্রতিবার ভিন্ন প্রশ্ন আসবে)
  const handleStartChapterQuiz = (chapObj) => {
    if (!chapObj || chapObj.questions.length === 0) return;

    const seqKey = `chapter_quiz_seq_${subjectTitle}_${chapObj.key}`;
    const nextNum = Number(localStorage.getItem(seqKey) || 0) + 1;
    localStorage.setItem(seqKey, String(nextNum));
    const quizSetBadge = `Quiz-${String(nextNum).padStart(2, "0")}`;

    // আগে যে প্রশ্নগুলো পরীক্ষা দেওয়া হয়েছে সেগুলোর ID বের করা
    const seenKey = `seen_mcq_ids_${subjectTitle}_${chapObj.key}`;
    let seenIds = [];
    try {
      seenIds = JSON.parse(localStorage.getItem(seenKey) || "[]");
    } catch {
      seenIds = [];
    }

    const seenSet = new Set(seenIds);
    const unseenQuestions = chapObj.questions.filter((q) => !seenSet.has(q.id));

    let chosenPool = [];
    let updatedSeenIds = [];

    if (unseenQuestions.length >= questionLimit) {
      // অব্যবহৃত নতুন প্রশ্ন থেকেই পুরো সেট নেওয়া
      chosenPool = shuffleArray(unseenQuestions).slice(0, questionLimit);
      updatedSeenIds = [...seenIds, ...chosenPool.map((q) => q.id)];
    } else {
      // বাকি সব নতুন প্রশ্ন নিয়ে, ঘাটতি পূরণে পুরোনো প্রশ্ন থেকে র‍্যান্ডমলি নেওয়া ও সাইকেল রিসেট করা
      const pickedUnseen = shuffleArray(unseenQuestions);
      const pickedUnseenIds = new Set(pickedUnseen.map((q) => q.id));
      const remainingPool = chapObj.questions.filter(
        (q) => !pickedUnseenIds.has(q.id),
      );
      const needed = Math.max(0, questionLimit - pickedUnseen.length);
      const extraFromReset = shuffleArray(remainingPool).slice(0, needed);

      chosenPool = shuffleArray([...pickedUnseen, ...extraFromReset]);
      updatedSeenIds = chosenPool.map((q) => q.id);
    }

    localStorage.setItem(seenKey, JSON.stringify(updatedSeenIds));

    // প্রতিটি প্রশ্নের অপশনগুলোও এলোমেলো (Shuffle) করা
    const randomizedQuestions = chosenPool.map((q) => {
      if (!Array.isArray(q.options)) return q;
      const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const correctText = q.options[origIdx];
      const shuffledOptions = shuffleArray(q.options);
      const newCorrectIdx = shuffledOptions.indexOf(correctText);

      return {
        ...q,
        options: shuffledOptions,
        answer: newCorrectIdx,
        correctAnswer: newCorrectIdx,
      };
    });

    onStartGeneratedQuiz({
      quizSetTitle: quizSetBadge,
      topicName: chapObj.chapterTitle,
      timeLimit: chapObj.timeLimit,
      questions: randomizedQuestions,
    });
  };
  return (
    <div className="space-y-4 text-left">
      {/* ১. অধ্যায় ও প্রশ্ন সংখ্যা নিয়ন্ত্রণ বার */}
      <div className="space-y-3 border-2 border-t-4 border-[#000080]/25 border-t-red-600 bg-white p-3.5 shadow-2xs sm:p-4">
        <div className="flex flex-col justify-between gap-2.5 border-b-2 border-yellow-400 pb-2.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border-b-2 border-red-600 bg-[#000080] text-sm font-black text-yellow-300">
              📘
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="truncate text-sm font-black text-[#000080] sm:text-base">
                {activeChapterFilter === "all"
                  ? `${subjectTitle} — অধ্যায়সমূহ`
                  : activeChapterFilter}
              </span>
              <span className="shrink-0 border-b-2 border-yellow-400 bg-red-600 px-2 py-0.5 text-[11px] font-black text-yellow-300">
                {allChaptersList.length}টি অধ্যায়
              </span>
            </div>
          </div>

          {/* ১০, ১৫, ২০, ২৫, ৩০টি প্রশ্ন নির্বাচনের বাটন */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-extrabold text-[#000080]">
              প্রশ্ন সংখ্যা:
            </span>
            {[10, 15, 20, 25, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionLimit(num)}
                className={`px-2.5 py-1 text-xs font-black transition ${
                  questionLimit === num
                    ? "border-b-2 border-red-600 bg-[#000080] text-yellow-300"
                    : "bg-slate-100 text-[#000080] hover:bg-blue-50"
                }`}
              >
                {num}টি
              </button>
            ))}
          </div>
        </div>

        {/* অধ্যায় ফিল্টার বাটনসমূহ */}
        {allChaptersList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveChapterFilter("all")}
              className={`border-b-2 px-3 py-1.5 text-xs font-extrabold transition ${
                activeChapterFilter === "all"
                  ? "border-red-600 bg-[#000080] text-yellow-300"
                  : "border-slate-300 bg-slate-100 text-[#000080] hover:bg-blue-50"
              }`}
            >
              সব অধ্যায় ({allChaptersList.length})
            </button>

            {allChaptersList.map((chap, i) => (
              <button
                key={chap.key}
                type="button"
                onClick={() => setActiveChapterFilter(chap.key)}
                className={`border-b-2 px-3 py-1.5 text-xs font-extrabold transition ${
                  activeChapterFilter === chap.key
                    ? "border-yellow-400 bg-red-600 text-white"
                    : "border-blue-200 bg-blue-50/70 text-[#000080] hover:bg-yellow-50"
                }`}
              >
                {i + 1}. {chap.chapterTitle} ({chap.questions.length} MCQ)
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ২. অধ্যায়ভিত্তিক র‍্যান্ডম কুইজ কার্ড গ্রিড */}
      {displayedChapters.length === 0 ? (
        <div className="border-2 border-slate-200 bg-white p-10 text-center shadow-xs">
          <p className="text-sm font-bold text-slate-500">
            এই বিষয়ে এখনো কোনো অধ্যায়ের কুইজ যুক্ত করা হয়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {displayedChapters.map((chap, idx) => {
            const seqKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
            const nextNum = Number(localStorage.getItem(seqKey) || 0) + 1;
            const nextSetName = `Quiz-${String(nextNum).padStart(2, "0")}`;
            const willTakeCount = Math.min(
              chap.questions.length,
              questionLimit,
            );

            // অব্যবহৃত নতুন প্রশ্ন কয়টি বাকি আছে তা গণনা
            let seenIds = [];
            try {
              seenIds = JSON.parse(
                localStorage.getItem(
                  `seen_mcq_ids_${subjectTitle}_${chap.key}`,
                ) || "[]",
              );
            } catch {
              seenIds = [];
            }
            const remainingNew = Math.max(
              0,
              chap.questions.length - new Set(seenIds).size,
            );

            return (
              <div
                key={chap.key}
                onClick={() => handleStartChapterQuiz(chap)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-none border-2 border-[#000080]/20 bg-white text-left shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:border-red-600 hover:bg-gradient-to-br hover:from-blue-50 hover:via-yellow-50/80 hover:to-red-50/50 hover:shadow-[0_18px_40px_-10px_rgba(0,0,128,0.28)]"
              >
                <div className="flex h-1.5 w-full">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-block rounded-none border-b-2 border-yellow-400 bg-[#000080] px-3 py-1 text-xs font-extrabold text-yellow-300 transition-colors group-hover:bg-red-600">
                      📘 অধ্যায় #{idx + 1}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-none border-l-4 border-yellow-300 bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-xs">
                      পরবর্তী: {nextSetName}
                    </span>
                  </div>

                  <h3 className="text-lg leading-snug font-black text-[#000080] transition-colors group-hover:text-red-600 sm:text-xl">
                    {chap.chapterTitle}
                  </h3>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-none border border-l-4 border-blue-200 border-l-[#000080] bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-[#000080] transition-colors group-hover:bg-white">
                      ❓ মোট: {chap.questions.length} MCQ (নতুন বাকি:{" "}
                      {remainingNew}টি)
                    </span>
                    <span className="rounded-none border border-l-4 border-yellow-300 border-l-yellow-500 bg-yellow-50 px-3 py-1.5 text-xs font-extrabold text-red-700 transition-colors group-hover:bg-white">
                      📝 পরীক্ষা: {willTakeCount}টি • ⏱ {chap.timeLimit} সে.
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t-2 border-yellow-400 bg-yellow-50 px-5 py-3 transition-colors duration-300 group-hover:border-red-600 group-hover:bg-[#000080] sm:px-6">
                  <span className="text-xs font-extrabold text-[#000080] transition-colors group-hover:text-yellow-300 sm:text-sm">
                    নতুন র‍্যান্ডম কুইজ শুরু করুন ({nextSetName})
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center bg-red-600 text-white transition-colors group-hover:bg-yellow-400 group-hover:text-[#000080]">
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
      )}
    </div>
  );
}
