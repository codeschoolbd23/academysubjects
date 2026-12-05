import { useState } from "react";
export default function AdminSubjectSelector({
  filteredAdminSubjects = [],
  allQuestions = [],
  pdfs = [],
  selectedSubjectId,
  setSelectedSubjectId,
  setShowSubjectModal,
  setEditingSubject,
  handleDeleteSubject,
  handleUpdateSubjectClass,
  CLASS_OPTIONS = [],
}) {
  const [subjectPage, setSubjectPage] = useState(1);
  return (
    <div className="mb-6">
      {/* ১. স্মার্ট 3D হেডার বার ও + বিষয় যোগ করুন বাটন */}
      <div className="mb-5 flex flex-col justify-between gap-3 border-2 border-t-4 border-[#000080]/20 border-t-[#000080] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border-b-2 border-red-600 bg-gradient-to-br from-[#000080] to-indigo-800 text-lg font-black text-yellow-300">
            🗂️
          </span>
          <div>
            <h2 className="text-base leading-tight font-black text-[#000080] sm:text-xl">
              বিষয় নির্বাচন করুন
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক MCQ, PDF ও ভিডিও পরিচালনা করুন
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSubjectModal(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 border-b-2 border-yellow-300 bg-linear-to-r from-orange-500 to-red-600 px-5 py-2.5 text-xs font-black text-white shadow-md transition-all hover:-translate-y-0.5 hover:from-[#000080] hover:to-indigo-800 sm:text-sm"
        >
          <span className="text-base leading-none">+</span>
          <span>বিষয় যোগ করুন</span>
        </button>
      </div>

      {/* ২. 3D শার্প-এজ বিষয় কার্ড গ্রিড (মোট MCQ ও PDF সংখ্যা সহ) */}
      {(() => {
        const perPage = 4;
        const totalPgs = Math.max(1, Math.ceil(filteredAdminSubjects.length / perPage));
        const safePg = Math.min(subjectPage, totalPgs);
        const startIdx = (safePg - 1) * perPage;
        const visibleSubjects = filteredAdminSubjects.slice(startIdx, startIdx + perPage);

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {visibleSubjects.map((sub, subIdx) => {
                const sIdx = startIdx + subIdx;
                
          const mcqCount = allQuestions.filter(
            (q) => q.subjectId === sub.id,
          ).length;
          const pdfCount = pdfs.filter((p) => p.subjectId === sub.id).length;
          const isSelected = sub.id === selectedSubjectId;

          return (
            <div
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`group relative flex flex-col justify-between overflow-hidden border-2 border-b-4 text-left transition-all duration-300 ${
                isSelected
                  ? "-translate-y-1 border-[#000080] border-b-orange-500 bg-gradient-to-br from-[#000080] via-blue-950 to-indigo-950 text-white shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)]"
                  : "border-blue-200 border-b-[#000080] bg-white text-[#000080] shadow-sm hover:-translate-y-1 hover:border-[#000080] hover:bg-blue-50/40 hover:shadow-lg"
              }`}
            >
              {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D অ্যাকসেন্ট স্ট্রিপ */}
              <div className="flex h-1.5 w-full">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              <div className="space-y-3.5 p-4">
                {/* ওপরের সারি: ব্যাজ, মোট MCQ ও PDF কাউন্ট এবং এডিট/ডিলিট বাটন */}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center border-b-2 text-sm font-black ${
                      isSelected
                        ? "border-red-600 bg-yellow-400 text-[#000080]"
                        : "border-orange-500 bg-[#000080] text-yellow-300"
                    }`}
                  >
                    {sub.badge}
                  </span>

                  <span
                    className={`border px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap ${
                      isSelected
                        ? "border-white/20 bg-white/10 text-amber-200"
                        : "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {mcqCount} MCQ • {pdfCount} PDF
                  </span>

                  <div
                    className="flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSubject({ ...sub });
                      }}
                      title="বিষয় এডিট করুন"
                      className="flex h-7 w-7 items-center justify-center bg-amber-400 text-xs font-bold text-gray-950 transition hover:bg-amber-300"
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteSubject(e, sub.id, sub.title)}
                      title="বিষয়টি ডিলিট করুন"
                      className="flex h-7 w-7 items-center justify-center bg-red-600 text-xs font-black text-white transition hover:bg-red-500"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* বিষয়ের নাম ও সাবটাইটেল */}
                <div>
                  <h3
                    className={`truncate text-lg leading-snug font-black ${
                      isSelected ? "text-white" : "text-[#000080]"
                    }`}
                  >
                    {sub.title}
                  </h3>
                  <p
                    className={`mt-0.5 truncate text-xs font-bold tracking-wider uppercase ${
                      isSelected ? "text-amber-300" : "text-orange-600"
                    }`}
                  >
                    {sub.subtitle}
                  </p>
                </div>

                {/* শ্রেণি নির্বাচন ড্রপডাউন */}
                <select
                  value={sub.targetClass || ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    handleUpdateSubjectClass(e, sub.id, e.target.value)
                  }
                  className={`w-full border-2 border-l-4 px-3 py-2 text-xs font-extrabold transition focus:outline-none ${
                    isSelected
                      ? "border-white/25 border-l-yellow-400 bg-slate-50 text-[#000080]"
                      : "border-blue-200 border-l-orange-500 bg-slate-50 text-[#000080] hover:bg-blue-500"
                  }`}
                >
                  <option value="" className="text-gray-900">
                    শ্রেণি নির্বাচন করুন
                  </option>
                  <option value="all" className="text-gray-900">
                    সকল শ্রেণি (All Classes)
                  </option>
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls} className="text-gray-900">
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        
              })}
            </div>

            {totalPgs > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 border border-[#000080]/20 bg-slate-50 px-3 py-2">
                <span className="text-xs font-black text-[#000080]">
                  পেজ {safePg} / {totalPgs} (মোট {filteredAdminSubjects.length}টি বিষয়)
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    disabled={safePg === 1}
                    onClick={() => setSubjectPage((p) => Math.max(1, p - 1))}
                    className="cursor-pointer border border-[#000080]/30 bg-white px-2.5 py-1 text-xs font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                  >
                    ◀ পূর্ববর্তী
                  </button>
                  {Array.from({ length: totalPgs }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setSubjectPage(pg)}
                      className={
                        "h-7 w-7 cursor-pointer text-xs font-black transition " +
                        (safePg === pg
                          ? "bg-red-600 text-yellow-300"
                          : "border border-slate-200 bg-white text-[#000080] hover:bg-blue-50")
                      }
                    >
                      {pg}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePg === totalPgs}
                    onClick={() => setSubjectPage((p) => Math.min(totalPgs, p + 1))}
                    className="cursor-pointer border border-[#000080]/30 bg-white px-2.5 py-1 text-xs font-black text-[#000080] hover:bg-[#000080] hover:text-yellow-300 disabled:opacity-40"
                  >
                    পরবর্তী ▶
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
