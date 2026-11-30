import { useState } from "react";
import { shuffleArray } from "../utils/topicQuizGenerator";

// "-কুইজ-০১", "-০২" ইত্যাদি অংশ বাদ দেওয়া
function normalizeChapterName(rawTitle) {
  if (!rawTitle) return "";
  return rawTitle
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

// "অধ্যায় ৩.১: সংখ্যা পদ্ধতি" লেখা থেকে অধ্যায় ও টপিকের নাম আলাদা করা
function splitChapterAndTopic(fullTitle, fallbackIndex) {
  const clean = (fullTitle || "").trim();
  const match = clean.match(/^(.+?অধ্যায়[^:–—-]*)\s*[:–—-]\s*(.+)$/i);
  if (match && match.at(1) && match.at(2)) {
    return {
      chapterLabel: match.at(1).trim(),
      topicTitle: match.at(2).trim(),
    };
  }
  return {
    chapterLabel: `অধ্যায় #${fallbackIndex + 1}`,
    topicTitle: clean,
  };
}

export default function TopicWiseQuizSelector({
  subjectTitle,
  questionsPool = [],
  quizBanks = [],
  onStartGeneratedQuiz,
}) {
  const [questionLimit, setQuestionLimit] = useState(20);
  const [activeChapterFilter, setActiveChapterFilter] = useState("all");

  const chapterMap = new Map();

  // ১. প্রশ্নে সরাসরি chapter বা topic লেখা থাকলে সেখান থেকে নেওয়া
  questionsPool.forEach((q) => {
    const rawChap = (q.chapter || q.topic || "").trim();
    const chapTitle = normalizeChapterName(rawChap);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        fullTitle: chapTitle,
        timeLimit: 30,
        questions: [],
      });
    }
    chapterMap.get(chapTitle).questions.push(q);
  });

  // ২. কুইজ ব্যাংকগুলোর (quizBanks) প্রশ্নগুলো একত্রিত করা
  quizBanks.forEach((qb) => {
    const qbQuestions = questionsPool.filter((q) => q.quizId === qb.id);
    if (qbQuestions.length === 0) return;

    const rawChap = (qb.chapter || qb.title || "").trim();
    const chapTitle = normalizeChapterName(rawChap);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        fullTitle: chapTitle,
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

  const handleStartChapterQuiz = (chapObj) => {
    if (!chapObj || chapObj.questions.length === 0) return;

    const storageKey = `chapter_quiz_seq_${subjectTitle}_${chapObj.key}`;
    const nextNum = Number(localStorage.getItem(storageKey) || 0) + 1;
    localStorage.setItem(storageKey, String(nextNum));
    const quizSetBadge = `Quiz-${String(nextNum).padStart(2, "0")}`;

    const randomizedQuestions = shuffleArray(chapObj.questions)
      .slice(0, questionLimit)
      .map((q) => {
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
      topicName: chapObj.fullTitle,
      timeLimit: chapObj.timeLimit,
      questions: randomizedQuestions,
    });
  };
  return (
    <div className="space-y-4 text-left">
      {/* ১. অধ্যায় ও টপিক তালিকা বার */}
      {/* ১. অধ্যায় তালিকা বার (Blue-Red-Yellow থিম ও ছোট ফন্ট) */}
      <div className="bg-white border-2 border-[#000080]/25 border-t-4 border-t-red-600 p-3.5 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b-2 border-yellow-400 pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 bg-[#000080] text-yellow-300 border-b-2 border-red-600 flex items-center justify-center text-sm font-black shrink-0">
              📘
            </span>
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="text-sm sm:text-base font-black text-[#000080] truncate">
                {activeChapterFilter === "all"
                  ? `${subjectTitle} — অধ্যায়সমূহ`
                  : activeChapterFilter}
              </span>
              <span className="bg-red-600 text-yellow-300 text-[11px] font-black px-2 py-0.5 border-b-2 border-yellow-400 shrink-0">
                {allChaptersList.length}টি অধ্যায়
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-extrabold text-[#000080] mr-1">
              প্রশ্ন সংখ্যা:
            </span>
            {[10, 15, 20, 25, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionLimit(num)}
                className={`px-2.5 py-1 text-xs font-black cursor-pointer transition ${
                  questionLimit === num
                    ? "bg-[#000080] text-yellow-300 border-b-2 border-red-600"
                    : "bg-slate-100 text-[#000080] hover:bg-blue-50"
                }`}
              >
                {num}টি
              </button>
            ))}
          </div>
        </div>

        {/* অধ্যায় ও টপিক ফিল্টার বাটনসমূহ */}
        {allChaptersList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveChapterFilter("all")}
              className={`px-3 py-1.5 text-xs font-extrabold border-b-2 cursor-pointer transition ${
                activeChapterFilter === "all"
                  ? "bg-[#000080] text-yellow-300 border-red-600"
                  : "bg-slate-100 text-[#000080] border-slate-300 hover:bg-blue-50"
              }`}
            >
              সব অধ্যায় ({allChaptersList.length})
            </button>

            {allChaptersList.map((chap, i) => {
              const info = splitChapterAndTopic(chap.fullTitle, i);
              return (
                <button
                  key={chap.key}
                  type="button"
                  onClick={() => setActiveChapterFilter(chap.key)}
                  className={`px-3 py-1.5 text-xs font-extrabold border-b-2 cursor-pointer transition ${
                    activeChapterFilter === chap.key
                      ? "bg-red-600 text-white border-yellow-400"
                      : "bg-blue-50/70 text-[#000080] border-blue-200 hover:bg-yellow-50"
                  }`}
                >
                  {info.chapterLabel}: {info.topicTitle} (
                  {chap.questions.length}টি)
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ২. অধ্যায় ও টপিক কার্ড গ্রিড */}
      {displayedChapters.length === 0 ? (
        <div className="bg-white p-10 text-center border-2 border-slate-200 shadow-xs">
          <p className="text-sm text-slate-500 font-bold">
            এই বিষয়ে এখনো কোনো অধ্যায়ের কুইজ যুক্ত করা হয়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {displayedChapters.map((chap, idx) => {
            const storageKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
            const nextNum = Number(localStorage.getItem(storageKey) || 0) + 1;
            const nextSetName = `Quiz-${String(nextNum).padStart(2, "0")}`;
            const willTakeCount = Math.min(
              chap.questions.length,
              questionLimit,
            );
            const { chapterLabel, topicTitle } = splitChapterAndTopic(
              chap.fullTitle,
              idx,
            );

            return (
              <div
                key={chap.key}
                onClick={() => handleStartChapterQuiz(chap)}
                className="group relative bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:via-yellow-50/80 hover:to-red-50/50 rounded-none border-2 border-[#000080]/20 hover:border-red-600 shadow-md hover:shadow-[0_18px_40px_-10px_rgba(0,0,128,0.28)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden text-left"
              >
                <div className="w-full h-1.5 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-red-600" />
                </div>

                <div className="p-5 sm:p-6">
                  {/* ওপরের সারি: অধ্যায় ব্যাজ ও পরবর্তী Quiz-01 ব্যাজ */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-block bg-[#000080] group-hover:bg-red-600 text-yellow-300 text-xs font-extrabold px-3 py-1 rounded-none border-b-2 border-yellow-400 transition-colors">
                      📘 {chapterLabel}
                    </span>

                    <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-none border-l-4 border-yellow-300 shadow-xs">
                      পরবর্তী: {nextSetName}
                    </span>
                  </div>

                  {/* টপিক / অধ্যায়ের শিরোনাম */}
                  <span className="block text-[11px] font-extrabold uppercase tracking-wider text-orange-600 mb-0.5">
                    টপিক শিরোনাম
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-[#000080] group-hover:text-red-600 transition-colors leading-snug">
                    {topicTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2.5 mt-4">
                    <span className="text-xs bg-blue-50 group-hover:bg-white text-[#000080] border border-blue-200 border-l-4 border-l-[#000080] font-extrabold px-3 py-1.5 rounded-none transition-colors">
                      ❓ মোট প্রশ্ন: {chap.questions.length}টি (পরীক্ষা:{" "}
                      {willTakeCount}টি)
                    </span>
                    <span className="text-xs bg-yellow-50 group-hover:bg-white text-red-700 border border-yellow-300 border-l-4 border-l-yellow-500 font-extrabold px-3 py-1.5 rounded-none transition-colors">
                      ⏱ {chap.timeLimit} সেকেন্ড/প্রশ্ন
                    </span>
                  </div>
                </div>

                <div className="bg-yellow-50 group-hover:bg-[#000080] border-t-2 border-yellow-400 group-hover:border-red-600 px-5 sm:px-6 py-3 flex items-center justify-between transition-colors duration-300">
                  <span className="text-xs sm:text-sm font-extrabold text-[#000080] group-hover:text-yellow-300 transition-colors">
                    র‍্যান্ডম কুইজ শুরু করুন ({nextSetName})
                  </span>
                  <span className="w-7 h-7 bg-red-600 group-hover:bg-yellow-400 text-white group-hover:text-[#000080] flex items-center justify-center transition-colors">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-3.5 h-3.5"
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
