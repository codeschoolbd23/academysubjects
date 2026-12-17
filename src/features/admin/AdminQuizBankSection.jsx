import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

function resolveChapterGroupName(qb, activeSubject) {
  if (qb.chapter && qb.chapter.trim()) return qb.chapter.trim();
  const title = (qb.title || "").toLowerCase();
  const sub = (activeSubject?.title || "").toLowerCase();
  if (
    (sub.includes("রসায়ন") || sub.includes("chemistry")) &&
    (title.includes("block") || title.includes("মৌল"))
  ) {
    return "রসায়ন ১ম পত্র — ৩য় অধ্যায় (মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন)";
  }
  return qb.title || "সাধারণ অধ্যায়";
}

export default function AdminQuizBankSection({
  activeSubject,
  subjectQuizBanks = [],
  questions = [],
  selectedQuizId,
  setSelectedQuizId,
  setShowQuizModal,
  setEditingQuizBank,
  handleDeleteQuizBank,
}) {
  const navigate = useNavigate();
  const [chapterSearch, setChapterSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkChapters, setShowBulkChapters] = useState(false);
  const [bulkChapterText, setBulkChapterText] = useState("");
  const [savingBulk, setSavingBulk] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
    setChapterSearch("");
  }, [activeSubject?.id]);

  if (!activeSubject) return null;

  const groupedMap = new Map();
  subjectQuizBanks.forEach((qb) => {
    const chName = resolveChapterGroupName(qb, activeSubject);
    if (!groupedMap.has(chName)) {
      groupedMap.set(chName, {
        chapterName: chName,
        banks: [],
        totalQuestions: 0,
        timeLimit: qb.timeLimit || 30,
      });
    }
    const entry = groupedMap.get(chName);
    entry.banks.push(qb);
    entry.totalQuestions += questions.filter((q) => q.quizId === qb.id).length;
  });

  const mergedChapters = Array.from(groupedMap.values()).filter((g) =>
    g.chapterName.toLowerCase().includes(chapterSearch.trim().toLowerCase()),
  );

  const perPage = 1;
  const totalPages = Math.max(1, Math.ceil(mergedChapters.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedChapters = mergedChapters.slice(
    (safePage - 1) * perPage,
    safePage * perPage,
  );

  const handleBulkChapterSave = async () => {
    try {
      const parsed = JSON.parse(bulkChapterText);
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      setSavingBulk(true);
      const batch = writeBatch(db);
      parsed.forEach((item, idx) => {
        const chTitle =
          typeof item === "string" ? item : item.chapter || item.title;
        if (!chTitle) return;
        const ref = doc(collection(db, "quizBanks"));
        batch.set(ref, {
          subjectId: activeSubject.id,
          title: chTitle,
          chapter: chTitle,
          timeLimit: 30,
          order: subjectQuizBanks.length + idx + 1,
          createdAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setBulkChapterText("");
      setShowBulkChapters(false);
    } catch (e) {
      alert("JSON format error");
    } finally {
      setSavingBulk(false);
    }
  };

  return (
    <div className="flex h-full flex-1 flex-col justify-between space-y-3 p-3.5 text-left">
      {/* ?. ?????? ????? ??? ? ??????? ???? */}
      <div className="border-primary/15 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex items-center gap-2">
          <span className="bg-secondary/15 text-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg font-black">
            📘
          </span>
          <div>
            <span className="text-secondary text-[10px] font-black tracking-wider uppercase">
              CHAPTER & QUIZ BANK
            </span>
            <h2 className="text-primary text-sm leading-tight font-black sm:text-base">
              MCQ ({mergedChapters.length}টি অধ্যায়)
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowBulkChapters((prev) => !prev)}
            className={`btn btn-xs rounded-full font-black transition-all ${
              showBulkChapters
                ? "btn-warning text-neutral"
                : "btn-outline btn-primary"
            }`}
          >
            <span>📋 সব অধ্যায় (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/add-chapter")}
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn btn-xs sm:btn-sm rounded-full border-amber-400/75 px-3 font-black text-white shadow-sm transition-transform hover:scale-105"
          >
            <span>+ নতুন অধ্যায়</span>
          </button>
        </div>
      </div>

      {/* ?. ????? JSON ?????? ??? ???? ?????? */}
      {showBulkChapters && (
        <div className="bg-base-200/75 rounded-2xl border border-amber-400/70 p-3 shadow-inner">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-primary text-[11px] font-black">
              একসাথে অনেক অধ্যায় (JSON Array)
            </span>
            <button
              type="button"
              onClick={() =>
                setBulkChapterText(
                  JSON.stringify(["১ম অধ্যায়", "২য় অধ্যায়"], null, 2),
                )
              }
              className="btn btn-xs btn-ghost text-secondary font-black"
            >
              উদাহরণ দিন
            </button>
          </div>
          <textarea
            value={bulkChapterText}
            onChange={(e) => setBulkChapterText(e.target.value)}
            placeholder='["১ম অধ্যায়", "২য় অধ্যায়"]'
            className="textarea textarea-bordered border-primary/25 bg-base-100 text-primary h-20 w-full rounded-xl p-2.5 font-mono text-xs focus:border-amber-400"
          />
          <button
            type="button"
            disabled={savingBulk}
            onClick={handleBulkChapterSave}
            style={{
              background:
                "linear-gradient(125deg, #090d3a 0%, #3b0764 55%, #86198f 100%)",
            }}
            className="btn btn-xs sm:btn-sm mt-2 w-full rounded-full border-amber-400/75 font-black text-white"
          >
            {savingBulk ? "সংরক্ষণ হচ্ছে..." : "✓ সব অধ্যায় সেভ করুন"}
          </button>
        </div>
      )}

      {/* ?. ?????? ????? ??? */}
      <div className="relative">
        <input
          type="text"
          value={chapterSearch}
          onChange={(e) => {
            setChapterSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="🔍 অধ্যায় খুঁজুন..."
          className="input input-bordered input-xs sm:input-sm border-primary/20 bg-base-100 text-primary w-full rounded-full border-2 px-3.5 font-bold focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* ?. ????????? ?????? ????? */}
      <div className="space-y-2.5">
        {paginatedChapters.length === 0 ? (
          <div className="border-primary/25 text-base-content/60 rounded-2xl border border-dashed p-5 text-center text-xs font-black">
            কোনো অধ্যায় পাওয়া যায়নি
          </div>
        ) : (
          paginatedChapters.map((group) => {
            const primaryBank = group.banks[0];
            const isSelected = group.banks.some((b) => b.id === selectedQuizId);

            return (
              <div
                key={group.chapterName}
                onClick={() => setSelectedQuizId(primaryBank.id)}
                className={`card cursor-pointer overflow-hidden rounded-2xl border-2 p-3.5 transition-all duration-200 ${
                  isSelected
                    ? "bg-base-200/75 border-amber-400 shadow-md"
                    : "border-primary/15 bg-base-100 hover:border-amber-400/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-warning badge-xs sm:badge-sm text-neutral font-black shadow-2xs">
                      {group.totalQuestions} MCQ
                    </span>
                    <span className="badge badge-primary badge-outline badge-xs sm:badge-sm font-black">
                      ⏱ {group.timeLimit}s
                    </span>
                  </div>

                  <div
                    className="flex shrink-0 items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingQuizBank(primaryBank);
                        navigate("/admin/edit-chapter");
                      }}
                      title="অধ্যায় এডিট করুন"
                      className="btn btn-xs btn-circle border-primary/20 bg-base-200 text-primary hover:border-amber-400"
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteQuizBank(primaryBank.id)}
                      title="অধ্যায় ডিলিট করুন"
                      className="btn btn-xs btn-circle btn-error font-black text-white"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <h3 className="text-primary mt-2.5 line-clamp-2 text-xs leading-snug font-black sm:text-sm">
                  {group.chapterName}
                </h3>

                <div className="border-primary/10 text-base-content/70 mt-2.5 flex items-center justify-between border-t pt-2 text-[11px] font-extrabold">
                  <span>মোট প্রশ্ন: {group.totalQuestions}টি</span>
                  <span className="text-secondary font-black">
                    {isSelected ? "✓ নির্বাচিত" : "সিলেক্ট করুন →"}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ?. ????? DaisyUI ???????? */}
      {totalPages > 1 && (
        <div className="border-primary/10 flex flex-wrap items-center justify-between gap-1.5 border-t pt-2.5">
          <span className="badge badge-secondary badge-xs sm:badge-sm font-black text-white">
            {mergedChapters.length}টি অধ্যায়
          </span>

          <div className="join">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="btn btn-xs join-item border-primary/20 bg-base-200 text-primary font-black disabled:opacity-40"
            >
              ‹
            </button>
            {(() => {
              const maxShow = 5;
              let start = Math.max(1, safePage - Math.floor(maxShow / 2));
              let end = Math.min(totalPages, start + maxShow - 1);
              start = Math.max(1, end - maxShow + 1);
              const arr = [];
              for (let p = start; p <= end; p++) arr.push(p);
              return arr;
            })().map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setCurrentPage(pg)}
                className={`btn btn-xs join-item font-black ${
                  safePage === pg
                    ? "btn-warning text-neutral"
                    : "border-primary/20 bg-base-100 text-primary"
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
