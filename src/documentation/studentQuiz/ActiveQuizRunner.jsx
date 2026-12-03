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
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-lg">
        <div className="mb-6 flex h-14 w-full items-center justify-center rounded-xl bg-linear-to-r from-blue-400 to-orange-500">
          <span className="text-lg font-semibold text-gray-900">
            কুইজ সম্পন্ন হয়েছে!
          </span>
        </div>

        <h2 className="text-xl font-semibold text-gray-900">
          {selectedSubject.title} ({selectedQuizBank.title})
        </h2>
        <p className="mt-1 text-sm text-gray-500">আপনার অর্জিত স্কোর</p>

        <div className="my-6 rounded-2xl bg-slate-100 py-5">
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
            className="rounded-xl bg-[#16697a] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115361]"
          >
            আবার দিন
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin/profile" : "/profile")}
            className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-amber-500"
          >
            প্রোফাইলে ফলাফল দেখুন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            অন্য কুইজ সেট বেছে নিন
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="w-full max-w-xl rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-lg sm:p-8">
      <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <span className="text-xs font-semibold text-orange-600">
            {selectedSubject.title} • {selectedQuizBank.title}
          </span>
          <h2 className="mt-0.5 text-sm font-semibold text-gray-700">
            প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
          </h2>
        </div>

        <div
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            timeLeft <= 10
              ? "animate-pulse bg-red-100 text-red-600"
              : "bg-slate-100 text-gray-800"
          }`}
        >
          ⏱ {timeLeft} সেকেন্ড
        </div>
      </div>

      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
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
              className={`flex w-full items-center gap-2 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                isSelected
                  ? "border-[#16697a] bg-[#16697a]/10 text-[#16697a]"
                  : "border-gray-200 bg-slate-50 text-gray-800 hover:bg-slate-100"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  isSelected
                    ? "bg-[#16697a] text-white"
                    : "border border-gray-300 bg-white text-gray-600"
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
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← কুইজ সেটে ফিরুন
        </button>

        <button
          type="button"
          disabled={selectedOption === null}
          onClick={() => onNextQuestion(false)}
          className="rounded-xl bg-[#16697a] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#115361] disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {currentIndex + 1 === activeQuestions.length
            ? "ফলাফল দেখুন"
            : "পরবর্তী প্রশ্ন"}
        </button>
      </div>
    </div>
  );
}
