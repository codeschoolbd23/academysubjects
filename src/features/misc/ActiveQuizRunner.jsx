import { memo } from "react";
import { useNavigate } from "react-router-dom";
import MathText from "./MathText";

function ActiveQuizRunnerBase({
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
  const isLastQuestion = currentIndex + 1 >= activeQuestions.length;
  const hasSelection = selectedOption !== null && selectedOption !== undefined;

  if (isFinished) {
    return (
      <div className="card border-primary/20 bg-base-100 mx-auto my-4 w-full max-w-md space-y-3 rounded-3xl border p-6 text-center shadow-xl">
        <span className="badge badge-warning badge-md text-neutral mx-auto font-black">
          🎉 কুইজ সম্পন্ন হয়েছে!
        </span>

        <div className="text-primary text-base font-black sm:text-lg">
          {selectedSubject?.title}{" "}
          {selectedQuizBank?.title ? `(${selectedQuizBank.title})` : ""}
        </div>
        <p className="text-base-content/70 text-xs font-bold">
          আপনার অর্জিত স্কোর
        </p>

        <div className="border-primary/15 bg-base-200/70 my-2 rounded-2xl border py-4">
          <span className="text-secondary text-4xl font-black">{score}</span>
          <span className="text-primary text-xl font-black">
            {" "}
            / {activeQuestions.length}
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onRestartQuiz(selectedQuizBank)}
            className="btn btn-sm btn-outline btn-primary rounded-full font-black"
          >
            🔄 আবার দিন
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin/profile" : "/results")}
            className="btn btn-sm btn-primary rounded-full font-black text-white"
          >
            📊 ফলাফল দেখুন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="btn btn-sm btn-secondary rounded-full font-black text-white"
          >
            অন্য সেট নিন
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const progressPct = Math.max(
    0,
    Math.min(100, (timeLeft / (timeLimit || 30)) * 100),
  );
  const badgeLetters = ["ক", "খ", "গ", "ঘ"];

  return (
    <div className="card border-primary/15 bg-base-100 mx-auto w-full max-w-2xl rounded-3xl border p-4 text-left shadow-xl sm:p-6">
      {/* ?? ???????? ? ?????? ??? */}
      <div
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-white shadow-md"
      >
        <button
          type="button"
          onClick={onExitQuiz}
          className="btn btn-xs sm:btn-sm rounded-full border-white/30 bg-white/15 font-black text-white hover:bg-white/25"
        >
          ← ফিরে যান
        </button>

        <div className="flex items-center gap-2">
          <span className="badge badge-md border-white/30 bg-white/15 font-black text-white">
            প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
          </span>
          <span
            className={`badge badge-md font-black ${
              timeLeft <= 10
                ? "badge-error animate-pulse text-white"
                : "badge-warning text-neutral"
            }`}
          >
            ⏱ {timeLeft} সেকেন্ড
          </span>
        </div>
      </div>

      {/* ???? ? ???? ??? ????? */}
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <span className="badge badge-primary badge-outline badge-sm font-black">
          📘 {selectedSubject?.title}
        </span>
        {selectedQuizBank?.title && (
          <span className="badge badge-secondary badge-outline badge-sm font-black">
            {selectedQuizBank.title}
          </span>
        )}
      </div>

      {/* ?????? ????????? ??? */}
      <div className="bg-base-200 mb-4 h-2 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${progressPct}%`,
            background:
              timeLeft <= 10
                ? "#dc2626"
                : "linear-gradient(90deg, #000080 0%, #d611d0 60%, #ff4500 100%)",
          }}
        />
      </div>

      {/* ??? ?????? */}
      <p className="text-primary m-0 mb-4 text-base leading-relaxed font-black sm:text-lg">
        {currentIndex + 1}. <MathText text={currentQuestion.question} />
      </p>

      {/* ?????-????? ??????????? ???? ???????? (?, ?, ?, ?) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          return (
            <button
              key={idx}
              type="button"
              onPointerDown={() => setSelectedOption(idx)}
              onClick={() => setSelectedOption(idx)}
              className="text-primary flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-xl px-2 py-2 text-left text-sm font-bold select-none active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`badge badge-md aspect-square shrink-0 rounded-full p-0 text-xs font-black ${
                    isSelected
                      ? "badge-primary border-primary border-2 text-white shadow-xs"
                      : "badge-outline badge-primary bg-base-100 text-primary border-2"
                  }`}
                >
                  {badgeLetters[idx] || idx + 1}
                </span>
                <span
                  className={`leading-snug ${isSelected ? "text-secondary font-black" : "text-primary font-bold"}`}
                >
                  <MathText text={option} />
                </span>
              </div>

              {isSelected && (
                <span className="shrink-0 text-xs font-black text-emerald-600">
                  ✓ নির্বাচিত
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ????? ?????? / ??????? ?????? ??? */}
      <div
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-white shadow-md"
      >
        <span className="text-xs font-black text-amber-200">
          {hasSelection
            ? "✅ উত্তর নির্বাচিত হয়েছে"
            : "👆 যেকোনো একটি উত্তর নির্বাচন করুন"}
        </span>

        <button
          type="button"
          disabled={!hasSelection}
          onClick={onNextQuestion}
          className="btn btn-sm btn-warning text-neutral rounded-full px-5 font-black shadow-sm disabled:opacity-50"
        >
          {isLastQuestion ? "✓ কুইজ জমা দিন" : "পরবর্তী প্রশ্ন (NEXT) →"}
        </button>
      </div>
    </div>
  );
}

const ActiveQuizRunner = memo(ActiveQuizRunnerBase);
export default ActiveQuizRunner;
