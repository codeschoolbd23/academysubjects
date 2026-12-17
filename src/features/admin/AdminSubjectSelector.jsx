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
  adminSector = "academic",
}) {
  const navigate = useNavigate();
  const [subjectPage, setSubjectPage] = useState(1);

  const getAdminSubOrder = (subObj) => {
    if (typeof subObj?.order === "number" && !Number.isNaN(subObj.order))
      return subObj.order;
    const t = String(subObj?.title || subObj?.name || "")
      .trim()
      .toLowerCase();
    const rules = [
      [/বাংলা|bangla/, 10],
      [/ইংরেজি|english/, 20],
      [/তথ্য ও যোগাযোগ|\bict\b/, 30],
      [/সাধারণ গণিত|গণিত|math/, 40],
      [/উচ্চতর গণিত|higher math/, 45],
      [/পদার্থ|physics/, 50],
      [/রসায়ন|chemistry/, 60],
      [/জীববিজ্ঞান|biology/, 70],
      [/উদ্ভিদ|botany/, 72],
      [/প্রাণি|zoology/, 74],
      [/পরিসংখ্যান|statistics/, 80],
      [/বাংলাদেশ ও বিশ্বপরিচয়|সাধারণ জ্ঞান|general knowledge|\bgk\b/, 90],
      [/ইতিহাস|history/, 100],
      [/পৌরনীতি|civics/, 110],
      [/অর্থনীতি|economics/, 120],
      [/যুক্তিবিদ্যা|logic/, 130],
      [/সমাজবিজ্ঞান|সমাজকর্ম|sociology/, 140],
      [/ভূগোল|geography/, 150],
      [/হিসাববিজ্ঞান|accounting/, 160],
      [/ব্যবসায় সংগঠন|management/, 170],
      [/ফিন্যান্স|finance/, 180],
      [/উৎপাদন ব্যবস্থাপনা|marketing/, 190],
    ];
    for (const [rx, rank] of rules) {
      if (rx.test(t)) {
        const is2nd = /২য়|দ্বিতীয়|2nd/.test(t);
        return rank + (is2nd ? 1 : 0);
      }
    }
    return 500;
  };

  const sortedSubjectsList = [...filteredAdminSubjects].sort((a, b) => {
    const diff = getAdminSubOrder(a) - getAdminSubOrder(b);
    if (diff !== 0) return diff;
    return String(a.title || a.name || "").localeCompare(
      String(b.title || b.name || ""),
      "bn",
    );
  });

  const sectorFilteredClassOptions = (() => {
    const admRx = /admission|ভর্তি/i;
    const jobRx = /\bjob\b|\bbcs\b|bank|ntrca|primary/i;
    if (adminSector === "admission") {
      const list = CLASS_OPTIONS.filter((x) => admRx.test(String(x)));
      return list.length > 0
        ? list
        : [
            "Admission — মেডিকেল (Medical)",
            "Admission — ইঞ্জিনিয়ারিং (BUET/CKRUET)",
            "Admission — বিশ্ববিদ্যালয় (ক ইউনিট / বিজ্ঞান)",
            "Admission — বিশ্ববিদ্যালয় (খ ইউনিট / মানবিক)",
            "Admission — বিশ্ববিদ্যালয় (গ ইউনিট / ব্যবসায়)",
          ];
    }
    if (adminSector === "job") {
      const list = CLASS_OPTIONS.filter((x) => jobRx.test(String(x)));
      return list.length > 0
        ? list
        : [
            "Job — বিসিএস (BCS)",
            "Job — ব্যাংক জব (Bank)",
            "Job — NTRCA নিবন্ধন",
            "Job — প্রাইমারি শিক্ষক (Primary)",
            "Job — অন্যান্য জব (Other Job)",
          ];
    }
    return CLASS_OPTIONS.filter(
      (x) => !admRx.test(String(x)) && !jobRx.test(String(x)),
    );
  })();

  const perPage = 1;
  const totalPgs = Math.max(1, Math.ceil(sortedSubjectsList.length / perPage));
  const safePg = Math.min(subjectPage, totalPgs);
  const startIdx = (safePg - 1) * perPage;
  const visibleSubjects = sortedSubjectsList.slice(
    startIdx,
    startIdx + perPage,
  );

  return (
    <div className="flex h-full flex-col justify-between space-y-3 p-3.5 text-left">
      {/* ?????? ????? ??? */}
      <div className="border-primary/15 flex items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-lg font-black text-amber-600">
            🗂️
          </span>
          <div>
            <span className="text-secondary text-[10px] font-black tracking-wider uppercase">
              SUBJECT CATALOG
            </span>
            <h2 className="text-primary text-sm leading-tight font-black sm:text-base">
              বিষয় নির্বাচন করুন
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/add-subject")}
          style={{
            background:
              "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
          }}
          className="btn btn-xs sm:btn-sm shrink-0 rounded-full border-amber-400/75 px-3 font-black text-white shadow-sm transition-transform hover:scale-105"
        >
          <span>+ বিষয় যোগ</span>
        </button>
      </div>

      {/* ???? ????? */}
      <div className="space-y-2.5">
        {visibleSubjects.map((sub) => {
          const mcqCount = allQuestions.filter(
            (q) => q.subjectId === sub.id,
          ).length;
          const pdfCount = pdfs.filter((p) => p.subjectId === sub.id).length;
          const isSelected = sub.id === selectedSubjectId;

          return (
            <div
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`card cursor-pointer overflow-hidden rounded-2xl border-2 p-3 transition-all duration-200 ${
                isSelected
                  ? "bg-base-200/70 border-amber-400 shadow-md"
                  : "border-primary/15 bg-base-100 hover:border-amber-400/70"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{
                    background:
                      "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-400/70 text-xs font-black text-amber-300 shadow-xs"
                >
                  {sub.badge || "S"}
                </span>

                <h3 className="text-primary min-w-0 flex-1 truncate text-xs font-black sm:text-sm">
                  {sub.title}
                </h3>

                <span className="badge badge-warning badge-xs sm:badge-sm text-neutral shrink-0 font-black">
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
                      navigate("/admin/edit-subject");
                    }}
                    title="বিষয় এডিট করুন"
                    className="btn btn-xs btn-circle border-primary/20 bg-base-200 text-primary hover:border-amber-400"
                  >
                    ✏️
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSubject(sub.id);
                    }}
                    title="বিষয়টি ডিলিট করুন"
                    className="btn btn-xs btn-circle btn-error font-black text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* ?????? ???????? ???????? */}
              <div className="mt-2.5">
                <select
                  value={sub.targetClass || ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    handleUpdateSubjectClass(sub.id, e.target.value)
                  }
                  className="select select-bordered select-xs sm:select-sm border-primary/25 bg-base-100 text-primary w-full rounded-xl border-2 font-black focus:border-amber-400"
                >
                  <option value="">শ্রেণি নির্বাচন করুন</option>
                  <option value="all">সকল শ্রেণি (All Classes)</option>
                  {sectorFilteredClassOptions.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* DaisyUI ???????? */}
      {totalPgs > 1 && (
        <div className="border-primary/10 flex flex-wrap items-center justify-between gap-1.5 border-t pt-2.5">
          <span className="badge badge-primary badge-xs sm:badge-sm font-black text-white">
            {sortedSubjectsList.length}টি বিষয়
          </span>

          <div className="join">
            <button
              type="button"
              disabled={safePg === 1}
              onClick={() => setSubjectPage((p) => Math.max(1, p - 1))}
              className="btn btn-xs join-item border-primary/20 bg-base-200 text-primary font-black disabled:opacity-40"
            >
              ‹
            </button>
            {(() => {
              const maxShow = 5;
              let start = Math.max(1, safePg - Math.floor(maxShow / 2));
              let end = Math.min(totalPgs, start + maxShow - 1);
              start = Math.max(1, end - maxShow + 1);
              const arr = [];
              for (let p = start; p <= end; p++) arr.push(p);
              return arr;
            })().map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setSubjectPage(pg)}
                className={`btn btn-xs join-item font-black ${
                  safePg === pg
                    ? "btn-warning text-neutral"
                    : "border-primary/20 bg-base-100 text-primary"
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              disabled={safePg === totalPgs}
              onClick={() => setSubjectPage((p) => Math.min(totalPgs, p + 1))}
              className="btn btn-xs join-item border-primary/20 bg-base-200 text-primary font-black disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
