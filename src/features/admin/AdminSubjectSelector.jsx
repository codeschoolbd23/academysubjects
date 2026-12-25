import { compareSubjectsStandard } from "../../utils/subjectSorter";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

const u = (s) =>
  s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );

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
  const [openMenu, setOpenMenu] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const portalRef = useRef(null);

  const sorted = [...filteredAdminSubjects].sort(compareSubjectsStandard);
  const visible = sorted.filter((s) =>
    String(s.title || "")
      .toLowerCase()
      .includes(searchQ.trim().toLowerCase()),
  );
  const admRx = new RegExp(u("admission|\ভ\র\্\ত\ি"), "i");
  const jobRx = /\bjob\b|\bbcs\b|bank|ntrca|primary/i;
  const clsOpts =
    adminSector === "admission"
      ? CLASS_OPTIONS.filter((x) => admRx.test(String(x)))
      : adminSector === "job"
        ? CLASS_OPTIONS.filter((x) => jobRx.test(String(x)))
        : CLASS_OPTIONS.filter(
            (x) => !admRx.test(String(x)) && !jobRx.test(String(x)),
          );

  const activeIdx = sorted.findIndex((s) => s.id === selectedSubjectId);
  const activeSub = (activeIdx >= 0 ? sorted[activeIdx] : sorted[0]) || null;
  const displayNum = activeIdx >= 0 ? activeIdx + 1 : 1;
  const mcqCnt = activeSub
    ? allQuestions.filter((q) => q.subjectId === activeSub.id).length
    : 0;
  const pdfCnt = activeSub
    ? pdfs.filter((p) => p.subjectId === activeSub.id).length
    : 0;

  return (
    <div className="flex flex-col space-y-3 p-3.5 text-left">
      <div className="border-primary/15 flex items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex items-center gap-2">
          <span
            style={{
              background:
                "linear-gradient(135deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/70 text-base text-amber-300"
          >
            {u("📚")}
          </span>
          <div>
            <span className="text-secondary text-[10px] font-semibold tracking-widest uppercase">
              SUBJECT CATALOG ({sorted.length})
            </span>
            <h2 className="text-primary text-sm font-semibold sm:text-base">
              {u("বিষয় নির্বাচন করুন")}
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
          className="btn btn-xs sm:btn-sm rounded-full border-amber-400/75 px-3 font-semibold text-white"
        >
          {u("+ বিষয় যোগ")}
        </button>
      </div>
      {sorted.length > 0 ? (
        <div className="space-y-3">
          <div>
            <label className="text-primary/80 mb-1 block text-[11px] font-semibold">
              {u("তালিকা থেকে বিষয় বাছাই করুন")}
            </label>
            <button
              type="button"
              onClick={() => setOpenMenu(true)}
              className="bg-base-100 border-base-300 text-base-content hover:bg-base-200 flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold sm:text-sm"
            >
              <span className="truncate">
                {activeSub
                  ? `${displayNum}. ${activeSub.title} (${mcqCnt} MCQ, ${pdfCnt} PDF)`
                  : u("বিষয় বাছাই করুন")}
              </span>
              <span className="text-primary">▼</span>
            </button>
            {openMenu &&
              createPortal(
                <div
                  className="fixed inset-0 z-[9998] bg-black/35 backdrop-blur-[1px]"
                  onClick={() => setOpenMenu(false)}
                >
                  <div
                    ref={portalRef}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-base-100 border-base-300 fixed inset-x-3 top-20 z-[9999] mx-auto max-w-7xl overflow-hidden rounded-2xl border shadow-2xl sm:inset-x-6 lg:inset-x-10"
                  >
                    <div className="bg-base-200 border-base-300 flex items-center gap-2 border-b p-3">
                      <input
                        type="text"
                        value={searchQ}
                        onChange={(e) => setSearchQ(e.target.value)}
                        placeholder={u("🔍 বিষয়ের নাম খুঁজুন...")}
                        className="input input-sm bg-base-100 text-base-content border-base-300 flex-1 rounded-xl border font-bold"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setOpenMenu(false)}
                        className="btn btn-sm btn-circle btn-ghost font-semibold"
                      >
                        {u("✕")}
                      </button>
                    </div>
                    <div className="mp-sleek-scroll bg-base-100 grid max-h-[70vh] grid-cols-1 gap-2.5 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visible.map((sub) => {
                        const idx =
                          sorted.findIndex((x) => x.id === sub.id) + 1;
                        const m = allQuestions.filter(
                          (q) => q.subjectId === sub.id,
                        ).length;
                        const p = pdfs.filter(
                          (x) => x.subjectId === sub.id,
                        ).length;
                        const picked = sub.id === activeSub?.id;
                        return (
                          <div
                            key={sub.id}
                            onClick={() => {
                              setSelectedSubjectId(sub.id);
                              setOpenMenu(false);
                              setSearchQ("");
                            }}
                            className={`cursor-pointer space-y-2 rounded-xl border p-2.5 transition-colors ${picked ? "border-primary bg-primary/10" : "border-base-300 bg-base-100 hover:bg-base-200"}`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-base-content min-w-0 flex-1 truncate text-xs font-semibold">
                                {picked ? "✓ " : ""}
                                {idx}. {sub.title}
                              </span>
                              <span className="badge badge-warning badge-xs text-neutral shrink-0 font-semibold">
                                {m}M • {p}P
                              </span>
                              <div
                                className="flex shrink-0 items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenu(false);
                                    setEditingSubject({ ...sub });
                                    navigate("/admin/edit-subject");
                                  }}
                                  title={u("এডিট")}
                                  className="btn btn-xs btn-circle border-base-300 bg-base-200 text-base-content"
                                >
                                  {u("✏️")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubject(sub.id)}
                                  title={u("ডিলিট")}
                                  className="btn btn-xs btn-circle btn-error font-semibold text-white"
                                >
                                  {u("✕")}
                                </button>
                              </div>
                            </div>
                            <select
                              value={sub.targetClass || ""}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                handleUpdateSubjectClass(sub.id, e.target.value)
                              }
                              className="select select-bordered select-xs border-base-300 bg-base-100 text-base-content w-full rounded-lg font-bold"
                            >
                              <option value="">{u("শ্রেণি আপডেট করুন")}</option>
                              <option value="all">
                                {u("সকল শ্রেণি (All Classes)")}
                              </option>
                              {clsOpts.map((cls) => (
                                <option key={cls} value={cls}>
                                  {cls}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>,
                document.body,
              )}
          </div>
          {activeSub && (
            <div className="border-base-300 bg-base-100 flex items-center justify-between gap-2 rounded-xl border p-2.5">
              <div className="min-w-0">
                <div className="text-primary truncate text-xs font-semibold sm:text-sm">
                  {activeSub.title}
                </div>
                <span className="badge badge-warning badge-xs text-neutral font-semibold">
                  {mcqCnt} MCQ • {pdfCnt} PDF
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSubject({ ...activeSub });
                    navigate("/admin/edit-subject");
                  }}
                  className="btn btn-xs btn-circle border-base-300 bg-base-200"
                >
                  {u("✏️")}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSubject(activeSub.id)}
                  className="btn btn-xs btn-circle btn-error text-white"
                >
                  {u("✕")}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowSubjectModal?.(true)}
          className="btn btn-xs btn-warning text-neutral w-full rounded-xl font-semibold"
        >
          {u("+ প্রথম বিষয় তৈরি করুন")}
        </button>
      )}
    </div>
  );
}
