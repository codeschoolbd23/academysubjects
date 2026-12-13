import StudentGlobalHeader from "../../components/shared/StudentGlobalHeader.jsx";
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
import MathText from "../../features/misc/MathText";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";
import Footer from "../../components/shared/Footer";
import QuizVersionToggle, {
  getLocalizedQuestion,
} from "../../features/misc/QuizVersionToggle";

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
  const location = useLocation();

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
            if (isJob && (cat === "all" || target.includes(cat))) {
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
    <div className="flex min-h-screen flex-col text-left font-sans rounded-none shadow-none border-0 bg-transparent">
      <StudentGlobalHeader />
      <div className="fixed top-0 right-0 left-0 z-50 w-full bg-linear- ]  rounded-none shadow-none border-0 bg-transparent">
        <div className="mx-auto flex max-w-full w-full items-center justify-between gap-0.5 px-3.5 py-2 sm:px-2.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
          <MedhaPulseLogo
            subtitle="BCS • NTRCA • Primary • Bank"
            badgeText="JOB"
            onClick={() => (window.location.pathname.startsWith("/quiz/subject/") ? null : navigate("/job"))}
          />

          <div className="flex shrink-0 items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
            {!isSubmitted && !loading && (
              <div className="px-2.5 py-1 text-xs font-semibold  rounded-none shadow-none border-0 bg-transparent">
                ⏱ {formatTime(timeLeft)}
              </div>
            )}
            <button
              type="button"
              onClick={() => (window.location.pathname.startsWith("/quiz/subject/") ? null : navigate("/job"))}
              className="rounded-lg   px-3 py-1.5 text-[11px] font-semibold  transition   sm:text-xs"
            >
              💼 জব হোম
            </button>
          </div>
        </div>
      </div>

      <div className=" px-2 pt-0 mt-0 pb-3  sm:px-2.5 sm:pt-0 rounded-none shadow-none border-0 bg-transparent">
        <div className="mx-auto flex max-w-4xl items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
          <span className="shrink-0  px-2 py-0.5 text-[10px] font-semibold ">
            EXAM HALL
          </span>
          <div className="truncate text-xs font-semibold sm:text-sm rounded-none shadow-none border-0 bg-transparent">
            {jobTrack.title}
          </div>
        </div>
      </div>

      <main className="w-full max-w-4xl flex-1 sm: m-0 p-0.5 bg-transparent">
        {!loading && !isSubmitted && questions.length > 0 && (
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-0.5 -200/20 px-3.5 py-2 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 transition-all hover: bg-transparent">
            <span className="text-xs font-semibold ">
              🌐 প্রশ্নের ভাষা / Version:
            </span>
            <QuizVersionToggle
              version={examVersion}
              setVersion={setExamVersion}
            />
          </div>
        )}

        {loading ? (
          <div className="-200/20 p-2.5 text-center text-sm font-semibold  -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            র‍্যান্ডম প্রশ্নপত্র তৈরি হচ্ছে...
          </div>
        ) : questions.length === 0 ? (
          <div className="space-y-0.5.5 -400 p-2.5 text-center -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <p className="text-sm font-semibold ">
              এই ক্যাটাগরিতে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => (window.location.pathname.startsWith("/quiz/subject/") ? null : navigate("/job"))}
              className="rounded-lg  px-2.5 py-2.5 text-xs font-semibold "
            >
              জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="space-y-0.5 -4 -[#000080]/20 -[#000080] -red-600 p-2.5 text-center sm:p-2.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <span className="inline-block   px-3 py-1 text-xs font-semibold ">
              EXAM COMPLETED • NEGATIVE MARKING (-{negativeMarkRate})
            </span>

            <div className="text-2xl font-semibold  sm:text-3xl rounded-none shadow-none border-0 bg-transparent">
              চূড়ান্ত প্রাপ্ত নম্বর: {finalNetScore} / {questions.length}
            </div>

            <div className="mx-auto grid max-w-lg grid-cols-3 gap-0.5.5 pt-0 mt-0 rounded-none shadow-none border-0 bg-transparent">
              <div className="-200 p-3 rounded-none shadow-none border-0 bg-transparent">
                <span className="block text-lg font-semibold ">
                  {correctCount}টি
                </span>
                <span className="text-[11px] font-bold ">
                  সঠিক উত্তর (+{correctCount})
                </span>
              </div>

              <div className="-200  p-3 rounded-none shadow-none border-0 bg-transparent">
                <span className="block text-lg font-semibold ">
                  {wrongCount}টি
                </span>
                <span className="text-[11px] font-bold ">
                  ভুল উত্তর (-{deductedMarks})
                </span>
              </div>

              <div className="-200 p-3 rounded-none shadow-none border-0 bg-transparent">
                <span className="block text-lg font-semibold ">
                  {questions.length - (correctCount + wrongCount)}টি
                </span>
                <span className="text-[11px] font-bold ">
                  উত্তর দেননি (০)
                </span>
              </div>
            </div>

            <div style={{ background: "linear-gradient(90deg, #000080 0%, #4c1d95 55%, #d611d0 100%)", color: "#ffffff" }} className="mp-reader-topbar pt-0 mt-0 rounded-none shadow-none border-0 bg-transparent flex items-center justify-between px-3 py-2 shadow-md">
              <button
                type="button"
                onClick={() => (window.location.pathname.startsWith("/quiz/subject/") ? null : navigate("/job"))}
                className="rounded-lg  px-2.5 py-1.5 text-xs font-semibold  transition   sm:text-sm"
              >
                💼 জব পোর্টালে ফিরে যান
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-0.5.5 -4 -[#000080]/20 -[#000080] p-2 sm:p-2.5 -200/60 rounded-none shadow-none transition-shadow-none duration-200 border-0 bg-transparent">
            <div className="flex flex-wrap items-center justify-between gap-0.5 pb-3 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
              <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                <span className=" px-3 py-1 text-xs font-semibold ">
                  {examVersion === "en"
                    ? `Question ${currentIndex + 1} / ${questions.length}`
                    : `প্রশ্ন ${currentIndex + 1} / ${questions.length}`}
                </span>
                {currentQ?.assignedSubjectLabel && (
                  <span className="-200  px-2.5 py-0.5 text-[11px] font-semibold ">
                    {currentQ.assignedSubjectLabel}
                  </span>
                )}
              </div>

              <span className="text-xs font-medium ">
                {examVersion === "en"
                  ? `Answered: ${Object.keys(selectedAnswers).length} • Negative: -${negativeMarkRate}`
                  : `উত্তর দিয়েছেন: ${Object.keys(selectedAnswers).length}টি • নেগেটিভ: -${negativeMarkRate}`}
              </span>
            </div>

            <div className="text-base leading-relaxed font-semibold  sm:text-lg rounded-none shadow-none border-0 bg-transparent">
              <MathText text={localizedCurrent.questionText} />
            </div>

            <div className="space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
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
                    className={`flex w-full items-center gap-0.5.5  p-3.5 text-left text-xs font-bold transition sm:text-sm ${
                      isPicked
                        ? "-4 -[#000080] -red-600    -200  "
                        : "-200   -[#000080] "
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center text-xs font-semibold ${
                        isPicked
                          ? "  "
                          : " -300  "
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

            <div className="flex items-center justify-between gap-0.5.5 pt-0 mt-0 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="rounded-lg  px-2 py-2.5 text-xs font-semibold   disabled:opacity-40 sm:text-sm"
              >
                {examVersion === "en" ? "Previous" : "পূর্ববর্তী"}
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="rounded-lg  px-2.5 py-2.5 text-xs font-semibold   sm:text-sm"
                >
                  {examVersion === "en" ? "Next Question" : "পরবর্তী প্রশ্ন"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="px-2.5 py-2.5 font-semibold sm: transition-all duration-200 !    shadow-xs border-0 !bg-transparent     rounded-xl text-xs"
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
