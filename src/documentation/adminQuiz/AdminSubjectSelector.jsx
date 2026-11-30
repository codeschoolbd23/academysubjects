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
  return (
    <div className="mb-6">
      {/* ১. স্মার্ট 3D হেডার বার ও + বিষয় যোগ করুন বাটন */}
      <div className="bg-white border-2 border-[#000080]/20 border-t-4 border-t-[#000080] p-4 sm:p-5 mb-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-left">
          <span className="w-10 h-10 bg-gradient-to-br from-[#000080] to-indigo-800 text-yellow-300 border-b-2 border-red-600 flex items-center justify-center text-lg font-black shrink-0">
            🗂️
          </span>
          <div>
            <h2 className="text-base sm:text-xl font-black text-[#000080] leading-tight">
              বিষয় নির্বাচন করুন
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              যেকোনো বিষয়ে ক্লিক করে অধ্যায়ভিত্তিক MCQ, PDF ও ভিডিও পরিচালনা
              করুন
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSubjectModal(true)}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 hover:from-[#000080] hover:to-indigo-800 text-white text-xs sm:text-sm font-black px-5 py-2.5 border-b-2 border-yellow-300 shadow-md hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
        >
          <span className="text-base leading-none">+</span>
          <span>বিষয় যোগ করুন</span>
        </button>
      </div>

      {/* ২. 3D শার্প-এজ বিষয় কার্ড গ্রিড (মোট MCQ ও PDF সংখ্যা সহ) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {filteredAdminSubjects.map((sub) => {
          const mcqCount = allQuestions.filter(
            (q) => q.subjectId === sub.id,
          ).length;
          const pdfCount = pdfs.filter((p) => p.subjectId === sub.id).length;
          const isSelected = sub.id === selectedSubjectId;

          return (
            <div
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`group relative overflow-hidden border-2 border-b-4 transition-all duration-300 cursor-pointer flex flex-col justify-between text-left ${
                isSelected
                  ? "bg-gradient-to-br from-[#000080] via-blue-950 to-indigo-950 text-white border-[#000080] border-b-orange-500 shadow-[0_18px_38px_-10px_rgba(0,0,128,0.45)] -translate-y-1"
                  : "bg-white hover:bg-blue-50/40 text-[#000080] border-blue-200 hover:border-[#000080] border-b-[#000080] shadow-sm hover:shadow-lg hover:-translate-y-1"
              }`}
            >
              {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D অ্যাকসেন্ট স্ট্রিপ */}
              <div className="w-full h-1.5 flex">
                <div className="flex-1 bg-[#000080]" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-red-600" />
              </div>

              <div className="p-4 space-y-3.5">
                {/* ওপরের সারি: ব্যাজ, মোট MCQ ও PDF কাউন্ট এবং এডিট/ডিলিট বাটন */}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`w-9 h-9 font-black text-sm flex items-center justify-center border-b-2 shrink-0 ${
                      isSelected
                        ? "bg-yellow-400 text-[#000080] border-red-600"
                        : "bg-[#000080] text-yellow-300 border-orange-500"
                    }`}
                  >
                    {sub.badge}
                  </span>

                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-1 border whitespace-nowrap ${
                      isSelected
                        ? "bg-white/10 text-amber-200 border-white/20"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {mcqCount} MCQ • {pdfCount} PDF
                  </span>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSubject({ ...sub });
                      }}
                      title="বিষয় এডিট করুন"
                      className="w-7 h-7 bg-amber-400 hover:bg-amber-300 text-gray-950 flex items-center justify-center text-xs font-bold cursor-pointer transition"
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteSubject(e, sub.id, sub.title)}
                      title="বিষয়টি ডিলিট করুন"
                      className="w-7 h-7 bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-xs font-black cursor-pointer transition"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* বিষয়ের নাম ও সাবটাইটেল */}
                <div>
                  <h3
                    className={`text-lg font-black leading-snug truncate ${
                      isSelected ? "text-white" : "text-[#000080]"
                    }`}
                  >
                    {sub.title}
                  </h3>
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mt-0.5 truncate ${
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
                  className={`w-full text-xs font-extrabold px-3 py-2 border-2 border-l-4 focus:outline-none cursor-pointer transition ${
                    isSelected
                      ? "bg-[#000055] text-yellow-300 border-white/25 border-l-yellow-400"
                      : "bg-slate-50 text-[#000080] border-blue-200 border-l-orange-500 hover:bg-blue-50"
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
    </div>
  );
}
