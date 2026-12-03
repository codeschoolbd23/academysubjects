import MathText from "../json/MathText";

export default function AnswerReviewModal({ result, onClose }) {
  if (!result) return null;

  const answersList =
    result.answers ||
    result.answerSheet ||
    result.reviewAnswers ||
    result.questions ||
    result.details ||
    [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 font-sans backdrop-blur-xs sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        {/* মডাল হেডার */}
        <div className="flex items-center justify-between bg-[#000080] px-4 py-3 text-white">
          <div>
            <h3 className="text-sm font-semibold md:text-lg">
              শিক্ষার্থীর উত্তরপত্র
            </h3>
            <p className="mt-0.5 text-xs text-amber-300">
              বিষয়: {result.subjectTitle || result.quizTitle || "জব মডেল টেস্ট"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25 sm:text-sm"
          >
            ✕ বন্ধ করুন
          </button>
        </div>

        {/* স্কোর সারাংশ বার */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-slate-100 px-4 py-3 text-sm sm:px-6">
          <span className="font-semibold text-gray-700">
            মোট প্রশ্ন: {result.total}টি
          </span>
          <span className="font-bold text-[#16697a]">
            প্রাপ্ত নম্বর: {result.score} / {result.total}
          </span>
        </div>

        {/* প্রশ্ন ও উত্তরের তালিকা */}
        <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-5">
          {answersList.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-gray-500">
                এই কুইজটির বিস্তারিত উত্তরপত্র সংরক্ষিত নেই (এটি আপডেটের আগের রেকর্ড)।
              </p>
            </div>
          ) : (
            answersList.map((item, index) => {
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
                  key={index}
                  className={`rounded-xl border p-3.5 sm:p-4 ${
                    item.isCorrect
                      ? "border-emerald-200 bg-emerald-50/50"
                      : isSkipped
                        ? "border-slate-200 bg-slate-50"
                        : "border-red-200 bg-red-50/50"
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <p className="text-sm leading-relaxed font-bold text-gray-900">
                      {index + 1}. <MathText text={item.question} />
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        item.isCorrect
                          ? "bg-emerald-100 text-emerald-800"
                          : isSkipped
                            ? "bg-slate-200 text-slate-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.isCorrect
                        ? "✓ সঠিক"
                        : isSkipped
                          ? "— উত্তর দেননি"
                          : "✕ ভুল"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(item.options || []).map((opt, optIdx) => {
                      const isStudentChoice = pickedOpt === optIdx;
                      const isRightAnswer = rightOpt === optIdx;

                      let badgeStyle = "bg-white border-gray-200 text-gray-700";
                      if (isRightAnswer) {
                        badgeStyle =
                          "bg-emerald-100 border-emerald-400 text-emerald-900 font-bold";
                      } else if (isStudentChoice && !isRightAnswer) {
                        badgeStyle =
                          "bg-red-100 border-red-400 text-red-900 font-semibold";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center justify-between gap-1 rounded-lg border px-3 py-2.5 text-xs ${badgeStyle}`}
                        >
                          <span>
                            {["ক", "খ", "গ", "ঘ"][optIdx]}.{" "}
                            <MathText text={opt} />
                          </span>
                          {isRightAnswer && (
                            <span className="shrink-0 text-[10px] font-bold text-emerald-700">
                              (সঠিক)
                            </span>
                          )}
                          {isStudentChoice && !isRightAnswer && (
                            <span className="shrink-0 text-[10px] font-bold text-red-700">
                              (শিক্ষার্থীর উত্তর)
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
