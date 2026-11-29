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
      {/* ১. সামগ্রিক পারফরম্যান্স 3D কার্ডসমূহ (Rounded None + 3D Elevation) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {/* কার্ড ১: মোট অংশগ্রহণকৃত কুইজ (Navy 3D Card) */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-white via-blue-50/70 to-indigo-100/60 rounded-none p-5 border-t-2 border-l-2 border-white border-r-2 border-indigo-200 border-b-4 border-b-[#000080] shadow-[0_14px_30px_-8px_rgba(0,0,128,0.25)] hover:-translate-y-1.5 transition-all duration-300 flex items-center justify-between">
          <div className="pointer-events-none absolute -right-6 -bottom-6 w-24 h-24 bg-[#000080]/10 rotate-12 group-hover:scale-125 transition-transform" />

          <div className="relative z-10 text-left">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-indigo-700 bg-indigo-100/90 px-2 py-0.5 rounded-none mb-1">
              TOTAL QUIZZES
            </span>
            <p className="text-xs font-extrabold text-slate-600">
              মোট অংশগ্রহণকৃত কুইজ
            </p>
            <p className="text-3xl sm:text-4xl font-black text-[#000080] mt-1 tracking-tight drop-shadow-2xs">
              {totalQuizzes}টি
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <div className="absolute inset-0 bg-orange-400 translate-x-1.5 translate-y-1.5 rounded-none" />
            <div className="relative w-13 h-13 rounded-none bg-gradient-to-br from-[#000080] to-indigo-800 text-orange-300 flex items-center justify-center text-2xl border-t border-l border-white/40 shadow-lg group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              📝
            </div>
          </div>
        </div>

        {/* কার্ড ২: মোট অর্জিত নম্বর (Indigo 3D Card) */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-white via-indigo-50/80 to-violet-100/60 rounded-none p-5 border-t-2 border-l-2 border-white border-r-2 border-indigo-200 border-b-4 border-b-indigo-600 shadow-[0_14px_30px_-8px_rgba(79,70,229,0.25)] hover:-translate-y-1.5 transition-all duration-300 flex items-center justify-between">
          <div className="pointer-events-none absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-600/10 rotate-12 group-hover:scale-125 transition-transform" />

          <div className="relative z-10 text-left">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-white bg-indigo-600 px-2 py-0.5 rounded-none mb-1">
              ACHIEVED SCORE
            </span>
            <p className="text-xs font-extrabold text-slate-600">
              মোট অর্জিত নম্বর
            </p>
            <p className="text-3xl sm:text-4xl font-black text-indigo-800 mt-1 tracking-tight drop-shadow-2xs">
              {totalScore}{" "}
              <span className="text-base font-extrabold text-slate-400">
                / {totalPossible}
              </span>
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <div className="absolute inset-0 bg-[#000080] translate-x-1.5 translate-y-1.5 rounded-none" />
            <div className="relative w-13 h-13 rounded-none bg-gradient-to-br from-indigo-600 to-violet-700 text-amber-300 flex items-center justify-center text-2xl border-t border-l border-white/40 shadow-lg group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              🏆
            </div>
          </div>
        </div>

        {/* কার্ড ৩: গড় সাফল্যের হার (Orange 3D Card) */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-white via-orange-50/80 to-amber-100/60 rounded-none p-5 border-t-2 border-l-2 border-white border-r-2 border-orange-200 border-b-4 border-b-orange-500 shadow-[0_14px_30px_-8px_rgba(249,115,22,0.28)] hover:-translate-y-1.5 transition-all duration-300 flex items-center justify-between">
          <div className="pointer-events-none absolute -right-6 -bottom-6 w-24 h-24 bg-orange-500/10 rotate-12 group-hover:scale-125 transition-transform" />

          <div className="relative z-10 text-left">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-white bg-orange-500 px-2 py-0.5 rounded-none mb-1">
              SUCCESS RATE
            </span>
            <p className="text-xs font-extrabold text-slate-600">
              গড় সাফল্যের হার
            </p>
            <p className="text-3xl sm:text-4xl font-black text-orange-600 mt-1 tracking-tight drop-shadow-2xs">
              {overallAccuracy}%
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <div className="absolute inset-0 bg-emerald-600 translate-x-1.5 translate-y-1.5 rounded-none" />
            <div className="relative w-13 h-13 rounded-none bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center text-2xl border-t border-l border-white/40 shadow-lg group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              📊
            </div>
          </div>
        </div>
      </div>
      {/* ২. 3D বার চার্ট ও বিষয়ভিত্তিক প্রোগ্রেস বার */}
      {results.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* বাম পাশ: 3D বার চার্ট বক্স */}
          <div className="lg:col-span-7 relative bg-white rounded-none border-2 border-[#000080]/20 border-b-4 border-b-[#000080] shadow-[0_16px_38px_-10px_rgba(0,0,128,0.2)] overflow-hidden">
            {/* ওপরে ৪ রঙের স্মার্ট 3D স্ট্রিপ */}
            <div className="w-full h-1.5 flex">
              <div className="flex-1 bg-[#000080]" />
              <div className="flex-1 bg-indigo-600" />
              <div className="flex-1 bg-orange-500" />
              <div className="flex-1 bg-emerald-500" />
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 text-left mb-5 pb-3 border-b-2 border-indigo-100">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#000080]">
                    📈 সাম্প্রতিক কুইজ স্কোর বার চার্ট (%)
                  </h2>
                  <p className="text-xs font-semibold text-indigo-700/80">
                    সর্বশেষ অংশগ্রহণ করা কুইজগুলোর শতকরা নম্বর তুলনা
                  </p>
                </div>
                <span className="bg-[#000080] text-orange-300 text-[10px] font-black px-2.5 py-1 rounded-none border-b-2 border-orange-500 shrink-0">
                  3D ANALYTICS
                </span>
              </div>

              {/* 3D বার গ্রাফ কন্টেইনার */}
              <div className="h-56 flex items-end justify-around gap-2 sm:gap-3.5 pt-7 pb-3 px-3 bg-gradient-to-b from-slate-100 via-indigo-50/50 to-blue-100/60 rounded-none border-2 border-indigo-200/80 shadow-inner">
                {results
                  .slice(0, 8)
                  .reverse()
                  .map((r, i) => {
                    const pct =
                      r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                    const barColor =
                      pct >= 80
                        ? "from-emerald-700 via-emerald-500 to-lime-400 border-emerald-900"
                        : pct >= 50
                          ? "from-[#000080] via-indigo-600 to-orange-400 border-[#000080]"
                          : "from-red-700 via-red-500 to-orange-400 border-red-900";

                    return (
                      <div
                        key={r.id}
                        className="group flex-1 flex flex-col items-center h-full justify-end"
                      >
                        <span className="text-[10px] sm:text-xs font-black text-[#000080] bg-white px-1.5 py-0.5 border border-indigo-200 shadow-2xs mb-1.5 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                          {pct}%
                        </span>

                        <div className="w-full max-w-[38px] bg-white/90 border border-indigo-200 rounded-none h-36 flex items-end overflow-hidden shadow-inner">
                          <div
                            style={{ height: `${Math.max(pct, 8)}%` }}
                            title={`${r.quizTitle}: ${r.score}/${r.total} (${pct}%)`}
                            className={`w-full bg-gradient-to-t ${barColor} border-r-4 border-t-2 border-t-white/70 rounded-none transition-all duration-700 shadow-md`}
                          />
                        </div>

                        <span className="text-[10px] font-extrabold text-indigo-950 mt-2 truncate max-w-[50px]">
                          কুইজ {i + 1}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
          {/* ডান পাশ: 3D বিষয়ভিত্তিক দক্ষতার হার */}
          <div className="lg:col-span-5 relative bg-white rounded-none border-2 border-indigo-200 border-b-4 border-b-orange-500 shadow-[0_16px_38px_-10px_rgba(79,70,229,0.2)] overflow-hidden">
            {/* ওপরে ৩ রঙের স্ট্রিপ */}
            <div className="w-full h-1.5 flex">
              <div className="flex-1 bg-orange-500" />
              <div className="flex-1 bg-indigo-600" />
              <div className="flex-1 bg-[#000080]" />
            </div>

            <div className="p-5 sm:p-6">
              <div className="text-left mb-5 pb-3 border-b-2 border-orange-100">
                <h2 className="text-base sm:text-lg font-black text-[#000080]">
                  🎯 বিষয়ভিত্তিক দক্ষতার হার
                </h2>
                <p className="text-xs font-semibold text-indigo-700/80">
                  প্রতিটি বিষয়ে আপনার গড় সঠিক উত্তরের হার
                </p>
              </div>

              <div className="space-y-4">
                {subjectStats.map((st, idx) => (
                  <div
                    key={st.subject}
                    className="p-3 bg-indigo-50/50 border border-indigo-200/80 border-l-4 border-l-[#000080] rounded-none space-y-2 text-left"
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[#000080]">
                        {st.subject}{" "}
                        <span className="text-indigo-600 font-bold">
                          ({st.count}টি কুইজ)
                        </span>
                      </span>
                      <span className="bg-orange-500 text-white px-2 py-0.5 rounded-none text-[11px] font-black shadow-2xs">
                        {st.percentage}%
                      </span>
                    </div>

                    {/* 3D শার্প-এজ প্রোগ্রেস বার */}
                    <div className="w-full h-3.5 bg-white border border-indigo-200 rounded-none overflow-hidden shadow-inner p-0.5">
                      <div
                        style={{ width: `${st.percentage}%` }}
                        className={`h-full rounded-none transition-all duration-700 border-r-2 border-white ${
                          idx % 2 === 0
                            ? "bg-gradient-to-r from-[#000080] via-indigo-600 to-orange-500"
                            : "bg-gradient-to-r from-indigo-700 via-orange-500 to-emerald-500"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
