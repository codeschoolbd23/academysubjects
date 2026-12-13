import MedhaPulseLoader from "../../components/shared/MedhaPulseLoader";
const SMART_ICON_GRADIENTS = [
  "  ",
  "  ",
  "  ",
  "  ",
  "  ",
  "  "
];
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { getUserAccessState, isSubjectPermitted } from "../../utils/permissionHelper";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import StudentPdfList from "./StudentPdfList";
import TopicWiseQuizSelector from "./TopicWiseQuizSelector";

export default function StudentSubjectDashboard({
userClass,
  validSubjects,
  validQuizBanks,
  subjectPdfs,
  allQuestions,
  selectedSubject,
  onSelectSubject,
  onStartQuizBank,
}) {
  const [loaderDone, setLoaderDone] = useState(false);
if (typeof window !== "undefined" && (window.location.pathname.startsWith("/books") || window.location.pathname.startsWith("/locker"))) { return typeof children !== "undefined" ? children : null; }
  const [previewSubjectId, setPreviewSubjectId] = useState(null);
  const [accessState, setAccessState] = useState({ approved: false, allowedSet: new Set(), hasAccess: false });
  const [permChecked, setPermChecked] = useState(false);
  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u) { setPermChecked(true); return; }
    const snap = await getDoc(doc(db, "users", u.uid)).catch(() => null);
    setAccessState(getUserAccessState(snap?.exists() ? snap.data() : {}));
    setPermChecked(true);
  }), []);
  const permittedSubjects = (validSubjects || []).filter((s) => isSubjectPermitted(s, accessState));

  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { setLoaderDone(false); }, [location.pathname]);
    useEffect(() => {
      const pathMatch = location.pathname.match(new RegExp("/quiz/subject/([^/?#]+)"));
    const subId = (pathMatch && pathMatch[1]) || new URLSearchParams(location.search).get("subjectId");
    const pool = permittedSubjects.length > 0 ? permittedSubjects : (validSubjects || []);
    if (subId && pool.length > 0 && onSelectSubject) {
      const found = pool.find((s) => s.id === subId);
      if (found && selectedSubject?.id !== found.id) onSelectSubject(found);
    } else if (!subId && location.pathname === "/" && selectedSubject && onSelectSubject) {
      onSelectSubject(null);
    }
  }, [location.search, location.pathname, validSubjects, accessState]);
  const [subjectSubPage, setSubjectSubPage] = useState(location.pathname === "/lecture-pdfs" ? "pdfs" : "chapters");
  const [pdfSubFilter, setPdfSubFilter] = useState(selectedSubject?.id || "all");
  useEffect(() => {
    if (selectedSubject?.id) setPdfSubFilter(selectedSubject.id);
  }, [selectedSubject]);
  useEffect(() => { setSubjectSubPage(location.pathname === "/lecture-pdfs" ? "pdfs" : "chapters"); }, [location.pathname]);

  const isNewQuiz = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 3 * 24 * 60 * 60 * 1000;
  };

  if (permChecked && (!accessState.hasAccess || permittedSubjects.length === 0)) {
    return (
      <div className="mx-auto max-w-xl border border-indigo-900/20 bg-white/90 p-5 text-center rounded-xl shadow-sm">
        <h3 className="text-sm font-black text-[#000080]">অনুমোদন অপেক্ষমান</h3>
        <p className="mt-1 text-xs font-bold text-slate-600">অ্যাডমিন কর্তৃক অনুমোদিত হলে বিষয়গুলো দেখতে পাবেন।</p>
      </div>
    );
  }

  const isRouteSub = location.pathname.startsWith("/quiz/subject/");
  const isDataReady = permChecked && (!isRouteSub || Boolean(selectedSubject) || (validSubjects || []).length > 0);
  if (!isDataReady || !loaderDone) {
    return (
      <MedhaPulseLoader
        isLoaded={isDataReady}
        onComplete={() => setLoaderDone(true)}
        fullScreen={true}
      />
    );
  }

  if (selectedSubject) {
    return (
      <div className="w-full max-w-full space-y-2.5 bg-transparent">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 bg-transparent">
          <div className="flex items-center gap-2 bg-transparent">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#000080] text-xs font-black text-white">
              {selectedSubject.badge || "📚"}
            </span>
            <div className="text-left bg-transparent">
              <div className="flex flex-wrap items-center gap-1.5 bg-transparent">
                <h2 className="text-base font-black text-[#000080] sm:text-xl">
                  {selectedSubject.title}
                </h2>
                {selectedSubject.subtitle && (
                  <span className="rounded-full bg-indigo-900/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#000080]">
                    {selectedSubject.subtitle}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* পেজ ১: শুধুমাত্র লেকচার শিট পিডিএফ */}
        {subjectSubPage === "pdfs" && (
          <StudentPdfList
            subjectId={selectedSubject.id}
            subjectPdfs={subjectPdfs}
          />
        )}

        {/* পেজ ২: শুধুমাত্র অধ্যায়সমূহ ও অনলাইন কুইজ */}
        {subjectSubPage === "chapters" && (
          <TopicWiseQuizSelector
            userClass={userClass}
            pdfCount={subjectPdfs.filter((p) => p.subjectId === selectedSubject.id).length}
            onOpenPdfTab={() => { setSubjectSubPage("pdfs"); navigate("/lecture-pdfs"); }}
            subjectTitle={selectedSubject.title}
            questionsPool={allQuestions.filter(
              (q) => q.subjectId === selectedSubject.id,
            )}
            quizBanks={validQuizBanks.filter((qb) => {
              if (qb.subjectId !== selectedSubject.id) return false;
              const poolCount = allQuestions.filter((q) => q.quizBankId === qb.id || q.chapterId === qb.id || q.topicName === qb.title).length;
              const metaCount = Number(qb.questionsCount ?? qb.questionCount ?? (Array.isArray(qb.questions) ? qb.questions.length : 0));
              return poolCount > 0 || metaCount > 0;
            })}
            onStartGeneratedQuiz={(generatedQuiz) => {
              onStartQuizBank({
                id: `chap_${selectedSubject.id}_${Date.now()}`,
                subjectId: selectedSubject.id,
                title: `${generatedQuiz.topicName} (${generatedQuiz.quizSetTitle})`,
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
    const allowedSubIds = new Set(permittedSubjects.map((s) => s.id));
    const allowedSubTitles = permittedSubjects.map((s) => String(s.title || s.name || "").trim().toLowerCase()).filter(Boolean);
    const lowCls = String(userClass || "").trim().toLowerCase();

    const scopedPdfs = (subjectPdfs || []).filter((p) => {
      if (p.subjectId && allowedSubIds.has(p.subjectId)) return true;
      const pSub = String(p.subjectName || p.subjectTitle || "").trim().toLowerCase();
      if (pSub && allowedSubTitles.some((t) => pSub.includes(t) || t.includes(pSub))) return true;
      const pCls = String(p.targetClass || "").trim().toLowerCase();
      if (!p.subjectId && (!pCls || pCls === "all" || (lowCls && (pCls.includes(lowCls) || lowCls.includes(pCls))))) return true;
      return false;
    });

    const visiblePdfs = pdfSubFilter === "all"
      ? scopedPdfs
      : scopedPdfs.filter((p) => {
          if (p.subjectId === pdfSubFilter) return true;
          const targetSub = permittedSubjects.find((s) => s.id === pdfSubFilter);
          const tName = String(targetSub?.title || targetSub?.name || "").trim().toLowerCase();
          const pSub = String(p.subjectName || p.subjectTitle || "").trim().toLowerCase();
          return tName && pSub && (pSub.includes(tName) || tName.includes(pSub));
        });

    const normalizedForList = visiblePdfs.map((p) => ({
      ...p,
      subjectId: "__mp_all_pdfs__",
    }));

    return (
      <div className="w-full max-w-full space-y-3 bg-transparent">
        <div
          style={{ border: "1.5px solid rgba(0, 0, 128, 0.16)", backgroundColor: "rgba(255, 255, 255, 0.96)" }}
          className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl p-3.5 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div
              style={{
                background: "linear-gradient(135deg, #000080 0%, #6d28d9 100%)",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black shadow-xs"
            >
              📄
            </div>
            <div>
              <div
                style={{ color: "#000080", WebkitTextFillColor: "#000080" }}
                className="text-sm font-black sm:text-base"
              >
                লেকচার শিট ও PDF নোটস
              </div>
              <p style={{ color: "#475569", WebkitTextFillColor: "#475569" }} className="text-[11px] font-bold">
                বিষয়ভিত্তিক লেকচার শিট পড়ুন ও ডাউনলোড করুন
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPdfSubFilter("all")}
              style={
                pdfSubFilter === "all"
                  ? { background: "linear-gradient(135deg, #000080, #4338ca)", color: "#ffffff", WebkitTextFillColor: "#ffffff" }
                  : { backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080", border: "1px solid rgba(0,0,128,0.18)" }
              }
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-black transition"
            >
              সব বিষয় ({scopedPdfs.length})
            </button>
            {permittedSubjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setPdfSubFilter(sub.id)}
                style={
                  pdfSubFilter === sub.id
                    ? { background: "linear-gradient(135deg, #6d28d9, #d611d0)", color: "#ffffff", WebkitTextFillColor: "#ffffff" }
                    : { backgroundColor: "#f1f5f9", color: "#000080", WebkitTextFillColor: "#000080", border: "1px solid rgba(0,0,128,0.18)" }
                }
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-black transition"
              >
                {sub.title}
              </button>
            ))}
          </div>
        </div>

        <StudentPdfList
          subjectId="__mp_all_pdfs__"
          subjectPdfs={normalizedForList}
        />
      </div>
    );
  }

  if (typeof window !== "undefined" && !location.pathname.startsWith("/quiz/subject/") && location.pathname !== "/lecture-pdfs") {
    window.location.replace("/");
  }
  return null;
}
