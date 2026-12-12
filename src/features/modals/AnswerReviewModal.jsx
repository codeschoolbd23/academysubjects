import { useState } from "react";
import MathText from "../misc/MathText";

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
    <div className="w-full max-w-4xl mx-auto px-2 py-3 bg-transparent">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-none border-2  shadow-2xl bg-transparent">
        <div className="flex h-1.5 w-full shrink-0 bg-transparent">
          <div className="flex-1  bg-transparent" />
          <div className="flex-1 bg-transparent" />
          <div className="flex-1  bg-transparent" />
          <div className="flex-1 bg-transparent" />
        </div>

        <div className="flex items-center justify-between gap-2 bg-gradient- ] px-2 py-2.5  bg-transparent">
          <div className="min-w-0 text-left bg-transparent">
            <h3 className="text-sm font-black tracking-tight sm:text-base">
              📋 শিক্ষার্থীর বিস্তারিত উত্তরপত্র
            </h3>
            <p className="truncate text-[11px] font-bold ">
              বিষয়: {result.subjectTitle || result.quizTitle || "মডেল টেস্ট"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer -400/50 px-3 py-1.5 font-black transition transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
          >
            ✕ বন্ধ করুন
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs sm:px-2.5 bg-transparent">
          <div className="flex items-center gap-2 font-black bg-transparent">
            <span className=" px-2.5 py-1 ">
              নম্বর: {result.score} / {result.total}
            </span>
          </div>

          {answersList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 bg-transparent">
              <button
                type="button"
                onClick={() => setFilterTab("all")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "all"
                    ? "  border   "
                    : "  "
                }`}
              >
                সব ({answersList.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("correct")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "correct"
                    ? " "
                    : "  "
                }`}
              >
                ✓ সঠিক ({correctCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("wrong")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "wrong"
                    ? "  border   "
                    : "  "
                }`}
              >
                ✕ ভুল ({wrongCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("skipped")}
                className={`cursor-pointer px-2 py-1 text-[11px] font-black transition ${
                  filterTab === "skipped"
                    ? " "
                    : "  "
                }`}
              >
                — বাদ ({skippedCount})
              </button>
            </div>
          )}
        </div>
        <div className="flex-1 space-y-1.5 overflow-y-auto p-3 text-left sm:p-2 bg-transparent">
          {answersList.length === 0 ? (
            <div className="border border-dashed  py-10 text-center bg-transparent">
              <p className="text-xs font-bold  sm:text-sm">
                এই কুইজটির বিস্তারিত উত্তরপত্র সংরক্ষিত নেই (এটি আপডেটের আগের রেকর্ড)।
              </p>
            </div>
          ) : filteredAnswers.length === 0 ? (
            <div className="border  py-2 text-center bg-transparent">
              <p className="text-xs font-bold ">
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
                      ? " border-l-emerald-600 "
                      : isSkipped
                        ? " border-l-slate-400 "
                        : " border-l-red-600 "
                  }`}
                >
                  <div className="mb-2.5 flex items-start justify-between gap-2 bg-transparent">
                    <p className="text-xs leading-relaxed font-black  sm:text-sm">
                      {originalIndex + 1}. <MathText text={item.question} />
                    </p>
                    <span
                      className={`shrink-0 rounded-none px-2 py-0.5 text-[10px] font-black ${
                        item.isCorrect
                          ? " "
                          : isSkipped
                            ? " "
                            : "  border   "
                      }`}
                    >
                      {item.isCorrect
                        ? "✓ সঠিক"
                        : isSkipped
                          ? "— উত্তর দেননি"
                          : "✕ ভুল"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 bg-transparent">
                    {(item.options || []).map((opt, optIdx) => {
                      const isStudentChoice = pickedOpt === optIdx;
                      const isRightAnswer = rightOpt === optIdx;

                      let badgeStyle =
                        "  ";
                      if (isRightAnswer) {
                        badgeStyle =
                          "   font-black";
                      } else if (isStudentChoice && !isRightAnswer) {
                        badgeStyle =
                          "   font-bold";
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
                            <span className="shrink-0  px-1.5 py-0.5 text-[9px] font-black ">
                              সঠিক
                            </span>
                          )}
                          {isStudentChoice && !isRightAnswer && (
                            <span className="shrink-0  px-1.5 py-0.5 text-[9px] font-black ">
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
