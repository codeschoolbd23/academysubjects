import { useState } from "react";
import { shuffleArray } from "./topicQuizGenerator";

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
  pdfCount = 0,
  onOpenPdfTab,
  subjectTitle,
  questionsPool = [],
  quizBanks = [],
  onStartGeneratedQuiz,
}) {
  const nonEmptyQuizBanks = (quizBanks || []).filter((qb) => {
    const c1 = (questionsPool || []).filter((q) => q.quizBankId === qb.id || q.chapterId === qb.id || q.topicName === qb.title || q.chapter === qb.title).length;
    const c2 = Number(qb.questionsCount ?? qb.questionCount ?? (Array.isArray(qb.questions) ? qb.questions.length : 0));
    return c1 > 0 || c2 > 0;
  });
  const [chapListPage, setChapListPage] = useState(1);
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

  nonEmptyQuizBanks.forEach((qb) => {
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
<div className="space-y-0.5.5 text-left rounded-none shadow-none border-0 bg-transparent">
      {/* ১. স্লিম ও স্মার্ট অধ্যায় এবং প্রশ্ন সংখ্যা নিয়ন্ত্রণ বার */}
      <div className="-4 -[#000080]/20 -red-600 p-2.5 sm:px-3.5 sm:py-2.5 -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
        <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-center rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
          <div className="flex min-w-0 items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg  text-xs font-semibold ">
              📘
            </span>
            <span className="truncate text-xs font-semibold  sm:text-sm">
              {activeChapterFilter === "all"
                ? `${subjectTitle} — অধ্যায়সমূহ`
                : activeChapterFilter}
            </span>
            <span className="shrink-0 rounded-md  px-2 py-0.5 text-[10px] font-semibold ">
              {allChaptersList.length}টি অধ্যায়
            </span>
          </div>

          {/* ১০, ১৫, ২০, ২৫, ৩০টি প্রশ্ন নির্বাচনের স্লিম এক-লাইনের বাটন */}
          {onOpenPdfTab && (
            <button
              type="button"
              onClick={onOpenPdfTab}
              className="flex cursor-pointer items-center gap-0.5.5 -200 px-3 py-1.5 font-semibold  transition -200/80 transition-all duration-200 ! hover:-translate-y-0.5     shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 " fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>লেকচার শিট</span>
              <span className="rounded  px-1.5 py-0.5 text-[10px] font-semibold ">
                {pdfCount}টি
              </span>
            </button>
          )}
          <div className="flex items-center gap-0.5 flex-wrap rounded-none shadow-none border-0 bg-transparent">
            <span className="shrink-0 text-[11px] font-semibold whitespace-nowrap ">
              প্রশ্ন সংখ্যা:
            </span>
            {[10, 15, 20, 25, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionLimit(num)}
                className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition sm:px-2.5 sm:text-xs ${
                  questionLimit === num
                    ? "    -200  "
                    : "  "
                }`}
              >
                {num}টি
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full rounded-none shadow-none border-0 bg-transparent">
        {/* বাম পাশে: অধ্যায় কার্ড ও পেজিনেশন */}
        <div className="w-full rounded-none shadow-none border-0 bg-transparent">
          {/* ২. র‍্যান্ডম কুইজ কার্ড গ্রিড */}
          {displayedChapters.length === 0 ? (
            <div className="-200 p-2.5 text-center -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
              <p className="text-sm font-bold ">
                এই বিষয়ে এখনো কোনো অধ্যায়ের কুইজ যুক্ত করা হয়নি।
              </p>
            </div>
          ) : (
            (() => {
              const perPage = 3;
              const totalPgs = Math.max(
                1,
                Math.ceil(displayedChapters.length / perPage),
              );
              const safePg = Math.min(chapListPage, totalPgs);
              const startIdx = (safePg - 1) * perPage;
              const visibleItems = displayedChapters.slice(
                startIdx,
                startIdx + perPage,
              );

              return (
                <div className="w-full space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                  <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 lg:grid-cols-3 rounded-none shadow-none border-0 bg-transparent">
                    {visibleItems.map((chap, subIdx) => {
                      const idx = startIdx + subIdx;

                      const seqKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
                      const nextNum =
                        Number(localStorage.getItem(seqKey) || 0) + 1;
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
                          className="group relative flex flex-col justify-between overflow-hidden rounded-none -[#000080]/20  text-left shadow-none transition-all duration-300 hover:-translate-y-1.5 -600  hover: hover: hover: shadow-none-[0_18px_40px_-10px_transparent]"
                        >
                          <div className="flex h-1 w-full rounded-none shadow-none border-0 bg-transparent">
                            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
                          </div>

                          <div className="p-3 sm:p-3.5 rounded-none shadow-none border-0 bg-transparent">
                            <div className="mb-1.5 flex items-center justify-between gap-0.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                              

                              <span className="inline-flex items-center gap-0.5 rounded-none -[1.5px] -300  px-2.5 py-1 text-[11px] font-medium  shadow-none">
                                পরবর্তী: {nextSetName}
                              </span>
                            </div>

                            <h3 className="line-clamp-2 text-xs leading-snug font-semibold  transition-colors  sm:text-sm">
                              {chap.chapterTitle}
                            </h3>

                            <div className="mt-2.5 flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                              <span className="rounded-none -[1.5px] -200 -[#000080]  px-2 py-0.5 text-[10px] font-medium  transition-colors group-">
                                মোট: {chap.questions.length} MCQ (নতুন বাকি:{" "}
                                {remainingNew}টি)
                              </span>
                              <span className="rounded-none -[1.5px] -300 -yellow-500  px-2 py-0.5 text-[10px] font-medium  transition-colors group-">
                                📝 পরীক্ষা: {willTakeCount}টি • ⏱{" "}
                                {chap.timeLimit} সে.
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between  px-3 py-2 transition-colors duration-300 group-hover:-600 group- rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                            <span className="text-xs font-medium  transition-colors  sm:text-sm">
                              নতুন র‍্যান্ডম কুইজ শুরু করুন ({nextSetName})
                            </span>
                            <span className="flex h-7 w-7 items-center justify-center   -200   transition-colors group-  ">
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

                  {totalPgs > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-0.5 -200 px-3 py-2 -200/60 rounded-none transition- duration-200 shadow-none border-0 transition-all hover: bg-transparent">
                      <span className="text-[11px] font-semibold ">
                        {safePg} / {totalPgs} (মোট{" "}
                        {displayedChapters.length}টি অধ্যায়)
                      </span>
                      <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                        <button
                          type="button"
                          disabled={safePg === 1}
                          onClick={() =>
                            setChapListPage((p) => Math.max(1, p - 1))
                          }
                          className="cursor-pointer rounded-none -[#000080]/30  px-2.5 py-1 text-[11px] font-semibold    disabled:opacity-40"
                        >
                          ◀ পূর্ববর্তী
                        </button>
                        {Array.from({ length: totalPgs }, (_, i) => i + 1).map(
                          (pg) => (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => setChapListPage(pg)}
                              className={
                                "h-6 w-6 cursor-pointer rounded-none text-[11px] font-semibold transition " +
                                (safePg === pg
                                  ? " "
                                  : "  ")
                              }
                            >
                              {pg}
                            </button>
                          ),
                        )}
                        <button
                          type="button"
                          disabled={safePg === totalPgs}
                          onClick={() =>
                            setChapListPage((p) => Math.min(totalPgs, p + 1))
                          }
                          className="cursor-pointer rounded-none -[#000080]/30  px-2.5 py-1 text-[11px] font-semibold    disabled:opacity-40"
                        >
                          পরবর্তী ▶
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      </div>
    </div>
  );
}
