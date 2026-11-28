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
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-gray-200/80 shadow-2xs w-full overflow-hidden">
      {/* হেডার ও বিষয় ফিল্টার */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="text-left">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
            📑 বিস্তারিত ফলাফল ও উত্তরপত্র
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            সঠিক উত্তর ও আপনার দেওয়া উত্তর দেখতে নিচের বাটনে ক্লিক করুন
          </p>
        </div>

        <select
          value={selectedSubjectFilter}
          onChange={(e) => setSelectedSubjectFilter(e.target.value)}
          className="w-full sm:w-auto bg-slate-100 text-xs sm:text-sm font-semibold text-gray-800 rounded-xl px-3.5 py-2.5 focus:outline-none cursor-pointer"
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
        <p className="text-center text-sm text-gray-500 py-10">
          এখনো কোনো কুইজের ফলাফল পাওয়া যায়নি।
        </p>
      ) : (
        <>
          {/* ১. মোবাইল ভিউ (স্ক্রিনের প্রস্থ অনুযায়ী কার্ড লেআউট) */}
          <div className="block md:hidden space-y-3.5">
            {filteredResults.map((r) => {
              const pct =
                r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
              return (
                <div
                  key={r.id}
                  className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/80 space-y-3 text-left"
                >
                  {/* বিষয়ের নাম ও শতাংশ ব্যাজ */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block text-[11px] font-bold bg-blue-100 text-[#000080] px-2.5 py-0.5 rounded-full">
                        {r.subjectTitle}
                      </span>
                      <h3 className="text-sm font-extrabold text-gray-900 mt-1.5 leading-snug">
                        {r.quizTitle || "সাধারণ কুইজ"}
                      </h3>
                    </div>

                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                        pct >= 80
                          ? "bg-emerald-100 text-emerald-800"
                          : pct >= 50
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  {/* নম্বর ও তারিখ */}
                  <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t border-slate-200/70">
                    <span>
                      প্রাপ্ত নম্বর:{" "}
                      <strong className="text-[#16697a] text-sm">
                        {r.score} / {r.total}
                      </strong>
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {r.submittedAt?.toDate
                        ? r.submittedAt.toDate().toLocaleDateString("bn-BD")
                        : "এইমাত্র"}
                    </span>
                  </div>

                  {/* পূর্ণ প্রস্থের উত্তরপত্র বাটন */}
                  <button
                    type="button"
                    onClick={() => onReviewResult(r)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#000080] to-[#16697a] text-white text-xs font-bold shadow-2xs active:scale-98 transition cursor-pointer text-center"
                  >
                    📄 উত্তরপত্র ও সঠিক উত্তর দেখুন
                  </button>
                </div>
              );
            })}
          </div>

          {/* ২. ট্যাবলেট ও পিসি ভিউ (প্রশস্ত টেবিল লেআউট) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase">
                  <th className="py-3 px-3">বিষয়</th>
                  <th className="py-3 px-3">কুইজ সেট</th>
                  <th className="py-3 px-3">প্রাপ্ত নম্বর</th>
                  <th className="py-3 px-3">শতাংশ</th>
                  <th className="py-3 px-3">তারিখ ও সময়</th>
                  <th className="py-3 px-3 text-right">উত্তরপত্র</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredResults.map((r) => {
                  const pct =
                    r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-3 font-bold text-gray-900">
                        {r.subjectTitle}
                      </td>
                      <td className="py-3.5 px-3 text-gray-700">
                        {r.quizTitle || "সাধারণ কুইজ"}
                      </td>
                      <td className="py-3.5 px-3 font-extrabold text-[#16697a]">
                        {r.score} / {r.total}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                            pct >= 80
                              ? "bg-emerald-100 text-emerald-800"
                              : pct >= 50
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-gray-500">
                        {r.submittedAt?.toDate
                          ? r.submittedAt.toDate().toLocaleString("bn-BD")
                          : "এইমাত্র"}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onReviewResult(r)}
                          className="text-xs bg-gradient-to-r from-[#000080] to-[#16697a] hover:opacity-90 text-white font-bold px-3.5 py-2 rounded-xl shadow-2xs transition cursor-pointer"
                        >
                          উত্তরপত্র দেখুন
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
  );
}
