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
    <div className="mx-auto w-full max-w-4xl px-2 py-3">
      <div className="card border-primary/25 bg-base-100 mx-auto flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 shadow-2xl">
        <div className="flex h-1.5 w-full shrink-0">
          <div className="bg-primary flex-1" />
          <div className="bg-secondary flex-1" />
          <div className="bg-success flex-1" />
          <div className="bg-warning flex-1" />
        </div>

        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="flex items-center justify-between gap-2 px-4 py-3 text-white"
        >
          <div className="min-w-0 text-left">
            <h3 className="text-sm font-semibold tracking-tight sm:text-base">
              📋 শিক্ষার্থীর বিস্তারিত উত্তরপত্র
            </h3>
            <p className="truncate text-[11px] font-bold text-amber-200">
              বিষয়: {result.subjectTitle || result.quizTitle || "মডেল টেস্ট"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-xs sm:btn-sm btn-error rounded-full font-semibold text-white"
          >
            ✕ বন্ধ করুন
          </button>
        </div>

        <div className="border-base-300 bg-base-200/75 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs">
          <span className="badge badge-primary badge-md font-semibold text-white">
            নম্বর: {result.score} / {result.total}
          </span>

          {answersList.length > 0 && (
            <div className="join flex-wrap">
              <button
                type="button"
                onClick={() => setFilterTab("all")}
                className={`btn btn-xs join-item font-semibold ${filterTab === "all" ? "btn-primary text-white" : "btn-ghost"}`}
              >
                সব ({answersList.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("correct")}
                className={`btn btn-xs join-item font-semibold ${filterTab === "correct" ? "btn-success text-white" : "btn-ghost"}`}
              >
                ✓ সঠিক ({correctCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("wrong")}
                className={`btn btn-xs join-item font-semibold ${filterTab === "wrong" ? "btn-error text-white" : "btn-ghost"}`}
              >
                ✕ ভুল ({wrongCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("skipped")}
                className={`btn btn-xs join-item font-semibold ${filterTab === "skipped" ? "btn-neutral text-white" : "btn-ghost"}`}
              >
                — বাদ ({skippedCount})
              </button>
            </div>
          )}
        </div>

        <div className="bg-base-100 flex-1 space-y-3 overflow-y-auto p-4 text-left">
          {answersList.length === 0 ? (
            <div className="border-base-300 rounded-2xl border-2 border-dashed py-10 text-center">
              <p className="text-base-content/70 text-xs font-bold sm:text-sm">
                এই কুইজটির বিস্তারিত উত্তরপত্র সংরক্ষিত নেই।
              </p>
            </div>
          ) : filteredAnswers.length === 0 ? (
            <div className="border-base-300 rounded-2xl border py-6 text-center">
              <p className="text-base-content/70 text-xs font-bold">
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
                  className="border-base-200 border-b pb-3"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <p className="text-primary text-xs leading-relaxed font-semibold sm:text-sm">
                      {originalIndex + 1}. <MathText text={item.question} />
                    </p>
                    <span
                      className={`badge badge-xs shrink-0 font-semibold ${item.isCorrect ? "badge-success text-white" : isSkipped ? "badge-ghost" : "badge-error text-white"}`}
                    >
                      {item.isCorrect
                        ? "✓ সঠিক"
                        : isSkipped
                          ? "— উত্তর দেননি"
                          : "✕ ভুল"}
                    </span>
                  </div>

                  <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-1.5 p-0 sm:grid-cols-2">
                    {(item.options || []).map((opt, optIdx) => {
                      const isStudentChoice = pickedOpt === optIdx;
                      const isRightAnswer = rightOpt === optIdx;
                      const isWrongChoice = isStudentChoice && !isRightAnswer;
                      const letters = ["ক", "খ", "গ", "ঘ"];

                      return (
                        <li
                          key={optIdx}
                          style={{
                            backgroundColor: isRightAnswer
                              ? "#dcfce7"
                              : isWrongChoice
                                ? "#fee2e2"
                                : "transparent",
                          }}
                          className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold sm:text-sm ${
                            isRightAnswer
                              ? "text-emerald-900"
                              : isWrongChoice
                                ? "text-red-900"
                                : "text-primary"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={`badge badge-sm aspect-square shrink-0 rounded-full p-0 font-semibold ${
                                isRightAnswer
                                  ? "badge-success text-white"
                                  : isWrongChoice
                                    ? "badge-error text-white"
                                    : "badge-outline badge-primary"
                              }`}
                            >
                              {letters[optIdx] || optIdx + 1}
                            </span>
                            <span className="leading-snug">
                              <MathText text={opt} />
                            </span>
                          </span>
                          {isRightAnswer && (
                            <span className="shrink-0 text-xs font-semibold text-emerald-800">
                              ✓ সঠিক
                            </span>
                          )}
                          {isWrongChoice && (
                            <span className="shrink-0 text-xs font-semibold text-red-800">
                              ✕ ভুল
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
