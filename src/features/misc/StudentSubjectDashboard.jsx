import { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import {
  getUserAccessState,
  isSubjectPermitted,
} from "../../utils/permissionHelper";
import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";
import StudentPdfList from "./StudentPdfList";
import { subjectMatchesSection } from "../../constants/portalSections";
import TopicWiseQuizSelector from "./TopicWiseQuizSelector";

export default function StudentSubjectDashboard({
  userClass,
  validSubjects = [],
  validQuizBanks = [],
  subjectPdfs = [],
  allQuestions = [],
  selectedSubject,
  onSelectSubject,
  onStartQuizBank,
}) {
  const [accessState, setAccessState] = useState({
    approved: false,
    allowedSet: new Set(),
    hasAccess: false,
  });
  const [permChecked, setPermChecked] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { subjectId: routeSubjectId } = useParams();

  useEffect(() => {
    return onAuthStateChanged(auth, async (uState) => {
      if (!uState) {
        setPermChecked(true);
        return;
      }
      const snap = await getDoc(doc(db, "users", uState.uid)).catch(() => null);
      setAccessState(getUserAccessState(snap?.exists() ? snap.data() : {}));
      setPermChecked(true);
    });
  }, []);

  const permittedSubjects = (validSubjects || []).filter((s) =>
    isSubjectPermitted(s, accessState),
  );
  const [headerBridgeSubjects, setHeaderBridgeSubjects] = useState(() => {
    try {
      const raw = localStorage.getItem("mp_header_scoped_subjects_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const onReady = () => {
      try {
        const raw = localStorage.getItem("mp_header_scoped_subjects_v1");
        if (raw) setHeaderBridgeSubjects(JSON.parse(raw));
      } catch {}
    };
    window.addEventListener("mp_header_subjects_ready", onReady);
    return () =>
      window.removeEventListener("mp_header_subjects_ready", onReady);
  }, []);

  const rawSubjects =
    validSubjects && validSubjects.length > 0
      ? validSubjects
      : permittedSubjects || [];
  const displaySubjects =
    rawSubjects.length > 0 ? rawSubjects : headerBridgeSubjects;
  const extraEnglishSubjects = [
    {
      id: "__mp_eng_1st__",
      title: "ইংরেজি (প্রথম পত্র)",
      subtitle: "HSC English 1st Paper (Part A)",
      badge: "E1",
      customRoute: "/english-first-paper",
      statLeft: "60 Marks",
      statRight: "৬টি আইটেম",
    },
    {
      id: "__mp_eng_2nd__",
      title: "ইংরেজি (দ্বিতীয় পত্র)",
      subtitle: "HSC English 2nd Paper (Grammar)",
      badge: "E2",
      customRoute: "/english-second-paper",
      statLeft: "60 Marks",
      statRight: "১২টি গ্রামার",
    },
  ];
  const combinedSubjects = [
    ...displaySubjects.filter(
      (s) => !String(s.id || "").startsWith("__mp_eng_"),
    ),
    ...extraEnglishSubjects,
  ];

  const [revealedCount, setRevealedCount] = useState(1);
  useEffect(() => {
    if (combinedSubjects.length === 0) {
      setRevealedCount(1);
      return;
    }
    if (revealedCount >= combinedSubjects.length) return;
    const t = setTimeout(
      () => setRevealedCount((c) => Math.min(combinedSubjects.length, c + 1)),
      65,
    );
    return () => clearTimeout(t);
  }, [revealedCount, combinedSubjects.length]);

  const visibleList = combinedSubjects.slice(0, revealedCount);
  const pendingSkeletons =
    combinedSubjects.length === 0
      ? 6
      : Math.max(0, Math.min(3, combinedSubjects.length - revealedCount));

  const activeSubject =
    selectedSubject ||
    displaySubjects.find((s) => String(s.id) === String(routeSubjectId)) ||
    (validSubjects || []).find(
      (s) => String(s.id) === String(routeSubjectId),
    ) ||
    null;

  useEffect(() => {
    if (
      routeSubjectId &&
      activeSubject &&
      onSelectSubject &&
      selectedSubject?.id !== activeSubject.id
    ) {
      onSelectSubject(activeSubject);
    }
  }, [routeSubjectId, activeSubject, onSelectSubject, selectedSubject]);

  const [subjectSubPage, setSubjectSubPage] = useState(
    location.pathname === "/lecture-pdfs" ? "pdfs" : "chapters",
  );
  const [pdfSubFilter, setPdfSubFilter] = useState(activeSubject?.id || "all");

  useEffect(() => {
    if (activeSubject?.id) setPdfSubFilter(activeSubject.id);
  }, [activeSubject]);

  useEffect(() => {
    setSubjectSubPage(
      location.pathname === "/lecture-pdfs" ? "pdfs" : "chapters",
    );
  }, [location.pathname]);

  if (!permChecked) {
    return (
      <MedhaPulseLoader fullScreen={false} text="বিষয়ভিত্তিক তথ্য লোড হচ্ছে..." />
    );
  }

  if (false && !accessState.hasAccess && combinedSubjects.length === 0) {
    return (
      <div className="card border-primary/20 bg-base-100 mx-auto my-6 max-w-xl rounded-3xl border p-6 text-center shadow-md">
        <h3 className="text-primary text-base font-semibold">
          অনুমোদন অপেক্ষমান
        </h3>
        <p className="text-base-content/75 mt-1 text-xs font-bold">
          অ্যাডমিন কর্তৃক অনুমোদিত হলে বিষয়গুলো দেখতে পাবেন।
        </p>
      </div>
    );
  }

  if (activeSubject) {
    return (
      <div className="w-full max-w-full space-y-3 text-left">
        <div className="card border-primary/15 bg-base-100 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="bg-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-2xs">
              {activeSubject.badge || "📚"}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-primary text-base font-semibold sm:text-xl">
                  {activeSubject.title || activeSubject.name}
                </h2>
                {activeSubject.subtitle && (
                  <span className="badge badge-primary badge-outline badge-xs font-semibold uppercase">
                    {activeSubject.subtitle}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onSelectSubject) onSelectSubject(null);
              navigate("/quiz");
            }}
            className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-full font-semibold"
          >
            ← সকল বিষয়
          </button>
        </div>

        {subjectSubPage === "pdfs" && (
          <StudentPdfList
            subjectId={activeSubject.id}
            subjectPdfs={subjectPdfs}
          />
        )}

        {subjectSubPage === "chapters" && (
          <TopicWiseQuizSelector
            userClass={userClass}
            pdfCount={
              (subjectPdfs || []).filter(
                (p) => p.subjectId === activeSubject.id,
              ).length
            }
            onOpenPdfTab={() => {
              setSubjectSubPage("pdfs");
              navigate("/lecture-pdfs");
            }}
            subjectTitle={activeSubject.title || activeSubject.name}
            questionsPool={(allQuestions || []).filter(
              (q) => q.subjectId === activeSubject.id,
            )}
            quizBanks={(validQuizBanks || []).filter((qb) => {
              if (qb.subjectId !== activeSubject.id) return false;
              const poolCount = (allQuestions || []).filter(
                (q) =>
                  q.quizBankId === qb.id ||
                  q.chapterId === qb.id ||
                  q.topicName === qb.title,
              ).length;
              const metaCount = Number(
                qb.questionsCount ??
                  qb.questionCount ??
                  (Array.isArray(qb.questions) ? qb.questions.length : 0),
              );
              return poolCount > 0 || metaCount > 0;
            })}
            onStartGeneratedQuiz={(generatedQuiz) => {
              onStartQuizBank({
                id: `chap_${activeSubject.id}_${Date.now()}`,
                subjectId: activeSubject.id,
                title:
                  generatedQuiz.title ||
                  generatedQuiz.quizTitle ||
                  (generatedQuiz.topicName
                    ? `${generatedQuiz.topicName}${generatedQuiz.quizSetTitle ? ` (${generatedQuiz.quizSetTitle})` : ""}`
                    : "অধ্যায়ভিত্তিক মডেল টেস্ট"),
                customQuestions: generatedQuiz.questions,
                timeLimit: generatedQuiz.timeLimit || 30,
              });
            }}
          />
        )}
      </div>
    );
  }

  if (location.pathname === "/lecture-pdfs") {
    const allowedSubIds = new Set(displaySubjects.map((s) => s.id));
    const allowedSubTitles = displaySubjects
      .map((s) =>
        String(s.title || s.name || "")
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean);
    const lowCls = String(userClass || "")
      .trim()
      .toLowerCase();

    const scopedPdfs = (subjectPdfs || []).filter((p) => {
      if (p.subjectId && allowedSubIds.has(p.subjectId)) return true;
      const pSub = String(p.subjectName || p.subjectTitle || "")
        .trim()
        .toLowerCase();
      if (
        pSub &&
        allowedSubTitles.some((t) => pSub.includes(t) || t.includes(pSub))
      )
        return true;
      const pCls = String(p.targetClass || "")
        .trim()
        .toLowerCase();
      if (
        !p.subjectId &&
        (!pCls ||
          pCls === "all" ||
          (lowCls && (pCls.includes(lowCls) || lowCls.includes(pCls))))
      )
        return true;
      return false;
    });

    const visiblePdfs =
      pdfSubFilter === "all"
        ? scopedPdfs
        : scopedPdfs.filter((p) => {
            if (p.subjectId === pdfSubFilter) return true;
            const targetSub = displaySubjects.find(
              (s) => s.id === pdfSubFilter,
            );
            const tName = String(targetSub?.title || targetSub?.name || "")
              .trim()
              .toLowerCase();
            const pSub = String(p.subjectName || p.subjectTitle || "")
              .trim()
              .toLowerCase();
            return (
              tName && pSub && (pSub.includes(tName) || tName.includes(pSub))
            );
          });

    const normalizedForList = visiblePdfs.map((p) => ({
      ...p,
      subjectId: "__mp_all_pdfs__",
    }));

    return (
      <div className="w-full max-w-full space-y-3 text-left">
        <div className="card border-primary/15 bg-base-100 flex-row flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-semibold text-white shadow-xs">
              📄
            </div>
            <div>
              <div className="text-primary text-sm font-semibold sm:text-base">
                লেকচার শিট ও PDF নোটস
              </div>
              <p className="text-base-content/70 text-[11px] font-bold">
                বিষয়ভিত্তিক লেকচার শিট পড়ুন ও ডাউনলোড করুন
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPdfSubFilter("all")}
              className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${
                pdfSubFilter === "all"
                  ? "btn-primary text-white"
                  : "btn-outline btn-primary"
              }`}
            >
              সব বিষয় ({scopedPdfs.length})
            </button>
            {displaySubjects
              .filter((sub) => {
                const tName = String(sub?.title || sub?.name || "")
                  .trim()
                  .toLowerCase();
                return scopedPdfs.some((p) => {
                  if (p.subjectId === sub.id) return true;
                  const pSub = String(p.subjectName || p.subjectTitle || "")
                    .trim()
                    .toLowerCase();
                  return Boolean(
                    tName &&
                    pSub &&
                    (pSub.includes(tName) || tName.includes(pSub)),
                  );
                });
              })
              .map((sub) => {
                const tName = String(sub?.title || sub?.name || "")
                  .trim()
                  .toLowerCase();
                const cnt = scopedPdfs.filter((p) => {
                  if (p.subjectId === sub.id) return true;
                  const pSub = String(p.subjectName || p.subjectTitle || "")
                    .trim()
                    .toLowerCase();
                  return Boolean(
                    tName &&
                    pSub &&
                    (pSub.includes(tName) || tName.includes(pSub)),
                  );
                }).length;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setPdfSubFilter(sub.id)}
                    className={`btn btn-xs sm:btn-sm rounded-full font-semibold ${
                      pdfSubFilter === sub.id
                        ? "btn-secondary text-white"
                        : "btn-outline btn-secondary"
                    }`}
                  >
                    {sub.title || sub.name} ({cnt})
                  </button>
                );
              })}
          </div>
        </div>

        <StudentPdfList
          subjectId="__mp_all_pdfs__"
          subjectPdfs={normalizedForList}
        />
      </div>
    );
  }

  // নির্ধারিত কোর্স ও বিষয় ফিল্টার লজিক
  const subjectThemes = [
    {
      headerGrad:
        "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
      iconGrad:
        "linear-gradient(135deg, #1e1b4b 0%, #6d28d9 60%, #d611d0 100%)",
      glow: "bg-secondary/20",
    },
    {
      headerGrad:
        "linear-gradient(90deg, #064e3b 0%, #0f766e 55%, #0369a1 100%)",
      iconGrad:
        "linear-gradient(135deg, #065f46 0%, #0d9488 60%, #0284c7 100%)",
      glow: "bg-emerald-500/20",
    },
    {
      headerGrad:
        "linear-gradient(90deg, #1e1b4b 0%, #3730a3 55%, #7e22ce 100%)",
      iconGrad:
        "linear-gradient(135deg, #1e3a8a 0%, #4f46e5 60%, #9333ea 100%)",
      glow: "bg-indigo-500/20",
    },
    {
      headerGrad:
        "linear-gradient(90deg, #4c0519 0%, #881337 55%, #581c87 100%)",
      iconGrad:
        "linear-gradient(135deg, #881337 0%, #be185d 60%, #7e22ce 100%)",
      glow: "bg-rose-500/20",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-0 pb-10 text-left sm:px-6 lg:px-10">
      <style>{`
        @keyframes mpCardSlideIn {
          0% { opacity: 0; transform: translateY(14px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes mpSubBookFlip {
          0% {
            transform: rotateY(0deg);
            opacity: 1;
            z-index: 30;
          }
          65% {
            transform: rotateY(-168deg);
            opacity: 1;
            z-index: 30;
          }
          85% {
            transform: rotateY(-176deg);
            opacity: 0;
            z-index: 10;
          }
          100% {
            transform: rotateY(0deg);
            opacity: 0;
            z-index: 10;
          }
        }
      `}</style>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div
        style={{
          background:
            "linear-gradient(125deg, #090d3a 0%, #3b0764 52%, #86198f 100%)",
        }}
        className="card relative overflow-hidden rounded-none border-b-2 border-amber-400 p-4 text-white shadow-xl sm:rounded-3xl sm:border sm:p-6"
      >
        <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/80 bg-white/10 text-xl font-semibold text-amber-300 shadow-md">
              👑
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight text-white sm:text-2xl">
                  অনুমোদিত বিষয়সমূহ
                </h2>
                <span className="badge badge-warning badge-sm sm:badge-md text-neutral font-semibold shadow-xs">
                  {combinedSubjects.length === 0 ? (
                    <>
                      <span className="loading loading-spinner loading-xs" />{" "}
                      লোড হচ্ছে...
                    </>
                  ) : (
                    `${visibleList.length}${visibleList.length < combinedSubjects.length ? ` / ${combinedSubjects.length}` : ""}টি বিষয়`
                  )}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-amber-200/95 sm:text-sm">
                যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক কুইজ, লেকচার শিট ও মডেল টেস্ট শুরু
                করুন
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="badge badge-lg border-amber-300/70 bg-white/10 font-semibold text-amber-300">
              ✨ VIP PREMIUM ACCESS
            </span>
          </div>
        </div>
      </div>

      {/* সেকশন ও কম্পোনেন্ট অংশ */}
      <div className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
        {visibleList.map((sub, idx) => {
          const theme = subjectThemes[idx % subjectThemes.length];
          const badgeText =
            sub.badge ||
            String(sub.title || sub.name || "S")
              .trim()
              .slice(0, 2)
              .toUpperCase();

          const bankMcqTotal = (validQuizBanks || [])
            .filter((qb) => qb.subjectId === sub.id)
            .reduce(
              (acc, qb) =>
                acc +
                Number(
                  qb.questionsCount ??
                    qb.questionCount ??
                    (Array.isArray(qb.questions) ? qb.questions.length : 0),
                ),
              0,
            );
          const directQCount = (allQuestions || []).filter(
            (q) => q.subjectId === sub.id,
          ).length;
          const subQuestionsCount =
            directQCount ||
            bankMcqTotal ||
            Number(sub.questionCount ?? sub.mcqCount ?? 0);
          const subPdfCount = (subjectPdfs || []).filter(
            (p) => p.subjectId === sub.id,
          ).length;

          const offsetSec = (idx % 3) * 0.35;

          return (
            <div
              key={sub.id}
              onClick={() => {
                if (sub.customRoute) {
                  navigate(sub.customRoute);
                  return;
                }
                if (onSelectSubject) onSelectSubject(sub);
                navigate(`/quiz/subject/${sub.id}`);
              }}
              style={{ animation: "mpCardSlideIn 0.35s ease-out both" }}
              className="card group border-primary/20 bg-base-100 relative cursor-pointer overflow-hidden rounded-3xl border shadow-lg transition-all duration-300 ease-out hover:-translate-y-2 hover:border-amber-400 hover:shadow-2xl active:scale-[0.98]"
            >
              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div
                style={{ background: theme.headerGrad }}
                className="flex items-center justify-between gap-2 border-b-2 border-amber-400/80 px-4 py-2 text-white"
              >
                <span className="badge badge-warning badge-xs text-neutral font-semibold tracking-wider">
                  SUBJECT {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="badge badge-xs gap-1.5 border-white/25 bg-white/15 font-semibold text-white">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                  ACTIVE
                </span>
              </div>

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-300/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />

              {/* সেকশন ও কম্পোনেন্ট অংশ */}
              <div
                className={`pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-150 ${theme.glow}`}
              />

              <div className="relative z-10 flex flex-1 flex-col justify-between space-y-4 p-4 sm:p-5">
                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      style={{ background: theme.iconGrad }}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300/70 text-base font-semibold text-amber-300 shadow-md transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3"
                    >
                      {badgeText}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-primary group-hover:text-secondary line-clamp-2 text-sm leading-snug font-semibold transition-colors duration-200 sm:text-base">
                        {sub.title || sub.name}
                      </h3>
                      {sub.subtitle && (
                        <p className="text-base-content/65 mt-0.5 truncate text-xs font-bold">
                          {sub.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* সেকশন ও কম্পোনেন্ট অংশ */}
                  <div
                    className="relative h-11 w-16 shrink-0 transition-transform duration-300 select-none group-hover:scale-110"
                    style={{ perspective: "600px" }}
                    title="Open Book Motion"
                  >
                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="absolute inset-0 rounded-lg border-2 border-amber-400 bg-gradient-to-r from-[#090d3a] via-[#3b0764] to-[#86198f] shadow-md" />

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="absolute top-1 bottom-1 left-1 w-[45%] rounded-l-sm border-r border-slate-300 bg-gradient-to-l from-slate-100 to-white p-1">
                      <div className="space-y-0.5">
                        <div className="bg-primary/50 h-0.5 w-4/5 rounded-full" />
                        <div className="h-0.5 w-full rounded-full bg-slate-300" />
                        <div className="bg-secondary/50 h-0.5 w-3/4 rounded-full" />
                        <div className="h-0.5 w-full rounded-full bg-slate-300" />
                      </div>
                    </div>

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="absolute top-1 right-1 bottom-1 w-[45%] rounded-r-sm border-l border-slate-300 bg-gradient-to-r from-slate-100 to-white p-1">
                      <div className="space-y-0.5">
                        <div className="bg-secondary/50 h-0.5 w-3/4 rounded-full" />
                        <div className="h-0.5 w-full rounded-full bg-slate-300" />
                        <div className="bg-primary/50 h-0.5 w-4/5 rounded-full" />
                        <div className="h-0.5 w-2/3 rounded-full bg-slate-300" />
                      </div>
                    </div>

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    {[0, 1.0, 2.0].map((d, pIdx) => (
                      <div
                        key={pIdx}
                        style={{
                          transformOrigin: "left center",
                          transformStyle: "preserve-3d",
                          animation: `mpSubBookFlip 3.0s infinite ease-in-out ${d + offsetSec}s`,
                        }}
                        className="absolute top-1 right-1 bottom-1 w-[45%] rounded-r-sm border border-slate-300 bg-gradient-to-r from-amber-50 via-white to-slate-100 p-1 shadow-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="bg-primary/60 h-0.5 w-4/5 rounded-full" />
                          <div className="h-0.5 w-full rounded-full bg-slate-300" />
                          <div className="bg-secondary/60 h-0.5 w-3/5 rounded-full" />
                        </div>
                      </div>
                    ))}

                    {/* সেকশন ও কম্পোনেন্ট অংশ */}
                    <div className="pointer-events-none absolute top-0.5 bottom-0.5 left-1/2 z-40 w-0.5 -translate-x-1/2 bg-amber-400" />
                  </div>
                </div>

                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <div className="border-base-300 bg-base-200/60 flex flex-wrap items-center justify-between gap-1.5 rounded-2xl border px-3 py-2">
                  <span className="badge badge-outline badge-primary badge-xs sm:badge-sm font-semibold">
                    📝 {subQuestionsCount} MCQ
                  </span>
                  <span className="badge badge-outline badge-secondary badge-xs sm:badge-sm font-semibold">
                    📄 {subPdfCount} PDF
                  </span>
                </div>

                {/* সেকশন ও কম্পোনেন্ট অংশ */}
                <button
                  type="button"
                  style={{
                    background:
                      "linear-gradient(90deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="btn btn-sm w-full rounded-full border-amber-400/80 font-semibold text-white shadow-md transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-lg"
                >
                  <span>▶ কুইজ ও অধ্যায় দেখুন</span>
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                    →
                  </span>
                </button>
              </div>
            </div>
          );
        })}
        {Array.from({ length: pendingSkeletons }).map((_, sIdx) => (
          <div
            key={`sk_${sIdx}`}
            className="card border-primary/15 bg-base-100 animate-pulse overflow-hidden rounded-3xl border p-5 shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="bg-primary/15 h-4 w-20 rounded-full" />
              <span className="loading loading-dots loading-xs text-primary" />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="bg-primary/15 h-12 w-12 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <div className="bg-primary/15 h-4 w-3/4 rounded-lg" />
                <div className="bg-base-300 h-3 w-1/2 rounded-lg" />
              </div>
            </div>
            <div className="bg-base-200 mt-4 h-8 w-full rounded-2xl" />
            <div className="bg-primary/15 mt-4 h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
