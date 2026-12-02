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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 font-sans">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden border border-gray-200">
        {/* মডাল হেডার */}
        <div className="bg-[#000080] text-white px-4 py-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold md:text-lg text-sm">
              শিক্ষার্থীর উত্তরপত্র
            </h3>
            <p className="text-xs text-amber-300 mt-0.5">
              বিষয়:{" "}
              {result.subjectTitle || result.quizTitle || "জব মডেল টেস্ট"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
          >
            ✕ বন্ধ করুন
          </button>
        </div>

        {/* স্কোর সারাংশ বার */}
        <div className="bg-slate-100 px-4 sm:px-6 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-gray-700">
            মোট প্রশ্ন: {result.total}টি
          </span>
          <span className="font-bold text-[#16697a]">
            প্রাপ্ত নম্বর: {result.score} / {result.total}
          </span>
        </div>

        {/* প্রশ্ন ও উত্তরের তালিকা */}
        <div className="p-3 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {answersList.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-gray-500">
                এই কুইজটির বিস্তারিত উত্তরপত্র সংরক্ষিত নেই (এটি আপডেটের আগের
                রেকর্ড)।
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
                  className={`p-3.5 sm:p-4 rounded-xl border ${
                    item.isCorrect
                      ? "bg-emerald-50/50 border-emerald-200"
                      : isSkipped
                        ? "bg-slate-50 border-slate-200"
                        : "bg-red-50/50 border-red-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <p className="font-bold text-gray-900 text-sm leading-relaxed">
                      {index + 1}. <MathText text={item.question} />
                    </p>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                          className={`text-xs px-3 py-2.5 rounded-lg border flex items-center justify-between gap-1 ${badgeStyle}`}
                        >
                          <span>
                            {["ক", "খ", "গ", "ঘ"][optIdx]}.{" "}
                            <MathText text={opt} />
                          </span>
                          {isRightAnswer && (
                            <span className="text-[10px] text-emerald-700 font-bold shrink-0">
                              (সঠিক)
                            </span>
                          )}
                          {isStudentChoice && !isRightAnswer && (
                            <span className="text-[10px] text-red-700 font-bold shrink-0">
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
