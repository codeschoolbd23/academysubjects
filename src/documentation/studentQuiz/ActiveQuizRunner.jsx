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
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
        <div className="w-full h-14 rounded-xl bg-linear-to-r from-blue-400 to-orange-500 flex items-center justify-center mb-6">
          <span className="text-gray-900 font-semibold text-lg">
            কুইজ সম্পন্ন হয়েছে!
          </span>
        </div>

        <h2 className="text-xl font-semibold text-gray-900">
          {selectedSubject.title} ({selectedQuizBank.title})
        </h2>
        <p className="text-sm text-gray-500 mt-1">আপনার অর্জিত স্কোর</p>

        <div className="my-6 py-5 bg-slate-100 rounded-2xl">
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
            className="bg-[#16697a] hover:bg-[#115361] text-white font-medium text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            আবার দিন
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin/profile" : "/profile")}
            className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            প্রোফাইলে ফলাফল দেখুন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="bg-white hover:bg-gray-50 text-gray-800 font-medium text-sm px-5 py-2.5 rounded-xl border border-gray-200 cursor-pointer"
          >
            অন্য কুইজ সেট বেছে নিন
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8 text-left">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
        <div>
          <span className="text-xs font-semibold text-orange-600">
            {selectedSubject.title} • {selectedQuizBank.title}
          </span>
          <h2 className="text-sm font-semibold text-gray-700 mt-0.5">
            প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
          </h2>
        </div>

        <div
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
            timeLeft <= 10
              ? "bg-red-100 text-red-600 animate-pulse"
              : "bg-slate-100 text-gray-800"
          }`}
        >
          ⏱ {timeLeft} সেকেন্ড
        </div>
      </div>

      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-6">
        <div
          className={`h-full transition-all duration-1000 ${
            timeLeft <= 10 ? "bg-red-500" : "bg-[#16697a]"
          }`}
          style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
        />
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-5 leading-relaxed">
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
              className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition flex items-center gap-2 cursor-pointer ${
                isSelected
                  ? "bg-[#16697a]/10 border-[#16697a] text-[#16697a]"
                  : "bg-slate-50 border-gray-200 text-gray-800 hover:bg-slate-100"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                  isSelected
                    ? "bg-[#16697a] text-white"
                    : "bg-white border border-gray-300 text-gray-600"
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

      <div className="flex items-center justify-between mt-7 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onExitQuiz}
          className="text-sm text-gray-500 hover:text-gray-800 cursor-pointer"
        >
          ← কুইজ সেটে ফিরুন
        </button>

        <button
          type="button"
          disabled={selectedOption === null}
          onClick={() => onNextQuestion(false)}
          className="bg-[#16697a] hover:bg-[#115361] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium text-sm px-6 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
        >
          {currentIndex + 1 === activeQuestions.length
            ? "ফলাফল দেখুন"
            : "পরবর্তী প্রশ্ন"}
        </button>
      </div>
    </div>
  );
}
