export default function StudentPerformanceCharts({ results }) {
  const uniqueSubjects = Array.from(
    new Set(results.map((r) => r.subjectTitle).filter(Boolean)),
  );

  const totalQuizzes = results.length;
  const totalScore = results.reduce(
    (acc, r) => acc + (Number(r.score) || 0),
    0,
  );
  const totalPossible = results.reduce(
    (acc, r) => acc + (Number(r.total) || 0),
    0,
  );
  const overallAccuracy =
    totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

  const subjectStats = uniqueSubjects.map((subTitle) => {
    const subItems = results.filter((r) => r.subjectTitle === subTitle);
    const subScore = subItems.reduce((a, b) => a + (Number(b.score) || 0), 0);
    const subTotal = subItems.reduce((a, b) => a + (Number(b.total) || 0), 0);
    const pct = subTotal > 0 ? Math.round((subScore / subTotal) * 100) : 0;
    return {
      subject: subTitle,
      count: subItems.length,
      percentage: pct,
    };
  });

  return (
    <div className="space-y-6">
      {/* সামগ্রিক পারফরম্যান্স কার্ডসমূহ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-2xs flex items-center justify-between">
          <div className="text-left">
            <p className="text-xs font-bold text-gray-500">
              মোট অংশগ্রহণকৃত কুইজ
            </p>
            <p className="text-3xl font-black text-[#000080] mt-1">
              {totalQuizzes}টি
            </p>
          </div>
          <span className="w-12 h-12 rounded-2xl bg-blue-50 text-[#000080] flex items-center justify-center text-2xl">
            📝
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-2xs flex items-center justify-between">
          <div className="text-left">
            <p className="text-xs font-bold text-gray-500">মোট অর্জিত নম্বর</p>
            <p className="text-3xl font-black text-[#16697a] mt-1">
              {totalScore}{" "}
              <span className="text-base font-bold text-gray-400">
                / {totalPossible}
              </span>
            </p>
          </div>
          <span className="w-12 h-12 rounded-2xl bg-teal-50 text-[#16697a] flex items-center justify-center text-2xl">
            🏆
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-2xs flex items-center justify-between">
          <div className="text-left">
            <p className="text-xs font-bold text-gray-500">গড় সাফল্যের হার</p>
            <p className="text-3xl font-black text-amber-600 mt-1">
              {overallAccuracy}%
            </p>
          </div>
          <span className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl">
            📊
          </span>
        </div>
      </div>

      {/* বার চার্ট ও প্রোগ্রেস বার */}
      {results.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-gray-200/80 shadow-2xs">
            <div className="text-left mb-5">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                📈 সাম্প্রতিক কুইজ স্কোর বার চার্ট (%)
              </h2>
              <p className="text-xs text-gray-500">
                সর্বশেষ অংশগ্রহণ করা কুইজগুলোর শতকরা নম্বর তুলনা
              </p>
            </div>

            <div className="h-52 flex items-end justify-around gap-2 sm:gap-3 pt-6 pb-2 px-2 bg-slate-50/70 rounded-2xl border border-slate-100">
              {results
                .slice(0, 8)
                .reverse()
                .map((r, i) => {
                  const pct =
                    r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                  const barColor =
                    pct >= 80
                      ? "from-emerald-500 to-teal-500"
                      : pct >= 50
                        ? "from-amber-400 to-orange-500"
                        : "from-rose-500 to-red-500";

                  return (
                    <div
                      key={r.id}
                      className="flex-1 flex flex-col items-center h-full justify-end"
                    >
                      <span className="text-[10px] font-extrabold text-gray-700 mb-1">
                        {pct}%
                      </span>
                      <div className="w-full max-w-[36px] bg-gray-200/70 rounded-t-xl h-36 flex items-end overflow-hidden">
                        <div
                          style={{ height: `${Math.max(pct, 6)}%` }}
                          title={`${r.quizTitle}: ${r.score}/${r.total} (${pct}%)`}
                          className={`w-full bg-gradient-to-t ${barColor} rounded-t-xl transition-all duration-700`}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-gray-500 mt-2 truncate max-w-[48px]">
                        কুইজ {i + 1}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-gray-200/80 shadow-2xs">
            <div className="text-left mb-5">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                🎯 বিষয়ভিত্তিক দক্ষতার হার
              </h2>
              <p className="text-xs text-gray-500">
                প্রতিটি বিষয়ে আপনার গড় সঠিক উত্তরের হার
              </p>
            </div>

            <div className="space-y-4">
              {subjectStats.map((st) => (
                <div key={st.subject} className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-gray-800">
                      {st.subject}{" "}
                      <span className="text-gray-400 font-normal">
                        ({st.count}টি কুইজ)
                      </span>
                    </span>
                    <span className="text-[#000080]">{st.percentage}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${st.percentage}%` }}
                      className="h-full bg-gradient-to-r from-[#000080] via-[#16697a] to-amber-400 rounded-full transition-all duration-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
