import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import MathText from "../json/MathText";

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // নেগেটিভ মার্কিং হার (BCS বা ডিফল্ট ০.৫০, অন্যান্য ০.২৫ হলে সেটি নেবে)
  const negativeMarkRate = jobTrack?.negativeMark ?? 0.5;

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

        // ১. নির্দিষ্ট অধ্যায়ের (Chapter-wise) পরীক্ষা হলে শুধু ওই অধ্যায়ের প্রশ্ন নেবে
        if (jobTrack.isChapterOnly && jobTrack.quizId) {
          pool = allQs.filter(
            (q) =>
              q.quizId === jobTrack.quizId ||
              (jobTrack.chapterTitle && q.chapter === jobTrack.chapterTitle),
          );
        }
        // ২. নির্দিষ্ট বিষয়ের (Subject-wise) সব অধ্যায়ের পরীক্ষা হলে ওই বিষয়ের প্রশ্ন নেবে
        else if (jobTrack.isSubjectOnly && jobTrack.subjectId) {
          pool = allQs.filter((q) => q.subjectId === jobTrack.subjectId);
        }
        // ৩. কম্বাইন্ড ক্যাটাগরি পরীক্ষা হলে ক্যাটাগরি অনুযায়ী প্রশ্ন নেবে
        else {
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
            const isUniversalJob = classList.some(
              (c) => c.trim() === "Job / চাকরির প্রস্তুতি",
            );
            if (
              isJob &&
              (cat === "all" || isUniversalJob || target.includes(cat))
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

        // শুধুমাত্র কম্বাইন্ড ক্যাটাগরিতে প্রশ্ন ফাঁকা থাকলে ফলব্যাক নেবে (অধ্যায় বা বিষয়ভিত্তিক পরীক্ষায় অন্য বিষয়ের প্রশ্ন আনবে না)
        if (
          pool.length === 0 &&
          !jobTrack.isChapterOnly &&
          !jobTrack.isSubjectOnly
        ) {
          pool = allQs;
        }

        const picked = shuffleArray(pool)
          .slice(0, requestedCount)
          .map((q) => {
            if (!Array.isArray(q.options)) return q;
            const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
            const correctText = q.options[origIdx];
            const shuffledOpts = shuffleArray(q.options);
            const newIdx = shuffledOpts.indexOf(correctText);
            return {
              ...q,
              options: shuffledOpts,
              answer: newIdx,
              correctAnswer: newIdx,
            };
          });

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

  // সঠিক উত্তর, ভুল উত্তর এবং নেগেটিভ মার্কিং হিসাব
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

    // এই অংশটিই প্রতিটি প্রশ্নের উত্তরপত্র তৈরি করে ডাটাবেসে পাঠাবে
    const detailedAnswerSheet = questions.map((q, idx) => {
      const correctIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const pickedIdx =
        selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : null;

      return {
        question: q.question || "",
        options: Array.isArray(q.options) ? q.options : [],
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

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-left pb-12">
      <header className="sticky top-0 z-50 w-full bg-linear-to-r from-[#000066] via-[#000080] to-[#0a1960] border-b-2 border-yellow-400 shadow-md text-white">
        <div className="w-full h-1 flex">
          <div className="flex-1 bg-[#000080]" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-red-600 text-yellow-300 text-[9px] font-black px-2 py-0.5 uppercase tracking-wider shrink-0">
              EXAM HALL
            </span>
            <h1 className="text-xs sm:text-base font-black text-white truncate">
              {jobTrack.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isSubmitted && !loading && (
              <div className="bg-red-600 text-yellow-300 border-b-2 border-yellow-400 px-2.5 py-1 text-xs font-black">
                ⏱ {formatTime(timeLeft)}
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="bg-yellow-400 hover:bg-red-600 text-[#000080] hover:text-yellow-300 text-[11px] sm:text-xs font-black px-3 py-1.5 border-b-2 border-red-600 cursor-pointer transition"
            >
              💼 জব হোম
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-6">
        {loading ? (
          <div className="bg-white border-2 border-[#000080]/20 p-10 text-center font-black text-[#000080]">
            র‍্যান্ডম প্রশ্নপত্র তৈরি হচ্ছে...
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white border-2 border-red-200 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              এই ক্যাটাগরিতে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
            </p>
            <button
              type="button"
              onClick={() => navigate("/job")}
              className="bg-[#000080] text-yellow-300 text-xs font-black px-5 py-2.5 cursor-pointer"
            >
              জব পোর্টালে ফিরে যান
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="bg-white border-2 border-[#000080]/25 border-t-4 border-t-[#000080] border-b-4 border-b-red-600 p-6 sm:p-8 shadow-lg text-center space-y-5">
            <span className="inline-block bg-yellow-400 text-[#000080] text-xs font-black px-3 py-1">
              EXAM COMPLETED • NEGATIVE MARKING (-{negativeMarkRate})
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-[#000080]">
              চূড়ান্ত প্রাপ্ত নম্বর: {finalNetScore} / {questions.length}
            </h2>

            <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
              <div className="bg-emerald-50 border border-emerald-200 p-2.5">
                <span className="block text-lg font-black text-emerald-700">
                  {correctCount}টি
                </span>
                <span className="text-[11px] font-bold text-emerald-800">
                  সঠিক উত্তর (+{correctCount})
                </span>
              </div>

              <div className="bg-red-50 border border-red-200 p-2.5">
                <span className="block text-lg font-black text-red-600">
                  {wrongCount}টি
                </span>
                <span className="text-[11px] font-bold text-red-700">
                  ভুল উত্তর (-{deductedMarks})
                </span>
              </div>

              <div className="bg-slate-100 border border-slate-200 p-2.5">
                <span className="block text-lg font-black text-slate-700">
                  {questions.length - (correctCount + wrongCount)}টি
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  উত্তর দেননি (০)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/job")}
                className="bg-[#000080] hover:bg-red-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-6 py-3 border-b-2 border-yellow-400 cursor-pointer transition"
              >
                💼 জব পোর্টালে ফিরে যান
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-[#000080] border-b-4 border-b-red-600 p-5 sm:p-7 shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-blue-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="bg-[#000080] text-yellow-300 text-xs font-black px-3 py-1">
                  প্রশ্ন {currentIndex + 1} / {questions.length}
                </span>
                {questions[currentIndex]?.assignedSubjectLabel && (
                  <span className="bg-amber-100 text-[#000080] text-[11px] font-extrabold px-2.5 py-1">
                    {questions[currentIndex].assignedSubjectLabel}
                  </span>
                )}
              </div>

              <span className="text-xs font-extrabold text-slate-500">
                উত্তর দিয়েছেন: {Object.keys(selectedAnswers).length}টি •
                নেগেটিভ: -{negativeMarkRate}
              </span>
            </div>

            <h2 className="text-base sm:text-xl font-black text-[#000080] leading-snug">
              <MathText text={questions[currentIndex]?.question} />
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {(questions[currentIndex]?.options || []).map((opt, optIdx) => {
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
                    className={`w-full text-left p-3.5 border-2 flex items-center gap-3 font-bold text-xs sm:text-sm transition cursor-pointer ${
                      isPicked
                        ? "bg-[#000080] text-yellow-300 border-[#000080] border-b-4 border-b-red-600"
                        : "bg-slate-50 hover:bg-blue-50 text-[#000080] border-slate-200 hover:border-[#000080]"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 flex items-center justify-center text-xs font-black shrink-0 ${
                        isPicked
                          ? "bg-yellow-400 text-[#000080]"
                          : "bg-white border border-slate-300 text-[#000080]"
                      }`}
                    >
                      {["ক", "খ", "গ", "ঘ"][optIdx]}
                    </span>
                    <span>
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-[#000080] text-xs sm:text-sm font-black px-4 py-2.5 cursor-pointer"
              >
                পূর্ববর্তী
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="bg-[#000080] hover:bg-indigo-800 text-yellow-300 text-xs sm:text-sm font-black px-5 py-2.5 border-b-2 border-red-600 cursor-pointer"
                >
                  পরবর্তী প্রশ্ন
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="bg-red-600 hover:bg-emerald-600 text-yellow-300 hover:text-white text-xs sm:text-sm font-black px-6 py-2.5 border-b-2 border-yellow-400 cursor-pointer"
                >
                  ✓ পরীক্ষা জমা দিন
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
