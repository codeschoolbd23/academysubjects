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
    useEffect(() => {
    const subId = new URLSearchParams(location.search).get("subjectId");
    if (subId && permittedSubjects.length > 0 && onSelectSubject) {
      const found = permittedSubjects.find((s) => s.id === subId);
      if (found && selectedSubject?.id !== found.id) onSelectSubject(found);
    } else if (!subId && location.pathname === "/quiz" && selectedSubject && onSelectSubject) {
      onSelectSubject(null);
    }
  }, [location.search, location.pathname, permittedSubjects]);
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
      <div className="mx-auto my-6 max-w-xl -300 p-6 text-center -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
        <h2 className="text-base sm:text-lg font-semibold ">অ্যাডমিন অনুমোদন প্রয়োজন</h2>
        <p className="mt-1.5 text-xs sm:text-sm font-medium ">
          আপনাকে এখনো কোনো বিষয়ের অ্যাক্সেস দেওয়া হয়নি। অ্যাডমিন অনুমোদন দিলে অনুমোদিত বিষয়গুলো এখানে দেখাবে।
        </p>
      </div>
    );
  }

  if (location.pathname === "/lecture-pdfs") {
    const classSubIds = new Set(permittedSubjects.map((s, idx) => s.id));
    const classPdfs = subjectPdfs.filter((p) => classSubIds.has(p.subjectId));
    const activeSub = permittedSubjects.find((s) => s.id === pdfSubFilter) || null;
    const filteredPdfs =
      pdfSubFilter === "all"
        ? classPdfs.map((p) => ({ ...p, subjectId: "all" }))
        : classPdfs.filter((p) => p.subjectId === pdfSubFilter);

    return (
      <div className="w-full space-y-0.5.5 pb-14 sm:pb-4 rounded-none shadow-none border-0 bg-transparent">
        <div className="-[#000080] -4 -orange-500 bg-gradient- ] p-3.5  rounded-none shadow-none border-0 bg-transparent">
          <div className="flex flex-wrap items-center justify-between gap-0.5.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <div>
              <span className="  px-2 py-0.5 text-[10px] font-semibold ">
                {userClass || "শ্রেণি-ভিত্তিক লেকচার শিট"}
              </span>
              <h1 className="mt-1 text-sm sm:text-xl font-semibold  leading-snug">
                {activeSub ? activeSub.title : "সকল বিষয়ের লেকচার শিট (PDF)"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
              <select
                value={pdfSubFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setPdfSubFilter(val);
                  const found = permittedSubjects.find((s) => s.id === val);
                  if (onSelectSubject) onSelectSubject(found || null);
                }}
                className="cursor-pointer -400  px-3 py-1.5 text-xs font-semibold  outline-none"
              >
                <option value="all">সকল বিষয় ({permittedSubjects.length}টি)</option>
                {permittedSubjects.map((sub, idx) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setSubjectSubPage("chapters");
                  navigate("/quiz");
                }}
                className="cursor-pointer   px-3 py-1.5 text-xs font-semibold  "
              >
                অধ্যায় ও কুইজ →
              </button>
            </div>
          </div>
        </div>

        {filteredPdfs.length === 0 ? (
          <div className="-300 p-8 text-center -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
            <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-full        shadow-none transition-transform duration-200 group-hover:scale-105 border-0 transition-all ">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <h3 className="text-sm sm:text-base font-semibold ">
              {activeSub
                ? `${activeSub.title} বিষয়ের কোনো লেকচার শিট পাওয়া যায়নি`
                : "এই শ্রেণির জন্য এখনো কোনো লেকচার শিট আপলোড করা হয়নি"}
            </h3>
            <p className="mt-1 text-xs font-medium ">
              খুব শীঘ্রই এই বিষয়ের নতুন লেকচার শিট (PDF) যুক্ত করা হবে। অন্য বিষয় নির্বাচন করে দেখতে পারেন।
            </p>
          </div>
        ) : (
          <StudentPdfList
            subjectId={pdfSubFilter}
            subjectPdfs={filteredPdfs}
          />
        )}
      </div>
    );
  }

  if (selectedSubject) {
    return (
      <div className="w-full space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
        <div className="relative w-full overflow-hidden -[#000080] bg-gradient- ]  rounded-none shadow-none border-0 bg-transparent">
          <div className="flex h-1 w-full rounded-none shadow-none border-0 bg-transparent">
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
            <div className="flex-1 rounded-none shadow-none border-0 bg-transparent" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-0.5.5 px-3.5 py-1.5 sm:px-2.5 sm:py-2 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
            <div className="flex min-w-0 items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center  text-lg font-semibold  shadow-none rounded-full    transition-transform duration-200 group-hover:scale-105 border-0 transition-all ">
                {selectedSubject.badge}
              </div>

              <div className="min-w-0 text-left rounded-none shadow-none border-0 bg-transparent">
                <div className="flex flex-wrap items-center gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                  <div
                    style={{
                      fontSize: "clamp(16px, 2.2vw, 24px)",
                      lineHeight: 1.25,
                    }}
                    className="bg-gradient- bg-clip-text font-semibold tracking-tight text-transparent rounded-none shadow-none border-0 bg-transparent"
                  >
                    {selectedSubject.title}
                  </div>
                  {selectedSubject.subtitle && (
                    <span className="rounded-none -400/30  px-1.5 py-0 text-[9px] leading-tight font-medium tracking-widest  uppercase sm:py-0.5 sm:text-[10px]">
                      {selectedSubject.subtitle}
                    </span>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed ">
                  নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট নির্বাচন করুন।
                </p>
              </div>
            </div>

            </div>
        </div>

        {/* পেজ ১: শুধুমাত্র লেকচার শিট PDF */}
        {subjectSubPage === "pdfs" && (
          <StudentPdfList
            subjectId={selectedSubject.id}
            subjectPdfs={subjectPdfs}
          />
        )}

        {/* পেজ ২: শুধুমাত্র অধ্যায়সমূহ ও অনলাইন কুইজ */}
        {subjectSubPage === "chapters" && (
          <TopicWiseQuizSelector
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

  const activePreviewSubject =
    permittedSubjects.find((s) => s.id === previewSubjectId) ||
    permittedSubjects[0] ||
    null;

  const activePreviewPdfs = activePreviewSubject
    ? subjectPdfs.filter((p) => p.subjectId === activePreviewSubject.id)
    : [];

  const activePreviewBanks = activePreviewSubject
    ? validQuizBanks.filter((qb) => qb.subjectId === activePreviewSubject.id)
    : [];
  return (
    <div className="w-full max-w-full space-y-0.5.5 rounded-none shadow-none border-0 bg-transparent">
      <div className="relative overflow-hidden -[#000080] bg-gradient- ] px-3 py-1.5  sm:px-2 sm:py-2 rounded-none shadow-none border-0 bg-transparent">
        <div className="relative z-10 flex flex-col gap-0.5.5 md:flex-row md:items-center md:justify-between rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
          <div className="max-w-xl space-y-0.5.5 text-left rounded-none shadow-none border-0 bg-transparent">
            <div className="inline-flex items-center gap-0.5.5 /10 px-2.5 py-0.5 -200/60 rounded-none shadow-none border-0 bg-transparent">
              <span className="h-2 w-2 animate-ping rounded-full " />
              <span className="text-[11px] font-semibold ">
                {userClass
                  ? `🎓 শ্রেণি: ${userClass}`
                  : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
              </span>
            </div>

            <h1 className="text-lg font-semibold  sm:text-xl">
              <span className="bg-linear-to-r   bg-clip-text text-transparent">
                বিষয় নির্বাচন
              </span>{" "}
              করুন
            </h1>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-0.5 rounded-none shadow-none border-0 bg-transparent">
            <div className="/10 px-2.5 py-1 text-center backdrop-blur-xs -200/60 rounded-none shadow-none border-0 bg-transparent">
              <p className="text-base font-semibold  sm:text-lg">
                {permittedSubjects.length}
              </p>
              <p className="text-[10px] font-medium ">মোট বিষয়</p>
            </div>
            <div className="/10 px-2.5 py-1 text-center backdrop-blur-xs -200/60 rounded-none shadow-none border-0 bg-transparent">
              <p className="text-base font-semibold  sm:text-lg">
                {
                  validQuizBanks.filter((qb) =>
                    permittedSubjects.some((s) => s.id === qb.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] font-medium ">কুইজ সেট</p>
            </div>
            <div className="/10 px-2.5 py-1 text-center backdrop-blur-xs -200/60 rounded-none shadow-none border-0 bg-transparent">
              <p className="text-base font-semibold  sm:text-lg">
                {
                  subjectPdfs.filter((p) =>
                    permittedSubjects.some((s) => s.id === p.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] font-medium ">
                লেকচার PDF
              </p>
            </div>
          </div>
        </div>
      </div>

      {permittedSubjects.length === 0 ? (
        <div className="-100 p-2.5 text-center -200/60 rounded-none transition- duration-200 shadow-none border-0 bg-transparent">
          <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center  text-xl  rounded-full      shadow-none transition-transform duration-200 group-hover:scale-105 border-0 transition-all ">
            📭
          </div>
          <h3 className="text-sm font-semibold ">
            কোনো সক্রিয় বিষয় পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-xs ">
            আপনার জন্য এখনো কোনো বিষয় অ্যাক্সেস দেওয়া হয়নি।
          </p>
        </div>
      ) : (
        <div className="w-full rounded-none shadow-none border-0 bg-transparent">
          <div className="w-full space-y-0.5 rounded-none shadow-none border-0 bg-transparent">
            <div className="flex items-center justify-between px-1 text-xs font-semibold  rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
              <span>📚 বিষয় তালিকা ({permittedSubjects.length}টি)</span>
              <span className="text-[11px] font-bold ">
                ক্লিক করে প্রবেশ করুন
              </span>
            </div>

            <div className="grid grid-cols-1 gap-0.5.5 sm:grid-cols-2 lg:grid-cols-3 rounded-none shadow-none border-0 bg-transparent">
              {permittedSubjects.map((sub, idx) => {
                const isSelected = activePreviewSubject?.id === sub.id;
                const subBanksCount = validQuizBanks.filter(
                  (qb) => qb.subjectId === sub.id,
                ).length;
                const subPdfCount = subjectPdfs.filter(
                  (p) => p.subjectId === sub.id,
                ).length;
                const hasNewUpdate =
                  validQuizBanks.some(
                    (qb) => qb.subjectId === sub.id && isNewQuiz(qb.createdAt),
                  ) ||
                  subjectPdfs.some(
                    (pdf) =>
                      pdf.subjectId === sub.id && isNewQuiz(pdf.createdAt),
                  );

                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setSubjectSubPage("chapters");
                      onSelectSubject(sub);
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-none  -[1.5px] px-2.5 py-1.5 text-left shadow-none transition-all ${isSelected ? "-[#000080] -red-600   " : "-200 -[#000080]    -[#000080]"}`}
                  >
                    <div className="flex items-center justify-between gap-0.5.5 rounded-none shadow-none border-0 transition-all duration-200 hover: bg-transparent">
                      <div className="flex min-w-0 items-center gap-0.5.5 rounded-none shadow-none border-0 bg-transparent">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-xs font-semibold shadow-none transition ${
                            isSelected
                              ? " "
                              : "   "
                          }`}
                        >
                          {sub.badge}
                        </div>

                        <div className="min-w-0 rounded-none shadow-none border-0 bg-transparent">
                          <h2 className="text-sm leading-snug font-semibold break-words  sm:text-base">
                            {sub.title}
                          </h2>
                          <p className="text-[10px] leading-relaxed font-bold tracking-wider  uppercase">
                            {sub.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-0.5 rounded-none shadow-none border-0 bg-transparent">
                        {hasNewUpdate ? (
                          <span className="rounded-full  px-2 py-0.5 text-[9px] font-semibold ">
                            নতুন
                          </span>
                        ) : (
                          <span className="rounded-full  px-2 py-0.5 text-[9px] font-semibold ">
                            সক্রিয়
                          </span>
                        )}
                        <span className="text-[10px] font-medium ">
                          📝 {subBanksCount} • 📄 {subPdfCount}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
