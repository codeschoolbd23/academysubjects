import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import StudentGlobalHeader from "../../components/shared/StudentGlobalHeader";
import QuizVersionToggle, {
  getLocalizedQuestion,
} from "../../features/misc/QuizVersionToggle";
import MathText from "../../features/misc/MathText";
import Footer from "../../components/shared/Footer";

export default function JobExamPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { trackId } = useParams();

  const stateData = location.state || {};
  const jobTrack = stateData.pattern || {
    id: trackId || "bcs",
    title: "জব মডেল টেস্ট",
    negativeMark: 0.25,
  };

  const [questions, setQuestions] = useState(
    Array.isArray(stateData.questions) ? stateData.questions : [],
  );
  const [loading, setLoading] = useState(
    !Array.isArray(stateData.questions) || stateData.questions.length === 0,
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examVersion, setExamVersion] = useState("bn");
  const [timeLeft, setTimeLeft] = useState(
    (Number(stateData.durationMinutes) || 30) * 60,
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({});

  const negativeMarkRate = Number(
    stateData.negativeMark ?? jobTrack.negativeMark ?? 0.25,
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (uState) => {
      if (!uState) return;
      setUser(uState);
      try {
        const snap = await getDoc(doc(db, "users", uState.uid));
        if (snap.exists()) setUserProfile(snap.data());
      } catch {}
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      setLoading(false);
      return;
    }
    let active = true;
    getDocs(collection(db, "questions"))
      .then((snap) => {
        if (!active) return;
        const allQ = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const shuffled = [...allQ].sort(() => Math.random() - 0.5).slice(0, 50);
        setQuestions(shuffled);
        setTimeLeft(Math.max(10, Math.round(shuffled.length * 0.5)) * 60);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [questions.length]);

  const handleSubmitExam = useCallback(async () => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    let correct = 0;
    let wrong = 0;
    const reviewList = questions.map((q, idx) => {
      const picked =
        selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : null;
      const right = q.correctAnswer !== undefined ? q.correctAnswer : q.answer;
      const isCorrect = picked !== null && picked === right;
      if (picked !== null) {
        if (isCorrect) correct += 1;
        else wrong += 1;
      }
      return {
        question: q.question || "",
        options: q.options || [],
        selectedOption: picked,
        correctAnswer: right,
        isCorrect,
        explanation: q.explanation || "",
      };
    });

    const net = Math.max(
      0,
      Number((correct - wrong * negativeMarkRate).toFixed(2)),
    );

    if (user) {
      try {
        await addDoc(collection(db, "results"), {
          userId: user.uid,
          studentName:
            userProfile.name || user.displayName || user.email || "শিক্ষার্থী",
          subjectTitle: jobTrack.title,
          quizTitle: `${jobTrack.title} (${questions.length} MCQ)`,
          score: net,
          total: questions.length,
          answers: reviewList,
          submittedAt: serverTimestamp(),
        });
      } catch {}
    }
  }, [
    isSubmitted,
    questions,
    selectedAnswers,
    negativeMarkRate,
    user,
    userProfile,
    jobTrack.title,
  ]);

  useEffect(() => {
    if (loading || isSubmitted || questions.length === 0) return;
    if (timeLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(
      () => setTimeLeft((t) => Math.max(0, t - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [loading, isSubmitted, questions.length, timeLeft, handleSubmitExam]);

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const currentQ = questions[currentIndex] || {};
  const localizedCurrent = getLocalizedQuestion(currentQ, examVersion);
  const optionLabels =
    examVersion === "en" ? ["A", "B", "C", "D"] : ["ক", "খ", "গ", "ঘ"];

  let correctCount = 0;
  let wrongCount = 0;
  if (isSubmitted) {
    questions.forEach((q, idx) => {
      const picked = selectedAnswers[idx];
      const right = q.correctAnswer !== undefined ? q.correctAnswer : q.answer;
      if (picked !== undefined && picked !== null) {
        if (picked === right) correctCount += 1;
        else wrongCount += 1;
      }
    });
  }
  const deductedMarks = Number((wrongCount * negativeMarkRate).toFixed(2));
  const finalNetScore = Math.max(
    0,
    Number((correctCount - deductedMarks).toFixed(2)),
  );

  return (
    <div className="bg-base-200/60 flex min-h-screen flex-col text-left font-sans">
      <StudentGlobalHeader />

      <div
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="w-full border-b-2 border-amber-400 px-3.5 py-2.5 text-white shadow-md sm:px-6"
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="badge badge-warning badge-sm text-neutral shrink-0 font-semibold">
              EXAM HALL
            </span>
            <span className="truncate text-xs font-semibold sm:text-sm">
              {jobTrack.title}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {!isSubmitted && !loading && (
              <span className="badge badge-error badge-md font-semibold text-white">
                ⏱ {formatTime(timeLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="btn btn-xs btn-warning text-neutral rounded-full font-semibold"
            >
              💼 জব হোম
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-4 sm:px-5">
        {!loading && !isSubmitted && questions.length > 0 && (
          <div className="card border-primary/15 bg-base-100 mb-3 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 shadow-xs">
            <span className="text-primary text-xs font-semibold">
              🌐 প্রশ্নের ভাষা / Version:
            </span>
            <QuizVersionToggle
              version={examVersion}
              setVersion={setExamVersion}
            />
          </div>
        )}

        {loading ? (
          <div className="card border-primary/15 bg-base-100 text-primary rounded-3xl border p-8 text-center text-sm font-semibold shadow-md">
            <span className="loading loading-spinner loading-sm mr-2" /> র‍্যান্ডম
            প্রশ্নপত্র তৈরি হচ্ছে...
          </div>
        ) : questions.length === 0 ? (
          <div className="card border-primary/15 bg-base-100 space-y-3 rounded-3xl border p-8 text-center shadow-md">
            <p className="text-primary text-sm font-semibold">
              এই ক্যাটাগরিতে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="btn btn-sm btn-primary mx-auto rounded-full font-semibold text-white"
            >
              জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="card border-primary/20 bg-base-100 space-y-4 rounded-3xl border p-6 text-center shadow-xl">
            <span className="badge badge-warning badge-md text-neutral mx-auto font-semibold">
              EXAM COMPLETED • NEGATIVE MARKING (-{negativeMarkRate})
            </span>
            <div className="text-primary text-2xl font-semibold sm:text-3xl">
              চূড়ান্ত প্রাপ্ত নম্বর: {finalNetScore} / {questions.length}
            </div>
            <div className="mx-auto grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3">
                <span className="block text-lg font-semibold text-emerald-800">
                  {correctCount}টি
                </span>
                <span className="text-[11px] font-bold text-emerald-700">
                  সঠিক (+{correctCount})
                </span>
              </div>
              <div className="rounded-2xl border border-red-300 bg-red-50 p-3">
                <span className="block text-lg font-semibold text-red-800">
                  {wrongCount}টি
                </span>
                <span className="text-[11px] font-bold text-red-700">
                  ভুল (-{deductedMarks})
                </span>
              </div>
              <div className="border-base-300 bg-base-200 rounded-2xl border p-3">
                <span className="text-primary block text-lg font-semibold">
                  {questions.length - (correctCount + wrongCount)}টি
                </span>
                <span className="text-base-content/70 text-[11px] font-bold">
                  বাদ (০)
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="btn btn-sm btn-primary mx-auto rounded-full px-6 font-semibold text-white"
            >
              💼 জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : (
          <div className="card border-primary/15 bg-base-100 space-y-4 rounded-3xl border p-4 shadow-lg sm:p-6">
            <div className="border-base-200 flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="badge badge-primary badge-md font-semibold text-white">
                  {examVersion === "en"
                    ? `Question ${currentIndex + 1} / ${questions.length}`
                    : `প্রশ্ন ${currentIndex + 1} / ${questions.length}`}
                </span>
                {currentQ?.assignedSubjectLabel && (
                  <span className="badge badge-secondary badge-outline badge-sm font-bold">
                    {currentQ.assignedSubjectLabel}
                  </span>
                )}
              </div>
              <span className="text-base-content/75 text-xs font-bold">
                {examVersion === "en"
                  ? `Answered: ${Object.keys(selectedAnswers).length} • Negative: -${negativeMarkRate}`
                  : `উত্তর দিয়েছেন: ${Object.keys(selectedAnswers).length}টি • নেগেটিভ: -${negativeMarkRate}`}
              </span>
            </div>

            <div className="text-primary text-base leading-relaxed font-semibold sm:text-lg">
              <MathText text={localizedCurrent.questionText} />
            </div>

            <div className="space-y-2.5">
              {localizedCurrent.optionsList.map((opt, optIdx) => {
                const isPicked = selectedAnswers[currentIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [currentIndex]: optIdx,
                      }))
                    }
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left text-xs font-bold transition sm:text-sm ${
                      isPicked
                        ? "border-secondary bg-primary text-white shadow-sm"
                        : "border-base-300 bg-base-100 text-primary hover:bg-base-200"
                    }`}
                  >
                    <span
                      className={`badge badge-sm aspect-square shrink-0 rounded-full p-0 font-semibold ${isPicked ? "badge-warning text-neutral" : "badge-outline badge-primary"}`}
                    >
                      {optionLabels[optIdx] || optIdx + 1}
                    </span>
                    <span className="flex-1">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-base-200 flex items-center justify-between gap-2 border-t pt-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="btn btn-sm btn-outline btn-primary rounded-full font-semibold"
              >
                {examVersion === "en" ? "Previous" : "পূর্ববর্তী"}
              </button>
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="btn btn-sm btn-primary rounded-full px-5 font-semibold text-white"
                >
                  {examVersion === "en" ? "Next Question" : "পরবর্তী প্রশ্ন"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="btn btn-sm btn-success rounded-full px-5 font-semibold text-white"
                >
                  {examVersion === "en" ? "✓ Submit Exam" : "✓ পরীক্ষা জমা দিন"}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
