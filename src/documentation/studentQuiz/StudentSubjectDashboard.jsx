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
      <div className="w-full max-w-4xl py-2 space-y-6">
        <div className="relative w-full rounded-none overflow-hidden bg-linear-to-r from-[#000080] via-violet-800 to-emerald-800 border-2 border-[#000080] shadow-xl text-white">
          <div className="w-full h-1.5 flex">
            <div className="flex-1 bg-blue-600" />
            <div className="flex-1 bg-violet-600" />
            <div className="flex-1 bg-emerald-500" />
            <div className="flex-1 bg-orange-500" />
          </div>

          <div className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-none bg-gradient-to-br from-orange-500 to-violet-700 text-white font-black text-2xl flex items-center justify-center border-b-4 border-emerald-400 shadow-md shrink-0">
                {selectedSubject.badge}
              </div>

              <div className="text-left">
                <span className="text-xs font-extrabold uppercase tracking-widest text-orange-300">
                  {selectedSubject.subtitle}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5 text-white">
                  {selectedSubject.title}
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 mt-1">
                  নিচ থেকে লেকচার শিট PDF পড়ুন অথবা অনলাইন কুইজ সেট নির্বাচন
                  করুন।
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubject(null)}
              className="w-full sm:w-auto rounded-none bg-emerald-600 hover:bg-orange-500 text-white border-l-4 border-orange-400 text-xs sm:text-sm font-extrabold px-4 py-2.5 shadow-md transition-colors duration-200 cursor-pointer shrink-0"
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
      <div className="relative overflow-hidden sm:rounded-3xl bg-linear-to-br from-[#000070] via-[#000080] to-[#16697a] px-4 py-5 sm:p-8 text-white shadow-xl border border-amber-400/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-3 text-left max-w-xl">
            <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[11px] sm:text-xs font-semibold text-amber-300">
                {userClass
                  ? `🎓 শ্রেণি: ${userClass}`
                  : "📚 একাডেমিক স্টাডি ও কুইজ পোর্টাল"}
              </span>
            </div>

            <p className="text-2xl sm:text-4xl font-black text-white">
              <span className="bg-linear-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                বিষয় নির্বাচন
              </span>{" "}
              করুন
            </p>

            <p className="text-xs text-blue-100/90 leading-relaxed">
              অধ্যায়ভিত্তিক লেকচার শিট PDF ডাউনলোড করুন এবং সময়সীমাভিত্তিক
              অনলাইন মডেল টেস্ট দিয়ে নিজের প্রস্তুতি যাচাই করুন।
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
              <p className="text-lg sm:text-2xl font-black text-amber-300">
                {validSubjects.length}
              </p>
              <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                মোট বিষয়
              </p>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
              <p className="text-lg sm:text-2xl font-black text-emerald-300">
                {
                  validQuizBanks.filter((qb) =>
                    validSubjects.some((s) => s.id === qb.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                কুইজ সেট
              </p>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-2xl p-3 sm:p-4 text-center">
              <p className="text-lg sm:text-2xl font-black text-orange-300">
                {
                  subjectPdfs.filter((p) =>
                    validSubjects.some((s) => s.id === p.subjectId),
                  ).length
                }
              </p>
              <p className="text-[10px] sm:text-xs text-blue-100 mt-0.5 font-medium">
                লেকচার PDF
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* বিষয়সমূহের কার্ড গ্রিড */}
      {validSubjects.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto mb-3">
            📭
          </div>
          <h3 className="text-base font-semibold text-gray-900">
            কোনো সক্রিয় বিষয় পাওয়া যায়নি
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            আপনার জন্য এখনো কোনো বিষয় অ্যাক্সেস দেওয়া হয়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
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
                className="group relative bg-white rounded-none p-5 sm:p-7 border-2 border-[#000080]/20 shadow-sm hover:shadow-xl hover:border-[#000080] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1.5 flex">
                  <div className="flex-1 bg-[#000080]" />
                  <div className="flex-1 bg-amber-400" />
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-emerald-600" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2 mb-5">
                    <div className="w-13 h-13 rounded-none bg-gradient-to-br from-[#000080] to-blue-700 flex items-center justify-center text-amber-300 font-black text-2xl shadow-md border-b-2 border-amber-400">
                      {sub.badge}
                    </div>

                    {hasNewUpdate ? (
                      <span className="bg-red-600 text-white text-[11px] font-extrabold px-3 py-1.5 border-l-4 border-amber-300 animate-pulse">
                        নতুন আপডেট
                      </span>
                    ) : (
                      <span className="bg-emerald-600 text-white text-[11px] font-extrabold px-3 py-1.5 border-l-4 border-amber-300">
                        সক্রিয় কোর্স
                      </span>
                    )}
                  </div>

                  <div className="text-left">
                    <h2 className="text-2xl font-black text-[#000080] group-hover:text-red-600 transition-colors">
                      {sub.title}
                    </h2>
                    <p className="text-xs font-extrabold text-emerald-700 uppercase tracking-[0.2em] mt-1">
                      {sub.subtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-5">
                    <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-200 border-t-3 border-t-[#000080] px-3 py-2.5">
                      <span className="text-sm">📝</span>
                      <div className="text-left">
                        <span className="block text-[11px] text-slate-600 font-semibold">
                          কুইজ সেট
                        </span>
                        <span className="block text-xs sm:text-sm font-black text-[#000080]">
                          {subBanksCount}টি সেট
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 border-t-3 border-t-emerald-600 px-3 py-2.5">
                      <span className="text-sm">📄</span>
                      <div className="text-left">
                        <span className="block text-[11px] text-slate-600 font-semibold">
                          লেকচার শিট
                        </span>
                        <span className="block text-xs sm:text-sm font-black text-emerald-800">
                          {subPdfCount}টি PDF
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200">
                  <div className="w-full py-2.5 px-4 bg-amber-50 border-2 border-amber-400 group-hover:bg-[#000080] group-hover:border-[#000080] text-[#000080] group-hover:text-white font-extrabold text-xs sm:text-sm flex items-center justify-between transition">
                    <span>অধ্যায় ও কুইজ দেখুন</span>
                    <span className="w-7 h-7 bg-red-600 group-hover:bg-amber-400 text-white group-hover:text-gray-950 flex items-center justify-center text-xs font-black">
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
