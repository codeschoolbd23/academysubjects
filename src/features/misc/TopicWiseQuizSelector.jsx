import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import { shuffleArray } from "./topicQuizGenerator";

function normalizeChapterName(rawTitle, subjectTitle = "") {
  const clean = (rawTitle || "").trim();
  if (!clean) return "";

  const subLower = subjectTitle.toLowerCase();
  const titleLower = clean.toLowerCase();

  // রসায়ন বিষয়ের S-Block / P-Block / D-Block / F-Block মৌল সেটগুলোকে ৩য় অধ্যায়ে একত্রিত করা
  if (
    (subLower.includes("রসায়ন") || subLower.includes("chemistry")) &&
    (titleLower.includes("block") || titleLower.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }

  return clean
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

export default function TopicWiseQuizSelector({
  pdfCount = 0,
  onOpenPdfTab,
  userClass = "",
  subjectTitle,
  questionsPool = [],
  quizBanks = [],
  onStartGeneratedQuiz,
}) {
  const nonEmptyQuizBanks = (quizBanks || []).filter((qb) => {
    const c1 = (questionsPool || []).filter((q) => q.quizBankId === qb.id || q.chapterId === qb.id || q.topicName === qb.title || q.chapter === qb.title).length;
    const c2 = Number(qb.questionsCount ?? qb.questionCount ?? (Array.isArray(qb.questions) ? qb.questions.length : 0));
    return c1 > 0 || c2 > 0;
  });
  const [chapListPage, setChapListPage] = useState(1);
  const [questionLimit, setQuestionLimit] = useState(20);
  const [activeChapterFilter, setActiveChapterFilter] = useState("all");
  const [subjectBook, setSubjectBook] = useState(null);

  useEffect(() => {
    let active = true;
    if (!subjectTitle) {
      setSubjectBook(null);
      return;
    }
    getDocs(collection(db, "academicBooks"))
      .then((snap) => {
        if (!active) return;
        const allBooks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const clean = (s) =>
          String(s || "")
            .replace(/\([^)]*\)/g, " ")
            .replace(/[\u2013\u2014\-:|,]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();

        const rawSub = String(subjectTitle || "").trim().toLowerCase();
        const baseSub = clean(subjectTitle);
        const firstWord = baseSub.split(" ")[0] || baseSub;
        const cls = String(userClass || "").trim().toLowerCase();

        const classMatches = (b) => {
          const tc = String(b.targetClass || "all").trim().toLowerCase();
          return !cls || cls === "all" || tc === "all" || tc === cls || tc.includes(cls) || cls.includes(tc);
        };

        const titleMatches = (b, mode) => {
          const hay = `${b.title || ""} ${b.subjectName || ""}`.toLowerCase();
          const cleanHay = clean(hay);
          if (mode === "exact") return hay.includes(rawSub) || (baseSub && cleanHay.includes(baseSub));
          return firstWord.length >= 2 && cleanHay.includes(firstWord);
        };

        const matched =
          allBooks.find((b) => classMatches(b) && titleMatches(b, "exact")) ||
          allBooks.find((b) => titleMatches(b, "exact")) ||
          allBooks.find((b) => classMatches(b) && titleMatches(b, "partial")) ||
          allBooks.find((b) => titleMatches(b, "partial")) ||
          null;

        setSubjectBook(matched);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [subjectTitle, userClass]);

  // ১. অধ্যায় অনুযায়ী ৩০০+ প্রশ্ন একত্রিত করা
  const chapterMap = new Map();

  questionsPool.forEach((q) => {
    const rawChap = (q.chapter || q.topic || "").trim();
    const chapTitle = normalizeChapterName(rawChap, subjectTitle);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        chapterTitle: chapTitle,
        timeLimit: 30,
        questions: [],
      });
    }
    chapterMap.get(chapTitle).questions.push(q);
  });

  nonEmptyQuizBanks.forEach((qb) => {
    const qbQuestions = questionsPool.filter((q) => q.quizId === qb.id);
    if (qbQuestions.length === 0) return;

    const rawChap = (qb.chapter || qb.title || "").trim();
    const chapTitle = normalizeChapterName(rawChap, subjectTitle);
    if (!chapTitle) return;

    if (!chapterMap.has(chapTitle)) {
      chapterMap.set(chapTitle, {
        key: chapTitle,
        chapterTitle: chapTitle,
        timeLimit: qb.timeLimit || 30,
        questions: [],
      });
    }

    const existingIds = new Set(
      chapterMap.get(chapTitle).questions.map((item) => item.id),
    );
    qbQuestions.forEach((q) => {
      if (!existingIds.has(q.id)) {
        chapterMap.get(chapTitle).questions.push(q);
      }
    });
  });

  const allChaptersList = Array.from(chapterMap.values());

  const displayedChapters =
    activeChapterFilter === "all"
      ? allChaptersList
      : allChaptersList.filter((c) => c.key === activeChapterFilter);

  // ২. নন-রিপিটিং র‍্যান্ডম কুইজ তৈরি (প্রতিবার ভিন্ন প্রশ্ন আসবে)
  const handleStartChapterQuiz = (chapObj) => {
    if (!chapObj || chapObj.questions.length === 0) return;

    const seqKey = `chapter_quiz_seq_${subjectTitle}_${chapObj.key}`;
    const nextNum = Number(localStorage.getItem(seqKey) || 0) + 1;
    localStorage.setItem(seqKey, String(nextNum));
    const quizSetBadge = `Quiz-${String(nextNum).padStart(2, "0")}`;

    // আগে যে প্রশ্নগুলো পরীক্ষা দেওয়া হয়েছে সেগুলোর ID বের করা
    const seenKey = `seen_mcq_ids_${subjectTitle}_${chapObj.key}`;
    let seenIds = [];
    try {
      seenIds = JSON.parse(localStorage.getItem(seenKey) || "[]");
    } catch {
      seenIds = [];
    }

    const seenSet = new Set(seenIds);
    const unseenQuestions = chapObj.questions.filter((q) => !seenSet.has(q.id));

    let chosenPool = [];
    let updatedSeenIds = [];

    if (unseenQuestions.length >= questionLimit) {
      // অব্যবহৃত নতুন প্রশ্ন থেকেই পুরো সেট নেওয়া
      chosenPool = shuffleArray(unseenQuestions).slice(0, questionLimit);
      updatedSeenIds = [...seenIds, ...chosenPool.map((q) => q.id)];
    } else {
      // বাকি সব নতুন প্রশ্ন নিয়ে, ঘাটতি পূরণে পুরোনো প্রশ্ন থেকে র‍্যান্ডমলি নেওয়া ও সাইকেল রিসেট করা
      const pickedUnseen = shuffleArray(unseenQuestions);
      const pickedUnseenIds = new Set(pickedUnseen.map((q) => q.id));
      const remainingPool = chapObj.questions.filter(
        (q) => !pickedUnseenIds.has(q.id),
      );
      const needed = Math.max(0, questionLimit - pickedUnseen.length);
      const extraFromReset = shuffleArray(remainingPool).slice(0, needed);

      chosenPool = shuffleArray([...pickedUnseen, ...extraFromReset]);
      updatedSeenIds = chosenPool.map((q) => q.id);
    }

    localStorage.setItem(seenKey, JSON.stringify(updatedSeenIds));

    // প্রতিটি প্রশ্নের অপশনগুলোও এলোমেলো (Shuffle) করা
    const randomizedQuestions = chosenPool.map((q) => {
      if (!Array.isArray(q.options)) return q;
      const origIdx = q.answer !== undefined ? q.answer : q.correctAnswer;
      const correctText = q.options[origIdx];
      const shuffledOptions = shuffleArray(q.options);
      const newCorrectIdx = shuffledOptions.indexOf(correctText);

      return {
        ...q,
        options: shuffledOptions,
        answer: newCorrectIdx,
        correctAnswer: newCorrectIdx,
      };
    });

    onStartGeneratedQuiz({
      quizSetTitle: quizSetBadge,
      topicName: chapObj.chapterTitle,
      timeLimit: chapObj.timeLimit,
      questions: randomizedQuestions,
    });
  };
  return (
<div className="space-y-0.5.5 text-left rounded-none shadow-none border-0 bg-transparent">
      {/* ১. স্লিম ও স্মার্ট অধ্যায় এবং প্রশ্ন সংখ্যা নিয়ন্ত্রণ বার */}
      <div className="-4 -[#000080]/20 -red-600 p-2.5 sm:px-3.5 sm:py-2.5 -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
        <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-center rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
          <div className="flex min-w-0 items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg  text-xs font-semibold ">
              📘
            </span>
            <span className="truncate text-xs font-semibold  sm:text-sm">
              {activeChapterFilter === "all"
                ? `${subjectTitle} — অধ্যায়সমূহ`
                : activeChapterFilter}
            </span>
            <span className="shrink-0 rounded-md  px-2 py-0.5 text-[10px] font-semibold ">
              {allChaptersList.length}টি অধ্যায়
            </span>
          </div>

          {/* ১০, ১৫, ২০, ২৫, ৩০টি প্রশ্ন নির্বাচনের স্লিম এক-লাইনের বাটন */}
          <div className="flex items-center gap-0.5 flex-wrap rounded-none shadow-none border-0 bg-transparent">
            <span className="shrink-0 text-[11px] font-semibold whitespace-nowrap ">
              প্রশ্ন সংখ্যা:
            </span>
            {[10, 15, 20, 25, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionLimit(num)}
                className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition sm:px-2.5 sm:text-xs ${
                  questionLimit === num
                    ? "    -200  "
                    : "  "
                }`}
              >
                {num}টি
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full rounded-none shadow-none border-0 bg-transparent">
        {/* বাম পাশে: অধ্যায় কার্ড ও পেজিনেশন */}
        <div className="w-full rounded-none shadow-none border-0 bg-transparent">
          {/* ২. র‍্যান্ডম কুইজ কার্ড গ্রিড */}
          {displayedChapters.length === 0 ? (
            <div className="mp-smart-empty-card mx-auto mt-2.5 mb-4 max-w-lg rounded-2xl border border-indigo-900/20 bg-white/95 p-4 text-center shadow-md sm:p-5">
          {(() => {
          const rawDocUrl = String(subjectBook?.pdfUrl || subjectBook?.url || "");
          const dMatch =
            rawDocUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
            rawDocUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
          const fileId = subjectBook?.driveFileId || (dMatch && dMatch[1]) || "";
          const driveThumb = fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w800` : "";
          const driveAltThumb = fileId ? `https://lh3.googleusercontent.com/d/${fileId}=w800` : "";
          const displayTitle = String(subjectBook?.title || subjectTitle || "NCTB Textbook");
          const displayClass = String(subjectBook?.targetClass || userClass || "NCTB");

          const fallbackBookSvg =
            "data:image/svg+xml;utf8," +
            encodeURIComponent(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420">
                <defs>
                  <linearGradient id="tpBkBg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#000080"/>
                    <stop offset="58%" stop-color="#1d4ed8"/>
                    <stop offset="100%" stop-color="#0284c7"/>
                  </linearGradient>
                </defs>
                <rect width="320" height="420" rx="16" fill="url(#tpBkBg)"/>
                <rect x="0" y="0" width="22" height="420" fill="#000000" fill-opacity="0.34"/>
                <line x1="22" y1="0" x2="22" y2="420" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
                <circle cx="265" cy="65" r="78" fill="#facc15" fill-opacity="0.2"/>
                <rect x="44" y="34" width="124" height="24" rx="12" fill="#facc15"/>
                <text x="106" y="50" font-family="sans-serif" font-size="11" font-weight="900" fill="#000080" text-anchor="middle">NCTB TEXTBOOK</text>
                <rect x="44" y="88" width="232" height="182" rx="16" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
                <circle cx="160" cy="148" r="34" fill="#facc15" fill-opacity="0.24" stroke="#facc15" stroke-width="2"/>
                <path d="M144 139 L160 132 L176 139 L176 160 L160 167 L144 160 Z" fill="none" stroke="#ffffff" stroke-width="2.2"/>
                <text x="160" y="212" font-family="sans-serif" font-size="16.5" font-weight="900" fill="#ffffff" text-anchor="middle">${displayTitle.slice(0, 24)}</text>
                <text x="160" y="238" font-family="sans-serif" font-size="12" font-weight="800" fill="#fde047" text-anchor="middle">${displayClass.slice(0, 26)}</text>
                <rect x="44" y="352" width="232" height="32" rx="10" fill="#000000" fill-opacity="0.36"/>
                <text x="160" y="372" font-family="sans-serif" font-size="10.5" font-weight="900" fill="#fde047" text-anchor="middle">MEDHAPULSE DIGITAL LIBRARY</text>
              </svg>`
            );

          const coverImg =
            subjectBook?.coverUrl ||
            subjectBook?.coverImage ||
            subjectBook?.imageUrl ||
            subjectBook?.thumbnail ||
            subjectBook?.photoUrl ||
            driveThumb ||
            fallbackBookSvg;

          return (
            <a
              href={subjectBook?.pdfUrl || subjectBook?.url || `/books?subject=${encodeURIComponent(subjectTitle || "")}&tab=textbook`}
              target={subjectBook ? "_blank" : undefined}
              rel={subjectBook ? "noreferrer" : undefined}
              style={{ aspectRatio: "3 / 4", background: "linear-gradient(135deg, #000080 0%, #1d4ed8 58%, #0284c7 100%)" }}
              className="group relative mx-auto mb-3 block w-32 overflow-hidden rounded-xl border-2 border-amber-300/80 shadow-md transition hover:scale-105 sm:w-36"
            >
              <img
                src={coverImg}
                alt={displayTitle}
                loading="lazy"
                referrerPolicy="no-referrer"
                data-step="0"
                onError={(e) => {
                  const step = e.currentTarget.getAttribute("data-step");
                  if (step === "0" && driveAltThumb && e.currentTarget.src !== driveAltThumb) {
                    e.currentTarget.setAttribute("data-step", "1");
                    e.currentTarget.src = driveAltThumb;
                  } else if (e.currentTarget.src !== fallbackBookSvg) {
                    e.currentTarget.setAttribute("data-step", "2");
                    e.currentTarget.src = fallbackBookSvg;
                  }
                }}
                className="relative z-10 h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
              />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-2.5 text-center">
                  <span
                    style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
                    className="line-clamp-3 text-xs font-black leading-snug"
                  >
                    {subjectBook?.title || subjectTitle}
                  </span>
                </div>
                <span
                  style={{ backgroundColor: "#facc15", color: "#000080", WebkitTextFillColor: "#000080" }}
                  className="pointer-events-none absolute top-1.5 left-1.5 z-20 rounded-full px-2 py-0.5 text-[8.5px] font-black shadow-xs"
                >
                  NCTB বই
                </span>
              </a>
            );
          })()}
          <span className="inline-block rounded-full bg-amber-300/30 px-3 py-1 text-[11px] font-black tracking-wide text-[#000080]">
            ✨ শীঘ্রই আসছে • স্মার্ট কুইজ ব্যাংক
          </span>
          <h3 className="mt-2 text-sm font-black text-[#000080] sm:text-base">
            এই বিষয়ের অধ্যায়ভিত্তিক কুইজ দ্রুতই যুক্ত হচ্ছে!
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-[11px] font-bold leading-snug text-slate-600 sm:text-xs">
            আপনার সেরা প্রস্তুতির জন্য বোর্ড মানসম্মত অধ্যায়ভিত্তিক MCQ ও মডেল টেস্ট তৈরির কাজ চলছে। এই সময়ে অন্য বিষয়ের কুইজ, পাঠ্যবই ও ভিডিও লেকচার থেকে অনুশীলন চালিয়ে যান!
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={`/books?subject=${encodeURIComponent(subjectTitle || "")}&tab=textbook`} style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }} className="mp-empty-action-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black shadow-sm transition-all duration-200"><span style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>{subjectTitle ? `📘 ${subjectTitle} পাঠ্যবই` : "📘 পাঠ্যবই ও সহায়ক বই"}</span>
            </a>
            <a
              href="/videos"
              style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }} className="mp-empty-action-btn-alt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black shadow-sm transition-all duration-200"
            >
              <span style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>▶ ভিডিও লেকচার দেখুন</span>
            </a>
          </div>
        </div>
          ) : (
            (() => {
              const perPage = 4;
              const totalPgs = Math.max(
                1,
                Math.ceil(displayedChapters.length / perPage),
              );
              const safePg = Math.min(chapListPage, totalPgs);
              const startIdx = (safePg - 1) * perPage;
              const visibleItems = displayedChapters.slice(
                startIdx,
                startIdx + perPage,
              );

              return (
                <div className="w-full space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                  <div className="mp-chapter-grid grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {visibleItems.map((chap, subIdx) => {
                      const idx = startIdx + subIdx;

                      const seqKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
                      const nextNum =
                        Number(localStorage.getItem(seqKey) || 0) + 1;
                      const nextSetName = `Quiz-${String(nextNum).padStart(2, "0")}`;
                      const willTakeCount = Math.min(
                        chap.questions.length,
                        questionLimit,
                      );

                      // অব্যবহৃত নতুন প্রশ্ন কয়টি বাকি আছে তা গণনা
                      let seenIds = [];
                      try {
                        seenIds = JSON.parse(
                          localStorage.getItem(
                            `seen_mcq_ids_${subjectTitle}_${chap.key}`,
                          ) || "[]",
                        );
                      } catch {
                        seenIds = [];
                      }
                      const remainingNew = Math.max(
                        0,
                        chap.questions.length - new Set(seenIds).size,
                      );

                      return (
                        <div
                          key={chap.key}
                          onClick={() => handleStartChapterQuiz(chap)}
                          style={{ border: "1.5px solid rgba(0, 0, 128, 0.25)", borderRadius: "12px" }} className="mp-chapter-card group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-indigo-900/25 bg-white/95 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                        >
                          <div className="flex h-1 w-full rounded-none shadow-none border-0 bg-transparent">
                            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                            <div className="flex-1  rounded-none shadow-none border-0 bg-transparent" />
                            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
                          </div>

                          <div className="p-3 sm:p-3.5 rounded-none shadow-none border-0 bg-transparent">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-none shadow-none border-0 bg-transparent">
                            <span className="inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                              পরবর্তী: {nextSetName}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartChapterQuiz(chap);
                              }}
                              className="mp-random-quiz-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-black shadow-sm transition-all duration-200 sm:text-xs"
                            >
                              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 shrink-0">
                                <polygon points="5 3 19 12 5 21 5 3" />
                              </svg>
                              <span>নতুন র‍্যান্ডম কুইজ শুরু করুন ({nextSetName})</span>
                            </button>
                          </div>

                            <h3 className="line-clamp-2 text-xs leading-snug font-semibold  transition-colors  sm:text-sm">
                              {chap.chapterTitle}
                            </h3>

                            <div className="mt-2.5 flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                              <span className="rounded-none -[1.5px] -200 -[#000080]  px-2 py-0.5 text-[10px] font-medium  transition-colors group-">
                                মোট: {chap.questions.length} MCQ (নতুন বাকি:{" "}
                                {remainingNew}টি)
                              </span>
                              <span className="rounded-none -[1.5px] -300 -yellow-500  px-2 py-0.5 text-[10px] font-medium  transition-colors group-">
                                📝 পরীক্ষা: {willTakeCount}টি • ⏱{" "}
                                {chap.timeLimit} সে.
                              </span>
                            </div>
                          </div>

                          </div>
                      );
                    })}
                  </div>

                  {totalPgs > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-0.5 -200 px-3 py-2 -200/60 rounded-none transition- duration-200 shadow-none border-0 transition-all hover: bg-transparent">
                      <span className="text-[11px] font-semibold ">
                        {safePg} / {totalPgs} (মোট{" "}
                        {displayedChapters.length}টি অধ্যায়)
                      </span>
                      <div className="flex items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                        <button
                          type="button"
                          disabled={safePg === 1}
                          onClick={() =>
                            setChapListPage((p) => Math.max(1, p - 1))
                          }
                          className="cursor-pointer rounded-none -[#000080]/30  px-2.5 py-1 text-[11px] font-semibold    disabled:opacity-40"
                        >
                          ◀ পূর্ববর্তী
                        </button>
                        {Array.from({ length: totalPgs }, (_, i) => i + 1).map(
                          (pg) => (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => setChapListPage(pg)}
                              className={
                                "h-6 w-6 cursor-pointer rounded-none text-[11px] font-semibold transition " +
                                (safePg === pg
                                  ? " "
                                  : "  ")
                              }
                            >
                              {pg}
                            </button>
                          ),
                        )}
                        <button
                          type="button"
                          disabled={safePg === totalPgs}
                          onClick={() =>
                            setChapListPage((p) => Math.min(totalPgs, p + 1))
                          }
                          className="cursor-pointer rounded-none -[#000080]/30  px-2.5 py-1 text-[11px] font-semibold    disabled:opacity-40"
                        >
                          পরবর্তী ▶
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      </div>
    </div>
  );
}
