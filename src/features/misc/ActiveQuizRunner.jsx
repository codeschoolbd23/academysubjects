import { memo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase";
import MathText from "./MathText";

function LiveAnalogExamClock({
  timeLeft = 0,
  totalTime = 600,
  isTimerOff = false,
  quizKey = "",
}) {
  const [now, setNow] = useState(() => new Date());
  const [examWindow, setExamWindow] = useState(() => {
    const start = new Date();
    const end = new Date(
      start.getTime() + Math.max(1, Number(totalTime) || 600) * 1000,
    );
    return { start, end };
  });

  useEffect(() => {
    const start = new Date();
    const end = new Date(
      start.getTime() + Math.max(1, Number(totalTime) || 600) * 1000,
    );
    setExamWindow({ start, end });
  }, [quizKey]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const secDeg = seconds * 6;
  const minDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;

  const isUrgent = !isTimerOff && Number(timeLeft) <= 30;
  const formatClock = (d) =>
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

  const formatShort = (d) =>
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div
      className={`fixed top-28 left-4 z-40 hidden w-48 flex-col items-center rounded-3xl border-2 p-3.5 text-white shadow-2xl backdrop-blur-md transition-all duration-300 lg:flex ${
        isUrgent
          ? "border-red-400 bg-gradient-to-b from-[#450a0a] via-[#7f1d1d] to-[#1e1b4b]"
          : "border-amber-400/80 bg-gradient-to-b from-[#090d3a] via-[#3b0764] to-[#1e1b4b]"
      }`}
    >
      <span className="badge badge-warning badge-xs text-neutral mb-2 font-black tracking-wider uppercase">
        MEDHAPULSE CLOCK
      </span>

      <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-4 border-amber-400 bg-[#070a2b] shadow-inner">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 120 120"
          className="h-full w-full"
        >
          {Array.from({ length: 12 }).map((_, idx) => {
            const angle = idx * 30;
            const isQuarter = idx % 3 === 0;
            return (
              <line
                key={idx}
                x1="60"
                y1={isQuarter ? "7" : "9"}
                x2="60"
                y2={isQuarter ? "16" : "13"}
                stroke={isQuarter ? "#facc15" : "#94a3b8"}
                strokeWidth={isQuarter ? "2.6" : "1.4"}
                strokeLinecap="round"
                transform={`rotate(${angle} 60 60)`}
              />
            );
          })}

          <text
            x="60"
            y="26"
            textAnchor="middle"
            fill="#fde047"
            fontSize="9"
            fontWeight="900"
          >
            12
          </text>
          <text
            x="60"
            y="42"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="5.8"
            fontWeight="900"
            letterSpacing="1.2"
          >
            MEDHAPULSE
          </text>
          <text
            x="97"
            y="63"
            textAnchor="middle"
            fill="#fde047"
            fontSize="9"
            fontWeight="900"
          >
            3
          </text>
          <text
            x="60"
            y="101"
            textAnchor="middle"
            fill="#fde047"
            fontSize="9"
            fontWeight="900"
          >
            6
          </text>
          <text
            x="23"
            y="63"
            textAnchor="middle"
            fill="#fde047"
            fontSize="9"
            fontWeight="900"
          >
            9
          </text>

          <line
            x1="60"
            y1="60"
            x2="60"
            y2="36"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 60 60)`}
          />

          <line
            x1="60"
            y1="60"
            x2="60"
            y2="24"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            transform={`rotate(${minDeg} 60 60)`}
          />

          <line
            x1="60"
            y1="68"
            x2="60"
            y2="16"
            stroke="#f43f5e"
            strokeWidth="1.6"
            strokeLinecap="round"
            transform={`rotate(${secDeg} 60 60)`}
          />

          <circle
            cx="60"
            cy="60"
            r="4.5"
            fill="#facc15"
            stroke="#090d3a"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div className="mt-2.5 w-full space-y-1.5 rounded-2xl border border-white/15 bg-white/10 p-2 text-center">
        <div>
          <div className="font-mono text-xs font-black tracking-wider text-amber-300">
            {formatClock(now)}
          </div>
          <div className="text-[9px] font-bold text-slate-300">বর্তমান সময়</div>
        </div>

        <div className="space-y-1 border-t border-white/15 pt-1.5 text-[10px]">
          <div className="flex items-center justify-between gap-1 font-bold">
            <span className="text-emerald-300">▶ Start:</span>
            <span className="font-mono font-black text-white">
              {formatShort(examWindow.start)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1 font-bold">
            <span className="text-rose-300">⏹ End:</span>
            <span className="font-mono font-black text-amber-200">
              {isTimerOff ? "Unlimited" : formatShort(examWindow.end)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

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
  onNextPair,
  onExitQuiz,
  onRestartQuiz,
  isTimerOff = false,
  isFullSetView = false,
  isAutoSubmitted = false,
  onCloseAutoSubmitModal,
  onOpenFullSet,
  onTurnOffTimer,
  onSubmitFullSet,
  studentProfile = {},
}) {
  const navigate = useNavigate();
  const answersStorageKey = selectedQuizBank?.id
    ? `mp_quiz_answers_${selectedQuizBank.id}`
    : null;

  const [fullAnswers, setFullAnswers] = useState(() => {
    try {
      if (!answersStorageKey) return {};
      const parsed = JSON.parse(
        localStorage.getItem(answersStorageKey) || "{}",
      );
      return parsed.fullAnswers || {};
    } catch {
      return {};
    }
  });

  const [pairAnswers, setPairAnswers] = useState(() => {
    try {
      if (!answersStorageKey) return {};
      const parsed = JSON.parse(
        localStorage.getItem(answersStorageKey) || "{}",
      );
      return parsed.pairAnswers || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      if (!answersStorageKey) return;
      if (isFinished) {
        localStorage.removeItem(answersStorageKey);
        return;
      }
      localStorage.setItem(
        answersStorageKey,
        JSON.stringify({ fullAnswers, pairAnswers, currentIndex }),
      );
    } catch {}
  }, [fullAnswers, pairAnswers, currentIndex, isFinished, answersStorageKey]);
  const currentQuestion = activeQuestions[currentIndex];
  const badgeLetters = ["ক", "খ", "গ", "ঘ"];

  useEffect(() => {
    try {
      if (!answersStorageKey) return;
      const parsed = JSON.parse(
        localStorage.getItem(answersStorageKey) || "{}",
      );
      if (
        parsed.currentIndex !== undefined &&
        parsed.currentIndex !== currentIndex
      ) {
        setPairAnswers({});
      }
    } catch {
      setPairAnswers({});
    }
  }, [currentIndex, answersStorageKey]);

  useEffect(() => {
    if (!isTimerOff && !isFullSetView) {
      setFullAnswers({});
    } else {
      const seed = {};
      if (pairAnswers[0] !== undefined) seed[currentIndex] = pairAnswers[0];
      if (pairAnswers[1] !== undefined) seed[currentIndex + 1] = pairAnswers[1];
      setFullAnswers((prev) => ({ ...seed, ...prev }));
    }
  }, [isTimerOff, isFullSetView]);

  if (isFinished) {
    const totalQ = Math.max(1, activeQuestions.length);
    const accuracyPct = Math.round((score / totalQ) * 100);

    return (
      <div className="card bg-base-100 mx-auto my-4 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400/80 text-center shadow-2xl">
        {/* AUTO_SUBMIT_TIMEUP_MODAL */}
        {isAutoSubmitted && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="card bg-base-100 w-full max-w-sm overflow-hidden rounded-3xl border-2 border-amber-400 text-center shadow-2xl">
              <div
                style={{
                  background:
                    "linear-gradient(125deg, #7f1d1d 0%, #be123c 55%, #3b0764 100%)",
                }}
                className="border-b-2 border-amber-400 p-4 text-white"
              >
                <div className="mx-auto mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300 bg-white/15 text-2xl">
                  ⏰
                </div>
                <h3 className="text-base font-black text-white sm:text-lg">
                  সময় শেষ! অটো-সাবমিট সম্পন্ন
                </h3>
              </div>
              <div className="space-y-3.5 p-5">
                <p className="text-base-content/80 text-xs leading-relaxed font-bold sm:text-sm">
                  নির্ধারিত সময় শেষ হওয়ায় আপনার নির্বাচিত সব উত্তর স্বয়ংক্রিয়ভাবে জমা
                  হয়েছে।
                </p>
                <div className="border-primary/15 bg-base-200/70 rounded-2xl border py-2.5">
                  <span className="text-primary text-xs font-black">
                    প্রাপ্ত স্কোর:{" "}
                  </span>
                  <span className="text-secondary text-lg font-black">
                    {score} / {activeQuestions.length}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (onCloseAutoSubmitModal) onCloseAutoSubmitModal();
                      navigate(isAdmin ? "/admin/profile" : "/results");
                    }}
                    className="btn btn-sm btn-primary rounded-full px-5 font-black text-white"
                  >
                    📊 উত্তরপত্র দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCloseAutoSubmitModal && onCloseAutoSubmitModal()
                    }
                    className="btn btn-sm btn-outline btn-secondary rounded-full px-4 font-black"
                  >
                    ঠিক আছে
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
          }}
          className="border-b-2 border-amber-400 p-5 text-white"
        >
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-amber-300 bg-white/15 text-3xl shadow-md">
            <span className="animate-bounce">🏆</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="badge badge-warning badge-sm text-neutral font-black">
              🎉 কুইজ সম্পন্ন হয়েছে!
            </span>
            {isTimerOff && (
              <span className="badge badge-info badge-sm font-black text-white">
                Basic Student
              </span>
            )}
          </div>
          <h2 className="mt-2 text-base font-black text-white sm:text-lg">
            {selectedSubject?.title}{" "}
            {selectedQuizBank?.title ? `(${selectedQuizBank.title})` : ""}
          </h2>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="border-primary/15 bg-base-200/70 rounded-2xl border p-4 shadow-inner">
            <p className="text-base-content/70 text-xs font-black tracking-wider uppercase">
              আপনার অর্জিত স্কোর
            </p>
            <div className="mt-1">
              <span className="text-secondary text-4xl font-black sm:text-5xl">
                {score}
              </span>
              <span className="text-primary text-xl font-black">
                {" "}
                / {activeQuestions.length}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="badge badge-primary badge-sm font-black text-white">
                সঠিকতা: {accuracyPct}%
              </span>
              {isTimerOff && (
                <span className="badge badge-outline badge-info badge-sm font-black">
                  Basic Student (Timer Off)
                </span>
              )}
            </div>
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
              style={{
                background:
                  "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
              }}
              className="btn btn-sm rounded-full border-amber-400/70 font-black text-white shadow-md"
            >
              📊 ফলাফল ও উত্তরপত্র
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
      </div>
    );
  }

  const totalMarks = activeQuestions.length;
  const totalMinutes = Math.max(
    1,
    Math.ceil((totalMarks * (Number(timeLimit) || 30)) / 60),
  );
  const displayStudentName =
    studentProfile.name || auth.currentUser?.displayName || "শিক্ষার্থী";
  const displayCollege = studentProfile.college || "MedhaPulse Smart Academy";
  const displayRoll = studentProfile.roll || "N/A";
  const chapterName =
    selectedQuizBank?.chapterName ||
    selectedQuizBank?.chapter ||
    "অধ্যায়ভিত্তিক অভীক্ষা";
  const questionSetName = selectedQuizBank?.title || "Set-A";

  // =========================================================================
  // ?. Timer Off ??????? ???????? ????, ??????????? ?-???? ?????????? (Basic Student)
  // =========================================================================
  if (isTimerOff || isFullSetView) {
    const answeredCount = Object.keys(fullAnswers).length;
    const mid = Math.ceil(activeQuestions.length / 2);
    const leftCol = activeQuestions
      .slice(0, mid)
      .map((q, i) => ({ q, idx: i }));
    const rightCol = activeQuestions
      .slice(mid)
      .map((q, i) => ({ q, idx: mid + i }));

    const renderQuestionItem = ({ q: qItem, idx: qIdx }) => {
      const pickedIdx = fullAnswers[qIdx];
      return (
        <div key={qIdx} className="py-2">
          <div className="mb-1.5 flex items-start gap-1.5 text-xs leading-relaxed font-black text-slate-950 sm:text-sm">
            <span className="shrink-0 font-black">{qIdx + 1}.</span>
            <div className="min-w-0 flex-1">
              <MathText text={qItem.question} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 pl-4">
            {qItem.options.map((opt, oIdx) => {
              const isPicked = pickedIdx === oIdx;
              return (
                <button
                  key={oIdx}
                  type="button"
                  onClick={() =>
                    setFullAnswers((prev) => ({
                      ...prev,
                      [qIdx]: oIdx,
                    }))
                  }
                  className={`group flex w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs transition-all duration-150 ${
                    isPicked
                      ? "bg-primary font-black text-white shadow-xs"
                      : "font-semibold text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition-all duration-150 ${
                      isPicked
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-200 text-slate-900"
                    }`}
                  >
                    {badgeLetters[oIdx] || oIdx + 1}
                  </span>
                  <span className="min-w-0 flex-1 leading-snug">
                    <MathText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div className="mx-auto my-2 w-full max-w-5xl px-1.5 pb-14 text-left sm:px-4 lg:pl-48">
        <LiveAnalogExamClock
          timeLeft={timeLeft}
          totalTime={totalMarks * (Number(timeLimit) || 30)}
          isTimerOff={isTimerOff}
          quizKey={selectedQuizBank?.id || ""}
        />
        <div
          style={{
            background:
              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="sticky top-[54px] z-40 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-white shadow-xl md:fixed md:top-[60px] md:left-1/2 md:mb-0 md:w-[calc(100%-2rem)] md:max-w-5xl md:-translate-x-1/2"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitQuiz}
              className="btn btn-xs rounded-full border-0 bg-white/15 font-black text-white hover:bg-white/25"
            >
              ← ফিরে যান
            </button>
            {isTimerOff ? (
              <span className="badge badge-info badge-xs sm:badge-sm font-black text-white">
                Basic Student
              </span>
            ) : (
              <span className="badge badge-warning badge-outline badge-xs sm:badge-sm font-black">
                📄 Full Set Mode
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black">
              উত্তর: {answeredCount} / {totalMarks}
            </span>
            {isTimerOff ? (
              <span className="badge badge-error badge-xs sm:badge-sm font-black text-white">
                ⏸ Timer Off
              </span>
            ) : (
              <>
                <span
                  className={`badge badge-xs sm:badge-sm font-black shadow-xs ${
                    timeLeft <= 30
                      ? "badge-error animate-bounce text-white"
                      : "badge-success text-white"
                  }`}
                >
                  ⏱ {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                  {String(timeLeft % 60).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => onTurnOffTimer && onTurnOffTimer()}
                  className="btn btn-xs btn-error rounded-full border-0 font-black text-white shadow-xs transition-transform duration-200 hover:scale-105"
                >
                  ⏸ Timer Off
                </button>
              </>
            )}
          </div>
        </div>

        <div className="hidden md:block md:h-14" />
        <div className="w-full rounded-2xl bg-white p-4 text-slate-950 shadow-lg sm:p-7">
          <div className="pb-3 text-center">
            <span className="inline-block rounded-full bg-slate-900 px-3.5 py-0.5 text-[10px] font-black tracking-widest text-amber-300 uppercase sm:text-xs">
              MEDHAPULSE SMART EXAMINATION BOARD
            </span>

            <h1 className="mt-2 text-lg leading-tight font-black text-slate-950 sm:text-2xl">
              বিষয়: {selectedSubject?.title || "সাধারণ বিষয়"}
            </h1>

            <p className="mt-0.5 text-xs font-extrabold text-slate-700 sm:text-sm">
              অধ্যায়: {chapterName} • প্রশ্ন সেট: {questionSetName}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-black text-slate-900 sm:text-sm">
              <span>
                সময়: {totalMinutes} মিনিট {isTimerOff ? "(Timer Off)" : ""}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-black uppercase">
                বহুনির্বাচনি অভীক্ষা
              </span>
              <span>পূর্ণমান: {totalMarks}</span>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-900 sm:text-sm">
            <span>
              <strong className="font-black">নাম:</strong> {displayStudentName}
            </span>
            <span>
              <strong className="font-black">কলেজ:</strong> {displayCollege}
            </span>
            <span>
              <strong className="font-black">রোল:</strong> {displayRoll}
            </span>
            {isTimerOff && (
              <span className="badge badge-info badge-xs sm:badge-sm font-black text-white">
                Basic Student
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-x-8 pt-2 md:grid-cols-2">
            <div className="space-y-2">{leftCol.map(renderQuestionItem)}</div>
            <div className="mt-2 space-y-2 md:mt-0">
              {rightCol.map(renderQuestionItem)}
            </div>
          </div>

          <div
            style={{
              background:
                "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-white shadow-md"
          >
            <div className="text-xs font-bold text-amber-200">
              উত্তর প্রদান: {answeredCount} / {totalMarks} টি •{" "}
              <span className="text-sky-300">Basic Student</span>
            </div>

            <button
              type="button"
              onClick={() => onSubmitFullSet && onSubmitFullSet(fullAnswers)}
              className="btn btn-sm btn-warning text-neutral rounded-full px-6 font-black shadow-md transition-transform duration-200 hover:scale-105"
            >
              ✓ উত্তরপত্র জমা দিন
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ?. Timer ON ??????? ???????? ? ????? ??? ?????? (LIVE MCQ BOARD - No Cards)
  // =========================================================================
  if (!currentQuestion) return null;

  const q1 = activeQuestions[currentIndex];
  const q2 = activeQuestions[currentIndex + 1];
  const pairList = [
    { item: q1, localIdx: 0, globalIdx: currentIndex },
    ...(q2 ? [{ item: q2, localIdx: 1, globalIdx: currentIndex + 1 }] : []),
  ];

  const isLastBatch = currentIndex + pairList.length >= activeQuestions.length;
  const allPairAnswered = pairList.every(
    (p) =>
      pairAnswers[p.localIdx] !== undefined && pairAnswers[p.localIdx] !== null,
  );

  const timePct = Math.max(
    0,
    Math.min(100, (timeLeft / (timeLimit || 30)) * 100),
  );
  const quizProgressPct = Math.round(
    (Math.min(activeQuestions.length, currentIndex + pairList.length) /
      Math.max(1, activeQuestions.length)) *
      100,
  );

  const handleBatchSubmit = () => {
    if (onNextPair) {
      onNextPair(pairAnswers);
    } else {
      onNextQuestion();
    }
  };

  return (
    <div className="mx-auto my-1 w-full max-w-5xl overflow-hidden rounded-none bg-white pb-20 text-left shadow-xl sm:my-2 sm:rounded-3xl sm:pb-2">
      {/* ?????? ?????? ?? ??? + Timer Off ???? */}
      <div
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="px-3.5 py-3 text-white sm:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitQuiz}
            className="btn btn-xs sm:btn-sm rounded-full border-0 bg-white/15 font-black text-white transition-transform duration-200 hover:scale-105 hover:bg-white/25"
          >
            ← ফিরে যান
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="badge badge-sm sm:badge-md border-0 bg-white/15 font-black text-white">
              প্রশ্ন {currentIndex + 1}
              {q2 ? `-${currentIndex + 2}` : ""} / {activeQuestions.length}
            </span>
            <span
              className={`badge badge-sm sm:badge-md font-black shadow-xs ${
                timeLeft <= 10
                  ? "badge-error animate-bounce text-white"
                  : "badge-warning text-neutral"
              }`}
            >
              ⏱ {timeLeft} সেকেন্ড
            </span>
            <button
              type="button"
              onClick={() => onOpenFullSet && onOpenFullSet()}
              title="টাইমার চালু রেখেই সম্পূর্ণ প্রশ্নপত্র দেখুন"
              className="btn btn-xs sm:btn-sm btn-info rounded-full border-0 font-black text-white shadow-xs transition-transform duration-200 hover:scale-105"
            >
              📄 Full Set
            </button>
            <button
              type="button"
              onClick={() => onTurnOffTimer && onTurnOffTimer()}
              className="btn btn-xs sm:btn-sm btn-error rounded-full border-0 font-black text-white shadow-xs transition-transform duration-200 hover:scale-105"
            >
              ⏸ Timer Off
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-500 ease-out"
              style={{ width: `${quizProgressPct}%` }}
            />
          </div>
          <span className="text-[10px] font-black text-amber-200">
            {quizProgressPct}%
          </span>
        </div>
      </div>

      {/* ??? ?????????? ????????? ??? */}
      <div className="h-1.5 w-full bg-slate-100">
        <div
          className="linear h-full transition-all duration-1000"
          style={{
            width: `${timePct}%`,
            background:
              timeLeft <= 10
                ? "#dc2626"
                : "linear-gradient(90deg, #10b981 0%, #3b82f6 55%, #d611d0 100%)",
          }}
        />
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        {/* ???????? ???? Subject Name, Oddai, Question Set, Time, Marks, Name, College, Roll */}
        <div className="rounded-2xl bg-slate-50 p-3.5 text-slate-900 sm:p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-primary text-sm font-black sm:text-lg">
                  বিষয়: {selectedSubject?.title || "সাধারণ বিষয়"}
                </span>
                <span className="badge badge-secondary badge-sm font-black text-white">
                  {questionSetName}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-extrabold text-slate-700 sm:text-sm">
                অধ্যায়: {chapterName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-black sm:text-sm">
              <span className="rounded-full bg-amber-100 px-3 py-1 text-slate-900">
                ⏱ সময়: {totalMinutes} মিনিট
              </span>
              <span className="bg-primary/10 text-primary rounded-full px-3 py-1">
                🎯 পূর্ণমান: {totalMarks}
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-2 text-xs font-bold text-slate-800 sm:text-sm">
            <span>
              <strong className="text-primary font-black">নাম:</strong>{" "}
              {displayStudentName}
            </span>
            <span>
              <strong className="text-primary font-black">কলেজ:</strong>{" "}
              {displayCollege}
            </span>
            <span>
              <strong className="text-primary font-black">রোল:</strong>{" "}
              {displayRoll}
            </span>
          </div>
        </div>

        {/* ???????? ? ????? ?????? ??? ?????? (???? ????? ?? ?????? ????) */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 pt-1 md:grid-cols-2">
          {pairList.map(({ item: qItem, localIdx, globalIdx }) => {
            const pickedIdx = pairAnswers[localIdx];
            return (
              <div key={globalIdx} className="space-y-2.5">
                <div className="flex items-start gap-2 text-sm leading-relaxed font-black text-slate-950 sm:text-base">
                  <span className="text-primary shrink-0 font-black">
                    {globalIdx + 1}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <MathText text={qItem.question} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5 pl-2 sm:grid-cols-2 sm:pl-4">
                  {qItem.options.map((option, oIdx) => {
                    const isSelected = pickedIdx === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onPointerDown={() => {
                          setPairAnswers((prev) => ({
                            ...prev,
                            [localIdx]: oIdx,
                          }));
                          if (localIdx === 0) setSelectedOption(oIdx);
                        }}
                        onClick={() => {
                          setPairAnswers((prev) => ({
                            ...prev,
                            [localIdx]: oIdx,
                          }));
                          if (localIdx === 0) setSelectedOption(oIdx);
                        }}
                        className={`group flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition-all duration-150 select-none active:scale-[0.98] sm:text-sm ${
                          isSelected
                            ? "bg-primary font-black text-white shadow-xs"
                            : "bg-transparent text-slate-900 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black transition-transform duration-150 group-hover:scale-105 ${
                              isSelected
                                ? "text-neutral bg-amber-400"
                                : "bg-primary/10 text-primary group-hover:bg-secondary group-hover:text-white"
                            }`}
                          >
                            {badgeLetters[oIdx] || oIdx + 1}
                          </span>
                          <span
                            className={`leading-snug ${
                              isSelected
                                ? "font-black text-white"
                                : "font-extrabold text-slate-900"
                            }`}
                          >
                            <MathText text={option} />
                          </span>
                        </div>

                        {isSelected && (
                          <span className="badge badge-warning badge-xs text-neutral shrink-0 font-black">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* ????? ???????? ? ?????? ??? */}
        <div
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="mt-4 flex flex-col items-stretch justify-between gap-2.5 rounded-2xl border border-amber-400/40 p-3 text-white shadow-lg sm:flex-row sm:items-center sm:px-4"
        >
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <span className="text-xs font-black text-amber-200">
              {allPairAnswered
                ? `✅ ${pairList.length}টি প্রশ্নেরই উত্তর নির্বাচিত হয়েছে`
                : `👆 উভয় প্রশ্নের উত্তর নির্বাচন করুন`}
            </span>
            <span className="badge badge-warning badge-xs text-neutral font-black">
              {Object.keys(pairAnswers).length} / {pairList.length}
            </span>
          </div>

          <button
            type="button"
            disabled={!allPairAnswered}
            onClick={handleBatchSubmit}
            className={`btn btn-sm w-full rounded-full px-5 font-black transition-all duration-200 sm:w-auto ${
              allPairAnswered
                ? "btn-warning text-neutral shadow-md hover:scale-105"
                : "cursor-not-allowed border-white/25 bg-white/15 text-white/75"
            }`}
          >
            {isLastBatch
              ? "✓ কুইজ জমা দিন"
              : `পরবর্তী ${Math.min(2, activeQuestions.length - (currentIndex + pairList.length))}টি প্রশ্ন (NEXT) →`}
          </button>
        </div>
      </div>
    </div>
  );
}

const ActiveQuizRunner = memo(ActiveQuizRunnerBase);
export default ActiveQuizRunner;
