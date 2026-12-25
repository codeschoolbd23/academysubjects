import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import MathText from "../../features/misc/MathText";
import Footer from "../../components/shared/Footer";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";

export default function StudentAnswerSheetPage() {
  const { resultId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (result || !resultId) return;
    getDoc(doc(db, "results", resultId))
      .then((snap) => {
        if (snap.exists()) setResult({ id: snap.id, ...snap.data() });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [result, resultId]);

  const rawList =
    result?.answers ||
    result?.answerSheet ||
    result?.reviewAnswers ||
    result?.questions ||
    result?.details ||
    [];

  const processed = rawList.map((item, idx) => {
    const picked =
      item.selectedOption !== undefined ? item.selectedOption : item.userAnswer;
    const right =
      item.correctAnswer !== undefined ? item.correctAnswer : item.answer;
    const isSkipped = picked === null || picked === undefined || picked < 0;
    const isCorrect = Boolean(
      item.isCorrect || (!isSkipped && picked === right),
    );
    return { ...item, idx, picked, right, isSkipped, isCorrect };
  });

  const correctCount = processed.filter((x) => x.isCorrect).length;
  const skippedCount = processed.filter((x) => x.isSkipped).length;
  const wrongCount = Math.max(
    0,
    processed.length - correctCount - skippedCount,
  );

  const visibleList = processed.filter((x) => {
    if (filter === "correct") return x.isCorrect;
    if (filter === "wrong") return !x.isCorrect && !x.isSkipped;
    if (filter === "skipped") return x.isSkipped;
    return true;
  });

  const letters = ["ক", "খ", "গ", "ঘ"];

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col text-left font-sans">
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-3 py-5 sm:px-5">
        {loading ? (
          <MedhaPulseLoader fullScreen={false} text="উত্তরপত্র লোড হচ্ছে..." />
        ) : !result ? (
          <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-8 text-center shadow-md">
            <p className="text-primary text-sm font-semibold">
              উত্তরপত্র খুঁজে পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/results")}
              className="btn btn-sm btn-primary mx-auto rounded-full font-semibold text-white"
            >
              ← ফলাফলে ফিরে যান
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="card overflow-hidden rounded-3xl border border-amber-400/50 text-white shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => navigate("/results")}
                    className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
                  >
                    ← ফলাফল তালিকা
                  </button>
                  <h1 className="pt-1 text-base font-semibold sm:text-xl">
                    {result.quizTitle || "মডেল টেস্ট উত্তরপত্র"}
                  </h1>
                  <p className="text-xs font-semibold text-amber-200">
                    বিষয়: {result.subjectTitle || "সাধারণ বিষয়"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(result.isBasicStudent ||
                    result.examMode === "Basic Student") && (
                    <span className="badge badge-lg badge-info font-semibold text-white shadow-xs">
                      Basic Student
                    </span>
                  )}
                  <span className="badge badge-lg badge-warning text-neutral px-4 py-3 text-xs font-semibold">
                    নম্বর: {result.score} / {result.total}
                  </span>
                </div>
              </div>
            </div>

            <div className="card border-primary/15 bg-base-100 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 shadow-xs">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${filter === "all" ? "btn-primary text-white" : "btn-outline btn-primary"}`}
                >
                  সব ({processed.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("correct")}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${filter === "correct" ? "btn-success text-white" : "btn-outline btn-success"}`}
                >
                  ✓ সঠিক ({correctCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("wrong")}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${filter === "wrong" ? "btn-error text-white" : "btn-outline btn-error"}`}
                >
                  ✕ ভুল ({wrongCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("skipped")}
                  className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${filter === "skipped" ? "btn-neutral text-white" : "btn-outline"}`}
                >
                  — বাদ ({skippedCount})
                </button>
              </div>
            </div>

            <div className="card border-primary/15 bg-base-100 space-y-4 rounded-3xl border p-4 shadow-md sm:p-6">
              {visibleList.length === 0 ? (
                <p className="text-base-content/60 py-8 text-center text-xs font-bold">
                  এই ক্যাটাগরিতে কোনো প্রশ্ন নেই।
                </p>
              ) : (
                visibleList.map((item) => (
                  <div
                    key={item.idx}
                    className="border-base-200 border-b pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <p className="text-primary text-xs leading-relaxed font-semibold sm:text-sm">
                        {item.idx + 1}. <MathText text={item.question} />
                      </p>
                      <span
                        className={`badge badge-xs shrink-0 font-semibold ${item.isCorrect ? "badge-success text-white" : item.isSkipped ? "badge-ghost" : "badge-error text-white"}`}
                      >
                        {item.isCorrect
                          ? "✓ সঠিক"
                          : item.isSkipped
                            ? "— বাদ"
                            : "✕ ভুল"}
                      </span>
                    </div>

                    <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-1.5 p-0 sm:grid-cols-2">
                      {(item.options || []).map((opt, optIdx) => {
                        const isRight = item.right === optIdx;
                        const isWrong = item.picked === optIdx && !isRight;
                        return (
                          <li
                            key={optIdx}
                            style={{
                              backgroundColor: isRight
                                ? "#dcfce7"
                                : isWrong
                                  ? "#fee2e2"
                                  : "transparent",
                            }}
                            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold sm:text-sm ${isRight ? "text-emerald-900" : isWrong ? "text-red-900" : "text-primary"}`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={`badge badge-sm aspect-square shrink-0 rounded-full p-0 font-semibold ${isRight ? "badge-success text-white" : isWrong ? "badge-error text-white" : "badge-outline badge-primary"}`}
                              >
                                {letters[optIdx] || optIdx + 1}
                              </span>
                              <span className="leading-snug">
                                <MathText text={opt} />
                              </span>
                            </span>
                            {isRight && (
                              <span className="shrink-0 text-xs font-semibold text-emerald-800">
                                ✓ সঠিক
                              </span>
                            )}
                            {isWrong && (
                              <span className="shrink-0 text-xs font-semibold text-red-800">
                                ✕ ভুল
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {item.explanation && (
                      <div className="bg-base-200/75 text-base-content/85 mt-2 rounded-xl px-3 py-2 text-xs font-medium">
                        <strong className="text-primary font-semibold">
                          ব্যাখ্যা:
                        </strong>{" "}
                        <MathText text={item.explanation} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
