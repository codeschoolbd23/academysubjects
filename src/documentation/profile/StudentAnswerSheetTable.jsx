import { useState } from "react";

export default function StudentAnswerSheetTable({ results, onReviewResult }) {
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");

  const uniqueSubjects = Array.from(
    new Set(results.map((r) => r.subjectTitle).filter(Boolean)),
  );

  const filteredResults =
    selectedSubjectFilter === "all"
      ? results
      : results.filter((r) => r.subjectTitle === selectedSubjectFilter);

  return (
    <div className="relative bg-white rounded-none border-2 border-[#000080]/20 shadow-md w-full overflow-hidden mb-6 text-left">
      {/* ওপরে ৩ রঙের (Navy-Indigo-Orange) স্মার্ট অ্যাকসেন্ট স্ট্রিপ */}
      <div className="w-full h-1.5 flex">
        <div className="flex-1 bg-[#000080]" />
        <div className="flex-1 bg-indigo-600" />
        <div className="flex-1 bg-orange-500" />
      </div>

      <div className="p-4 sm:p-6">
        {/* হেডার ও বিষয় ফিল্টার */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b-2 border-indigo-100">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-none bg-gradient-to-br from-[#000080] to-indigo-700 text-orange-400 flex items-center justify-center text-lg font-bold border-b-2 border-orange-500 shadow-xs shrink-0">
              📑
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-black text-[#000080] leading-tight">
                বিস্তারিত ফলাফল ও উত্তরপত্র
              </h2>
              <p className="text-xs font-semibold text-indigo-700/80 mt-0.5">
                সঠিক উত্তর ও আপনার দেওয়া উত্তর দেখতে নিচের বাটনে ক্লিক করুন
              </p>
            </div>
          </div>

          <select
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
            className="w-full sm:w-auto bg-indigo-50/80 hover:bg-indigo-100/70 text-xs sm:text-sm font-extrabold text-[#000080] border-2 border-indigo-200 border-l-4 border-l-orange-500 rounded-none px-3.5 py-2.5 focus:outline-none focus:border-[#000080] cursor-pointer transition-colors"
          >
            <option value="all">সব বিষয় ({results.length})</option>
            {uniqueSubjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {filteredResults.length === 0 ? (
          <div className="bg-gradient-to-r from-indigo-50/80 via-blue-50/60 to-orange-50/80 border-2 border-indigo-200/80 border-l-4 border-l-orange-500 rounded-none py-8 px-4 text-center space-y-1.5">
            <span className="inline-block text-2xl mb-1">📊</span>
            <p className="text-xs sm:text-sm font-extrabold text-[#000080]">
              এখনো কোনো কুইজের ফলাফল পাওয়া যায়নি।
            </p>
            <p className="text-[11px] font-semibold text-indigo-700/80">
              যেকোনো একটি কুইজে অংশগ্রহণ করলে এখানে আপনার বিস্তারিত উত্তরপত্র
              দেখা যাবে।
            </p>
          </div>
        ) : (
          <>
            {/* ১. মোবাইল ভিউ (স্ক্রিনের প্রস্থ অনুযায়ী শার্প-এজ কার্ড লেআউট) */}
            <div className="block md:hidden space-y-3.5">
              {filteredResults.map((r) => {
                const pct =
                  r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                return (
                  <div
                    key={r.id}
                    className="bg-indigo-50/50 rounded-none p-4 border-2 border-indigo-200 border-l-4 border-l-[#000080] space-y-3 text-left shadow-2xs"
                  >
                    {/* বিষয়ের নাম ও শতাংশ ব্যাজ */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block text-[11px] font-extrabold bg-[#000080] text-orange-300 px-2.5 py-0.5 rounded-none border-b-2 border-orange-500">
                          {r.subjectTitle}
                        </span>
                        <h3 className="text-sm font-black text-[#000080] mt-2 leading-snug">
                          {r.quizTitle || "সাধারণ কুইজ"}
                        </h3>
                      </div>

                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-none shrink-0 border-b-2 ${
                          pct >= 80
                            ? "bg-indigo-600 text-white border-orange-400"
                            : pct >= 50
                              ? "bg-orange-500 text-white border-[#000080]"
                              : "bg-red-600 text-white border-orange-300"
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>

                    {/* নম্বর ও তারিখ */}
                    <div className="flex items-center justify-between text-xs text-slate-700 pt-2 border-t border-indigo-200/70">
                      <span className="font-semibold">
                        প্রাপ্ত নম্বর:{" "}
                        <strong className="text-indigo-700 font-black text-sm">
                          {r.score} / {r.total}
                        </strong>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {r.submittedAt?.toDate
                          ? r.submittedAt.toDate().toLocaleDateString("bn-BD")
                          : "এইমাত্র"}
                      </span>
                    </div>

                    {/* পূর্ণ প্রস্থের উত্তরপত্র বাটন */}
                    <button
                      type="button"
                      onClick={() => onReviewResult(r)}
                      className="w-full py-2.5 px-4 rounded-none bg-gradient-to-r from-[#000080] to-indigo-700 hover:from-orange-500 hover:to-orange-600 text-white text-xs font-extrabold border-b-2 border-orange-400 shadow-xs active:scale-98 transition-all cursor-pointer text-center"
                    >
                      📄 উত্তরপত্র ও সঠিক উত্তর দেখুন →
                    </button>
                  </div>
                );
              })}
            </div>

            {/* ২. ট্যাবলেট ও পিসি ভিউ (প্রশস্ত শার্প-এজ টেবিল লেআউট) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-indigo-50/90 border-b-2 border-[#000080]/20 text-[#000080] text-xs font-black uppercase">
                    <th className="py-3.5 px-3">বিষয়</th>
                    <th className="py-3.5 px-3">কুইজ সেট</th>
                    <th className="py-3.5 px-3">প্রাপ্ত নম্বর</th>
                    <th className="py-3.5 px-3">শতাংশ</th>
                    <th className="py-3.5 px-3">তারিখ ও সময়</th>
                    <th className="py-3.5 px-3 text-right">উত্তরপত্র</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100">
                  {filteredResults.map((r) => {
                    const pct =
                      r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                    return (
                      <tr
                        key={r.id}
                        className="hover:bg-indigo-50/50 transition-colors"
                      >
                        <td className="py-3.5 px-3 font-extrabold text-[#000080]">
                          {r.subjectTitle}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-800">
                          {r.quizTitle || "সাধারণ কুইজ"}
                        </td>
                        <td className="py-3.5 px-3 font-black text-indigo-700">
                          {r.score} / {r.total}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`text-xs font-extrabold px-2.5 py-1 rounded-none ${
                              pct >= 80
                                ? "bg-indigo-600 text-white"
                                : pct >= 50
                                  ? "bg-orange-500 text-white"
                                  : "bg-red-600 text-white"
                            }`}
                          >
                            {pct}%
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-xs font-medium text-slate-500">
                          {r.submittedAt?.toDate
                            ? r.submittedAt.toDate().toLocaleString("bn-BD")
                            : "এইমাত্র"}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => onReviewResult(r)}
                            className="text-xs bg-gradient-to-r from-[#000080] to-indigo-700 hover:from-orange-500 hover:to-orange-600 text-white font-extrabold px-3.5 py-2 rounded-none border-b-2 border-orange-400 shadow-2xs transition-all cursor-pointer"
                          >
                            উত্তরপত্র দেখুন →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
