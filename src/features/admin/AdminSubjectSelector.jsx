import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const [subjectPage, setSubjectPage] = useState(1);
  return (
    <div className="mb-2 bg-transparent">
      {/* ১. স্মার্ট 3D হেডার বার ও + বিষয় যোগ করুন বাটন */}
      <div className="mb-2 flex flex-col justify-between gap-1.5 p-2 sm:flex-row sm:items-center sm:p-2 p-2.5 bg-transparent">
        <div className="flex items-center gap-1.5 text-left bg-transparent">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center    text-lg font-black ">
            🗂️
          </span>
          <div>
            <h2 className="text-base leading-tight font-black  sm:text-xl">
              বিষয় নির্বাচন করুন
            </h2>
            
          </div>
        </div>

        <button type="button"
          onClick={() => navigate("/admin/add-subject")} className="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-md border  bg-linear-to-r   px-2.5 text-[11px] font-black leading-none tracking-tight whitespace-nowrap  shadow-xs transition-all duration-150 hover:brightness-110  active:scale-95 cursor-pointer">
          <span className="text-base leading-none">+</span>
          <span>বিষয় যোগ করুন</span>
        </button>
      </div>

      {/* ২. 3D শার্প-এজ বিষয় কার্ড গ্রিড (মোট MCQ ও PDF সংখ্যা সহ) */}
      {(() => {
        const perPage = 1;
        const totalPgs = Math.max(
          1,
          Math.ceil(filteredAdminSubjects.length / perPage),
        );
        const safePg = Math.min(subjectPage, totalPgs);
        const startIdx = (safePg - 1) * perPage;
        const visibleSubjects = filteredAdminSubjects.slice(
          startIdx,
          startIdx + perPage,
        );

        return (
          <div className="space-y-1.5 bg-transparent">
            <div className="flex flex-col gap-3 gap-1.5 sm:grid-cols-1 sm:gap-2 bg-transparent">
              {visibleSubjects.map((sub, subIdx) => {
                const sIdx = startIdx + subIdx;

                const mcqCount = allQuestions.filter(
                  (q) => q.subjectId === sub.id,
                ).length;
                const pdfCount = pdfs.filter(
                  (p) => p.subjectId === sub.id,
                ).length;
                const isSelected = sub.id === selectedSubjectId;

                return (
                  <div
                    key={sub.id}
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={`group relative flex flex-col justify-between gap-1.5 overflow-hidden border-2 border-b-4 text-left transition-all duration-300 ${
                      isSelected
                        ? "-translate-y-1  -orange-500      shadow-[0_18px_38px_-10px_transparent]"
                        : "-[#000080]   shadow-sm hover:-translate-y-1   hover:shadow-lg"
                    }`}
                  >
                    {/* ওপরে ৩ রঙের (Navy-Yellow-Red) 3D অ্যাকসেন্ট স্ট্রিপ */}
                    <div className="flex h-1.5 w-full bg-transparent">
                      <div className="flex-1  bg-transparent" />
                      <div className="flex-1  bg-transparent" />
                      <div className="flex-1  bg-transparent" />
                    </div>

                    <div className="space-y-1.5 p-2 bg-transparent">
                      {/* ওপরের সারি: ব্যাজ, মোট MCQ ও PDF কাউন্ট এবং এডিট/ডিলিট বাটন */}
                      <div className="flex w-full items-center justify-between gap-1.5 bg-transparent">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center -2 text-sm font-black ${
                            isSelected
                              ? "  "
                              : "   border   "
                          }`}
                        >
                          {sub.badge}
                        </span>

                        <h3 className="min-w-0 flex-1 truncate text-xs sm:text-sm font-black">{sub.title}</h3>

                        <span
                          className={`inline-flex h-7 items-center border px-2.5 text-[11px] font-extrabold whitespace-nowrap ${ isSelected ?"  "
                              : "  "
                          }`}
                        >
                          {mcqCount} MCQ • {pdfCount} PDF
                        </span>

                        <div
                          className="flex shrink-0 items-center gap-1 bg-transparent"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingSubject({ ...sub }); navigate("/admin/edit-subject");
                            }}
                            title="বিষয় এডিট করুন"
                            className="flex h-7 w-7 shrink-0 items-center justify-center  text-xs font-bold  transition "
                          >
                            ✏️
                          </button>

                          <button
                            type="button"
                            onClick={(e) =>
                              handleDeleteSubject(e, sub.id, sub.title)
                            }
                            title="বিষয়টি ডিলিট করুন"
                            className="flex h-7 w-7 shrink-0 items-center justify-center  text-xs font-black  transition  delete-btn-red"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* বিষয়ের নাম ও সাবটাইটেল */}
                      <div>
                        
                        <p
                          className={`hidden mt-0.5 truncate text-xs font-bold tracking-wider uppercase ${
                            isSelected ? "" : ""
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
                            ? " border-l-yellow-400  "
                            : " border-l-orange-500   "
                        }`}
                      >
                        <option value="" className=" bg-transparent">
                          শ্রেণি নির্বাচন করুন
                        </option>
                        <option value="all" className=" bg-transparent">
                          সকল শ্রেণি (All Classes)
                        </option>
                        {CLASS_OPTIONS.map((cls) => (
                          <option
                            key={cls}
                            value={cls}
                            className=" bg-transparent"
                          >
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
              <div className="flex w-full flex-nowrap items-center justify-between gap-1 flex-wrap border-0 px-1 py-1 bg-transparent">
                <span className="shrink-0 whitespace-nowrap text-[11px] font-black ">
                  {filteredAdminSubjects.length}টি বিষয়
                </span>
                <div className="flex shrink-0 flex-nowrap items-center gap-0.5 bg-transparent">
                  <button
                    type="button"
                    disabled={safePg === 1}
                    onClick={() => setSubjectPage((p) => Math.max(1, p - 1))}
                    className="cursor-pointer border   px-1.5 py-0.5 text-[10px] font-black    disabled:opacity-40"
                  >
                    পূর্ববর্তী
                  </button>
                  {(() => {
                    const tot = Number(totalPgs) || 1;
                    const cur = Number(safePg) || 1;
                    const maxShow = 7;
                    let start = Math.max(1, cur - Math.floor(maxShow / 2));
                    let end = Math.min(tot, start + maxShow - 1);
                    start = Math.max(1, end - maxShow + 1);
                    const arr = [];
                    for (let p = start; p <= end; p++) arr.push(p);
                    return arr;
                  })().map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setSubjectPage(pg)}
                      className={
                        "h-6 min-w-6 cursor-pointer px-1 text-[10px] font-black transition " +
                        (safePg === pg
                          ? " "
                          : "border    ")
                      }
                    >
                      {pg}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePg === totalPgs}
                    onClick={() => setSubjectPage((p) => Math.min(totalPgs, p + 1))}
                    className="cursor-pointer border   px-1.5 py-0.5 text-[10px] font-black    disabled:opacity-40"
                  >
                    পরবর্তী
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
