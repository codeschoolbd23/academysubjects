import StudentGlobalHeader from "../../components/shared/StudentGlobalHeader.jsx";
import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import MathText from "../../features/misc/MathText";
import Footer from "../../components/shared/Footer";

export default function StudentAnswerSheetPage() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [result, setResult] = useState(() => location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!resultId) return;
    getDoc(doc(db, "results", resultId))
      .then((snap) => {
        if (snap.exists()) setResult({ id: snap.id, ...snap.data() });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [resultId]);

  const answers =
    result?.answers ||
    result?.answerSheet ||
    result?.reviewAnswers ||
    result?.questions ||
    result?.details ||
    [];

  const processed = answers.map((item, idx) => {
    const opts = Array.isArray(item.options) ? item.options : [];
    const userIdx =
      item.selectedOption !== undefined
        ? item.selectedOption
        : item.userAnswer !== undefined
        ? item.userAnswer
        : item.pickedOption;
    const isSkipped = userIdx === null || userIdx === undefined || Number(userIdx) < 0;

    let correctIdx =
      item.correctIndex !== undefined
        ? item.correctIndex
        : item.correctOption !== undefined
        ? item.correctOption
        : item.correctAnswer !== undefined
        ? item.correctAnswer
        : item.answer;

    if (typeof correctIdx === "string" && isNaN(Number(correctIdx))) {
      const foundIdx = opts.findIndex((o) => String(o).trim() === correctIdx.trim());
      if (foundIdx !== -1) correctIdx = foundIdx;
    }
    if ((correctIdx === undefined || correctIdx === null) && item.isCorrect === true && !isSkipped) {
      correctIdx = Number(userIdx);
    }

    const isCorrect =
      typeof item.isCorrect === "boolean"
        ? item.isCorrect
        : !isSkipped && correctIdx !== undefined && Number(userIdx) === Number(correctIdx);

    return { ...item, idx, opts, correctIdx, userIdx, isSkipped, isCorrect };
  });

  const correctCount = processed.filter((x) => x.isCorrect).length;
  const skippedCount = processed.filter((x) => x.isSkipped).length;
  const wrongCount = Math.max(0, processed.length - correctCount - skippedCount);

  const visibleItems = processed.filter((x) => {
    if (filter === "correct") return x.isCorrect;
    if (filter === "wrong") return !x.isCorrect && !x.isSkipped;
    if (filter === "skipped") return x.isSkipped;
    return true;
  });

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <StudentGlobalHeader />
      <main className="answer-sheet-paper mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-20 text-left">
        {/* ???????????? ????? ??????? ??? */}
        <div className="p-4 sm:p-5" style={{ background: "#ffffff" }}>
          <div style={{ background: "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)", color: "#ffffff" }} className="mp-reader-topbar flex flex-wrap items-center justify-between gap-2 flex items-center justify-between px-3 py-2 shadow-md">
            <button
              type="button"
              onClick={() => navigate("/results")}
              className="!rounded-full inline-flex h-8 items-center gap-1.5 px-4 text-xs font-black uppercase"
            >
              ← ফলাফলে ফিরে যান
            </button>

            {result && (
              <span className="px-3 py-1 text-xs font-black" style={{ color: "#000080" }}>
                প্রাপ্ত নম্বর: {result.score ?? correctCount} / {result.total ?? result.totalQuestions ?? processed.length}
              </span>
            )}
          </div>

          <div className="mt-3 text-center">
          <div className="text-lg font-black tracking-wide uppercase sm:text-2xl" style={{ color: "#000080" }}>
            MEDHAPULSE INSTITUTE
          </div>
          <div className="mt-0.5 text-xs font-extrabold tracking-widest uppercase" style={{ color: "#475569" }}>ESTB: 2026</div>
        </div>
          {result && (
            <p className="mt-1 text-center text-xs font-bold" style={{ color: "#000080" }}>
            বিষয়: {(() => {
              const sub = String(result.subjectTitle || result.subject || "সাধারণ বিষয়").trim();
              const qz = String(result.quizTitle || "").trim();
              return qz && qz.toLowerCase() !== sub.toLowerCase() ? `${sub} • ${qz}` : sub;
            })()}
          </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setFilter("all")} className="!rounded-full h-8 px-4 text-xs font-black uppercase">
              সব ({processed.length})
            </button>
            <button type="button" onClick={() => setFilter("correct")} className="!rounded-full h-8 px-4 text-xs font-black uppercase">
              ✓ সঠিক ({correctCount})
            </button>
            <button type="button" onClick={() => setFilter("wrong")} className="!rounded-full h-8 px-4 text-xs font-black uppercase">
              ✕ ভুল ({wrongCount})
            </button>
            <button type="button" onClick={() => setFilter("skipped")} className="!rounded-full h-8 px-4 text-xs font-black uppercase">
              — বাদ ({skippedCount})
            </button>
          </div>
        </div>

        {/* ?????? ???????????? ? ???? ?????? ? ???? */}
        {loading ? (
          <div className="p-8 text-center text-sm font-black" style={{ background: "#ffffff", color: "#000080" }}>
            উত্তরপত্র লোড হচ্ছে...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-8 text-center text-sm font-bold" style={{ background: "#ffffff", color: "#475569" }}>
            এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2" style={{ background: "#ffffff" }}>
            {visibleItems.map((q) => {
              const letters = ["ক", "খ", "গ", "ঘ"];
              return (
                <div
                  key={q.idx}
                  className="px-4 py-3.5 sm:px-5"
                  style={{ background: "#ffffff" }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold leading-snug" style={{ color: "#0f172a" }}>
                      <span className="font-black" style={{ color: "#000080" }}>{q.idx + 1}. </span>
                      <MathText text={q.question || ""} />
                    </div>
                    <span className="shrink-0 text-[11px] font-bold" style={{ color: q.isCorrect ? "#166534" : q.isSkipped ? "#64748b" : "#991b1b" }}>
                      {q.isCorrect ? "✓ সঠিক" : q.isSkipped ? "— বাদ" : "✕ ভুল"}
                    </span>
                  </div>

                  {/* ????????? ?????? ???????????? ???????? */}
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                    {q.opts.map((opt, oIdx) => {
                      const isRight = q.correctIdx !== undefined && q.correctIdx !== null && Number(q.correctIdx) === oIdx;
                      const isUserPicked = !q.isSkipped && Number(q.userIdx) === oIdx;
                      const isWrongPicked = isUserPicked && !isRight && !q.isCorrect;
                      const stateClass = isRight ? "answer-opt-correct" : isWrongPicked ? "answer-opt-wrong" : "answer-opt-neutral";

                      return (
                        <div
                          key={oIdx}
                          className={`flex items-center justify-between gap-2 px-2 py-1 text-xs font-medium ${stateClass}`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="answer-opt-letter flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                              {letters[oIdx] || oIdx + 1}
                            </span>
                            <span className="leading-snug">
                              <MathText text={opt} />
                            </span>
                          </div>
                          {(isRight || isWrongPicked) && (
                            <span className="shrink-0 text-xs font-black">
                              {isRight ? "✓" : "✕"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="mt-2 px-2 py-1 text-[11px] font-normal" style={{ color: "#475569" }}>
                      <strong style={{ color: "#000080" }}>ব্যাখ্যা: </strong>
                      <MathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}