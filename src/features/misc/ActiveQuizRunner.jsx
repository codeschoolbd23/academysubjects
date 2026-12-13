import StudentGlobalHeader from "../../components/shared/StudentGlobalHeader.jsx";
import { useNavigate } from "react-router-dom";
import MathText from "./MathText";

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
  const isLastQuestion = currentIndex + 1 >= activeQuestions.length;
  const hasSelection = selectedOption !== null && selectedOption !== undefined;

  if (isFinished) {
    return (
      <div className="mx-auto w-full max-w-md rounded-2xl p-6 text-center shadow-lg" style={{ background: "rgba(255, 255, 255, 0.94)", backdropFilter: "blur(24px)" }}>
      <StudentGlobalHeader />
        <div className="mb-2 flex h-12 w-full items-center justify-center">
          <span className="text-xl font-black uppercase" style={{ color: "#000080" }}>
            🎉 কুইজ সম্পন্ন হয়েছে!
          </span>
        </div>

        <div className="text-base font-black" style={{ color: "#000080" }}>
          {selectedSubject?.title} ({selectedQuizBank?.title})
        </div>
        <p className="mt-1 text-xs font-bold" style={{ color: "#334155" }}>আপনার অর্জিত স্কোর</p>

        <div className="my-4 py-2">
          <span className="text-4xl font-black" style={{ color: "#d611d0" }}>
            {score}
          </span>
          <span className="text-xl font-black" style={{ color: "#000080" }}>
            {" "}/ {activeQuestions.length}
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => onRestartQuiz(selectedQuizBank)}
            className="!rounded-full h-9 px-4 text-xs font-black uppercase"
          >
            🔄 আবার দিন
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin/profile" : "/results")}
            className="!rounded-full h-9 px-4 text-xs font-black uppercase"
          >
            📊 ফলাফল দেখুন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="!rounded-full h-9 px-4 text-xs font-black uppercase"
          >
            অন্য সেট নিন
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const progressPct = Math.max(0, Math.min(100, (timeLeft / (timeLimit || 30)) * 100));

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl p-4 text-left sm:p-6" style={{ background: "rgba(255, 255, 255, 0.88)", backdropFilter: "blur(24px)", boxShadow: "0 12px 32px -6px rgba(0, 0, 128, 0.14)" }}>
      {/* ????? ???????? ? ?????? ??? */}
      <div style={{ background: "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)", color: "#ffffff" }} className="mp-reader-topbar mb-3 flex flex-wrap items-center justify-between gap-2 flex items-center justify-between px-3 py-2 shadow-md">
        <button
          type="button"
          onClick={onExitQuiz}
          className="!rounded-full inline-flex h-8 items-center gap-1.5 px-3.5 text-xs font-black uppercase"
        >
          <span>← ফিরে যান</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full px-3 py-1 text-xs font-black" style={{ background: "rgba(0, 0, 128, 0.08)", color: "#000080" }}>
            প্রশ্ন {currentIndex + 1} / {activeQuestions.length}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-black ${timeLeft <= 10 ? "animate-pulse" : ""}`}
            style={{
              background: timeLeft <= 10 ? "rgba(220, 38, 38, 0.14)" : "rgba(214, 17, 208, 0.12)",
              color: timeLeft <= 10 ? "#dc2626" : "#d611d0",
            }}
          >
            ⏱ {timeLeft} সেকেন্ড
          </span>
        </div>
      </div>

      {/* ???? ? ???? ??? ????? */}
      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black" style={{ background: "rgba(0, 0, 128, 0.06)", color: "#000080" }}>
        <span>📘</span>
        <span>{selectedSubject?.title} • {selectedQuizBank?.title}</span>
      </div>

      {/* ?????? ????????? ??? */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full" style={{ background: "rgba(0, 0, 128, 0.1)" }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${progressPct}%`,
            background: timeLeft <= 10 ? "#dc2626" : "linear-gradient(90deg, #000080 0%, #d611d0 60%, #ff4500 100%)",
          }}
        />
      </div>

      {/* ?????? ??????? */}
      <div className="mb-4 text-base leading-relaxed font-black sm:text-lg" style={{ color: "#000080" }}>
        {currentIndex + 1}. <MathText text={currentQuestion.question} />
      </div>

      {/* ??????? ???? ????????? (?, ?, ?, ?) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const badgeLetters = ["ক", "খ", "গ", "ঘ"];
          const badgeColors = ["#dc2626", "#16a34a", "#2563eb", "#d611d0"];

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedOption(idx)}
              style={{
                background: isSelected
                  ? "linear-gradient(135deg, #000080 0%, #4c1d95 55%, #d611d0 100%)"
                  : "rgba(255, 255, 255, 0.96)",
                color: isSelected ? "#ffffff" : "#000080",
                WebkitTextFillColor: isSelected ? "#ffffff" : "#000080",
                boxShadow: isSelected
                  ? "0 10px 24px -6px rgba(214, 17, 208, 0.38)"
                  : "0 3px 12px -3px rgba(0, 0, 128, 0.08)",
              }}
              className={`group flex w-full cursor-pointer items-center justify-between gap-3 !rounded-2xl px-4 py-3 text-left text-sm font-bold transition-none`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                style={{
                  backgroundColor: isSelected ? "#000080" : "transparent",
                  boxShadow: isSelected ? "none" : "inset 0 0 0 2px #000080",
                  color: isSelected ? "#ffffff" : "#000080",
                  WebkitTextFillColor: isSelected ? "#ffffff" : "#000080",
                }}
                  className={`option-circle-badge ${isSelected ? "option-circle-selected" : ""} flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black transition-none`}
                >
                  {badgeLetters[idx] || idx + 1}
                </span>
                <span
                  style={{
                    color: isSelected ? "#ffffff" : "#000080",
                    WebkitTextFillColor: isSelected ? "#ffffff" : "#000080",
                  }}
                  className="text-sm font-bold leading-snug"
                >
                  <MathText text={option} />
                </span>
              </div>

              {isSelected && (
                <span
                  style={{ color: "#fef08a", WebkitTextFillColor: "#fef08a" }}
                  className="shrink-0 text-xs font-black uppercase"
                >
                  ✓ নির্বাচিত
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ????? ??????? ?????? (Next) ?? ?????? ???? */}
      <div className="mt-5 flex items-center justify-between gap-3 pt-2">
        <span className="text-xs font-bold" style={{ color: "#475569" }}>
          {hasSelection
            ? "✅ উত্তর নির্বাচিত হয়েছে"
            : "যেকোনো একটি অপশন বেছে নিন"}
        </span>

        <button
          type="button"
          onClick={onNextQuestion}
          disabled={!hasSelection}
          style={{
            opacity: hasSelection ? 1 : 0.45,
            cursor: hasSelection ? "pointer" : "not-allowed",
          }}
          className="!rounded-full inline-flex h-10 items-center gap-2 px-6 text-xs font-black uppercase"
        >
          <span>
            {isLastQuestion
              ? "সাবমিট ও ফলাফল দেখুন ✓"
              : "পরবর্তী প্রশ্ন (NEXT) →"}
          </span>
        </button>
      </div>
    </div>
  );
}