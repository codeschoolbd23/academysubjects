import { useState } from "react";
import MathText from "../json/MathText";

export default function AnswerReviewModal({ result, onClose }) {
  const [filterTab, setFilterTab] = useState("all");

  if (!result) return null;

  const answersList =
    result.answers ||
    result.answerSheet ||
    result.reviewAnswers ||
    result.questions ||
    result.details ||
    [];

  const correctCount = answersList.filter((item) => item.isCorrect).length;
  const skippedCount = answersList.filter((item) => {
    const picked =
      item.selectedOption !== undefined ? item.selectedOption : item.userAnswer;
    return picked === null || picked === undefined || picked < 0;
  }).length;
  const wrongCount = Math.max(
    0,
    answersList.length - correctCount - skippedCount,
  );

  const filteredAnswers = answersList
    .map((item, idx) => ({ item, originalIndex: idx }))
    .filter(({ item }) => {
      const picked =
        item.selectedOption !== undefined
          ? item.selectedOption
          : item.userAnswer;
      const isSkipped = picked === null || picked === undefined || picked < 0;
      if (filterTab === "correct") return Boolean(item.isCorrect);
      if (filterTab === "wrong") return !item.isCorrect && !isSkipped;
      if (filterTab === "skipped") return isSkipped;
      return true;
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 font-sans backdrop-blur-xs sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-none border-2 border-[#000080] bg-white shadow-2xl">
        <div className="flex h-1.5 w-full shrink-0">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-amber-400" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-emerald-600" />
        </div>

        <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#000070] via-[#000080] to-indigo-900 px-4 py-2.5 text-white">
          <div className="min-w-0 text-left">
            <h3 className="text-sm font-black tracking-tight sm:text-base">
              📋 শিক্ষার্থীর বিস্তারিত উত্তরপত্র
            </h3>
            <p className="truncate text-[11px] font-bold text-amber-300">
              বিষয়: {result.subjectTitle || result.quizTitle || "মডেল টেস্ট"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-none border border-amber-400/50 bg-red-600 px-3 py-1.5 text-xs font-black text-white transition hover:bg-amber-400 hover:text-[#000080]"
          >
            ✕ বন্ধ করুন
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-3 py-2 text-xs sm:px-5">
          <div className="flex items-center gap-2 font-black">
            <span className="bg-[#000080] px-2.5 py-1 text-yellow-300">
              নম্বর: {result.score} / {result.total}
            </span>
          </div>

          {answersList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setFilterTab("all")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "all"
                    ? "bg-[#000080] text-yellow-300"
                    : "bg-white text-slate-700 hover:bg-blue-50"
                }`}
              >
                সব ({answersList.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("correct")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "correct"
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                ✓ সঠিক ({correctCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("wrong")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "wrong"
                    ? "bg-red-600 text-white"
                    : "bg-red-50 text-red-700 hover:bg-red-100"
                }`}
              >
                ✕ ভুল ({wrongCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("skipped")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "skipped"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                — বাদ ({skippedCount})
              </button>
            </div>
          )}
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-3 text-left sm:p-4">
          {answersList.length === 0 ? (
            <div className="border border-dashed border-slate-300 bg-white py-10 text-center">
              <p className="text-xs font-bold text-slate-500 sm:text-sm">
                এই কুইজটির বিস্তারিত উত্তরপত্র সংরক্ষিত নেই (এটি আপডেটের আগের রেকর্ড)।
              </p>
            </div>
          ) : filteredAnswers.length === 0 ? (
            <div className="border border-slate-200 bg-white py-8 text-center">
              <p className="text-xs font-bold text-slate-500">
                এই ক্যাটাগরিতে কোনো প্রশ্ন নেই।
              </p>
            </div>
          ) : (
            filteredAnswers.map(({ item, originalIndex }) => {
              const pickedOpt =
                item.selectedOption !== undefined
                  ? item.selectedOption
                  : item.userAnswer;
              const rightOpt =
                item.correctAnswer !== undefined
                  ? item.correctAnswer
                  : item.answer;
              const isSkipped =
                pickedOpt === null || pickedOpt === undefined || pickedOpt < 0;

              return (
                <div
                  key={originalIndex}
                  className={`rounded-none border border-l-4 p-3 shadow-2xs sm:p-3.5 ${
                    item.isCorrect
                      ? "border-emerald-200 border-l-emerald-600 bg-white"
                      : isSkipped
                        ? "border-slate-200 border-l-slate-400 bg-white"
                        : "border-red-200 border-l-red-600 bg-white"
                  }`}
                >
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <p className="text-xs leading-relaxed font-black text-slate-900 sm:text-sm">
                      {originalIndex + 1}. <MathText text={item.question} />
                    </p>
                    <span
                      className={`shrink-0 rounded-none px-2 py-0.5 text-[10px] font-black ${
                        item.isCorrect
                          ? "bg-emerald-600 text-white"
                          : isSkipped
                            ? "bg-slate-200 text-slate-700"
                            : "bg-red-600 text-white"
                      }`}
                    >
                      {item.isCorrect
                        ? "✓ সঠিক"
                        : isSkipped
                          ? "— উত্তর দেননি"
                          : "✕ ভুল"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {(item.options || []).map((opt, optIdx) => {
                      const isStudentChoice = pickedOpt === optIdx;
                      const isRightAnswer = rightOpt === optIdx;

                      let badgeStyle =
                        "bg-slate-50 border-slate-200 text-slate-700";
                      if (isRightAnswer) {
                        badgeStyle =
                          "bg-emerald-50 border-emerald-500 text-emerald-950 font-black";
                      } else if (isStudentChoice && !isRightAnswer) {
                        badgeStyle =
                          "bg-red-50 border-red-500 text-red-950 font-bold";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center justify-between gap-1 rounded-none border px-2.5 py-2 text-xs ${badgeStyle}`}
                        >
                          <span>
                            {["ক", "খ", "গ", "ঘ"][optIdx]}.{" "}
                            <MathText text={opt} />
                          </span>
                          {isRightAnswer && (
                            <span className="shrink-0 bg-emerald-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                              সঠিক
                            </span>
                          )}
                          {isStudentChoice && !isRightAnswer && (
                            <span className="shrink-0 bg-red-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                              আপনার উত্তর
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
