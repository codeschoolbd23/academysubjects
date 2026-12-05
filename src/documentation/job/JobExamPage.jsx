import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";
import MathText from "../json/MathText";
import MedhaPulseLogo from "../brand/MedhaPulseLogo";
import Footer from "../footer/Footer";
import QuizVersionToggle, {
  getLocalizedQuestion,
} from "../studentQuiz/QuizVersionToggle";

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(q) {
  if (!Array.isArray(q.options) || q.options.length === 0) return q;

  const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
  const indices = q.options.map((_, idx) => idx);
  const shuffledIndices = shuffleArray(indices);

  const shuffledOpts = shuffledIndices.map((i) => q.options[i]);
  const hasValidEn =
    Array.isArray(q.optionsEn) && q.optionsEn.length === q.options.length;
  const shuffledEnOpts = hasValidEn
    ? shuffledIndices.map((i) => q.optionsEn[i])
    : q.optionsEn || [];

  const newIdx = shuffledIndices.indexOf(origIdx);

  return {
    ...q,
    options: shuffledOpts,
    optionsEn: shuffledEnOpts,
    answer: newIdx,
    correctAnswer: newIdx,
  };
}
export default function JobExamPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const jobTrack = state?.jobTrack;
  const requestedCount = state?.questionCount || 20;
  const customMinutes = state?.durationMinutes;
  const preGenerated = state?.preGeneratedQuestions;

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [examVersion, setExamVersion] = useState("bn");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const negativeMarkRate = jobTrack?.negativeMark ?? 0.5;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          const rawLang = String(
            data.version ||
              data.medium ||
              data.language ||
              data.studentClass ||
              "",
          ).toLowerCase();
          if (
            rawLang.includes("english") ||
            rawLang === "en" ||
            rawLang.includes("ইংরেজি")
          ) {
            setExamVersion("en");
          }
        }
      } catch (err) {
        console.error(err);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!jobTrack) {
      navigate("/job", { replace: true });
      return;
    }

    const loadExamQuestions = async () => {
      setLoading(true);
      try {
        if (Array.isArray(preGenerated) && preGenerated.length > 0) {
          setQuestions(preGenerated);
          const mins =
            customMinutes ||
            Math.ceil((preGenerated.length * (jobTrack.timePerQ || 30)) / 60);
          setTimeLeft(mins * 60);
          setLoading(false);
          return;
        }

        const [qSnap, subSnap] = await Promise.all([
          getDocs(collection(db, "quizzes")),
          getDocs(collection(db, "subjects")),
        ]);

        const allQs = qSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        let pool = [];

        if (jobTrack.isChapterOnly && jobTrack.quizId) {
          pool = allQs.filter(
            (q) =>
              q.quizId === jobTrack.quizId ||
              (jobTrack.chapterTitle && q.chapter === jobTrack.chapterTitle),
          );
        } else if (jobTrack.isSubjectOnly && jobTrack.subjectId) {
          pool = allQs.filter((q) => q.subjectId === jobTrack.subjectId);
        } else {
          const matchingSubjectIds = new Set();
          subSnap.docs.forEach((d) => {
            const subData = d.data();
            const classList = Array.isArray(subData.targetClasses)
              ? subData.targetClasses
              : [subData.targetClass || ""];
            const target = classList.join(" ").toLowerCase();
            const cat = String(jobTrack.category || "").toLowerCase();
            const isJob =
              target.includes("job") ||
              target.includes("চাকরি") ||
              target.includes("bcs");
                        if (
              isJob &&
              (cat === "all" || target.includes(cat))
            ) {
              matchingSubjectIds.add(d.id);
            }
          });

          pool = allQs.filter(
            (q) =>
              matchingSubjectIds.has(q.subjectId) ||
              q.isJobExam ||
              String(q.jobCategory || "").toLowerCase() ===
                String(jobTrack.category || "").toLowerCase(),
          );
        }

        if (
          pool.length === 0 &&
          !jobTrack.isChapterOnly &&
          !jobTrack.isSubjectOnly
        ) {
          pool = allQs;
        }

        const picked = shuffleArray(pool)
          .slice(0, requestedCount)
          .map(shuffleQuestionOptions);

        setQuestions(picked);
        const totalSecs = customMinutes
          ? customMinutes * 60
          : picked.length * (jobTrack.timePerQ || 30);
        setTimeLeft(totalSecs);
      } catch (err) {
        console.error("Job exam load error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadExamQuestions();
  }, [jobTrack, requestedCount, customMinutes, preGenerated, navigate]);

  let correctCount = 0;
  let wrongCount = 0;
  questions.forEach((q, idx) => {
    if (selectedAnswers[idx] !== undefined) {
      const correctIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      if (selectedAnswers[idx] === correctIdx) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    }
  });

  const deductedMarks = Number((wrongCount * negativeMarkRate).toFixed(2));
  const finalNetScore = Number(
    Math.max(0, correctCount - deductedMarks).toFixed(2),
  );

  useEffect(() => {
    if (loading || isSubmitted || questions.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isSubmitted, questions.length]);

  const handleSubmitExam = async () => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    const detailedAnswerSheet = questions.map((q, idx) => {
      const localized = getLocalizedQuestion(q, examVersion);
      const correctIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const pickedIdx =
        selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : null;

      return {
        question: localized.questionText || q.question || "",
        options:
          localized.optionsList.length > 0
            ? localized.optionsList
            : Array.isArray(q.options)
              ? q.options
              : [],
        correctAnswer: correctIdx,
        selectedOption: pickedIdx,
        isCorrect: pickedIdx === correctIdx,
      };
    });

    try {
      if (auth.currentUser) {
        await addDoc(collection(db, "results"), {
          userId: auth.currentUser.uid,
          userEmail: auth.currentUser.email,
          subjectTitle:
            jobTrack?.subjectTitle || jobTrack?.title || "জব মডেল টেস্ট",
          quizTitle: jobTrack?.title || "Job Model Test",
          isJobExam: true,
          score: finalNetScore,
          total: questions.length,
          answers: detailedAnswerSheet,
          submittedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Result save error:", err);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (!jobTrack) return null;

  const currentQ = questions[currentIndex];
  const localizedCurrent = getLocalizedQuestion(currentQ, examVersion);
  const optionLabels =
    examVersion === "en" ? ["A", "B", "C", "D"] : ["ক", "খ", "গ", "ঘ"];
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-left font-sans">
      <div className="fixed top-0 right-0 left-0 z-50 w-full border-b-2 border-yellow-400 bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2 sm:px-6">
          <MedhaPulseLogo
            subtitle="BCS • NTRCA • Primary • Bank"
            badgeText="JOB"
            onClick={() => navigate("/job")}
          />

          <div className="flex shrink-0 items-center gap-2">
            {!isSubmitted && !loading && (
              <div className="rounded-lg border-b-2 border-yellow-400 bg-red-600 px-2.5 py-1 text-xs font-black text-yellow-300">
                ⏱ {formatTime(timeLeft)}
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="rounded-lg border-b-2 border-red-600 bg-yellow-400 px-3 py-1.5 text-[11px] font-black text-[#000080] transition hover:bg-red-600 hover:text-yellow-300 sm:text-xs"
            >
              💼 জব হোম
            </button>
          </div>
        </div>
      </div>

      <div className="border-b-4 border-red-600 bg-[#000080] px-4 pt-18 pb-3 text-white shadow-sm sm:px-6 sm:pt-20">
        <div className="mx-auto flex max-w-4xl items-center gap-2">
          <span className="shrink-0 bg-red-600 px-2 py-0.5 text-[10px] font-black text-yellow-300">
            EXAM HALL
          </span>
          <div className="truncate text-xs font-black sm:text-sm">
            {jobTrack.title}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-3.5 pt-5 pb-10 sm:px-6">
        {!loading && !isSubmitted && questions.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-[#000080]/20 bg-white px-3.5 py-2 shadow-2xs">
            <span className="text-xs font-black text-[#000080]">
              🌐 প্রশ্নের ভাষা / Version:
            </span>
            <QuizVersionToggle
              version={examVersion}
              setVersion={setExamVersion}
            />
          </div>
        )}

        {loading ? (
          <div className="border-2 border-[#000080]/20 bg-white p-10 text-center text-sm font-black text-[#000080]">
            র‍্যান্ডম প্রশ্নপত্র তৈরি হচ্ছে...
          </div>
        ) : questions.length === 0 ? (
          <div className="space-y-3 border-2 border-dashed border-amber-400 bg-white p-10 text-center">
            <p className="text-sm font-black text-[#000080]">
              এই ক্যাটাগরিতে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="rounded-lg bg-[#000080] px-5 py-2.5 text-xs font-black text-yellow-300"
            >
              জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="space-y-5 border-2 border-t-4 border-b-4 border-[#000080]/20 border-t-[#000080] border-b-red-600 bg-white p-6 text-center shadow-lg sm:p-8">
            <span className="inline-block bg-yellow-400 px-3 py-1 text-xs font-black text-[#000080]">
              EXAM COMPLETED • NEGATIVE MARKING (-{negativeMarkRate})
            </span>

            <div className="text-2xl font-black text-[#000080] sm:text-3xl">
              চূড়ান্ত প্রাপ্ত নম্বর: {finalNetScore} / {questions.length}
            </div>

            <div className="mx-auto grid max-w-lg grid-cols-3 gap-2.5 pt-2">
              <div className="border border-emerald-200 bg-emerald-50 p-3">
                <span className="block text-lg font-black text-emerald-700">
                  {correctCount}টি
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  সঠিক উত্তর (+{correctCount})
                </span>
              </div>

              <div className="border border-red-200 bg-red-50 p-3">
                <span className="block text-lg font-black text-red-600">
                  {wrongCount}টি
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  ভুল উত্তর (-{deductedMarks})
                </span>
              </div>

              <div className="border border-slate-200 bg-slate-100 p-3">
                <span className="block text-lg font-black text-slate-700">
                  {questions.length - (correctCount + wrongCount)}টি
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  উত্তর দেননি (০)
                </span>
              </div>
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={() => navigate("/job")}
                className="rounded-lg border-b-2 border-yellow-400 bg-[#000080] px-6 py-3 text-xs font-black text-yellow-300 transition hover:bg-red-600 hover:text-white sm:text-sm"
              >
                💼 জব পোর্টালে ফিরে যান
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 border-2 border-t-4 border-[#000080]/20 border-t-[#000080] bg-white p-4 shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="bg-[#000080] px-3 py-1 text-xs font-black text-yellow-300">
                  {examVersion === "en"
                    ? `Question ${currentIndex + 1} / ${questions.length}`
                    : `প্রশ্ন ${currentIndex + 1} / ${questions.length}`}
                </span>
                {currentQ?.assignedSubjectLabel && (
                  <span className="border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-black text-red-700">
                    {currentQ.assignedSubjectLabel}
                  </span>
                )}
              </div>

              <span className="text-xs font-extrabold text-slate-600">
                {examVersion === "en"
                  ? `Answered: ${Object.keys(selectedAnswers).length} • Negative: -${negativeMarkRate}`
                  : `উত্তর দিয়েছেন: ${Object.keys(selectedAnswers).length}টি • নেগেটিভ: -${negativeMarkRate}`}
              </span>
            </div>

            <div className="text-base leading-relaxed font-black text-[#000080] sm:text-lg">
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
                    className={`flex w-full items-center gap-3 border-2 p-3.5 text-left text-xs font-bold transition sm:text-sm ${
                      isPicked
                        ? "border-b-4 border-[#000080] border-b-red-600 bg-[#000080] text-yellow-300"
                        : "border-slate-200 bg-slate-50 text-[#000080] hover:border-[#000080] hover:bg-blue-50"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center text-xs font-black ${
                        isPicked
                          ? "bg-yellow-400 text-[#000080]"
                          : "border border-slate-300 bg-white text-[#000080]"
                      }`}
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

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="rounded-lg bg-slate-200 px-4 py-2.5 text-xs font-black text-[#000080] hover:bg-slate-300 disabled:opacity-40 sm:text-sm"
              >
                {examVersion === "en" ? "Previous" : "পূর্ববর্তী"}
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="rounded-lg border-b-2 border-red-600 bg-[#000080] px-5 py-2.5 text-xs font-black text-yellow-300 hover:bg-indigo-800 sm:text-sm"
                >
                  {examVersion === "en" ? "Next Question" : "পরবর্তী প্রশ্ন"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="rounded-lg border-b-2 border-yellow-400 bg-red-600 px-6 py-2.5 text-xs font-black text-white shadow-md hover:bg-red-700 sm:text-sm"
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
  