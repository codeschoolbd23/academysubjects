import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import StudentPdfList from "../Pdf/StudentPdfList";
import TopicWiseQuizSelector from "../quize/TopicWiseQuizSelector";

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
  const [previewSubjectId, setPreviewSubjectId] = useState(null);
  const navigate = useNavigate();
  const [subjectSubPage, setSubjectSubPage] = useState("chapters");

  const isNewQuiz = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 3 * 24 * 60 * 60 * 1000;
  };

  if (selectedSubject) {
    return (
      <div className="w-full space-y-3">
        <div className="relative w-full overflow-hidden rounded-none border-2 border-[#000080] bg-gradient-to-r from-red-800 via-[#000080] to-amber-600 text-white shadow-none">
          <div className="flex h-1 w-full">
            <div className="flex-1 bg-blue-500" />
            <div className="flex-1 bg-amber-400" />
            <div className="flex-1 bg-red-600" />
            <div className="flex-1 bg-emerald-500" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-1.5 sm:px-5 sm:py-2">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none border-b-2 border-amber-400 bg-gradient-to-br from-orange-500 to-violet-700 text-lg font-black text-white shadow-none">
                {selectedSubject.badge}
              </div>

              <div className="min-w-0 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 bg-clip-text text-lg font-black tracking-tight text-transparent sm:text-2xl">
                    {selectedSubject.title}
                  </h1>
                  {selectedSubject.subtitle && (
                    <span className="rounded-none border border-amber-400/30 bg-white/10 px-1.5 py-0.5 text-[10px] font-extrabold tracking-widest text-amber-300 uppercase">
                      {selectedSubject.subtitle}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-blue-100/90">
                  নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট নির্বাচন করুন।
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubject(null)}
              className="shrink-0 cursor-pointer rounded-none border-b-2 border-amber-400 bg-emerald-600 px-3.5 py-1.5 text-xs font-black text-white shadow-none transition hover:bg-red-600"
            >
              ← বিষয় তালিকায় ফিরুন
            </button>
          </div>
        </div>

        {/* আলাদা পেজ নেভিগেশন বার: অধ্যায়সমূহ বনাম লেকচার শিট PDF */}
        <div className="grid grid-cols-1 gap-2 border-2 border-[#000080]/20 bg-white p-2 shadow-none sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setSubjectSubPage("chapters")}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-none border-b-3 px-4 py-2.5 text-xs font-black transition sm:text-sm ${
              subjectSubPage === "chapters"
                ? "border-amber-400 bg-[#000080] text-yellow-300 shadow-none"
                : "border-transparent bg-slate-100 text-[#000080] hover:bg-blue-50"
            }`}
          >
            <span>🎯 অধ্যায়সমূহ ও কুইজ</span>
            <span className="rounded-none bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
              {
                validQuizBanks.filter(
                  (qb) => qb.subjectId === selectedSubject.id,
                ).length
              }
              টি অধ্যায়
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubjectSubPage("pdfs")}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-none border-b-3 px-4 py-2.5 text-xs font-black transition sm:text-sm ${
              subjectSubPage === "pdfs"
                ? "border-amber-400 bg-emerald-700 text-yellow-300 shadow-none"
                : "border-transparent bg-slate-100 text-emerald-900 hover:bg-emerald-50"
            }`}
          >
            <span>📄 লেকচার শিট PDF</span>
            <span className="rounded-none bg-orange-500 px-1.5 py-0.5 text-[10px] font-black text-white">
              {
                subjectPdfs.filter(
                  (pdf) => pdf.subjectId === selectedSubject.id,
                ).length
              }
              টি PDF
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              navigate("/videos", {
                state: {
                  subjectId: selectedSubject.id,
                  subjectTitle: selectedSubject.title,
                },
              })
            }
            className="flex cursor-pointer items-center justify-center gap-2 rounded-none border-b-3 border-transparent bg-rose-50 px-4 py-2.5 text-xs font-black text-rose-800 transition hover:border-amber-400 hover:bg-red-600 hover:text-yellow-300 sm:text-sm"
          >
            <span>🎬 ভিডিও ক্লাস</span>
            <span className="rounded-none bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
              দেখুন ▶
            </span>
          </button>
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
            subjectTitle={selectedSubject.title}
            questionsPool={allQuestions.filter(
              (q) => q.subjectId === selectedSubject.id,
            )}
            quizBanks={validQuizBanks.filter(
              (qb) => qb.subjectId === selectedSubject.id,
            )}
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
    validSubjects.find((s) => s.id === previewSubjectId) ||
    validSubjects[0] ||
    null;

  const activePreviewPdfs = activePreviewSubject
    ? subjectPdfs.filter((p) => p.subjectId === activePreviewSubject.id)
    : [];

  const activePreviewBanks = activePreviewSubject
    ? validQuizBanks.filter((qb) => qb.subjectId === activePreviewSubject.id)
    : [];
  return (
    <div className="w-full max-w-6xl space-y-2.5">
      <div className="relative overflow-hidden rounded-none border-2 border-[#000080] bg-gradient-to-r from-[#000066] via-[#1e1b4b] to-[#0f766e] px-3 py-1.5 text-white shadow-none sm:px-4 sm:py-2">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-1.5 text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5">
              <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
              <span className="text-[11px] font-semibold text-amber-300">
                {userClass
                  ? `🎓 শ্রেণি: ${userClass}`
                  : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
              </span>
            </div>

            <h1 className="text-lg font-black text-white sm:text-xl">
              <span className="bg-linear-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                বিষয় নির্বাচন
              </span>{" "}
              করুন
            </h1>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2">
            <div className="rounded-none border border-white/20 bg-white/10 px-2.5 py-1 text-center backdrop-blur-xs">
              <p className="text-base font-black text-amber-300 sm:text-lg">
                {validSubjects.length}
              </p>
              <p className="text-[10px] font-medium text-blue-100">মোট বিষয়</p>
            </div>
            <div className="rounded-none border border-white/20 bg-white/10 px-2.5 py-1 text-center backdrop-blur-xs">
              <p className="text-base font-black text-emerald-300 sm:text-lg">
                {
                  validQuizBanks.filter((qb) =>
                    validSubjects.some((s) => s.id === qb.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] font-medium text-blue-100">কুইজ সেট</p>
            </div>
            <div className="rounded-none border border-white/20 bg-white/10 px-2.5 py-1 text-center backdrop-blur-xs">
              <p className="text-base font-black text-orange-300 sm:text-lg">
                {
                  subjectPdfs.filter((p) =>
                    validSubjects.some((s) => s.id === p.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] font-medium text-blue-100">
                লেকচার PDF
              </p>
            </div>
          </div>
        </div>
      </div>

      {validSubjects.length === 0 ? (
        <div className="rounded-none border border-gray-100 bg-white p-10 text-center shadow-none">
          <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-none bg-amber-100 text-xl text-amber-700">
            📭
          </div>
          <h3 className="text-sm font-black text-gray-900">
            কোনো সক্রিয় বিষয় পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            আপনার জন্য এখনো কোনো বিষয় অ্যাক্সেস দেওয়া হয়নি।
          </p>
        </div>
      ) : (
        <div className="w-full">
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between px-1 text-xs font-black text-[#000080]">
              <span>📚 বিষয় তালিকা ({validSubjects.length}টি)</span>
              <span className="text-[11px] font-bold text-slate-500">
                ক্লিক করে প্রবেশ করুন
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {validSubjects.map((sub) => {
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
                    className={`group relative cursor-pointer overflow-hidden rounded-none border border-l-4 px-2.5 py-1.5 text-left shadow-none transition-all ${isSelected ? "border-[#000080] border-l-red-600 bg-gradient-to-r from-blue-50 to-indigo-50/70" : "border-slate-200 border-l-[#000080] bg-gradient-to-r from-white to-slate-50/80 hover:border-[#000080]"}`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-xs font-black shadow-none transition ${
                            isSelected
                              ? "bg-red-600 text-yellow-300"
                              : "bg-gradient-to-br from-[#000080] to-blue-700 text-amber-300"
                          }`}
                        >
                          {sub.badge}
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-black text-[#000080] sm:text-base">
                            {sub.title}
                          </h2>
                          <p className="truncate text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                            {sub.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {hasNewUpdate ? (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white">
                            নতুন
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black text-emerald-800">
                            সক্রিয়
                          </span>
                        )}
                        <span className="text-[10px] font-extrabold text-slate-500">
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
