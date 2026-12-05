import { useNavigate } from "react-router-dom";
import MathText from "../json/MathText";

export default function ActiveQuizRunner({
  selectedSubject,
  selectedQuizBank,
  activeQuestions,
  currentIndex,
  selectedOption,
  setSelectedOption,
  timeLeft,
  timeLimit,
  score,
  isFinished,
  isAdmin,
  onNextQuestion,
  onExitQuiz,
  onRestartQuiz,
}) {
  const navigate = useNavigate();
  const currentQuestion = activeQuestions[currentIndex];

  if (isFinished) {
    return (
      <div className="w-full max-w-md rounded-none border border-gray-100 bg-white p-8 text-center shadow-lg">
        <div className="mb-6 flex h-14 w-full items-center justify-center rounded-none bg-linear-to-r from-blue-400 to-orange-500">
          <span className="text-lg font-semibold text-gray-900">
            কুইজ সম্পন্ন হয়েছে!
          </span>
        </div>

        <h2 className="text-xl font-semibold text-gray-900">
          {selectedSubject.title} ({selectedQuizBank.title})
        </h2>
        <p className="mt-1 text-sm text-gray-500">আপনার অর্জিত স্কোর</p>

        <div className="my-6 rounded-none bg-slate-100 py-5">
          <span className="text-4xl font-extrabold text-[#16697a]">
            {score}
          </span>
          <span className="text-xl font-semibold text-gray-500">
            {" "}
            / {activeQuestions.length}
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => onRestartQuiz(selectedQuizBank)}
            className="rounded-none bg-[#16697a] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115361]"
          >
            আবার দিন
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin/profile" : "/profile")}
            className="rounded-none bg-amber-400 px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-amber-500"
          >
            প্রোফাইলে ফলাফল দেখুন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="rounded-none border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            অন্য কুইজ সেট বেছে নিন
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-none border-2 border-[#000080]/20 bg-white text-left shadow-xl">
      <div className="flex h-1.5 w-full">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-amber-400" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-emerald-600" />
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={onExitQuiz}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-[#000080]/25 bg-slate-100 px-3 py-1.5 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
          >
            <span>←</span>
            <span>ফিরে যান</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-none bg-[#000080] px-2.5 py-1 text-xs font-black text-yellow-300">
              প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
            </span>

            <div
              className={`rounded-none px-3 py-1 text-xs font-black shadow-2xs ${
                timeLeft <= 10
                  ? "animate-pulse bg-red-600 text-white"
                  : "border border-amber-300 bg-amber-50 text-[#000080]"
              }`}
            >
              ⏱ {timeLeft} সেকেন্ড
            </div>
          </div>
        </div>

        <div className="mb-2.5 inline-block rounded-none border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-700">
          📘 {selectedSubject.title} • {selectedQuizBank.title}
        </div>

        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-none bg-gray-100">
          <div
            className={`h-full transition-all duration-1000 ${
              timeLeft <= 10 ? "bg-red-500" : "bg-[#16697a]"
            }`}
            style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
          />
        </div>

        <h3 className="mb-5 text-lg leading-relaxed font-semibold text-gray-900">
          {currentIndex + 1}. <MathText text={currentQuestion.question} />
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedOption(idx)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-none border-2 px-4 py-3 text-left text-sm font-bold transition-all ${isSelected ? "border-[#000080] bg-gradient-to-r from-[#000080] to-indigo-800 text-white shadow-sm" : "border-slate-200 bg-slate-50/80 text-slate-800 hover:border-[#000080]/50 hover:bg-blue-50/60"}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-none text-xs font-semibold ${
                    isSelected
                      ? "bg-amber-400 font-black text-[#000080]"
                      : "border border-slate-300 bg-white font-black text-[#000080]"
                  }`}
                >
                  {["ক", "খ", "গ", "ঘ"][idx]}
                </span>
                <span>
                  <MathText text={option} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={onExitQuiz}
            className="cursor-pointer rounded-none border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-black text-[#000080] transition hover:bg-red-600 hover:text-white"
          >
            ← কুইজ সেটে ফিরুন
          </button>

          <button
            type="button"
            disabled={selectedOption === null}
            onClick={() => onNextQuestion(false)}
            className="rounded-none bg-[#16697a] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#115361] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {currentIndex + 1 === activeQuestions.length
              ? "ফলাফল দেখুন"
              : "পরবর্তী প্রশ্ন"}
          </button>
        </div>
      </div>
    </div>
  );
}
