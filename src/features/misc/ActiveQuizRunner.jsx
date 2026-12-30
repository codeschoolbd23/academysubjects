import { BOARD_SET_ICONS } from "./BoardExamSetIcons";
import { memo, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase";
import MathText from "./MathText";

const formatSingleLangLabel = (raw) => {
  let s = String(raw || "").trim();
  s = s.replace(/\s*\(Quiz[^)]*\)/gi, "").trim();
  if (/[\u0980-\u09FF]/.test(s)) {
    s = s.replace(/\s*\([A-Za-z0-9\s,&:.'-]+\)/g, "").trim();
  }
  return s;
};
const toBnDigits = (v) =>
  String(v ?? "").replace(
    /\d/g,
    (d) =>
      "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF"[Number(d)],
  );
const badgeLetters = [
  "\u0995",
  "\u0996",
  "\u0997",
  "\u0998",
  "\u0999",
  "\u099A",
];

function LiveAnalogExamClock({
  timeLeft = 0,
  totalTime = 600,
  isTimerOff = false,
  quizKey = "",
  onExitQuiz,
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
    <div className="fixed top-24 left-4 z-40 hidden w-48 flex-col items-center gap-2 lg:flex">
      {onExitQuiz && (
        <button
          type="button"
          onClick={onExitQuiz}
          className="w-full rounded-none border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-black text-slate-900 shadow-md transition-colors hover:bg-amber-300"
        >
          ← ফিরে যান
        </button>
      )}
      <div
        className={`flex w-full flex-col items-center rounded-3xl border-2 p-3.5 text-white shadow-2xl backdrop-blur-md transition-all duration-300 ${
          isUrgent
            ? "border-red-400 bg-gradient-to-b from-[#450a0a] via-[#7f1d1d] to-[#1e1b4b]"
            : "border-amber-400/80 bg-gradient-to-b from-[#090d3a] via-[#3b0764] to-[#1e1b4b]"
        }`}
      >
        <span className="badge badge-warning badge-xs text-neutral mb-2 font-semibold tracking-wider uppercase">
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
            <div className="font-mono text-xs font-semibold tracking-wider text-amber-300">
              {formatClock(now)}
            </div>
            <div className="text-[9px] font-bold text-slate-300">
              বর্তমান সময়
            </div>
          </div>

          <div className="space-y-1 border-t border-white/15 pt-1.5 text-[10px]">
            <div className="flex items-center justify-between gap-1 font-bold">
              <span className="text-emerald-300">▶ Start:</span>
              <span className="font-mono font-semibold text-white">
                {formatShort(examWindow.start)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 font-bold">
              <span className="text-rose-300">⏹ End:</span>
              <span className="font-mono font-semibold text-amber-200">
                {isTimerOff ? "Unlimited" : formatShort(examWindow.end)}
              </span>
            </div>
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
      localStorage.setItem(
        answersStorageKey,
        JSON.stringify({ fullAnswers, pairAnswers }),
      );
    } catch {}
  }, [answersStorageKey, fullAnswers, pairAnswers]);

  const q1 = activeQuestions[currentIndex];
  const q2 = activeQuestions[currentIndex + 1];
  const pairList = [
    ...(q1 ? [{ item: q1, localIdx: 0, globalIdx: currentIndex }] : []),
    ...(q2 ? [{ item: q2, localIdx: 1, globalIdx: currentIndex + 1 }] : []),
  ];
  const allPairAnswered =
    pairList.length > 0 &&
    pairList.every((p) => pairAnswers[p.localIdx] !== undefined);
  const isLastBatch = currentIndex + pairList.length >= activeQuestions.length;
  const totalQ = Math.max(1, activeQuestions.length);
  const quizProgressPct = Math.min(
    100,
    Math.round(((currentIndex + pairList.length) / totalQ) * 100),
  );
  const totalSec = totalQ * 30;
  const randomSetIcon = useMemo(
    () =>
      BOARD_SET_ICONS[Math.floor(Math.random() * BOARD_SET_ICONS.length)] ||
      BOARD_SET_ICONS[0],
    [selectedQuizBank?.id],
  );
  const [paperSecondsLeft, setPaperSecondsLeft] = useState(() =>
    Math.max(1, activeQuestions.length * 30),
  );
  const [didAutoSubmitPaper, setDidAutoSubmitPaper] = useState(false);

  useEffect(() => {
    setPaperSecondsLeft(Math.max(1, activeQuestions.length * 30));
    setDidAutoSubmitPaper(false);
  }, [selectedQuizBank?.id, activeQuestions.length]);

  useEffect(() => {
    if (isFinished || isTimerOff || !(isTimerOff || isFullSetView)) return;
    const tId = setInterval(() => {
      setPaperSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(tId);
  }, [isFinished, isTimerOff, isFullSetView]);

  useEffect(() => {
    if (isFinished || isTimerOff || !(isTimerOff || isFullSetView)) return;
    if (paperSecondsLeft <= 0 && !didAutoSubmitPaper) {
      setDidAutoSubmitPaper(true);
      if (typeof onSubmitFullSet === "function") {
        onSubmitFullSet(fullAnswers);
      }
    }
  }, [
    paperSecondsLeft,
    didAutoSubmitPaper,
    isFinished,
    isTimerOff,
    isFullSetView,
    fullAnswers,
    onSubmitFullSet,
  ]);
  const timePct = Math.max(
    0,
    Math.min(100, Math.round((Number(timeLeft) / totalSec) * 100)),
  );
  const examMins = Math.floor((activeQuestions.length * 30) / 60);
  const examRemSecs = (activeQuestions.length * 30) % 60;
  const formattedExamTime =
    examMins > 0
      ? examRemSecs > 0
        ? examMins + " মিনিট " + examRemSecs + " সেকেন্ড"
        : examMins + " মিনিট"
      : examRemSecs + " সেকেন্ড";
  const totalMarks = activeQuestions.length;
  const questionSetName = selectedQuizBank?.setName || "Set A";
  const chapterName =
    selectedQuizBank?.title || selectedQuizBank?.chapter || "";
  const displayStudentName =
    studentProfile?.name || auth?.currentUser?.displayName || "শিক্ষার্থী";
  const displayCollege = studentProfile?.institution || "MedhaPulse";
  const displayClassName =
    selectedSubject?.className ||
    selectedSubject?.targetClass ||
    studentProfile?.studentClass ||
    studentProfile?.className ||
    "সকল শ্রেণি";
  const displayRoll =
    studentProfile?.rollNumber || studentProfile?.roll || "N/A";
  const handleBatchSubmit = () => {
    if (!allPairAnswered) return;
    if (typeof onNextPair === "function") onNextPair(pairAnswers);
    else if (typeof onNextQuestion === "function")
      onNextQuestion(pairAnswers[0]);
    setPairAnswers({});
  };
  useEffect(() => {
    if (isFinished && answersStorageKey) {
      try {
        localStorage.removeItem(answersStorageKey);
      } catch {}
    }
  }, [isFinished, answersStorageKey]);

  if (isFinished) {
    const accuracyPct = Math.round((score / totalQ) * 100);
    return (
      <div className="card bg-base-100 mx-auto my-6 w-full max-w-md rounded-3xl border-2 border-amber-400/80 p-6 text-center shadow-2xl">
        <div className="text-3xl font-semibold text-amber-500">
          🎉 কুইজ সম্পন্ন!
        </div>
        <p className="mt-1 text-xs font-bold opacity-75">
          {selectedSubject?.title || "সাধারণ বিষয়"} • {chapterName}
        </p>
        <div className="my-5 grid grid-cols-2 gap-3">
          <div className="bg-primary/10 rounded-2xl p-3">
            <div className="text-primary text-2xl font-semibold">
              {score} / {activeQuestions.length}
            </div>
            <div className="text-[11px] font-extrabold opacity-70">
              মোট স্কোর
            </div>
          </div>
          <div className="bg-success/10 rounded-2xl p-3">
            <div className="text-success text-2xl font-semibold">
              {accuracyPct}%
            </div>
            <div className="text-[11px] font-extrabold opacity-70">সঠিকতা</div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (answersStorageKey) {
                try {
                  localStorage.removeItem(answersStorageKey);
                } catch {}
              }
              setFullAnswers({});
              setPairAnswers({});
              if (typeof onRestartQuiz === "function")
                onRestartQuiz(selectedQuizBank);
            }}
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn rounded-full border-2 border-amber-400 px-5 font-semibold text-white shadow-md hover:brightness-110"
          >
            🔄 পুনরায় দিন
          </button>
          <button
            type="button"
            onClick={onExitQuiz}
            className="btn rounded-full border-2 border-slate-900 bg-white px-5 font-bold text-slate-950 hover:bg-slate-100"
          >
            ← ফিরে যান
          </button>
        </div>
      </div>
    );
  }
  if (isTimerOff || isFullSetView) {
    return (
      <div className="mx-auto my-3 w-full max-w-6xl px-2 lg:pl-52">
        <LiveAnalogExamClock
          timeLeft={isFullSetView ? paperSecondsLeft : timeLeft}
          totalTime={totalSec}
          isTimerOff={isTimerOff}
          quizKey={selectedQuizBank?.id || ""}
          onExitQuiz={onExitQuiz}
        />
        <div className="overflow-hidden rounded-none bg-white shadow-md">
          {onExitQuiz && (
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 lg:hidden">
              <button
                type="button"
                onClick={onExitQuiz}
                className="rounded-none border border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-900"
              >
                ← ফিরে যান
              </button>
            </div>
          )}
          {/* School / College Printed Board Exam Header (Sharp rectangular borders) */}
          <div className="relative border-b-2 border-slate-900 bg-white px-4 pt-3 pb-2 font-serif text-slate-950 sm:px-6">
            <div className="mb-2 flex justify-end sm:absolute sm:top-4 sm:right-6 sm:mb-0">
              <span
                title={randomSetIcon.name}
                className="inline-flex h-10 w-10 items-center justify-center rounded-none border-2 border-slate-900 bg-white text-slate-950 shadow-2xs"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: randomSetIcon.svg }}
                />
              </span>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2.5">
                <div className="flex items-center justify-center gap-2.5">
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                      border: "1.5px solid #facc15",
                    }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-xs sm:h-9 sm:w-9"
                  >
                    <svg
                      viewBox="0 0 44 44"
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      fill="none"
                    >
                      <polyline
                        points="4,11 13.5,11 16.5,5 19.5,16 22,3.5 24.5,14.5 27.5,11 40,11"
                        stroke="#fde047"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M5 20.5C11 18.5 17 20 22 23V36.5C17 33.5 11 32 5 34V20.5Z"
                        fill="#1d4ed8"
                        stroke="#7dd3fc"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M39 20.5C33 18.5 27 20 22 23V36.5C27 33.5 33 32 39 34V20.5Z"
                        fill="#1e1b4b"
                        stroke="#7dd3fc"
                        strokeWidth="1.8"
                      />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-black tracking-wide text-slate-950 sm:text-3xl">
                    MedhaPulse Institute
                  </h2>
                </div>
              </div>
              <div className="mt-0.5 text-sm leading-tight font-bold text-slate-900 sm:text-base">
                শ্রেণি: {displayClassName}
              </div>
              <div className="text-sm leading-tight font-bold text-slate-900 sm:text-base">
                বিষয়:{" "}
                {formatSingleLangLabel(selectedSubject?.title || "সাধারণ বিষয়")}
              </div>
              {chapterName && (
                <div className="text-xs leading-tight font-bold text-slate-800 sm:text-sm">
                  {formatSingleLangLabel(chapterName)}
                </div>
              )}
            </div>

            <div className="mt-1.5 flex items-center justify-between text-xs font-bold text-slate-900 sm:text-sm">
              <span>সময়: {toBnDigits(formattedExamTime)}</span>
              <span>পূর্ণমান: {toBnDigits(totalMarks)}</span>
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-900 sm:text-sm">
              <span>
                পরীক্ষার্থীর নাম:{" "}
                <span className="border-b border-dotted border-slate-700 px-2 font-extrabold">
                  {displayStudentName}
                </span>
              </span>
              <span>
                রোল নং:{" "}
                <span className="border-b border-dotted border-slate-700 px-2 font-mono font-extrabold">
                  {displayRoll}
                </span>
              </span>
            </div>
          </div>

          {/* 2-Column Printed Exam Questions (No rounded borders) */}
          <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-2 text-center font-serif text-slate-950">
            <div className="text-sm font-black tracking-widest sm:text-base">
              [বহুনির্বাচনি অভীক্ষা]
            </div>
            <p className="mt-0.5 text-[11px] leading-snug font-semibold text-slate-800 sm:text-xs">
              [বিশেষ দ্রষ্টব্য: সঠিক উত্তরের বৃত্তটি নির্বাচন করো। প্রতিটি প্রশ্নের মান
              ১।]
            </p>
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 bg-white px-4 pt-2 pb-4 sm:px-6 sm:pb-5 md:grid-cols-2">
            {activeQuestions.map((qItem, qIdx) => (
              <div key={qIdx} className="space-y-1 pb-1.5">
                <div className="flex items-start gap-2 text-sm leading-relaxed font-semibold text-slate-950">
                  <span className="shrink-0 font-bold text-slate-950">
                    {toBnDigits(qIdx + 1)}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <MathText text={qItem.question} />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-x-2 gap-y-0.5 pl-4 sm:grid-cols-2">
                  {(qItem.options || []).map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        setFullAnswers((p) => ({ ...p, [qIdx]: oIdx }))
                      }
                      className={`flex items-center gap-2 rounded-none border px-2 py-1 text-left text-xs font-semibold transition-colors ${fullAnswers[qIdx] === oIdx ? "border-slate-900 bg-slate-900 text-white" : "border-transparent text-slate-900 hover:border-slate-300 hover:bg-slate-50"}`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${fullAnswers[qIdx] === oIdx ? "border-amber-300 bg-amber-400 text-slate-950" : "border-slate-700 text-slate-900"}`}
                      >
                        {badgeLetters[oIdx] || oIdx + 1}
                      </span>
                      <MathText text={opt} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Submit Bar (joma din niche hbe) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-none bg-slate-50 px-5 py-4 sm:px-8">
            <span className="text-xs font-extrabold text-slate-800 sm:text-sm">
              উত্তর দেওয়া হয়েছে: {Object.keys(fullAnswers).length} /{" "}
              {activeQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => onSubmitFullSet && onSubmitFullSet(fullAnswers)}
              className="rounded-none border-2 border-slate-950 bg-amber-400 px-6 py-2 text-sm font-black text-slate-950 shadow-sm hover:bg-amber-300"
            >
              ✓ জমা দিন
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto my-3 w-full max-w-6xl px-2 lg:pl-52">
      <LiveAnalogExamClock
        timeLeft={isFullSetView ? paperSecondsLeft : timeLeft}
        totalTime={totalSec}
        isTimerOff={isTimerOff}
        quizKey={selectedQuizBank?.id || ""}
        onExitQuiz={onExitQuiz}
      />
      <div className="overflow-hidden rounded-none bg-white shadow-md">
        <div className="space-y-4 p-4 sm:p-6">
          <div className="relative border-b-2 border-slate-900 bg-white px-4 pt-3 pb-2 font-serif text-slate-950 sm:px-6">
            <div className="mb-2 flex justify-start sm:absolute sm:top-4 sm:left-6 sm:mb-0">
              <button
                type="button"
                onClick={() => onOpenFullSet && onOpenFullSet()}
                className="rounded-none border-2 border-slate-900 bg-amber-300 px-3 py-1 font-sans text-xs font-black text-slate-950 shadow-2xs transition-colors hover:bg-amber-400"
              >
                Full Set
              </button>
            </div>
            <div className="mb-2 flex justify-end sm:absolute sm:top-4 sm:right-6 sm:mb-0">
              <span
                title={randomSetIcon.name}
                className="inline-flex h-10 w-10 items-center justify-center rounded-none border-2 border-slate-900 bg-white text-slate-950 shadow-2xs"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: randomSetIcon.svg }}
                />
              </span>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2.5">
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                    border: "1.5px solid #facc15",
                  }}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-xs sm:h-9 sm:w-9"
                >
                  <svg
                    viewBox="0 0 44 44"
                    className="h-5 w-5 sm:h-6 sm:w-6"
                    fill="none"
                  >
                    <polyline
                      points="4,11 13.5,11 16.5,5 19.5,16 22,3.5 24.5,14.5 27.5,11 40,11"
                      stroke="#fde047"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5 20.5C11 18.5 17 20 22 23V36.5C17 33.5 11 32 5 34V20.5Z"
                      fill="#1d4ed8"
                      stroke="#7dd3fc"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M39 20.5C33 18.5 27 20 22 23V36.5C27 33.5 33 32 39 34V20.5Z"
                      fill="#1e1b4b"
                      stroke="#7dd3fc"
                      strokeWidth="1.8"
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-black tracking-wide text-slate-950 sm:text-3xl">
                  MedhaPulse Institute
                </h2>
              </div>
              <div className="mt-0.5 text-sm leading-tight font-bold text-slate-900 sm:text-base">
                শ্রেণি: {displayClassName}
              </div>
              <div className="text-sm leading-tight font-bold text-slate-900 sm:text-base">
                বিষয়:{" "}
                {formatSingleLangLabel(selectedSubject?.title || "সাধারণ বিষয়")}
              </div>
              {chapterName && (
                <div className="text-xs leading-tight font-bold text-slate-800 sm:text-sm">
                  {formatSingleLangLabel(chapterName)}
                </div>
              )}
            </div>

            <div className="mt-1.5 flex items-center justify-between text-xs font-bold text-slate-900 sm:text-sm">
              <span>সময়: {toBnDigits(formattedExamTime)}</span>
              <span>পূর্ণমান: {toBnDigits(totalMarks)}</span>
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-900 sm:text-sm">
              <span>
                পরীক্ষার্থীর নাম:{" "}
                <span className="border-b border-dotted border-slate-700 px-2 font-extrabold">
                  {displayStudentName}
                </span>
              </span>
              <span>
                রোল নং:{" "}
                <span className="border-b border-dotted border-slate-700 px-2 font-mono font-extrabold">
                  {displayRoll}
                </span>
              </span>
            </div>
          </div>

          <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-2 text-center font-serif text-slate-950">
            <div className="text-sm font-black tracking-widest sm:text-base">
              [বহুনির্বাচনি অভীক্ষা]
            </div>
            <p className="mt-0.5 text-[11px] leading-snug font-semibold text-slate-800 sm:text-xs">
              [বিশেষ দ্রষ্টব্য: সঠিক উত্তরের বৃত্তটি নির্বাচন করো। প্রতিটি প্রশ্নের মান
              ১।]
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-5 pt-1 md:grid-cols-2">
            {pairList.map(({ item: qItem, localIdx, globalIdx }) => {
              const pickedIdx = pairAnswers[localIdx];
              return (
                <div key={globalIdx} className="space-y-2.5">
                  <div className="flex items-start gap-2 text-sm leading-relaxed font-semibold text-slate-950 sm:text-base">
                    <span className="text-primary shrink-0 font-semibold">
                      {toBnDigits(globalIdx + 1)}.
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
                              ? "bg-primary font-semibold text-white shadow-xs"
                              : "bg-transparent text-slate-900 hover:bg-slate-100"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-transform duration-150 group-hover:scale-105 ${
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
                                  ? "font-semibold text-white"
                                  : "font-extrabold text-slate-900"
                              }`}
                            >
                              <MathText text={option} />
                            </span>
                          </div>

                          {isSelected && (
                            <span className="badge badge-warning badge-xs text-neutral shrink-0 font-semibold">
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

          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <div
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="mt-4 flex flex-col items-stretch justify-between gap-2.5 rounded-2xl border border-amber-400/40 p-3 text-white shadow-lg sm:flex-row sm:items-center sm:px-4"
          >
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <span className="text-xs font-semibold text-amber-200">
                {allPairAnswered
                  ? `✅ ${pairList.length}টি প্রশ্নেরই উত্তর নির্বাচিত হয়েছে`
                  : `👆 উভয় প্রশ্নের উত্তর নির্বাচন করুন`}
              </span>
              <span className="badge badge-warning badge-xs text-neutral font-semibold">
                {Object.keys(pairAnswers).length} / {pairList.length}
              </span>
            </div>

            <button
              type="button"
              disabled={!allPairAnswered}
              onClick={handleBatchSubmit}
              className={`btn btn-sm w-full rounded-full px-5 font-semibold transition-all duration-200 sm:w-auto ${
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
    </div>
  );
}

const ActiveQuizRunner = memo(ActiveQuizRunnerBase);

export default ActiveQuizRunner;
