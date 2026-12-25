import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import { shuffleArray } from "./topicQuizGenerator";
import { compareChaptersNaturally } from "../../utils/chapterSorter";

function normalizeChapterName(rawTitle, subjectTitle = "") {
  const clean = (rawTitle || "").trim();
  if (!clean) return "";

  const subLower = subjectTitle.toLowerCase();
  const titleLower = clean.toLowerCase();

  if (
    (subLower.includes("রসায়ন") || subLower.includes("chemistry")) &&
    (titleLower.includes("block") || titleLower.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }

  return clean
    .replace(/[-–—:]?\s*(কুইজ|quiz|সেট|set)?\s*[-–—:]?\s*[০-৯0-9]+\s*$/i, "")
    .trim();
}

function LiveExamMotionWidget({ delaySec = 0 }) {
  const begin = `${delaySec}s`;
  return (
    <div className="border-primary/20 relative h-24 w-28 shrink-0 overflow-hidden rounded-2xl border bg-gradient-to-br from-[#090d3a] via-[#2e1065] to-[#701a75] p-1.5 shadow-md transition-transform duration-300 group-hover:scale-105">
      <svg viewBox="0 0 110 88" className="h-full w-full" fill="none">
        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <rect
          x="4"
          y="4"
          width="102"
          height="14"
          rx="5"
          fill="#ffffff"
          fillOpacity="0.12"
        />
        <circle cx="12" cy="11" r="2.5" fill="#facc15">
          <animate
            attributeName="opacity"
            values="1;0.25;1"
            dur="1.2s"
            begin={begin}
            repeatCount="indefinite"
          />
        </circle>
        <text
          x="18"
          y="13.5"
          fontFamily="sans-serif"
          fontSize="6.5"
          fontWeight="900"
          fill="#fde047"
        >
          LIVE EXAM
        </text>
        <rect
          x="74"
          y="7.5"
          width="28"
          height="7"
          rx="3.5"
          fill="#22c55e"
          fillOpacity="0.25"
          stroke="#4ade80"
          strokeWidth="0.8"
        />
        <text
          x="88"
          y="13"
          fontFamily="sans-serif"
          fontSize="6"
          fontWeight="900"
          fill="#86efac"
          textAnchor="middle"
        >
          MCQ
        </text>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <rect
          x="6"
          y="23"
          width="76"
          height="4.5"
          rx="2.2"
          fill="#e2e8f0"
          fillOpacity="0.9"
        />
        <rect
          x="6"
          y="30"
          width="52"
          height="3.5"
          rx="1.7"
          fill="#94a3b8"
          fillOpacity="0.7"
        />

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <g>
          <rect
            x="6"
            y="39"
            width="98"
            height="12"
            rx="6"
            fill="#ffffff"
            fillOpacity="0.08"
            stroke="#ffffff"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          />
          <circle cx="14" cy="45" r="3.8" stroke="#cbd5e1" strokeWidth="1" />
          <text
            x="14"
            y="47"
            fontFamily="sans-serif"
            fontSize="5.5"
            fontWeight="900"
            fill="#ffffff"
            textAnchor="middle"
          >
            ক
          </text>
          <rect
            x="22"
            y="43.5"
            width="44"
            height="3"
            rx="1.5"
            fill="#cbd5e1"
            fillOpacity="0.75"
          />
        </g>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <g>
          <rect
            x="6"
            y="54"
            width="98"
            height="13"
            rx="6.5"
            fill="#10b981"
            fillOpacity="0.12"
            stroke="#facc15"
            strokeWidth="1.1"
          >
            <animate
              attributeName="fillOpacity"
              values="0.08;0.08;0.38;0.38;0.08"
              keyTimes="0;0.35;0.45;0.88;1"
              dur="3.6s"
              begin={begin}
              repeatCount="indefinite"
            />
            <animate
              attributeName="stroke"
              values="#64748b;#64748b;#4ade80;#4ade80;#64748b"
              keyTimes="0;0.35;0.45;0.88;1"
              dur="3.6s"
              begin={begin}
              repeatCount="indefinite"
            />
          </rect>
          <circle cx="14" cy="60.5" r="4" fill="#22c55e">
            <animate
              attributeName="opacity"
              values="0.25;0.25;1;1;0.25"
              keyTimes="0;0.35;0.45;0.88;1"
              dur="3.6s"
              begin={begin}
              repeatCount="indefinite"
            />
          </circle>
          <text
            x="14"
            y="62.5"
            fontFamily="sans-serif"
            fontSize="5.5"
            fontWeight="900"
            fill="#ffffff"
            textAnchor="middle"
          >
            খ
          </text>
          <rect
            x="22"
            y="59"
            width="48"
            height="3.2"
            rx="1.6"
            fill="#ffffff"
            fillOpacity="0.92"
          />
          {/* সেকশন ও কম্পোনেন্ট অংশ */}
          <g opacity="0">
            <animate
              attributeName="opacity"
              values="0;0;1;1;0"
              keyTimes="0;0.42;0.50;0.88;1"
              dur="3.6s"
              begin={begin}
              repeatCount="indefinite"
            />
            <rect x="78" y="56.5" width="22" height="8" rx="4" fill="#22c55e" />
            <text
              x="89"
              y="62.3"
              fontFamily="sans-serif"
              fontSize="5.5"
              fontWeight="900"
              fill="#ffffff"
              textAnchor="middle"
            >
              ✓ +1
            </text>
          </g>
        </g>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <g>
          <rect
            x="6"
            y="70"
            width="98"
            height="12"
            rx="6"
            fill="#ffffff"
            fillOpacity="0.08"
            stroke="#ffffff"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          />
          <circle cx="14" cy="76" r="3.8" stroke="#cbd5e1" strokeWidth="1" />
          <text
            x="14"
            y="78"
            fontFamily="sans-serif"
            fontSize="5.5"
            fontWeight="900"
            fill="#ffffff"
            textAnchor="middle"
          >
            গ
          </text>
          <rect
            x="22"
            y="74.5"
            width="38"
            height="3"
            rx="1.5"
            fill="#cbd5e1"
            fillOpacity="0.75"
          />
        </g>

        {/* সেকশন ও কম্পোনেন্ট অংশ */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="85,78; 56,61; 56,63; 56,61; 85,78"
            keyTimes="0;0.32;0.40;0.48;1"
            dur="3.6s"
            begin={begin}
            repeatCount="indefinite"
          />
          <path
            d="M0 0 L0 13 L3.5 10 L6 15 L8 14 L5.5 9 L10 9 Z"
            fill="#facc15"
            stroke="#090d3a"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

export default function TopicWiseQuizSelector({
  userClass = "",
  subjectTitle,
  questionsPool = [],
  quizBanks = [],
  onStartGeneratedQuiz,
}) {
  const [chapListPage, setChapListPage] = useState(1);
  const [questionLimit, setQuestionLimit] = useState(20);
  const [activeChapterFilter, setActiveChapterFilter] = useState("all");
  const [subjectBook, setSubjectBook] = useState(null);

  useEffect(() => {
    let active = true;
    if (!subjectTitle) {
      setSubjectBook(null);
      return () => {
        active = false;
      };
    }
    getDocs(collection(db, "academicBooks"))
      .then((snap) => {
        if (!active) return;
        const allBooks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const clean = (s) =>
          String(s || "")
            .replace(/\([^)]*\)/g, " ")
            .replace(/[–—\-:|,]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();

        const baseSub = clean(subjectTitle);
        const firstWord = baseSub.split(" ")[0] || baseSub;
        const cls = String(userClass || "")
          .trim()
          .toLowerCase();

        const classMatches = (b) => {
          const tc = String(b.targetClass || "all")
            .trim()
            .toLowerCase();
          return tc === "all" || !cls || tc.includes(cls) || cls.includes(tc);
        };

        const matched =
          allBooks.find(
            (b) => classMatches(b) && clean(b.title).includes(baseSub),
          ) ||
          allBooks.find(
            (b) =>
              classMatches(b) &&
              firstWord.length > 2 &&
              clean(b.title).includes(firstWord),
          ) ||
          null;

        setSubjectBook(matched);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [subjectTitle, userClass]);

  const chapterMap = {};
  const bankMetaMap = {};
  (quizBanks || []).forEach((qb) => {
    bankMetaMap[qb.id] = qb;
  });

  (questionsPool || []).forEach((q) => {
    const bankObj = bankMetaMap[q.quizBankId] || bankMetaMap[q.chapterId] || {};
    const rawTitle =
      q.chapter || q.topicName || bankObj.title || "সাধারণ অধ্যায়";
    const chapTitle = normalizeChapterName(rawTitle, subjectTitle) || rawTitle;
    const key = chapTitle.toLowerCase();

    if (!chapterMap[key]) {
      chapterMap[key] = {
        key,
        chapterTitle: chapTitle,
        timeLimit: Number(bankObj.timeLimit || 30),
        questions: [],
      };
    }
    chapterMap[key].questions.push(q);
  });

  const allChaptersList = Object.values(chapterMap)
    .filter((c) => c.questions.length > 0)
    .sort((a, b) => compareChaptersNaturally(a.chapterTitle, b.chapterTitle));
  const displayedChapters =
    activeChapterFilter === "all"
      ? allChaptersList
      : allChaptersList.filter((c) => c.chapterTitle === activeChapterFilter);

  const handleStartChapterQuiz = (chap) => {
    if (!chap || chap.questions.length === 0) return;
    const seenKey = `seen_mcq_ids_${subjectTitle}_${chap.key}`;
    let seenIds = [];
    try {
      seenIds = JSON.parse(localStorage.getItem(seenKey) || "[]");
    } catch {
      seenIds = [];
    }
    const seenSet = new Set(seenIds);
    const unseen = chap.questions.filter((q) => !seenSet.has(q.id));
    const pool =
      unseen.length >= questionLimit
        ? unseen
        : [...unseen, ...shuffleArray(chap.questions)];
    const uniquePicked = [];
    const pickedIds = new Set();

    for (const item of shuffleArray(pool)) {
      if (uniquePicked.length >= questionLimit) break;
      if (!pickedIds.has(item.id)) {
        pickedIds.add(item.id);
        uniquePicked.push(item);
      }
    }

    const seqKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
    const nextNum = Number(localStorage.getItem(seqKey) || 0) + 1;
    localStorage.setItem(seqKey, String(nextNum));
    const nextSetLabel = `Quiz-${String(nextNum).padStart(2, "0")}`;

    const updatedSeen = Array.from(
      new Set([...seenIds, ...uniquePicked.map((q) => q.id)]),
    );
    localStorage.setItem(seenKey, JSON.stringify(updatedSeen));

    if (typeof onStartGeneratedQuiz === "function") {
      onStartGeneratedQuiz({
        topicName: chap.chapterTitle,
        quizSetTitle: nextSetLabel,
        title: `${chap.chapterTitle} (${nextSetLabel})`,
        timeLimit: chap.timeLimit || 30,
        questions: uniquePicked,
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 px-0 text-left sm:px-6 lg:px-10">
      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        style={{
          background:
            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
        }}
        className="card overflow-hidden rounded-3xl border border-amber-400/50 p-4 text-white shadow-lg sm:px-5"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-300/60 bg-white/15 text-base font-semibold text-amber-300 shadow-xs">
              📘
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-white sm:text-base">
                  {activeChapterFilter === "all"
                    ? `${subjectTitle} — অধ্যায়সমূহ`
                    : activeChapterFilter}
                </span>
                <span className="badge badge-warning badge-sm text-neutral shrink-0 font-semibold">
                  {allChaptersList.length}টি অধ্যায়
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-amber-200/90">
                পছন্দের অধ্যায় বেছে নিয়ে প্রশ্ন সংখ্যা নির্ধারণ করুন
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allChaptersList.length > 1 && (
              <select
                value={activeChapterFilter}
                onChange={(e) => {
                  setActiveChapterFilter(e.target.value);
                  setChapListPage(1);
                }}
                className="select select-bordered select-xs bg-base-100 text-primary max-w-[180px] rounded-full border-amber-300/60 font-extrabold"
              >
                <option value="all">সকল অধ্যায়</option>
                {allChaptersList.map((ch) => (
                  <option key={ch.key} value={ch.chapterTitle}>
                    {ch.chapterTitle}
                  </option>
                ))}
              </select>
            )}

            <span className="shrink-0 text-xs font-semibold whitespace-nowrap text-amber-200">
              প্রশ্ন সংখ্যা:
            </span>
            <div className="join">
              {[10, 15, 20, 25, 30].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionLimit(num)}
                  className={`btn btn-xs join-item font-semibold ${
                    questionLimit === num
                      ? "btn-warning text-neutral"
                      : "border-white/30 bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {num}টি
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {displayedChapters.length === 0 ? (
        <div className="card border-primary/20 bg-base-100 mx-auto my-4 max-w-lg rounded-3xl border p-6 text-center shadow-lg">
          <span className="badge badge-warning badge-sm text-neutral mx-auto font-semibold">
            ✨ শীঘ্রই আসছে • স্মার্ট কুইজ ব্যাংক
          </span>
          <h3 className="text-primary mt-2.5 text-sm font-semibold sm:text-base">
            এই বিষয়ের অধ্যায়ভিত্তিক কুইজ দ্রুতই যুক্ত হচ্ছে!
          </h3>
          <p className="text-base-content/75 mx-auto mt-1.5 max-w-md text-xs leading-relaxed font-semibold">
            এই সময়ে অন্য বিষয়ের কুইজ, পাঠ্যবই ও স্মার্ট ক্লাসরুম থেকে অনুশীলন চালিয়ে
            যান!
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <a
              href={
                subjectBook?.url ||
                `/books?subject=${encodeURIComponent(subjectTitle || "")}&tab=textbook`
              }
              className="btn btn-sm btn-primary rounded-full font-semibold text-white"
            >
              📘 {subjectTitle ? `${subjectTitle} পাঠ্যবই` : "পাঠ্যবই ও সহায়ক বই"}
            </a>
            <a
              href="/videos"
              className="btn btn-sm btn-secondary rounded-full font-semibold text-white"
            >
              ▶ স্মার্ট ক্লাসরুম দেখুন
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
            <div className="w-full space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleItems.map((chap, idx) => {
                  const globalNum = startIdx + idx + 1;
                  const seqKey = `chapter_quiz_seq_${subjectTitle}_${chap.key}`;
                  const nextNum = Number(localStorage.getItem(seqKey) || 0) + 1;
                  const nextSetName = `Quiz-${String(nextNum).padStart(2, "0")}`;
                  const willTakeCount = Math.min(
                    chap.questions.length,
                    questionLimit,
                  );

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
                  const solvedCount = Math.min(
                    chap.questions.length,
                    new Set(seenIds).size,
                  );
                  const remainingNew = Math.max(
                    0,
                    chap.questions.length - solvedCount,
                  );
                  const completionPct =
                    chap.questions.length > 0
                      ? Math.round((solvedCount / chap.questions.length) * 100)
                      : 0;

                  return (
                    <div
                      key={chap.key}
                      onClick={() => handleStartChapterQuiz(chap)}
                      className="card group border-primary/20 bg-base-100 relative cursor-pointer overflow-hidden rounded-3xl border text-left shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-2xl active:scale-[0.99]"
                    >
                      {/* সেকশন ও কম্পোনেন্ট অংশ */}
                      <div
                        style={{
                          background:
                            "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                        }}
                        className="flex items-center justify-between gap-2 border-b-2 border-amber-400/80 px-4 py-2.5 text-white"
                      >
                        <div className="flex items-center gap-2">
                          <span className="badge badge-warning badge-sm text-neutral font-semibold tracking-wider">
                            CHAPTER {String(globalNum).padStart(2, "0")}
                          </span>
                          <span className="badge badge-sm gap-1.5 border-white/25 bg-white/15 font-semibold text-white">
                            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-300" />
                            পরবর্তী: {nextSetName}
                          </span>
                        </div>

                        <span className="text-[11px] font-semibold text-amber-300">
                          ⏱ {chap.timeLimit} সে./প্রশ্ন
                        </span>
                      </div>

                      <div className="relative z-10 flex flex-1 flex-col justify-between space-y-3.5 p-4 sm:p-5">
                        {/* সেকশন ও কম্পোনেন্ট অংশ */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1 space-y-2">
                            <h3 className="text-primary group-hover:text-secondary line-clamp-2 text-base leading-snug font-semibold transition-colors duration-200 sm:text-lg">
                              {chap.chapterTitle}
                            </h3>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="badge badge-outline badge-primary badge-xs sm:badge-sm font-semibold">
                                📚 মোট: {chap.questions.length}
                              </span>
                              <span className="badge badge-success badge-outline badge-xs sm:badge-sm font-semibold">
                                ✨ নতুন: {remainingNew}
                              </span>
                            </div>
                          </div>

                          {/* সেকশন ও কম্পোনেন্ট অংশ */}
                          <LiveExamMotionWidget delaySec={idx * 0.45} />
                        </div>

                        {/* সেকশন ও কম্পোনেন্ট অংশ */}
                        <div className="border-base-300 bg-base-200/60 rounded-2xl border p-3">
                          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-primary">
                              📊 অনুশীলন অগ্রগতি ({solvedCount}/
                              {chap.questions.length} MCQ)
                            </span>
                            <span className="badge badge-primary badge-xs font-semibold text-white">
                              {completionPct}%
                            </span>
                          </div>
                          <progress
                            className="progress progress-secondary h-2 w-full"
                            value={completionPct}
                            max="100"
                          />
                        </div>

                        {/* সেকশন ও কম্পোনেন্ট অংশ */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartChapterQuiz(chap);
                          }}
                          style={{
                            background:
                              "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                          }}
                          className="btn btn-sm w-full rounded-full border-amber-400/80 font-semibold text-white shadow-md transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-lg"
                        >
                          <span>▶ পরীক্ষা শুরু করুন ({willTakeCount}টি প্রশ্ন)</span>
                          <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPgs > 1 && (
                <div className="card border-primary/15 bg-base-100 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 shadow-sm">
                  <span className="text-primary text-xs font-semibold">
                    পৃষ্ঠা {safePg} / {totalPgs} (মোট {displayedChapters.length}টি
                    অধ্যায়)
                  </span>
                  <div className="join">
                    <button
                      type="button"
                      disabled={safePg === 1}
                      onClick={() => setChapListPage((p) => Math.max(1, p - 1))}
                      className="btn btn-xs join-item btn-outline btn-primary font-semibold"
                    >
                      ◀ পূর্ববর্তী
                    </button>
                    {Array.from({ length: totalPgs }, (_, i) => i + 1).map(
                      (pg) => (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setChapListPage(pg)}
                          className={`btn btn-xs join-item font-semibold ${safePg === pg ? "btn-primary text-white" : "btn-ghost"}`}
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
                      className="btn btn-xs join-item btn-outline btn-primary font-semibold"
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
  );
}
