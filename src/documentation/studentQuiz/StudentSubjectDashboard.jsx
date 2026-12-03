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
  const isNewQuiz = (createdAt) => {
    if (!createdAt?.toMillis) return false;
    return Date.now() - createdAt.toMillis() <= 3 * 24 * 60 * 60 * 1000;
  };

  if (selectedSubject) {
    return (
      <div className="w-full max-w-4xl space-y-6 py-2">
        <div className="relative w-full overflow-hidden rounded-none border-2 border-[#000080] bg-linear-to-r from-[#000080] via-violet-800 to-emerald-800 text-white shadow-xl">
          <div className="flex h-1.5 w-full">
            <div className="flex-1 bg-blue-600" />
            <div className="flex-1 bg-violet-600" />
            <div className="flex-1 bg-emerald-500" />
            <div className="flex-1 bg-orange-500" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-none border-b-4 border-emerald-400 bg-gradient-to-br from-orange-500 to-violet-700 text-2xl font-black text-white shadow-md">
                {selectedSubject.badge}
              </div>

              <div className="text-left">
                <span className="text-xs font-extrabold tracking-widest text-orange-300 uppercase">
                  {selectedSubject.subtitle}
                </span>
                <h1 className="mt-0.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {selectedSubject.title}
                </h1>
                <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                  নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট নির্বাচন করুন।
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubject(null)}
              className="w-full shrink-0 rounded-none border-l-4 border-orange-400 bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition-colors duration-200 hover:bg-orange-500 sm:w-auto sm:text-sm"
            >
              ← বিষয় তালিকায় ফিরুন
            </button>
          </div>
        </div>

        <StudentPdfList
          subjectId={selectedSubject.id}
          subjectPdfs={subjectPdfs}
        />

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
      </div>
    );
  }
  return (
    <div className="w-full max-w-5xl space-y-5">
      {/* হিরো হেডার কার্ড */}
      <div className="relative overflow-hidden border border-amber-400/20 bg-linear-to-br from-[#000070] via-[#000080] to-[#16697a] px-4 py-5 text-white shadow-xl sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-3 text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1">
              <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
              <span className="text-[11px] font-semibold text-amber-300 sm:text-xs">
                {userClass
                  ? `🎓 শ্রেণি: ${userClass}`
                  : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
              </span>
            </div>

            <p className="text-2xl font-black text-white sm:text-4xl">
              <span className="bg-linear-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                বিষয় নির্বাচন
              </span>{" "}
              করুন
            </p>

            <p className="text-xs leading-relaxed text-blue-100/90">
              অধ্যায়ভিত্তিক লেকচার শিট PDF ডাউনলোড করুন এবং সময়সীমাভিত্তিক অনলাইন
              মডেল টেস্ট দিয়ে নিজের প্রস্তুতি যাচাই করুন।
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-center sm:p-4">
              <p className="text-lg font-black text-amber-300 sm:text-2xl">
                {validSubjects.length}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-blue-100 sm:text-xs">
                মোট বিষয়
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-center sm:p-4">
              <p className="text-lg font-black text-emerald-300 sm:text-2xl">
                {
                  validQuizBanks.filter((qb) =>
                    validSubjects.some((s) => s.id === qb.subjectId),
                  ).length
                }
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-blue-100 sm:text-xs">
                কুইজ সেট
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-center sm:p-4">
              <p className="text-lg font-black text-orange-300 sm:text-2xl">
                {
                  subjectPdfs.filter((p) =>
                    validSubjects.some((s) => s.id === p.subjectId),
                  ).length
                }
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-blue-100 sm:text-xs">
                লেকচার PDF
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* বিষয়সমূহের কার্ড গ্রিড */}
      {validSubjects.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl text-amber-700">
            📭
          </div>
          <h3 className="text-base font-semibold text-gray-900">
            কোনো সক্রিয় বিষয় পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            আপনার জন্য এখনো কোনো বিষয় অ্যাক্সেস দেওয়া হয়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2">
          {validSubjects.map((sub) => {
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
                (pdf) => pdf.subjectId === sub.id && isNewQuiz(pdf.createdAt),
              );

            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubject(sub)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-none border-2 border-[#000080]/20 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#000080] hover:shadow-xl sm:p-7"
              >
                <div className="absolute top-0 right-0 left-0 flex h-1.5">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-amber-400" />
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-emerald-600" />
                </div>

                <div className="relative z-10">
                  <div className="mb-5 flex items-start justify-between gap-2">
                    <div className="flex h-13 w-13 items-center justify-center rounded-none border-b-2 border-amber-400 bg-gradient-to-br from-[#000080] to-blue-700 text-2xl font-black text-amber-300 shadow-md">
                      {sub.badge}
                    </div>

                    {hasNewUpdate ? (
                      <span className="animate-pulse border-l-4 border-amber-300 bg-red-600 px-3 py-1.5 text-[11px] font-extrabold text-white">
                        নতুন আপডেট
                      </span>
                    ) : (
                      <span className="border-l-4 border-amber-300 bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white">
                        সক্রিয় কোর্স
                      </span>
                    )}
                  </div>

                  <div className="text-left">
                    <h2 className="text-2xl font-black text-[#000080] transition-colors group-hover:text-red-600">
                      {sub.title}
                    </h2>
                    <p className="mt-1 text-xs font-extrabold tracking-[0.2em] text-emerald-700 uppercase">
                      {sub.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <div className="flex items-center gap-2.5 border border-t-3 border-blue-200 border-t-[#000080] bg-blue-50 px-3 py-2.5">
                      <span className="text-sm">📝</span>
                      <div className="text-left">
                        <span className="block text-[11px] font-semibold text-slate-600">
                          কুইজ সেট
                        </span>
                        <span className="block text-xs font-black text-[#000080] sm:text-sm">
                          {subBanksCount}টি সেট
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 border border-t-3 border-emerald-200 border-t-emerald-600 bg-emerald-50 px-3 py-2.5">
                      <span className="text-sm">📄</span>
                      <div className="text-left">
                        <span className="block text-[11px] font-semibold text-slate-600">
                          লেকচার শিট
                        </span>
                        <span className="block text-xs font-black text-emerald-800 sm:text-sm">
                          {subPdfCount}টি PDF
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4">
                  <div className="flex w-full items-center justify-between border-2 border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-extrabold text-[#000080] transition group-hover:border-[#000080] group-hover:bg-[#000080] group-hover:text-white sm:text-sm">
                    <span>অধ্যায় ও কুইজ দেখুন</span>
                    <span className="flex h-7 w-7 items-center justify-center bg-red-600 text-xs font-black text-white group-hover:bg-amber-400 group-hover:text-gray-950">
                      →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
